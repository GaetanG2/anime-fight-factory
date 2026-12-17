---
name: anime-fight-factory
description: >-
  Manage the local Anime Fight Factory workspace: create new fight packs,
  assemble manga scans into Kling 4.5 Start-Frame Planches using build_planche.py,
  post-process Kling 4.5 clips with postprocess_kling.py, sync docs/data.js for
  the web dashboard and GitHub Pages, and track Higgsfield credit budgets.
---

# Anime Fight Factory Operations

Use this skill alongside `kling-45-anime-director` whenever operating on episodes inside this workspace.

## Workflows

### 1. Create a New Fight from Manga Scans (Anti-Hallucination Mode)
1. Place user scans/panels in `scans/<episode-slug>/` (`fighter_a.png`, `fighter_b.png`, optional `fighter_c.png`, `arena.png`).
2. Run the automated Planche builder:
   `python scripts/build_planche.py --fighters scans/<slug>/fighter_a.png scans/<slug>/fighter_b.png --arena scans/<slug>/arena.png --ratio 16:9 --out planches/<slug>-planche.png`
3. Generate the timed 45s Kling 4.5 prompt using `kling-45-anime-director` (Planche `0.5s` freeze mode) and save to `prompts/<slug>.md`.
4. Update `data/factory-data.json` and sync `docs/data.js`.

### 2. Post-Process a Rendered Kling 4.5 Video for TikTok / YouTube Shorts
After downloading the 1080p render from Higgsfield into `renders/raw/<slug>.mp4`:
- **If generated with a Planche (trim first 0.55s) + TikTok 9:16 letterbox with channel handle:**
  `python scripts/postprocess_kling.py --input renders/raw/<slug>.mp4 --output renders/ready/<slug>-tiktok.mp4 --trim-start 0.55 --format tiktok-letterbox --handle "@KanonClash"`
- **If generated in native 9:16 or for YouTube 16:9:**
  `python scripts/postprocess_kling.py --input renders/raw/<slug>.mp4 --output renders/ready/<slug>-yt.mp4 --trim-start 0.55 --format native --handle "@KanonClash"`

### 3. Deploy Dashboard to GitHub Pages (Mobile Companion)
Push this repository to GitHub and enable **Settings -> Pages -> Deploy from branch `main`, folder `/docs`**. The static web app in `docs/` requires zero backend hosting and lets the creator review fights and copy TikTok captions/hashtags on mobile.
