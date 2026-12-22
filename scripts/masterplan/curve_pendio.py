"""Curve di livello del pendio di Seccheto, dal terreno della scena di presentazione.

Legge lib/seccheto-hillside.json (griglia di 4 m, quote in decimetri) e scrive lib/pendio.json:
un tracciato SVG per ogni quota, ogni 2 m, nel riquadro della scena (x a destra, sud in basso).
Il terreno è quello adattato sotto il modello dello studio: indicativo, non un rilievo.
Uso: python scripts/masterplan/curve_pendio.py
"""
import json
from pathlib import Path

import cv2
import numpy as np

LIB = Path(__file__).resolve().parents[2] / "lib"
SCALE = 6          # punti per cella dopo l'interpolazione
STEP = 2           # metri tra una curva e l'altra
X0, Z0, CELL = -280, -136, 4

heights = np.array(json.loads((LIB / "seccheto-hillside.json").read_text())["heights"], np.float32)
grid = heights.reshape(75, 141)[::-1] / 10      # riga 0 = nord
fine = cv2.resize(grid, None, fx=SCALE, fy=SCALE, interpolation=cv2.INTER_CUBIC)
fine = cv2.GaussianBlur(fine, (0, 0), SCALE * .9)
rows, cols = fine.shape


def pieces(line):
    """Spezza il contorno dove corre sul bordo del riquadro."""
    edge = (line[:, 0] <= 1) | (line[:, 1] <= 1) | (line[:, 0] >= cols - 2) | (line[:, 1] >= rows - 2)
    if not edge.any():
        return [(line, True)]
    start = int(np.argmax(edge))
    line, edge = np.roll(line, -start, 0), np.roll(edge, -start)
    cuts = np.flatnonzero(np.diff(edge.astype(int)))
    return [(p, False) for p in np.split(line, cuts + 1) if not ((p[:, 0] <= 1) | (p[:, 1] <= 1) | (p[:, 0] >= cols - 2) | (p[:, 1] >= rows - 2)).any()]


def smooth(line, closed, width=15):
    if len(line) < width * 2:
        return line
    pad = np.pad(line, ((width // 2,) * 2, (0, 0)), "wrap" if closed else "edge")
    kernel = np.ones(width) / width
    return np.stack([np.convolve(pad[:, i], kernel, "valid") for i in (0, 1)], 1)


def curve(line):
    """Quadratiche tra i punti medi: i vertici diventano punti di controllo e la linea resta morbida."""
    out = "M{:.0f} {:.0f}".format(*line[0])
    for here, after in zip(line[1:-1], line[2:]):
        out += "Q{:.0f} {:.0f} {:.0f} {:.0f}".format(*here, *(here + after) / 2)
    return out + "L{:.0f} {:.0f}".format(*line[-1])


curves = []
for level in range(int(np.ceil(fine.min() / STEP)) * STEP, int(fine.max()) + 1, STEP):
    found, _ = cv2.findContours((fine > level).astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    path = ""
    for contour in found:
        for line, closed in pieces(contour[:, 0].astype(float)):
            if len(line) < 40:
                continue
            line = smooth(line, closed)
            line = cv2.approxPolyDP(line.astype(np.float32)[:, None], .8, closed)[:, 0] / SCALE * CELL
            path += curve(np.vstack([line, line[:1]]) if closed else line)
    if path:
        curves.append({"level": level, "d": path})

place = lambda x, z: [x - X0, z - Z0]
result = {"width": 560, "height": 296, "step": STEP, "homes": {"D": place(-11, 31), "E": place(11.2, 30.4)}, "curves": curves}
(LIB / "pendio.json").write_text(json.dumps(result, separators=(",", ":")) + "\n")
print(len(curves), "curve,", (LIB / "pendio.json").stat().st_size, "byte")
