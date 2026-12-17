#!/usr/bin/env python3
"""
Anime Fight Factory — Kling 4.5 Start-Frame Planche Builder
Assembles 1 to 3 character sheets / manga scans (left column) + 1 arena image (right column)
into a clean composite Start-Frame PNG matching Kling 4.5's exact aspect ratio (16:9 or 9:16).
"""

import argparse
from pathlib import Path
from PIL import Image, ImageOps


def fit_cover(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    """Resize and center-crop an image cleanly without distortion."""
    return ImageOps.fit(img.convert("RGB"), (target_w, target_h), method=Image.Resampling.LANCZOS)


def fit_contain_pad(img: Image.Image, target_w: int, target_h: int, bg=(18, 20, 28)) -> Image.Image:
    """Preserve full manga scan / character silhouette with clean dark matte framing."""
    img = img.convert("RGB")
    contained = ImageOps.contain(img, (target_w, target_h), method=Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (target_w, target_h), bg)
    x = (target_w - contained.width) // 2
    y = (target_h - contained.height) // 2
    canvas.paste(contained, (x, y))
    return canvas


def build_planche(fighter_paths: list[Path], arena_path: Path, ratio: str, fit_mode: str, out_path: Path):
    if ratio == "16:9":
        W, H = 1920, 1080
        left_w = int(W * 0.38)
        right_w = W - left_w
        gap = 8
        canvas = Image.new("RGB", (W, H), (14, 16, 22))

        n = len(fighter_paths)
        slot_h = (H - gap * (n - 1)) // n
        for idx, fpath in enumerate(fighter_paths):
            im = Image.open(fpath)
            panel = fit_cover(im, left_w, slot_h) if fit_mode == "cover" else fit_contain_pad(im, left_w, slot_h)
            canvas.paste(panel, (0, idx * (slot_h + gap)))

        arena_im = Image.open(arena_path)
        arena_panel = fit_cover(arena_im, right_w - gap, H)
        canvas.paste(arena_panel, (left_w + gap, 0))
    else:
        # 9:16 vertical: top row fighters (36% height), bottom 64% arena
        W, H = 1080, 1920
        top_h = int(H * 0.36)
        bot_h = H - top_h
        gap = 8
        canvas = Image.new("RGB", (W, H), (14, 16, 22))

        n = len(fighter_paths)
        slot_w = (W - gap * (n - 1)) // n
        for idx, fpath in enumerate(fighter_paths):
            im = Image.open(fpath)
            panel = fit_cover(im, slot_w, top_h) if fit_mode == "cover" else fit_contain_pad(im, slot_w, top_h)
            canvas.paste(panel, (idx * (slot_w + gap), 0))

        arena_im = Image.open(arena_path)
        arena_panel = fit_cover(arena_im, W, bot_h - gap)
        canvas.paste(arena_panel, (0, top_h + gap))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, format="PNG", optimize=True)
    print(f"Planche saved: {out_path} ({W}x{H}, {len(fighter_paths)} fighter slots + arena)")


def main():
    parser = argparse.ArgumentParser(description="Build a Kling 4.5 Start-Frame Planche from character sheets or manga scans.")
    parser.add_argument("--fighters", nargs="+", required=True, help="1 to 3 fighter/manga panel image paths (top to bottom).")
    parser.add_argument("--arena", required=True, help="Arena / environment image path.")
    parser.add_argument("--ratio", choices=["16:9", "9:16"], default="16:9", help="Output aspect ratio matching Kling 4.5 setting.")
    parser.add_argument("--fit", choices=["cover", "contain"], default="cover", help="'cover' fills panels cleanly; 'contain' preserves full manga scan margins.")
    parser.add_argument("--out", required=True, help="Output PNG path.")
    args = parser.parse_args()

    fighter_paths = [Path(p) for p in args.fighters[:3]]
    arena_path = Path(args.arena)
    out_path = Path(args.out)
    build_planche(fighter_paths, arena_path, args.ratio, args.fit, out_path)


if __name__ == "__main__":
    main()
