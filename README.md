# Anime Fight Factory — Studio Kling 4.5 (TikTok & YouTube)

Usine complète de production de combats d'anime (suites manga non animées, crossovers inter-animés, What-If et personnages originaux) optimisée pour **Kling 4.5 Preview sur Higgsfield**.

## Contenu du Workspace
- `docs/index.html` — **App Web interactive « La Fabrique »** (fonctionne directement en local en ouvrant le fichier dans un navigateur **et** déployable gratuitement sur **GitHub Pages** depuis le dossier `/docs` pour un accès mobile).
- `branding/` — Photo de profil Goku + Luffy + Ichigo (`avatar-trio-goku-luffy-ichigo.jpg`) et guide de lancement TikTok/YouTube (`tiktok-launch-guide.md`).
- `planches/` — Visuels de départ pour l'épisode pilote #01 (`ep01-moro-planche-16x9.jpg` & `ep01-moro-keyframe-16x9.jpg`).
- `prompts/` — Prompts Kling 4.5 prêts à générer + packs de publication TikTok/YouTube (`ep01-goku-ui-vegeta-ue-vs-moro.md`).
- `scans/` — Dépose ici tes planches de scans manga (*Hisoka vs Chrollo*, *Moro*, *Black Frieza*...) pour les assembler sans hallucination.
- `scripts/postprocess-kling.ps1` — Script FFmpeg PowerShell qui coupe les `0,55 s` de la planche de départ, encadre en `9:16` TikTok avec `@TonHandle` et normalise le son.
- `scripts/build_planche.py` — Utilitaire Python optionnel d'assemblage de planches (sinon utilise directement l'onglet **Studio Planche** dans `docs/index.html` sans rien installer !).
- `.agents/skills/anime-fight-factory/SKILL.md` — Skill Antigravity du workspace (complète le skill global `kling-45-anime-director`).

## Déploiement gratuit sur GitHub Pages (`github.io`)
1. Crée un dépôt GitHub (ex. `anime-fight-factory`) et pousse ce dossier dessus.
2. Dans GitHub : **Settings -> Pages -> Build and deployment -> Deploy from a branch -> `main` -> `/docs`**.
3. En 60 secondes, ta Fabrique est accessible en ligne sur `https://<ton-pseudo>.github.io/anime-fight-factory/` depuis ton PC et ton téléphone !
