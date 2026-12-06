"""Cuantiza SOLO los pesos (int8 por canal) de un ONNX fp32 y lo evalúa.

El int8 estático completo (pesos + activaciones) le bajó ~6 puntos al MobileNetV3 (hard-swish y
bloques SE se cuantizan mal). Guardar solo los pesos en int8 deja el archivo casi igual de chico y
la cuenta se hace en float, así que la exactitud queda casi igual a fp32.

Uso: python weight_only_int8.py --fp32 out/x-fp32.onnx --work work --out out/x-w8.onnx --teacher-logits work/teacher_test.npy
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

import numpy as np
import onnx
from onnx import helper, numpy_helper

from distill import onnx_predict, report


def quantize_weights(src: str, dst: str, min_elems: int = 1024) -> dict:
    model = onnx.load(src)
    g = model.graph
    inits = {i.name: i for i in g.initializer}
    consumers: dict[str, list] = {}
    for n in g.node:
        for inp in n.input:
            consumers.setdefault(inp, []).append(n)
    done = 0
    for name, init in list(inits.items()):
        users = consumers.get(name, [])
        if not users or any(u.op_type not in ("Conv", "Gemm", "MatMul") for u in users):
            continue
        w = numpy_helper.to_array(init).astype(np.float32)
        if w.size < min_elems or w.ndim < 2:
            continue
        # Gemm de timm usa transB=1 -> canal de salida en eje 0; Conv también en eje 0.
        axis = 0
        if any(u.op_type == "MatMul" for u in users):
            axis = w.ndim - 1
        reduce_axes = tuple(i for i in range(w.ndim) if i != axis)
        scale = np.abs(w).max(axis=reduce_axes) / 127.0
        scale[scale == 0] = 1e-8
        shape = [1] * w.ndim
        shape[axis] = -1
        q = np.clip(np.round(w / scale.reshape(shape)), -127, 127).astype(np.int8)
        g.initializer.remove(init)
        g.initializer.extend([
            numpy_helper.from_array(q, name + "_q"),
            numpy_helper.from_array(scale.astype(np.float32), name + "_scale"),
            numpy_helper.from_array(np.zeros_like(scale, dtype=np.int8), name + "_zp"),
        ])
        g.node.insert(0, helper.make_node("DequantizeLinear", [name + "_q", name + "_scale", name + "_zp"], [name], axis=axis))
        done += 1
    onnx.checker.check_model(model)
    onnx.save(model, dst)
    return {"quantized_tensors": done}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--fp32", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--metrics", required=True, help="metrics.json de distill.py; se le agrega la entrada student_w8")
    args = ap.parse_args()
    info = quantize_weights(args.fp32, args.out)
    work = Path(args.work)
    xt = np.load(work / "test_x.npy")
    yt = np.load(work / "test_y.npy")
    st = np.load(work / "test_src.npy")
    tpred = np.load(work / "teacher_test.npy").argmax(1)
    pred, ms = onnx_predict(args.out, xt)
    fp_pred, _ = onnx_predict(args.fp32, xt)
    metrics = json.loads(Path(args.metrics).read_text())
    metrics["student_w8"] = {
        "file": Path(args.out).name,
        "bytes": os.path.getsize(args.out),
        "latency_ms_1thread_box": round(ms, 1),
        "agreement_with_fp32_student": float((pred == fp_pred).mean()),
        **info,
        **report(pred, yt, st, tpred),
    }
    Path(args.metrics).write_text(json.dumps(metrics, indent=2, ensure_ascii=False))
    m = metrics["student_w8"]
    print(json.dumps({k: m[k] for k in ("bytes", "accuracy", "agreement_with_teacher", "agreement_with_fp32_student", "latency_ms_1thread_box", "quantized_tensors")}, indent=2))


if __name__ == "__main__":
    main()
