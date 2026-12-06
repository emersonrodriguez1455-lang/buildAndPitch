"""Destila el ConvNeXt-Small (maestro, ONNX int8 de la app) a un MobileNetV3 chico.

Corre en CPU (lento pero posible) o en Colab gratis con GPU (rápido). Pasos:
  1. Logits del maestro sobre train/val/test (se guardan en caché).
  2. Entrena el alumno (timm, pesos ImageNet) con KD (T=3) + entropía cruzada con la etiqueta real.
  3. Exporta ONNX fp32, cuantiza a int8 estático (QDQ, calibrado con val) y mide:
     exactitud por clase y por fuente vs etiqueta real, acuerdo con el maestro, tamaño y latencia
     a 1 hilo (la app usa numThreads=1).
  4. Escribe metrics.json. No se inventa nada: todo sale de esta corrida.

Uso:
  python distill.py --work WORK_DIR --teacher web/public/models/convnext-small-int8.onnx \
      --student mobilenetv3_large_100 --epochs 8 --out OUT_DIR
"""
from __future__ import annotations

import argparse
import json
import math
import os
import time
from pathlib import Path

import numpy as np
import onnxruntime as ort
import torch
import torch.nn.functional as F

CLASSES = ["Berry Blotch", "Cercospora Brown Eye Spot", "Healthy", "Leaf Miner", "Phoma", "Red Spider Mite", "Rust"]
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32).reshape(1, 3, 1, 1)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32).reshape(1, 3, 1, 1)


def norm(x_uint8: np.ndarray) -> np.ndarray:
    x = x_uint8.astype(np.float32).transpose(0, 3, 1, 2) / 255.0
    return (x - MEAN) / STD


def teacher_logits(path: str, x: np.ndarray, cache: Path) -> np.ndarray:
    if cache.exists():
        return np.load(cache)
    so = ort.SessionOptions()
    so.intra_op_num_threads = os.cpu_count() or 4
    sess = ort.InferenceSession(path, so, providers=["CPUExecutionProvider"])
    out = np.zeros((len(x), len(CLASSES)), dtype=np.float32)
    t0 = time.time()
    for i in range(len(x)):
        out[i] = sess.run(["logits"], {"input": norm(x[i : i + 1])})[0][0]
        if i % 500 == 0:
            print(f"  maestro {cache.name}: {i}/{len(x)} ({time.time() - t0:.0f}s)", flush=True)
    np.save(cache, out)
    return out


def augment(xb: torch.Tensor) -> torch.Tensor:
    """xb: float N×3×224×224 en [0,1]. Aumentos baratos: volteos, rotación 90°, brillo/contraste, recorte."""
    n = xb.shape[0]
    flip = torch.rand(n) < 0.5
    xb[flip] = xb[flip].flip(-1)
    vflip = torch.rand(n) < 0.3
    xb[vflip] = xb[vflip].flip(-2)
    k = int(torch.randint(0, 4, (1,)))
    xb = torch.rot90(xb, k, (-2, -1))
    b = (torch.rand(n, 1, 1, 1) * 0.4 + 0.8)
    c = (torch.rand(n, 1, 1, 1) * 0.4 + 0.8)
    mean = xb.mean(dim=(1, 2, 3), keepdim=True)
    xb = ((xb - mean) * c + mean) * b
    if torch.rand(1) < 0.5:
        s = int(224 * float(torch.empty(1).uniform_(0.75, 1.0)))
        i = int(torch.randint(0, 224 - s + 1, (1,)))
        j = int(torch.randint(0, 224 - s + 1, (1,)))
        xb = F.interpolate(xb[:, :, i : i + s, j : j + s], size=224, mode="bilinear", align_corners=False)
    return xb.clamp(0, 1)


def to_input(xb_uint8: np.ndarray, train: bool, device: str) -> torch.Tensor:
    xb = torch.from_numpy(xb_uint8).permute(0, 3, 1, 2).float().div_(255)
    if train:
        xb = augment(xb)
    mean = torch.tensor(MEAN).to(xb)
    std = torch.tensor(STD).to(xb)
    return ((xb - mean) / std).to(device)


