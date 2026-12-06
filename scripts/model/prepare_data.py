"""Prepara un subconjunto con licencia CC-BY-4.0 para destilar el modelo liviano.

Fuentes (Hugging Face, sin login):
- JMuBEN / JMuBEN2 (Jepkoech et al., 2021, CC-BY-4.0) vía Project-AgML/arabica_coffee_leaf_disease_classification
- RoCoLe (Parraga-Alava et al., 2019, CC-BY-4.0) vía Project-AgML/RoCoLe_disease_detection

JMuBEN trae copias aumentadas de la misma foto ("9(1447).jpg", "4(1447).jpg"...). Para que la
prueba no tenga casi-duplicados del entrenamiento se separa por el número entre paréntesis
(grupo), no por imagen. Es una aproximación: no está documentado por los autores.

Uso:
  python prepare_data.py --src DATA_DIR --out WORK_DIR
DATA_DIR debe tener jmuben/*.parquet y rocole/*.parquet (bajados de las URLs de arriba).
Salida: WORK_DIR/{train,val,test}_x.npy (uint8 N×224×224×3), *_y.npy (índice de clase, 7 clases
en el orden del ConvNeXt), *_src.npy (0=JMuBEN, 1=RoCoLe).
"""
from __future__ import annotations

import argparse
import glob
import hashlib
import io
import random
import re
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
from PIL import Image

CLASSES = ["Berry Blotch", "Cercospora Brown Eye Spot", "Healthy", "Leaf Miner", "Phoma", "Red Spider Mite", "Rust"]
JMUBEN_MAP = {0: 1, 1: 2, 2: 6, 3: 3, 4: 4}  # Cerscospora, Healthy, Leaf_rust, Miner, Phoma
ROCOLE_MAP = {0: 2, 1: 5, 2: 6, 3: 6, 4: 6, 5: 6}  # healthy, red_spider_mite, rust_level_1..4
CAPS = {"train": 1200, "val": 200, "test": 300}
SIZE = 224


def split_of(key: str) -> str:
    h = int(hashlib.sha1(key.encode()).hexdigest(), 16) % 100
    return "train" if h < 70 else "val" if h < 85 else "test"


def to_array(data: bytes) -> np.ndarray:
    with Image.open(io.BytesIO(data)) as img:
        img = img.convert("RGB")
        img.draft("RGB", (SIZE * 2, SIZE * 2))
        # Igual que la app (web/lib/model/run.ts): recorte central cuadrado y 224 px.
        w, h = img.size
        side = min(w, h)
        img = img.crop(((w - side) // 2, (h - side) // 2, (w - side) // 2 + side, (h - side) // 2 + side))
        return np.asarray(img.resize((SIZE, SIZE), Image.BILINEAR), dtype=np.uint8)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--seed", type=int, default=7)
    args = ap.parse_args()
    rng = random.Random(args.seed)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    # 1) índice JMuBEN: (archivo, row_group, fila, clase, split)
    index: dict[tuple[str, int], list[tuple[str, int, int]]] = {}
    for f in sorted(glob.glob(f"{args.src}/jmuben/*.parquet")):
        pf = pq.ParquetFile(f)
        for rg in range(pf.num_row_groups):
            t = pf.read_row_group(rg, columns=["image", "label"])
            paths = [x["path"] for x in t.column("image").to_pylist()]
            for row, (p, lab) in enumerate(zip(paths, t.column("label").to_pylist())):
                cls = JMUBEN_MAP[lab]
                m = re.search(r"\((\d+)\)", p)
                group = m.group(1) if m else p
                sp = split_of(f"j{cls}-{group}")
                index.setdefault((sp, cls), []).append((f, rg, row))

    wanted: dict[tuple[str, int, int], tuple[str, int]] = {}
    for (sp, cls), rows in index.items():
        rng.shuffle(rows)
        for r in rows[: CAPS[sp]]:
            wanted[r] = (sp, cls)

    buckets: dict[str, dict[str, list]] = {s: {"x": [], "y": [], "src": []} for s in CAPS}
    for f in sorted({k[0] for k in wanted}):
        pf = pq.ParquetFile(f)
        for rg in range(pf.num_row_groups):
            rows = [k for k in wanted if k[0] == f and k[1] == rg]
            if not rows:
                continue
            col = pf.read_row_group(rg, columns=["image"]).column("image")
            for k in rows:
                sp, cls = wanted[k]
                buckets[sp]["x"].append(to_array(col[k[2]].as_py()["bytes"]))
                buckets[sp]["y"].append(cls)
                buckets[sp]["src"].append(0)

    # 2) RoCoLe completo, separado por foto
    for f in sorted(glob.glob(f"{args.src}/rocole/*.parquet")):
        pf = pq.ParquetFile(f)
        for rg in range(pf.num_row_groups):
            t = pf.read_row_group(rg, columns=["image", "objects"])
            imgs = t.column("image")
            objs = t.column("objects").to_pylist()
            for row in range(len(t)):
                cats = objs[row]["categories"]
                if not cats:
                    continue
                cls = ROCOLE_MAP[cats[0]]
                info = imgs[row].as_py()
                sp = split_of(f"r-{Path(f).name}-{rg}-{row}-{info.get('path')}")
                buckets[sp]["x"].append(to_array(info["bytes"]))
                buckets[sp]["y"].append(cls)
                buckets[sp]["src"].append(1)

    for sp, b in buckets.items():
        x = np.stack(b["x"])
        y = np.array(b["y"], dtype=np.int64)
        np.save(out / f"{sp}_x.npy", x)
        np.save(out / f"{sp}_y.npy", y)
        np.save(out / f"{sp}_src.npy", np.array(b["src"], dtype=np.int8))
        counts = {CLASSES[c]: int((y == c).sum()) for c in range(len(CLASSES))}
        print(sp, len(y), counts)


if __name__ == "__main__":
    main()
