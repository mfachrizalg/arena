"""Crop brand and image assets from the 2x design PNGs at the repo root.

Boxes are (x0, y0, x1, y1) in original pixels; CSS px = original / 2.
Needs Pillow and numpy. Run from the repo root: python3 scripts/crop-assets.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent


def load(n):
    return Image.open(ROOT / f"Design1.{n}.png").convert("RGB")


def save(im, rel, **kw):
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, **kw)


def unblend(im, bg, fg):
    """Colour-to-alpha: alpha and colour such that compositing over bg reproduces im."""
    o = np.asarray(im, dtype=np.float64)
    b = np.array(bg, dtype=np.float64)
    d = np.array(fg, dtype=np.float64) - b
    ratio = np.where(d != 0, (o - b) / np.where(d != 0, d, 1.0), -1.0)
    a = np.clip(ratio.max(axis=2), 0.0, 1.0)
    c = b + (o - b) / np.maximum(a, 1e-9)[..., None]
    c = np.where(a[..., None] > 0, np.clip(c, 0, 255), 0.0)
    return Image.fromarray(np.dstack([c, a * 255]).round().astype(np.uint8))


def gblur(a, sigma):
    """Gaussian blur via FFT, zero-padded by 3 sigma so nothing wraps around."""
    h, w = a.shape
    pad = int(3 * sigma)
    H, W = h + 2 * pad, w + 2 * pad
    fy = np.fft.fftfreq(H)[:, None]
    fx = np.fft.rfftfreq(W)[None, :]
    kernel = np.exp(-2 * np.pi**2 * sigma**2 * (fx**2 + fy**2))
    return np.fft.irfft2(np.fft.rfft2(a, s=(H, W)) * kernel, s=(H, W))[:h, :w]


def fill_blur(rgb, unknown, sigma=60):
    # no cv2 installed: normalised blur of the known pixels stands in for inpainting
    known = 1.0 - unknown

    def normalised(s):
        norm = gblur(known, s)
        fill = np.stack([gblur(rgb[..., c] * known, s) for c in range(3)], axis=-1)
        return fill / np.maximum(norm, 1e-6)[..., None], norm

    far, _ = normalised(sigma)
    near, n_near = normalised(15)  # short scale near the edges so the fill continues them
    w = np.clip(n_near / 0.3, 0.0, 1.0)[..., None]
    return w * near + (1 - w) * far


def main():
    d11, d12, d13 = load(1), load(2), load(3)

    # brand: colour logo un-blended from #F8FAFC, white logo from #000D27
    save(unblend(d13.crop((160, 24, 412, 152)), (248, 250, 252), (0, 0, 0)), "public/brand/logo.png")
    save(unblend(d13.crop((160, 1892, 412, 2020)), (0, 13, 39), (255, 255, 255)), "public/brand/logo-white.png")
    # display applies rounded-full in CSS, so these stay plain crops
    save(d13.crop((160, 2398, 440, 2494)), "public/brand/alpk3.png")
    save(d13.crop((513, 2398, 608, 2494)), "public/brand/iso-9001.png")
    save(d13.crop((625, 2398, 720, 2494)), "public/brand/iso-45001.png")

    save(d12.crop((1740, 386, 2718, 1102)), "public/images/pelatihan.jpg", quality=82)

    # wizard panel: text rows 455-710 filled from the x=880 pixel of each row (x 190-900)
    panel = np.asarray(d13.crop((162, 396, 916, 1456))).copy()
    for y in range(455, 711):
        panel[y - 396, 28:739] = panel[y - 396, 718].copy()
    save(Image.fromarray(panel), "public/images/pendaftaran-panel.jpg", quality=82)

    # hero: remove the text rects (absolute px), grown 4 px, and fade the fill out beyond them
    hero_box = (0, 160, 2880, 1300)
    full = Image.new("L", d11.size, 0)
    draw = ImageDraw.Draw(full)
    draw.rectangle((150, 645, 1554, 889), fill=255)  # (150,645)-(1555,890)
    draw.rectangle((150, 722, 189, 879), fill=255)  # bar, inside the rect above
    dil = full.crop(hero_box).filter(ImageFilter.MaxFilter(9))  # 4 px dilation
    # alpha is 1 over the dilated rect (146..1558, 641..893 absolute) and fades out beyond it
    ys, xs = np.mgrid[hero_box[1] : hero_box[3], hero_box[0] : hero_box[2]]
    dx = np.maximum(np.maximum(146 - xs, xs - 1558), 0)
    dy = np.maximum(np.maximum(641 - ys, ys - 893), 0)
    alpha = np.exp(-((np.hypot(dx, dy) / 25.0) ** 2))[..., None]
    rgb = np.asarray(d11.crop(hero_box), dtype=np.float64)
    fill = fill_blur(rgb, np.asarray(dil, dtype=np.float64) / 255)
    hero = Image.fromarray(np.clip(rgb * (1 - alpha) + fill * alpha + 0.5, 0, 255).astype(np.uint8))
    save(hero, "public/images/hero-pelatihan.jpg", quality=80)

    # default OG: centre-crop the hero to 1200:630, then resize
    w = round(hero.height * 1200 / 630)
    x0 = (hero.width - w) // 2
    og = hero.crop((x0, 0, x0 + w, hero.height)).resize((1200, 630), Image.Resampling.LANCZOS)
    save(og, "src/app/opengraph-image.jpg", quality=85)


if __name__ == "__main__":
    main()