def report(pred: np.ndarray, y: np.ndarray, src: np.ndarray, teacher_pred: np.ndarray) -> dict:
    res = {
        "accuracy": float((pred == y).mean()),
        "agreement_with_teacher": float((pred == teacher_pred).mean()),
        "n": int(len(y)),
        "per_class": {},
        "per_source": {},
    }
    for c, name in enumerate(CLASSES):
        m = y == c
        tp = int(((pred == c) & m).sum())
        fp = int(((pred == c) & ~m).sum())
        fn = int((~(pred == c) & m).sum())
        prec = tp / (tp + fp) if tp + fp else 0.0
        rec = tp / (tp + fn) if tp + fn else 0.0
        f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0.0
        res["per_class"][name] = {"n": int(m.sum()), "recall": round(rec, 4), "precision": round(prec, 4), "f1": round(f1, 4)}
    present = [c for c in range(len(CLASSES)) if (y == c).any()]
    res["macro_f1_present_classes"] = round(float(np.mean([res["per_class"][CLASSES[c]]["f1"] for c in present])), 4)
    for s, name in [(0, "JMuBEN"), (1, "RoCoLe")]:
        m = src == s
        if m.any():
            res["per_source"][name] = {"n": int(m.sum()), "accuracy": round(float((pred[m] == y[m]).mean()), 4)}
    return res


