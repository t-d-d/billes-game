#!/usr/bin/env python3
"""Makes data/walls/*.webp from photographs that are CC0 (see data/LICENSES.md):
    python3 -I tools/surfaces.py brick_4_diff_1k.jpg PaintedPlaster017_1K-JPG_Color.jpg bark_brown_02_diff_2k.jpg data/walls
brick.webp keeps its colours. detail.webp holds three grey pictures in one: plaster in red, bark in green, and in blue how
far each brick stands out of its mortar. Each is 512 dots wide, with its slow changes of light taken out, so that it can be repeated."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

brick, plaster, bark, out = sys.argv[1:]
N = 512
os.makedirs(out, exist_ok=True)


def even(a, wide):
    """takes out what changes slowly, across the edges too"""
    n = a.shape[0]; f = np.fft.fftfreq(n); k = np.exp(-2 * (np.pi * wide) ** 2 * (f[:, None] ** 2 + f[None] ** 2))
    return a - np.stack([np.fft.ifft2(np.fft.fft2(a[..., i]) * k).real for i in range(a.shape[2])], -1) + a.mean((0, 1))


def load(f, box=None):
    im = Image.open(f).convert('RGB'); im = im.crop(box) if box else im
    return np.asarray(im.resize((N, N), Image.LANCZOS), 'f4')


def joined(a, m=48):
    """blends each edge into the opposite one"""
    for ax in (0, 1):
        a = np.moveaxis(a, ax, 0); k = np.linspace(0.5, 0, m)[:, None, None] ** 1.0; lo, hi = a[:m].copy(), a[-m:].copy()
        a[:m] = lo * (1 - k) + hi[::-1] * k; a[-m:] = hi * (1 - k[::-1]) + lo[::-1] * k[::-1]; a = np.moveaxis(a, 0, ax)
    return a


b = even(load(brick), 70)
# less green in the mortar, less orange in the bricks
g = b.mean(2, keepdims=True); mortar = np.clip((b[..., 1:2] / np.maximum(b[..., 0:1], 1) - 0.72) * 5, 0, 1); b = b * (1 - 0.6 * mortar) + g * [1.06, 1.0, 0.9] * 0.6 * mortar
Image.fromarray(np.uint8(np.clip(b, 0, 255))).save(os.path.join(out, 'brick.webp'), quality=80, method=6)
high = np.asarray(Image.fromarray(np.uint8((1 - mortar[..., 0]) * 255)).filter(ImageFilter.GaussianBlur(1.6)), 'f4')
im = Image.open(plaster); h = im.size[1]; p = joined(even(load(plaster, (0, 0, h, h)), 40)).mean(2); p = np.clip((p - p.mean()) / p.std() * 26 + 150, 0, 255)
t = even(load(bark), 60).mean(2); t = np.clip((t - t.mean()) / t.std() * 46 + 128, 0, 255)
Image.fromarray(np.uint8(np.stack([p, t, high], -1))).save(os.path.join(out, 'detail.webp'), quality=82, method=6)
print({f: os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)}, b.mean((0, 1)) / 255)
