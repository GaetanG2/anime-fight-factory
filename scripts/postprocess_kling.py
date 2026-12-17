#!/usr/bin/env python3
"""
Anime Fight Factory — Kling 4.5 Post-Processing Utility (FFmpeg)
1. Trims the 0.55s Start-Frame Planche freeze cleanly.
2. Optionally formats 16:9 sakuga into viral 9:16 TikTok letterbox with @Handle header + subtle watermark
   (matching the @HalfwayAnimated viral presentation style).
3. Normalizes loudness for TikTok / YouTube Shorts.
"""

import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def run_postprocess(inp: Path, out: Path, trim_start: float, fmt: str, handle: str, loudnorm: bool):
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("ERROR: ffmpeg not found on PATH. Install ffmpeg (e.g. 'winget install Gyan.FFmpeg') to run auto post-processing.", file=sys.stderr)
        sys.exit(1)

    safe_handle = handle.replace(":", "\\:").replace("'", "")
    vf_parts = []

    if fmt == "tiktok-letterbox":
        # Scale 16:9 clip to 1080px wide, center inside 1080x1920 black frame, add top @Handle + subtle watermark
        vf_parts.append("scale=1080:-2:flags=lanczos")
        vf_parts.append("pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black")
        if safe_handle:
            vf_parts.append(
                f"drawtext=text='{safe_handle}':fontcolor=white:fontsize=50:x=(w-text_w)/2:y=290"
            )
            vf_parts.append(
                f"drawtext=text='{safe_handle}':fontcolor=white@0.28:fontsize=30:x=48:y=720"
            )
    elif fmt == "tiktok-blur":
        # Square/widescreen centered over blurred background fill (Afro Luffy vs Foxy style)
        filter_complex = (
            "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=25:5[bg];"
            "[0:v]scale=1080:-2:flags=lanczos[fg];"
            "[bg][fg]overlay=(W-w)/2:(H-h)/2"
        )
        if safe_handle:
            filter_complex += f",drawtext=text='{safe_handle}':fontcolor=white@0.45:fontsize=36:x=(w-text_w)/2:y=160"
        out.parent.mkdir(parents=True, exist_ok=True)
        cmd = [ffmpeg, "-y"]
        if trim_start > 0:
            cmd += ["-ss", f"{trim_start:.2f}"]
        cmd += ["-i", str(inp), "-filter_complex", filter_complex]
        if loudnorm:
            cmd += ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11"]
        cmd += ["-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)]
        subprocess.run(cmd, check=True)
        print(f"Exported: {out}")
        return
    else:
        # Native aspect ratio with subtle watermark
        if safe_handle:
            vf_parts.append(f"drawtext=text='{safe_handle}':fontcolor=white@0.35:fontsize=28:x=36:y=36")

    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = [ffmpeg, "-y"]
    if trim_start > 0:
        cmd += ["-ss", f"{trim_start:.2f}"]
    cmd += ["-i", str(inp)]
    if vf_parts:
        cmd += ["-vf", ",".join(vf_parts)]
    if loudnorm:
        cmd += ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11"]
    cmd += ["-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)
    print(f"Exported: {out}")


def main():
    parser = argparse.ArgumentParser(description="Post-process Kling 4.5 anime fight renders for TikTok & YouTube.")
    parser.add_argument("--input", required=True, help="Raw Kling 4.5 MP4 path.")
    parser.add_argument("--output", required=True, help="Output ready-to-post MP4 path.")
    parser.add_argument("--trim-start", type=float, default=0.55, help="Seconds to trim from start (0.55 for Planche mode, 0 for Direct Start Frame).")
    parser.add_argument("--format", choices=["tiktok-letterbox", "tiktok-blur", "native"], default="tiktok-letterbox")
    parser.add_argument("--handle", default="@KanonClash", help="Channel handle overlay / subtle watermark.")
    parser.add_argument("--no-loudnorm", action="store_true", help="Disable -14 LUFS loudness normalization.")
    args = parser.parse_args()
    run_postprocess(Path(args.input), Path(args.output), args.trim_start, args.format, args.handle, not args.no_loudnorm)


if __name__ == "__main__":
    main()