def onnx_predict(path: str, x: np.ndarray, threads: int = 0) -> tuple[np.ndarray, float]:
    so = ort.SessionOptions()
    if threads:
        so.intra_op_num_threads = threads
    sess = ort.InferenceSession(path, so, providers=["CPUExecutionProvider"])
    name = sess.get_inputs()[0].name
    preds = []
    for i in range(0, len(x), 32):
        xb = norm(x[i : i + 32])
        if sess.get_inputs()[0].shape[0] == 1:
            preds += [int(sess.run(None, {name: xb[j : j + 1]})[0].argmax()) for j in range(len(xb))]
        else:
            preds += sess.run(None, {name: xb})[0].argmax(1).tolist()
    # latencia a 1 hilo, una foto, mediana de 30
    so1 = ort.SessionOptions()
    so1.intra_op_num_threads = 1
    s1 = ort.InferenceSession(path, so1, providers=["CPUExecutionProvider"])
    one = norm(x[:1])
    for _ in range(3):
        s1.run(None, {name: one})
    times = []
    for _ in range(30):
        t0 = time.perf_counter()
        s1.run(None, {name: one})
        times.append((time.perf_counter() - t0) * 1000)
    return np.array(preds), float(np.median(times))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--teacher", required=True)
    ap.add_argument("--student", default="mobilenetv3_large_100")
    ap.add_argument("--epochs", type=int, default=8)
    ap.add_argument("--batch", type=int, default=48)
    ap.add_argument("--lr", type=float, default=2e-3)
    ap.add_argument("--temp", type=float, default=3.0)
    ap.add_argument("--alpha", type=float, default=0.7, help="peso de KD; 1-alpha va a la etiqueta real")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    import timm
    from onnxruntime.quantization import CalibrationDataReader, QuantFormat, QuantType, quantize_static
    from onnxruntime.quantization.shape_inference import quant_pre_process

    torch.manual_seed(7)
    np.random.seed(7)
    work, out = Path(args.work), Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    data = {s: (np.load(work / f"{s}_x.npy", mmap_mode="r"), np.load(work / f"{s}_y.npy"), np.load(work / f"{s}_src.npy")) for s in ("train", "val", "test")}
    logits = {s: teacher_logits(args.teacher, data[s][0], work / f"teacher_{s}.npy") for s in data}

    device = "cuda" if torch.cuda.is_available() else "cpu"
    torch.set_num_threads(os.cpu_count() or 4)
    model = timm.create_model(args.student, pretrained=True, num_classes=len(CLASSES)).to(device)
    opt = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=0.02)
    xtr, ytr, _ = data["train"]
    ttr = torch.from_numpy(logits["train"])
    steps = math.ceil(len(ytr) / args.batch) * args.epochs
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=args.lr, total_steps=steps, pct_start=0.15)
    # balance simple: peso inverso a la frecuencia en la parte de etiqueta real
    freq = np.bincount(ytr, minlength=len(CLASSES)).astype(np.float32)
    cw = torch.tensor(np.where(freq > 0, freq.sum() / np.maximum(freq, 1) / (freq > 0).sum(), 0.0), dtype=torch.float32, device=device)

    best, best_state = -1.0, None
    log = []
    for epoch in range(args.epochs):
        model.train()
        perm = np.random.permutation(len(ytr))
        t0, tot = time.time(), 0.0
        for i in range(0, len(perm), args.batch):
            idx = np.sort(perm[i : i + args.batch])
            xb = to_input(np.asarray(xtr[idx]), True, device)
            yb = torch.from_numpy(ytr[idx]).to(device)
            tb = ttr[idx].to(device)
            s = model(xb)
            kd = F.kl_div(F.log_softmax(s / args.temp, -1), F.softmax(tb / args.temp, -1), reduction="batchmean") * args.temp**2
            ce = F.cross_entropy(s, yb, weight=cw)
            loss = args.alpha * kd + (1 - args.alpha) * ce
            opt.zero_grad()
            loss.backward()
            opt.step()
            sched.step()
            tot += float(loss) * len(idx)
        model.eval()
        xv, yv, _ = data["val"]
        preds = []
        with torch.inference_mode():
            for i in range(0, len(yv), 64):
                preds.append(model(to_input(np.asarray(xv[i : i + 64]), False, device)).argmax(1).cpu().numpy())
        acc = float((np.concatenate(preds) == yv).mean())
        log.append({"epoch": epoch + 1, "loss": tot / len(ytr), "val_acc": acc, "seconds": time.time() - t0})
        print(json.dumps(log[-1]), flush=True)
        if acc > best:
            best, best_state = acc, {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}

    model.load_state_dict(best_state)
    model.eval().cpu()
    fp32 = out / f"{args.student}-fp32.onnx"
    torch.onnx.export(model, torch.randn(1, 3, 224, 224), fp32, input_names=["input"], output_names=["logits"],
                      dynamic_axes={"input": {0: "n"}, "logits": {0: "n"}}, opset_version=17, dynamo=False)
    pre = out / "pre.onnx"
    quant_pre_process(str(fp32), str(pre))

    class Reader(CalibrationDataReader):
        def __init__(self, x: np.ndarray):
            self.items = iter([{"input": norm(x[i : i + 1])} for i in range(0, min(len(x), 300))])

        def get_next(self):
            return next(self.items, None)

    xv = np.asarray(data["val"][0])
    order = np.random.permutation(len(xv))
    int8 = out / f"{args.student}-int8.onnx"
    quantize_static(str(pre), str(int8), Reader(xv[order]), quant_format=QuantFormat.QDQ,
                    activation_type=QuantType.QUInt8, weight_type=QuantType.QInt8, per_channel=True)
    pre.unlink(missing_ok=True)

    xt, yt, st = np.asarray(data["test"][0]), data["test"][1], data["test"][2]
    tpred = logits["test"].argmax(1)
    _, t_ms = onnx_predict(args.teacher, xt[:40])
    metrics = {
        "teacher": {"file": Path(args.teacher).name, "bytes": os.path.getsize(args.teacher), "latency_ms_1thread_box": round(t_ms, 1),
                    **report(tpred, yt, st, tpred)},
        "train_log": log,
        "args": vars(args),
        "dataset_sizes": {s: int(len(data[s][1])) for s in data},
    }
    for tag, path in (("student_fp32", fp32), ("student_int8", int8)):
        p, ms = onnx_predict(str(path), xt)
        metrics[tag] = {"file": path.name, "bytes": os.path.getsize(path), "latency_ms_1thread_box": round(ms, 1), **report(p, yt, st, tpred)}
    (out / "metrics.json").write_text(json.dumps(metrics, indent=2, ensure_ascii=False))
    print(json.dumps({k: {kk: v[kk] for kk in ("bytes", "accuracy", "agreement_with_teacher", "latency_ms_1thread_box")} for k, v in metrics.items() if isinstance(v, dict) and "bytes" in v}, indent=2))


if __name__ == "__main__":
    main()
