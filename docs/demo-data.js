// Données génériques 100 % publiques pour le Mode Démo (Visiteur)
// Aucune donnée privée, aucune vraie idée de chaîne ni script créateur n'est exposé ici.
window.FACTORY_DEMO_DATA = {
  "isDemo": true,
  "branding": {
    "selectedName": "StudioAnimeDemo",
    "selectedHandle": "@studioanimedemo",
    "tagline": "Template de démonstration — Usine de création de combats d'anime IA.",
    "bioEn": "Demo Anime Fight Factory ⚡\n2D Sakuga AI Templates 🔥\nMode Visiteur",
    "bioFr": "Démo La Fabrique Anime ⚡\nTemplates Sakuga 2D & Scans 🔥\nMode Visiteur",
    "avatarPath": "",
    "phase": "Mode Démo Visiteur (Templates génériques)",
    "targetFollowersPhase1": 10000,
    "currentFollowers": 2500,
    "checklist": {
      "accountCreated": true,
      "handleSet": true,
      "avatarUploaded": true,
      "bioConfigured": false,
      "aiLabelEnabled": true,
      "pilotPosted": false
    },
    "nameCandidates": [
      { "name": "StudioAnimeDemo", "handle": "@studioanimedemo", "lang": "Template #1", "status": "Exemple", "score": 96, "note": "Exemple générique pour découvrir le configurateur de marque." },
      { "name": "MangaMotionLab", "handle": "@mangamotionlab", "lang": "Template #2", "status": "Exemple", "score": 92, "note": "Exemple d'identité orientée animation de planches." },
      { "name": "SakugaForgeDemo", "handle": "@sakugaforgedemo", "lang": "Template #3", "status": "Exemple", "score": 89, "note": "Exemple orienté combats originaux." }
    ]
  },
  "credits": {
    "accountTier": "Démo Simulateur",
    "freeDrafts480pTotal": 2,
    "freeDrafts480pUsed": 0,
    "freeFinals1080pTotal": 1,
    "freeFinals1080pUsed": 0,
    "paidCreditsBalance": 660,
    "costPerSec480p": 4,
    "costPerSec1080p": 15,
    "promoCode": "DEMO"
  },
  "topAnimes": [
    { "id": "shonen-a", "name": "Template Shonen Action", "priority": "S+", "color": "#f59e0b", "hook": "Exemple de catégorie pour combats rapides à haute intensité" },
    { "id": "seinen-b", "name": "Template Duel Tactique", "priority": "S", "color": "#10b981", "hook": "Exemple d'adaptation fidèle de chapitres manga (scans)" },
    { "id": "crossover-c", "name": "Template Crossover", "priority": "S", "color": "#6366f1", "hook": "Exemple de duel hypothétique entre deux univers" },
    { "id": "oc-demo", "name": "Template Perso Original (OC)", "priority": "Custom", "color": "#14b8a6", "hook": "Exemple de combattants inventés de A à Z" }
  ],
  "studioPresets": {
    "demo-ep01": {
      "title": "Template #01 — Ronin Cyber vs Titan Mécanique (Mode Libre)",
      "mode": "libre",
      "style": "sakuga-2d",
      "audioMode": "pure-sakuga",
      "startMode": "planche",
      "ratio": "16:9",
      "duration": 15,
      "styleDetail": "qualité anime 2D sakuga moderne, trait d'encre noir net, cel-shading deux tons vibrant",
      "fighterA": "RONIN CYBER (fiche du haut) : manteau sombre déchiré, katana plasma bleu électrique, visière lumineuse, silhouette agile. Toujours à gauche.",
      "fighterB": "TITAN MÉCANIQUE (fiche du milieu) : colosse en armure noire mate, cœur réacteur ambre incandescent, poings hydrauliques. Toujours à droite.",
      "fighterC": "",
      "arena": "toit d'un gratte-ciel sous une pluie battante de nuit, néons brisés et éclairs d'orage.",
      "logic": "Le Ronin s'élance sur le toit glissant pour trancher le bras du Titan ; le Titan bloque et fracasse le béton d'une onde de choc ; le Ronin surcharge sa lame bleue et contre-attaque en éclair dans les airs.",
      "shots": "PLAN 1 (0,5-4 s) Hook immédiat : le Ronin fend la pluie en éclair bleu vers le Titan qui lève sa garde blindée.\nPLAN 2 (4-9 s) Impact titanesque : le poing du Titan pulvérise le toit en béton, gerbe de débris et impact frame noir et blanc.\nPLAN 3 (9-15 s) Le Ronin bondit sur les rochers en lévitation et déclenche une entaille plasma aveuglante."
    },
    "demo-ep02": {
      "title": "Template #02 — Duel d'Épéistes (Mode Scans Manga)",
      "mode": "scans",
      "style": "sakuga-2d",
      "audioMode": "pure-sakuga",
      "startMode": "planche",
      "ratio": "16:9",
      "duration": 15,
      "styleDetail": "fidèle aux traits encrés du manga original, ombres dynamiques et étincelles d'acier",
      "fighterA": "ÉPÉISTE DE L'OMBRE (fiche du haut — scan) : kimono sombre, sabre long, posture basse. Toujours à gauche.",
      "fighterB": "MAÎTRE DE LA FLAMME (fiche du milieu — scan) : cape rouge, lame incandescente, regard intense. Toujours à droite.",
      "fighterC": "",
      "arena": "pont en bois suspendu dans une forêt de bambous embrasée.",
      "logic": "Échange d'estocs ultra-rapide sur le pont -> les lames s'entrechoquent -> le pont cède sous la pression du clash final.",
      "shots": "PLAN 1 (0,5-5 s) Caméra rasante sur le pont : les deux lames s'entrechoquent dans une pluie d'étincelles.\nPLAN 2 (5-10 s) Série de parades supersoniques avec smear frames et tremblement de caméra.\nPLAN 3 (10-15 s) Clash final qui coupe le pont en deux dans un flash noir et blanc."
    }
  },
  "fights": [
    {
      "id": "demo-ep01",
      "title": "Template #01 — Ronin Cyber vs Titan Mécanique (Démo)",
      "animes": ["Template Shonen Action"],
      "mode": "libre",
      "style": "sakuga-2d",
      "phase": "Phase 1 (≤ 45s)",
      "status": "ready",
      "viralScore": 95,
      "duration": 15,
      "ratio": "16:9",
      "debateHook": "Exemple générique illustrant le workflow complet du Studio Prompt & de la Planche 0,5 s.",
      "tiktokCaption": "Demo 2D Sakuga Fight generated with La Fabrique ⚡🔥 #anime #sakuga #demo",
      "pinnedComment": "Exemple de commentaire épinglé conçu pour lancer le débat en commentaires 👇"
    },
    {
      "id": "demo-ep02",
      "title": "Template #02 — Duel d'Épéistes (Démo Mode Scans Manga)",
      "animes": ["Template Duel Tactique"],
      "mode": "scans",
      "style": "sakuga-2d",
      "phase": "Phase 1 (≤ 45s)",
      "status": "planned",
      "viralScore": 93,
      "duration": 15,
      "ratio": "16:9",
      "debateHook": "Exemple montrant comment importer 20+ planches d'un chapitre manga et sélectionner les scènes clés.",
      "tiktokCaption": "Manga panels brought to life in 2D Sakuga ⚔️🔥 #manga #anime #sakuga",
      "pinnedComment": "Quelle scène de manga aimerais-tu voir animée ensuite ? 👇"
    },
    {
      "id": "demo-ep03",
      "title": "Template #03 — Combat Original OC (Démo Style Futur 3D)",
      "animes": ["Template Perso Original (OC)"],
      "mode": "oc",
      "style": "signature-3d",
      "phase": "Option Future",
      "status": "template",
      "viralScore": 89,
      "duration": 15,
      "ratio": "9:16",
      "debateHook": "Exemple de mode Personnages Originaux + style signature 3D Cel-Shaded.",
      "tiktokCaption": "Original character anime duel built from scratch 🔥 #oc #aianime #demo",
      "pinnedComment": "Note ce style visuel sur 10 en commentaire 👇"
    }
  ]
};
