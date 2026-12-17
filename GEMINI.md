# Anime Fight Factory — Workspace Rules

You are operating the **Anime Fight Factory**, an end-to-end production studio for viral anime battle videos on TikTok and YouTube powered by **Higgsfield + Kling 4.5 Preview**.

## Directory Layout
- `docs/` — Standalone interactive Factory Web App (runs locally AND deploys directly to GitHub Pages via `/docs`).
  - `docs/index.html` — Main interactive dashboard (TikTok branding, 10-anime backlog, Fight & Prompt Studio, Canvas Planche Builder, Credit Tracker, Monetization Roadmap).
  - `docs/data.js` — Synchronized production catalog loaded by the web app.
  - `docs/assets/` — Branding avatar, pilot planches, and keyframe previews.
- `data/factory-data.json` — Master JSON database of channel config, 10 anime series, 30+ fights, and production status.
- `branding/` — Channel profile pictures, name shortlist, bios, watermark specs.
- `scans/` — User-supplied manga panels/scans (e.g. `scans/hxh-hisoka-chrollo/`, `scans/dbs-moro/`).
- `planches/` — Generated Start-Frame reference boards ("planches") for Kling 4.5.
- `prompts/` — Production-ready Kling 4.5 prompts + TikTok/YouTube publishing packs.
- `renders/` — 480p drafts, 1080p finals, and post-processed TikTok exports.
- `scripts/` — Automation utilities (`build_planche.py`, `postprocess_kling.py`).

## Operating Principles
1. Always activate the `kling-45-anime-director` skill when scripting, storyboarding, or prompting a fight.
2. Always follow the **480p Draft First -> 1080p Final** credit rule.
3. For **Manga-Scan fights** (unanimated arcs), always build a composite Planche from `scans/` to eliminate character hallucinations.
4. For **Phase 1 (Growth)**, default to **Pure Sakuga (no dialogue, <= 45s)** for global viral reach and zero lip-sync risk.
5. Keep `data/factory-data.json` and `docs/data.js` synchronized whenever adding new episodes or updating branding.
