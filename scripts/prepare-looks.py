"""
Prepare the brand's HD look cut-outs for the image pipeline.

  python scripts/prepare-looks.py        (npm run images:prepare)

Reads   assets/source/look-0N-<id>.png          (HD masters, outside public/
        so they are never deployed; already cut out: no
        background removal happens here)
Writes  assets/looks/look-0N-<id>.png           (trimmed, small even margin)
        assets/looks/metrics.json               (figure measurements used by
                                                 scripts/images.mjs to match
                                                 scale, feet line and shadow)

Per image:
  1. Haze clean-up: near-invisible leftover background (alpha ≤ a few
     units, specks and haze) more than HAZE_GAP px away from the solid figure
     is cleared. Pixels on or near the figure are untouched, so the cut-out
     shape does not change.
  2. Optional fringe fix (FRINGE): recolours semi-transparent edge pixels
     only (alpha unchanged).
  3. Trim fully transparent margins, keeping an even margin of
     MARGIN × figure height on every side.
  4. Measure head top, feet line, stance centre and head centre.
"""
import glob
import json
import os
import re

import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = "assets/source"
OUT = "assets/looks"
MARGIN = 0.006  # of head-to-feet height, each side
HAZE_GAP = 6  # px from the solid (alpha > 8) figure
# Columns (fraction of source width) that contain the head, where a raised
# hand would otherwise be taken for the top of the head.
HEAD_COLUMNS = {"pixel": (0.0, 0.5)}
# Edge recolouring, only for images that show a fringe on their colour field:
# {"<id>": "light" | "dark"}
FRINGE = {"static": "light"}  # white studio backdrop showed on the black field

os.makedirs(OUT, exist_ok=True)
metrics = {}

for path in sorted(glob.glob(os.path.join(SRC, "look-0*.png"))):
    name = os.path.splitext(os.path.basename(path))[0]  # look-01-noise
    look = re.sub(r"^look-\d+-", "", name)
    img = np.array(Image.open(path).convert("RGBA"))
    a = img[..., 3]

    # 1 — haze clean-up
    solid = a > 8
    lab, _ = nd.label(solid, structure=np.ones((3, 3)))
    sizes = np.bincount(lab.ravel())
    sizes[0] = 0
    body = nd.binary_dilation(sizes[lab] > 2000, iterations=HAZE_GAP)
    haze = (a > 0) & ~body
    cleared = int(haze.sum())
    img[haze] = 0
    a = img[..., 3]

    # 2 — fringe (colour only, alpha untouched)
    if look in FRINGE:
        mode = FRINGE[look]
        rgb = img[..., :3].astype(np.float32)
        inner = nd.binary_erosion(a >= 250, iterations=1)
        # nearest solid figure colour for every pixel
        idx = nd.distance_transform_edt(~inner, return_distances=False, return_indices=True)
        near = rgb[idx[0], idx[1]]
        lum, near_lum = rgb.mean(axis=2), near.mean(axis=2)
        edge = (a > 0) & (a < 250)
        edge &= (lum > near_lum) if mode == "light" else (lum < near_lum)
        # those edge pixels take the colour of the figure next to them
        img[..., :3][edge] = np.clip(near[edge], 0, 255).astype(np.uint8)

    # 3 — trim with an even margin
    ys, xs = np.nonzero(a > 0)
    top, bottom, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    h0, w0 = a.shape
    c0, c1 = HEAD_COLUMNS.get(look, (0.0, 1.0))
    hc = slice(int(c0 * w0), int(c1 * w0))
    head_top = int(np.nonzero((a[:, hc] > 8).any(axis=1))[0].min())
    feet = int(np.nonzero((a > 8).any(axis=1))[0].max())
    fig_h = feet - head_top
    m = max(4, round(MARGIN * fig_h))
    canvas = np.zeros((bottom - top + 1 + 2 * m, right - left + 1 + 2 * m, 4), np.uint8)
    canvas[m : m + bottom - top + 1, m : m + right - left + 1] = img[top : bottom + 1, left : right + 1]
    Image.fromarray(canvas).save(os.path.join(OUT, name + ".png"), optimize=True)

    # 4 — measurements in the trimmed image (fractions of its size)
    ca = canvas[..., 3].astype(np.float64)
    H, W = ca.shape
    ht = head_top - top + m
    ft = feet - top + m
    # stance centre: midway between the outer edges of both feet (bottom 6%)
    band = (ca[ft - round(0.06 * fig_h) : ft + 1] > 128).any(axis=0)
    bx = np.nonzero(band)[0]
    feet_cx = (bx.min() + bx.max()) / 2
    hcol = slice(max(0, int(c0 * w0) - left + m), min(W, int(c1 * w0) - left + m))
    hb = ca[ht : ht + round(0.12 * fig_h), hcol]
    head_cx = (hb.sum(axis=0) * np.arange(hcol.start, hcol.start + hb.shape[1])).sum() / hb.sum()
    metrics[name] = {
        "width": W,
        "height": H,
        "headTop": round(ht / H, 5),
        "feet": round(ft / H, 5),
        "feetX": round(feet_cx / W, 5),
        "headX": round(head_cx / W, 5),
        "margin": m,
        "hazeCleared": cleared,
        "fringeFix": FRINGE.get(look),
    }
    print(f"ok {name}: {w0}x{h0} -> {W}x{H}, figure {fig_h}px, margin {m}px, haze px cleared {cleared}")

with open(os.path.join(OUT, "metrics.json"), "w") as f:
    json.dump(metrics, f, indent=2)
print(f"-> {OUT}/metrics.json")
