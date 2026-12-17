// La Fabrique Anime V2 — Engine with SHA-256 Login Gate, 5-Step Guided Flow & Multi-Chapter Scan Triage
const STORAGE_KEY = "anime_fight_factory_state_v2";
const SESSION_KEY = "anime_fight_factory_session_v2";
const AUTH_OVERRIDE_KEY = "anime_fight_factory_auth_override_v2";

// Pure-JS SHA-256 fallback (ensures login works on both file:// and https://)
function sha256Fallback(ascii) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  const maxWord = Math.pow(2, 32);
  let result = "";
  const words = [];
  const asciiBitLength = ascii.length * 8;
  let hash = sha256Fallback.h = sha256Fallback.h || [];
  const k = sha256Fallback.k = sha256Fallback.k || [];
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  hash = hash.slice(0, 8);
  ascii += "\x80";
  while ((ascii.length % 64) - 56) ascii += "\x00";
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      const temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

async function computeSha256Hex(str) {
  const utf8 = unescape(encodeURIComponent(str));
  if (window.crypto && window.crypto.subtle) {
    try {
      const buf = new TextEncoder().encode(str);
      const hashBuf = await crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("");
    } catch {
      return sha256Fallback(utf8);
    }
  }
  return sha256Fallback(utf8);
}

function getAuthUsers() {
  try {
    const ov = localStorage.getItem(AUTH_OVERRIDE_KEY);
    if (ov) {
      const parsed = JSON.parse(ov);
      if (parsed && Array.isArray(parsed.users) && parsed.users.length) return parsed.users;
    }
  } catch {}
  return (window.FACTORY_AUTH_DB && window.FACTORY_AUTH_DB.users) || [];
}

function unlockApp(user) {
  document.getElementById("loginGate").classList.add("hidden");
  document.getElementById("appShell").classList.remove("locked");
  document.getElementById("sideUser").textContent = user.username;
  document.getElementById("secNewUser").value = user.username;
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  document.getElementById("appShell").classList.add("locked");
  document.getElementById("loginGate").classList.remove("hidden");
  document.getElementById("loginPass").value = "";
  showToast("Déconnecté.");
}

function checkExistingSession() {
  const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!raw) return;
  try {
    const sess = JSON.parse(raw);
    const match = getAuthUsers().find(u => u.username === sess.username && u.sha256 === sess.sha256);
    if (match) unlockApp(match);
  } catch {}
}

document.getElementById("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const username = document.getElementById("loginUser").value.trim();
  const pass = document.getElementById("loginPass").value;
  const remember = document.getElementById("loginRemember").checked;
  const hash = await computeSha256Hex(`${username}:${pass}`);
  const match = getAuthUsers().find(u => u.username.toLowerCase() === username.toLowerCase() && u.sha256 === hash);
  const errEl = document.getElementById("loginError");
  if (!match) {
    errEl.classList.add("show");
    return;
  }
  errEl.classList.remove("show");
  const payload = JSON.stringify({ username: match.username, sha256: match.sha256 });
  if (remember) localStorage.setItem(SESSION_KEY, payload);
  else sessionStorage.setItem(SESSION_KEY, payload);
  unlockApp(match);
  showToast(`Bienvenue ${match.displayName || match.username} !`);
});

async function updateAuthCredentials() {
  const newUser = document.getElementById("secNewUser").value.trim();
  const newPass = document.getElementById("secNewPass").value;
  if (!newUser || newPass.length < 6) {
    return showToast("Identifiant requis + mot de passe d'au moins 6 caractères.");
  }
  const hash = await computeSha256Hex(`${newUser}:${newPass}`);
  const newDb = {
    version: 1,
    appName: "La Fabrique Anime",
    users: [{ username: newUser, displayName: `${newUser} (Créateur)`, role: "owner", sha256: hash }]
  };
  localStorage.setItem(AUTH_OVERRIDE_KEY, JSON.stringify(newDb));
  localStorage.setItem(SESSION_KEY, JSON.stringify({ username: newUser, sha256: hash }));
  document.getElementById("sideUser").textContent = newUser;

  const jsCode = `window.FACTORY_AUTH_DB = ${JSON.stringify(newDb, null, 2)};\n`;
  document.getElementById("secAuthCode").textContent = jsCode;
  document.getElementById("secAuthExportWrap").style.display = "block";
  document.getElementById("secNewPass").value = "";
  showToast("Nouvel identifiant appliqué localement ! Copie auth-db.js pour GitHub.");
}

// APP STATE
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(window.FACTORY_DEFAULT_DATA),
        ...parsed,
        branding: { ...window.FACTORY_DEFAULT_DATA.branding, ...(parsed.branding || {}) },
        credits: { ...window.FACTORY_DEFAULT_DATA.credits, ...(parsed.credits || {}) },
        activeFightId: parsed.activeFightId || "ep01-moro",
        wallet: parsed.wallet || { platform: "kling", remaining: 660 }
      };
    }
  } catch {}
  return {
    ...structuredClone(window.FACTORY_DEFAULT_DATA),
    activeFightId: "ep01-moro",
    wallet: { platform: "kling", remaining: 660 }
  };
}

let state = loadState();
let activeBioLang = "en";
let importedScans = []; // { id, chapter, pageNum, fileName, dataUrl, img, status: 'rejected'|'ai'|'kept', role, note, order }
let nextScanUid = 1;

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove("show"), 2400);
}

async function copyText(text, msg = "Copié !") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(msg);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(msg);
  }
}

// NAVIGATION
function switchTab(tabId) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn, .pipe-step").forEach(b => b.classList.remove("active"));
  const target = document.getElementById(`view-${tabId}`);
  if (target) target.classList.add("active");
  document.querySelectorAll(`[data-tab="${tabId}"]`).forEach(el => el.classList.add("active"));
  if (tabId === "scans") renderPlancheFromScans();
  if (tabId === "publish") renderPublish();
}

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// ÉTAPE 1 — BRANDING & TIKTOK
const CHECKLIST_ITEMS = [
  ["accountCreated", "Nouvelle chaîne TikTok dédiée créée"],
  ["handleSet", "Nom & @handle choisis et vérifiés libres sur TikTok"],
  ["avatarUploaded", "Photo de profil Goku + Luffy + Ichigo appliquée"],
  ["bioConfigured", "Bio optimisée copiée-collée (< 80 car.)"],
  ["aiLabelEnabled", "Mention « Contenu généré par IA » prévue"],
  ["pilotPosted", "1er combat test publié entre 18h et 21h avec commentaire épinglé"]
];

function renderBranding() {
  const b = state.branding;
  const followers = b.currentFollowers || 0;
  const pct = Math.min(100, Math.max(2, (followers / b.targetFollowersPhase1) * 100));

  document.getElementById("sidebarBrandName").textContent = b.selectedName;
  document.getElementById("sidebarBrandHandle").textContent = b.selectedHandle;
  document.getElementById("statFollowers").textContent = followers.toLocaleString("fr-FR");
  document.getElementById("inputFollowers").value = followers;
  document.getElementById("followersBar").style.width = `${pct}%`;
  document.getElementById("phaseBadge").textContent = followers >= 10000 ? "Phase 2 · Monétisation (> 1 min)" : "Phase 1 · Pur Sakuga (≤ 45s)";

  document.getElementById("previewName").textContent = b.selectedName;
  document.getElementById("previewHandle").textContent = b.selectedHandle;
  document.getElementById("previewFollowers").textContent = followers.toLocaleString("fr-FR");
  document.getElementById("previewBio").textContent = activeBioLang === "en" ? b.bioEn : b.bioFr;

  document.getElementById("nameTableBody").innerHTML = b.nameCandidates.map(c => {
    const active = c.name === b.selectedName;
    return `
      <tr style="${active ? "background:rgba(245,158,11,0.1);" : ""}">
        <td><strong>${c.name}</strong><div class="muted" style="font-size:0.74rem;">${c.note}</div></td>
        <td><code>${c.handle}</code></td>
        <td><span class="badge badge-amber">${c.score}</span></td>
        <td><button class="btn btn-sm ${active ? "btn-primary" : ""}" onclick="selectBrandName('${c.name}','${c.handle}')">${active ? "✓ Actif" : "Choisir"}</button></td>
      </tr>
    `;
  }).join("");

  document.getElementById("brandingChecklist").innerHTML = CHECKLIST_ITEMS.map(([k, label]) => `
    <label class="check-item">
      <input type="checkbox" ${b.checklist && b.checklist[k] ? "checked" : ""} onchange="toggleChecklist('${k}', this.checked)" />
      <span>${label}</span>
    </label>
  `).join("");
}

function selectBrandName(name, handle) {
  state.branding.selectedName = name;
  state.branding.selectedHandle = handle;
  saveState();
  renderBranding();
  renderPublish();
  showToast(`Chaîne active : ${name} (${handle})`);
}
function toggleBioLang(lang) { activeBioLang = lang; renderBranding(); }
function copyActiveBio() { copyText(activeBioLang === "en" ? state.branding.bioEn : state.branding.bioFr, "Bio TikTok copiée !"); }
function toggleChecklist(k, v) { state.branding.checklist = state.branding.checklist || {}; state.branding.checklist[k] = v; saveState(); }
function updateFollowers() {
  state.branding.currentFollowers = Math.max(0, parseInt(document.getElementById("inputFollowers").value, 10) || 0);
  saveState();
  renderBranding();
  showToast("Abonnés mis à jour !");
}

// ÉTAPE 2 — BACKLOG 10 ANIMÉS
function initAnimeFilters() {
  const filterAnime = document.getElementById("filterAnime");
  const newFightAnime = document.getElementById("newFightAnime");
  filterAnime.innerHTML = `<option value="all">Tous les animés (10 + OC)</option>` +
    state.topAnimes.map(a => `<option value="${a.name}">${a.name}</option>`).join("");
  newFightAnime.innerHTML = state.topAnimes.map(a => `<option value="${a.name}">${a.name}</option>`).join("");

  document.getElementById("animeChipsGrid").innerHTML = state.topAnimes.map(a => `
    <div style="padding:10px;border-radius:10px;background:var(--bg-card);border:1px solid var(--border);border-left:4px solid ${a.color};cursor:pointer;"
         onclick="document.getElementById('filterAnime').value='${a.name}';renderBacklog();">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${a.name}</strong><span class="badge">${a.priority}</span>
      </div>
      <div class="muted" style="font-size:0.75rem;margin-top:3px;">${a.hook}</div>
    </div>
  `).join("");
}

const MODE_LABELS = { scans: "📚 Scans Manga", libre: "🌌 Libre / Cross", oc: "🧬 Original (OC)" };

function getActiveFight() {
  return state.fights.find(f => f.id === state.activeFightId) || state.fights[0];
}

function renderBacklog() {
  const fa = document.getElementById("filterAnime").value;
  const fm = document.getElementById("filterMode").value;
  const list = state.fights.filter(f => (fa === "all" || f.animes.includes(fa)) && (fm === "all" || f.mode === fm));
  const active = getActiveFight();
  if (active) document.getElementById("sideActiveFight").textContent = active.title;

  document.getElementById("backlogGrid").innerHTML = list.map(f => {
    const isSel = f.id === state.activeFightId;
    return `
      <div class="fight-card ${isSel ? "selected-fight" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <h3 style="margin:0;font-size:0.98rem;">${f.title}</h3>
          <span class="badge badge-amber">🔥 ${f.viralScore}</span>
        </div>
        <div class="fight-meta">
          ${f.animes.map(a => `<span class="badge badge-violet">${a}</span>`).join("")}
          <span class="badge badge-cyan">${MODE_LABELS[f.mode] || f.mode}</span>
          <span class="badge">${f.phase}</span>
        </div>
        <p class="muted" style="font-size:0.82rem;">${f.debateHook}</p>
        <div class="btn-row" style="margin-top:auto;">
          <button class="btn btn-sm ${isSel ? "btn-primary" : "btn-violet"}" onclick="selectActiveFight('${f.id}')">${isSel ? "✓ Combat actif" : "🎯 Sélectionner"}</button>
          <button class="btn btn-sm" onclick="selectActiveFight('${f.id}', 'scans')">🧩 Trier ses Scans</button>
          <button class="btn btn-sm" onclick="selectActiveFight('${f.id}', 'studio')">🎬 Prompt</button>
        </div>
      </div>
    `;
  }).join("");
}

function selectActiveFight(id, goTab) {
  state.activeFightId = id;
  saveState();
  renderBacklog();
  const presets = window.FACTORY_DEFAULT_DATA.studioPresets;
  if (presets[id]) {
    document.getElementById("presetSelect").value = id;
    loadStudioPreset(id);
  } else {
    const f = getActiveFight();
    document.getElementById("presetSelect").value = "custom";
    loadStudioPreset("custom");
    if (f) {
      document.getElementById("stTitle").value = f.title;
      document.getElementById("stMode").value = f.mode;
      compilePrompt();
    }
  }
  renderPublish();
  showToast(`Combat actif : ${getActiveFight().title}`);
  if (goTab) switchTab(goTab);
}

function addNewFight() {
  const title = document.getElementById("newFightTitle").value.trim();
  if (!title) return showToast("Entre un titre de combat !");
  const anime = document.getElementById("newFightAnime").value;
  const mode = document.getElementById("newFightMode").value;
  const id = `fight-${Date.now()}`;
  state.fights.unshift({
    id, title, animes: [anime], mode, style: "sakuga-2d",
    phase: "Phase 1 (<=45s)", status: "ready", viralScore: 95, duration: 45, ratio: "16:9",
    debateHook: "Nouveau combat ajouté par le créateur.",
    tiktokCaption: `${title} 🔥⚡ Who wins? Comment below 👇 #animefights #sakuga #manga`,
    pinnedComment: `Qui gagne vraiment dans ${title} ? Dis-le en commentaire 👇`
  });
  document.getElementById("newFightTitle").value = "";
  selectActiveFight(id);
}

// ÉTAPE 3 — MULTI-CHAPTER SCAN IMPORTER & COLLABORATIVE AI TRIAGE
const ROLE_LABELS = {
  action: "⚡ Scène d'action clé",
  fighterA: "👤 Combattant A (Haut)",
  fighterB: "👤 Combattant B (Milieu)",
  fighterC: "🔥 Perso C / Forme (Bas)",
  arena: "🏔️ Arène / Décor (Droite)"
};

function handleChapterUpload(input) {
  const files = Array.from(input.files || []);
  if (!files.length) return;
  importScanFiles(files);
  input.value = "";
}

function importScanFiles(files) {
  const chapterName = document.getElementById("chapterLabelInput").value.trim() || "Chapitre 1";
  const sorted = files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  let loaded = 0;
  const existingInChapter = importedScans.filter(s => s.chapter === chapterName).length;

  sorted.forEach((file, idx) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        importedScans.push({
          id: nextScanUid++,
          chapter: chapterName,
          pageNum: existingInChapter + idx + 1,
          fileName: file.name,
          dataUrl: e.target.result,
          img,
          status: "rejected",
          role: "action",
          note: "",
          order: importedScans.length + 1
        });
        loaded++;
        if (loaded === sorted.length) {
          refreshChapterFilter();
          renderScanGallery();
          showToast(`${loaded} planches ajoutées dans "${chapterName}" !`);
          // Auto-increment default chapter label for next batch
          const m = chapterName.match(/^(.*?)(\d+)$/);
          if (m) document.getElementById("chapterLabelInput").value = `${m[1]}${parseInt(m[2], 10) + 1}`;
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

const dropzone = document.getElementById("chapterDropzone");
dropzone.addEventListener("dragover", e => { e.preventDefault(); dropzone.classList.add("dragover"); });
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone.addEventListener("drop", e => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  const files = Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith("image/"));
  if (files.length) importScanFiles(files);
});

function loadSamplePilotScans() {
  const demos = [
    { src: "assets/ep01-moro-planche-16x9.jpg", name: "Ch62_Planche_Persos.jpg", role: "fighterA", status: "kept", note: "Design MUI Goku / UE Vegeta / Moro" },
    { src: "assets/ep01-moro-keyframe-16x9.jpg", name: "Ch62_Clash_Canyon.jpg", role: "arena", status: "ai", note: "Ouverture clash dans le canyon" }
  ];
  demos.forEach((d, idx) => {
    const img = new Image();
    img.onload = () => {
      importedScans.push({
        id: nextScanUid++,
        chapter: "Démo Pilote",
        pageNum: idx + 1,
        fileName: d.name,
        dataUrl: d.src,
        img,
        status: d.status,
        role: d.role,
        note: d.note,
        order: importedScans.length + 1
      });
      refreshChapterFilter();
      renderScanGallery();
    };
    img.src = d.src;
  });
  showToast("Exemples visuels chargés !");
}

function clearAllScans() {
  importedScans = [];
  refreshChapterFilter();
  renderScanGallery();
  showToast("Galerie de scans vidée.");
}

function refreshChapterFilter() {
  const chapters = [...new Set(importedScans.map(s => s.chapter))];
  const sel = document.getElementById("scanChapterFilter");
  const prev = sel.value;
  sel.innerHTML = `<option value="all">Tous les chapitres (${chapters.length})</option>` +
    chapters.map(c => `<option value="${c}">${c}</option>`).join("");
  if (chapters.includes(prev)) sel.value = prev;
}

function renderScanGallery() {
  const cf = document.getElementById("scanChapterFilter").value;
  const sf = document.getElementById("scanStatusFilter").value;

  const kept = importedScans.filter(s => s.status === "kept");
  const ai = importedScans.filter(s => s.status === "ai");
  const rej = importedScans.filter(s => s.status === "rejected");

  document.getElementById("scanCountTotal").textContent = `${importedScans.length} pages importées`;
  document.getElementById("scanCountKept").textContent = `${kept.length} retenues`;
  document.getElementById("scanCountAI").textContent = `${ai.length} proposées IA`;
  document.getElementById("scanCountRejected").textContent = `${rej.length} écartées`;
  document.getElementById("sideKeptScans").textContent = kept.length;

  const filtered = importedScans.filter(s => (cf === "all" || s.chapter === cf) && (sf === "all" || s.status === sf));
  const grid = document.getElementById("scanGalleryGrid");

  if (!filtered.length) {
    grid.innerHTML = `<div class="muted" style="grid-column:1/-1;padding:18px;text-align:center;">Importe 1 à 3 chapitres de scans ci-dessus (ex. 20 à 60 pages) pour démarrer la sélection collaborative.</div>`;
  } else {
    grid.innerHTML = filtered.map(s => {
      const globalIdx = importedScans.indexOf(s) + 1;
      const statusText = s.status === "kept" ? "✅ Retenue" : s.status === "ai" ? "🤖 Proposée IA" : "Écartée";
      const pillClass = s.status === "kept" ? "pill-kept" : s.status === "ai" ? "pill-ai" : "pill-rejected";
      return `
        <div class="scan-card status-${s.status}">
          <div class="scan-thumb-wrap" onclick="openZoomModal(${s.id})">
            <img src="${s.dataUrl}" alt="${s.fileName}" />
            <span class="scan-page-tag">#${globalIdx} · ${s.chapter} p.${s.pageNum}</span>
            <span class="scan-status-pill ${pillClass}">${statusText}</span>
          </div>
          <div class="scan-body">
            <div style="font-size:0.72rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${s.fileName}">${s.fileName}</div>
            <div style="display:flex;gap:5px;">
              <button class="btn btn-sm ${s.status === "kept" ? "btn-primary" : ""}" style="flex:1;" onclick="setScanStatus(${s.id}, 'kept')">✅ Garder</button>
              <button class="btn btn-sm ${s.status === "rejected" ? "btn-danger" : ""}" onclick="setScanStatus(${s.id}, 'rejected')">✕</button>
            </div>
            <select onchange="setScanRole(${s.id}, this.value)">
              ${Object.entries(ROLE_LABELS).map(([k, v]) => `<option value="${k}" ${s.role === k ? "selected" : ""}>${v}</option>`).join("")}
            </select>
            <input type="text" value="${s.note.replace(/"/g, "&quot;")}" placeholder="Note scène / action..." onchange="setScanNote(${s.id}, this.value)" />
          </div>
        </div>
      `;
    }).join("");
  }

  renderValidatedTimeline();
  renderPlancheFromScans();
}

function setScanStatus(id, status) {
  const s = importedScans.find(x => x.id === id);
  if (!s) return;
  s.status = status;
  if (status === "kept") {
    const maxOrder = Math.max(0, ...importedScans.filter(x => x.status === "kept").map(x => x.order || 0));
    if (!s.order) s.order = maxOrder + 1;
  }
  renderScanGallery();
}

function setScanRole(id, role) {
  const s = importedScans.find(x => x.id === id);
  if (!s) return;
  s.role = role;
  if (s.status === "rejected") s.status = "kept";
  renderScanGallery();
}

function setScanNote(id, note) {
  const s = importedScans.find(x => x.id === id);
  if (s) s.note = note;
}

function acceptAllAIProposals() {
  let count = 0;
  importedScans.forEach(s => {
    if (s.status === "ai") { s.status = "kept"; count++; }
  });
  renderScanGallery();
  showToast(count ? `${count} planches proposées par l'IA validées !` : "Aucune proposition IA en attente.");
}

function renderValidatedTimeline() {
  const kept = importedScans.filter(s => s.status === "kept").sort((a, b) => (a.order || 0) - (b.order || 0));
  const wrap = document.getElementById("validatedTimeline");
  if (!kept.length) {
    wrap.innerHTML = `<div class="muted" style="padding:16px;">Aucune planche retenue. Clique sur <strong>✅ Garder</strong> sur les pages du combat ci-dessus.</div>`;
    return;
  }
  wrap.innerHTML = kept.map((s, idx) => `
    <div class="timeline-chip">
      <img src="${s.dataUrl}" alt="${s.fileName}" onclick="openZoomModal(${s.id})" style="cursor:zoom-in;" />
      <div style="font-size:0.74rem;font-weight:800;">Plan ${idx + 1} · ${s.chapter} p.${s.pageNum}</div>
      <div style="font-size:0.7rem;color:var(--accent);">${ROLE_LABELS[s.role]}</div>
      ${s.note ? `<div style="font-size:0.7rem;color:var(--text-muted);margin-top:2px;">${s.note}</div>` : ""}
      <div style="display:flex;gap:4px;margin-top:6px;">
        <button class="btn btn-sm" style="padding:3px 7px;" onclick="moveTimelineItem(${s.id}, -1)">◀</button>
        <button class="btn btn-sm" style="padding:3px 7px;" onclick="moveTimelineItem(${s.id}, 1)">▶</button>
        <button class="btn btn-sm btn-danger" style="padding:3px 7px;margin-left:auto;" onclick="setScanStatus(${s.id}, 'rejected')">✕</button>
      </div>
    </div>
  `).join("");
}

function moveTimelineItem(id, dir) {
  const kept = importedScans.filter(s => s.status === "kept").sort((a, b) => (a.order || 0) - (b.order || 0));
  const idx = kept.findIndex(s => s.id === id);
  const swapIdx = idx + dir;
  if (idx < 0 || swapIdx < 0 || swapIdx >= kept.length) return;
  kept.forEach((s, i) => { s.order = i + 1; });
  const tmp = kept[idx].order;
  kept[idx].order = kept[swapIdx].order;
  kept[swapIdx].order = tmp;
  renderValidatedTimeline();
}

function openZoomModal(id) {
  const s = importedScans.find(x => x.id === id);
  if (!s) return;
  document.getElementById("zoomTitle").textContent = `${s.chapter} — Page ${s.pageNum} (${s.fileName})`;
  document.getElementById("zoomImg").src = s.dataUrl;
  document.getElementById("zoomActions").innerHTML = `
    <button class="btn btn-primary" onclick="setScanStatus(${s.id}, 'kept');closeZoomModal();">✅ Garder cette planche</button>
    <button class="btn btn-danger" onclick="setScanStatus(${s.id}, 'rejected');closeZoomModal();">❌ Écarter</button>
  `;
  document.getElementById("scanZoomModal").classList.add("open");
}
function closeZoomModal() { document.getElementById("scanZoomModal").classList.remove("open"); }

function openAISelectionModal() { document.getElementById("aiSelectModal").classList.add("open"); }
function closeAISelectionModal() { document.getElementById("aiSelectModal").classList.remove("open"); }

function applyAISelectionJson() {
  try {
    const arr = JSON.parse(document.getElementById("aiSelectJsonInput").value);
    if (!Array.isArray(arr)) throw new Error("Array expected");
    let matched = 0;
    arr.forEach((item, idx) => {
      const target = importedScans[(item.index || 1) - 1];
      if (target) {
        target.status = "ai";
        if (item.role && ROLE_LABELS[item.role]) target.role = item.role;
        if (item.note) target.note = item.note;
        target.order = idx + 1;
        matched++;
      }
    });
    closeAISelectionModal();
    renderScanGallery();
    showToast(`${matched} planches proposées par l'IA chargées pour validation !`);
  } catch {
    showToast("Format JSON invalide.");
  }
}

function copyScanManifestForAI() {
  const fight = getActiveFight();
  const kept = importedScans.filter(s => s.status === "kept").sort((a, b) => (a.order || 0) - (b.order || 0));
  const lines = [
    `=== BRIEF SÉLECTION SCANS MANGA — ${fight ? fight.title : "Combat"} ===`,
    `Total importé : ${importedScans.length} planches | Retenues : ${kept.length}`,
    "",
    "PLANCHES RETENUES (dans l'ordre) :",
    ...(kept.length
      ? kept.map((s, i) => `${i + 1}. [#${importedScans.indexOf(s) + 1}] ${s.chapter} p.${s.pageNum} (${s.fileName}) — Rôle: ${ROLE_LABELS[s.role]} ${s.note ? "| Note: " + s.note : ""}`)
      : ["(Aucune planche retenue encore — merci d'analyser mes chapitres dans scans/ et de me proposer le JSON des meilleures planches !)"])
  ];
  copyText(lines.join("\n"), "Brief des planches copié pour Antigravity !");
}

function sendTimelineToStudio() {
  const kept = importedScans.filter(s => s.status === "kept").sort((a, b) => (a.order || 0) - (b.order || 0));
  if (kept.length) {
    const dur = parseInt(document.getElementById("stDuration").value, 10) || 45;
    const perShot = Math.max(2, +(dur / kept.length).toFixed(1));
    let t = document.getElementById("stStartMode").value === "planche" ? 0.5 : 0;
    const shotLines = kept.map((s, idx) => {
      const tEnd = idx === kept.length - 1 ? dur : Math.min(dur, +(t + perShot).toFixed(1));
      const line = `PLAN ${idx + 1} (${t}-${tEnd} s) [Basé sur ${s.chapter} p.${s.pageNum}] ${s.note || "Action dynamique fidèle au cadrage du scan manga, vitesse réelle, impact frame noir et blanc."}`;
      t = tEnd;
      return line;
    });
    document.getElementById("stShots").value = shotLines.join("\n");
    compilePrompt();
    showToast(`Séquence de ${kept.length} planches injectée dans le Studio Prompt !`);
  }
  switchTab("studio");
}

// AUTO PLANCHE CANVAS FROM SCANS
function drawFitted(ctx, img, x, y, w, h, fit, placeholder) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = "#0e121e";
  ctx.fillRect(x, y, w, h);
  if (!img) {
    ctx.strokeStyle = "#263150";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
    ctx.fillStyle = "#6c7ca6";
    ctx.font = "bold 28px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(placeholder, x + w / 2, y + h / 2);
    ctx.restore();
    return;
  }
  const scale = fit === "cover" ? Math.max(w / img.width, h / img.height) : Math.min(w / img.width, h / img.height);
  const dw = img.width * scale, dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

function renderPlancheFromScans() {
  const canvas = document.getElementById("plancheCanvas");
  const ctx = canvas.getContext("2d");
  const ratio = document.getElementById("plRatio").value;
  const fit = document.getElementById("plFit").value;

  const kept = importedScans.filter(s => s.status === "kept");
  const fA = (kept.find(s => s.role === "fighterA") || kept[0] || {}).img || null;
  const fB = (kept.find(s => s.role === "fighterB") || kept[1] || {}).img || null;
  const fC = (kept.find(s => s.role === "fighterC") || null);
  const arena = (kept.find(s => s.role === "arena") || kept[kept.length - 1] || {}).img || null;

  const fighters = fC ? [fA, fB, fC.img] : [fA, fB];
  const labels = fC ? ["Combattant A", "Combattant B", "Perso C / Forme"] : ["Combattant A", "Combattant B"];
  const gap = 8;

  if (ratio === "16:9") {
    canvas.width = 1920; canvas.height = 1080;
    ctx.fillStyle = "#06080f"; ctx.fillRect(0, 0, 1920, 1080);
    const leftW = Math.round(1920 * 0.38);
    const slotH = Math.floor((1080 - gap * (fighters.length - 1)) / fighters.length);
    fighters.forEach((im, i) => drawFitted(ctx, im, 0, i * (slotH + gap), leftW, slotH, fit, labels[i]));
    drawFitted(ctx, arena, leftW + gap, 0, 1920 - leftW - gap, 1080, "cover", "Arène / Décor (assigne le rôle Arène)");
  } else {
    canvas.width = 1080; canvas.height = 1920;
    ctx.fillStyle = "#06080f"; ctx.fillRect(0, 0, 1080, 1920);
    const topH = Math.round(1920 * 0.36);
    const slotW = Math.floor((1080 - gap * (fighters.length - 1)) / fighters.length);
    fighters.forEach((im, i) => drawFitted(ctx, im, i * (slotW + gap), 0, slotW, topH, fit, labels[i]));
    drawFitted(ctx, arena, 0, topH + gap, 1080, 1920 - topH - gap, "cover", "Arène / Décor");
  }
}

function loadDemoPlanche() {
  const canvas = document.getElementById("plancheCanvas");
  const ctx = canvas.getContext("2d");
  const img = new Image();
  img.onload = () => {
    document.getElementById("plRatio").value = "16:9";
    canvas.width = 1920; canvas.height = 1080;
    ctx.drawImage(img, 0, 0, 1920, 1080);
    showToast("Planche démo Pilote Moro chargée !");
  };
  img.src = "assets/ep01-moro-planche-16x9.jpg";
}

function downloadPlanchePng() {
  try {
    const a = document.createElement("a");
    a.download = `planche-${document.getElementById("plRatio").value.replace(":", "x")}.png`;
    a.href = document.getElementById("plancheCanvas").toDataURL("image/png");
    a.click();
    showToast("Planche PNG téléchargée !");
  } catch {
    showToast("Importe d'abord tes scans locaux pour exporter en PNG.");
  }
}

// ÉTAPE 4 — STUDIO PROMPT
const PLATFORM_HINTS = {
  "kling-direct": "🎬 Kling AI Direct (~6,50 € 1er mois · 660 cr) : génère en 10s par plan ou jusqu'à 30-45s sur Kling 4.5. Sans filigrane + 1080p.",
  "dreamina": "✨ Dreamina (Seedance 2.5 / 2.0) : idéal par clips de 5s à 15s (ou 30s sur Seedance 2.5) en fournissant tes planches manga comme images de référence.",
  "higgsfield": "⚡ Higgsfield (Kling 4.5 Preview) : jusqu'à 45s en une seule passe avec brouillon 480p d'abord puis 1080p."
};

function onPlatformChange() {
  const p = document.getElementById("stPlatform").value;
  document.getElementById("platformHint").textContent = PLATFORM_HINTS[p] || "";
  if (p === "higgsfield") document.getElementById("stDuration").value = 45;
  else if (p === "kling-direct") document.getElementById("stDuration").value = 15;
  else document.getElementById("stDuration").value = 10;
  compilePrompt();
}

function loadStudioPreset(key) {
  const presets = window.FACTORY_DEFAULT_DATA.studioPresets;
  const p = presets[key];
  if (!p) {
    document.getElementById("stTitle").value = "Nouveau Combat Manga";
    document.getElementById("stMode").value = "scans";
    document.getElementById("stStyle").value = "sakuga-2d";
    document.getElementById("stAudioMode").value = "pure-sakuga";
    document.getElementById("stStartMode").value = "planche";
    document.getElementById("stStyleDetail").value = "qualité sakuga haut budget, trait d'encre noir net, cel-shading vibrant";
    document.getElementById("stFighterA").value = "COMBATTANT A : [description visuelle issue des scans]. Toujours à gauche.";
    document.getElementById("stFighterB").value = "COMBATTANT B : [description visuelle issue des scans]. Toujours à droite.";
    document.getElementById("stFighterC").value = "";
    document.getElementById("stArena").value = "arène détruite issue du manga, sol fissuré, particules d'énergie.";
    document.getElementById("stLogic").value = "Ouverture explosive -> retournement tactique -> éveil d'aura -> clash final.";
    document.getElementById("stShots").value = "PLAN 1 (0,5-4 s) Hook immédiat : premier choc fulgurant.\nPLAN 2 (4-9 s) Corps-à-corps caméra proche, impact frame.\nPLAN 3 (9-15 s) Technique signature et clash final.";
  } else {
    document.getElementById("stTitle").value = p.title;
    document.getElementById("stMode").value = p.mode;
    document.getElementById("stStyle").value = p.style;
    document.getElementById("stAudioMode").value = p.audioMode;
    document.getElementById("stStartMode").value = p.startMode;
    document.getElementById("stRatio").value = p.ratio;
    document.getElementById("stStyleDetail").value = p.styleDetail;
    document.getElementById("stFighterA").value = p.fighterA;
    document.getElementById("stFighterB").value = p.fighterB;
    document.getElementById("stFighterC").value = p.fighterC || "";
    document.getElementById("stArena").value = p.arena;
    document.getElementById("stLogic").value = p.logic;
    document.getElementById("stShots").value = p.shots;
  }
  compilePrompt();
}

function compilePrompt() {
  const mode = document.getElementById("stMode").value;
  const style = document.getElementById("stStyle").value;
  const startMode = document.getElementById("stStartMode").value;
  const audioMode = document.getElementById("stAudioMode").value;
  const duration = Math.min(45, Math.max(5, parseInt(document.getElementById("stDuration").value, 10) || 15));
  const styleDetail = document.getElementById("stStyleDetail").value.trim();
  const fA = document.getElementById("stFighterA").value.trim();
  const fB = document.getElementById("stFighterB").value.trim();
  const fC = document.getElementById("stFighterC").value.trim();
  const arena = document.getElementById("stArena").value.trim();
  const logic = document.getElementById("stLogic").value.trim();
  const shots = document.getElementById("stShots").value.trim();

  let styleLead = `Animation anime 2D shonen dessinée à la main, ${styleDetail || "qualité sakuga haut budget, trait d'encre noir net, cel-shading deux tons vibrant"}, ${duration} secondes, coupes franches aux secondes indiquées. Vitesse réelle, jamais de ralenti.`;
  if (style === "vost-cinema") styleLead = `Film d'animation anime 2D cinématographique sombre style Ufotable, ${styleDetail}, ${duration} secondes, coupes franches. Vitesse réelle, jamais de ralenti.`;
  if (style === "signature-3d") styleLead = `Animation stylisée 3D cel-shaded jeu de combat anime moderne, contours noirs nets, couleurs saturées néon, ${duration} secondes. Vitesse réelle, jamais de ralenti.`;

  const startBlock = startMode === "planche"
    ? `IMAGE DE DÉPART : planche de référence (ne fait pas partie du film). Garde la planche fixe 0,5 seconde, puis coupe franche vers le PLAN 1. Ensuite la planche ne revient jamais : plein écran sans cases ni bordures.${mode === "scans" ? " Respecte fidèlement les designs et cadrages des scans manga fournis sans halluciner." : ""}`
    : `IMAGE DE DÉPART : ouverture directe du PLAN 1 sans temps mort. Mêmes visages, tenues et auras dans tous les plans.`;

  const audioBlock = audioMode === "pure-sakuga"
    ? `AUDIO : Aucun dialogue parlé. Uniquement bruitages anime explosifs (impacts, ondes de choc, crépitements d'aura, roche pulvérisée), cris d'effort brefs et musique anime épique.`
    : audioMode === "vost-jp"
      ? `AUDIO : Voix japonaises seiyuu charismatiques sans blanc inutile, regards verrouillés, musique orchestrale tendue et bruitages d'impact massifs.`
      : `AUDIO : Voix françaises naturelles sans blanc ni anglicismes, émotions sur le visage AVANT les mots, bruitages anime puissants.`;

  const prompt = [
    styleLead,
    startBlock,
    [fA, fB, fC].filter(Boolean).join("\n"),
    `MONDE : ${arena} Aucun spectateur ni personnage supplémentaire.`,
    `LOI DE VITESSE & D'IMPACT : Vitesse réelle ou plus rapide, zéro slow-motion, zéro pose figée. Caméra proche (1–3 m), tremblements à chaque coup, smear frames et impact frames noir et blanc. Chaque coup détruit physiquement l'arène de façon persistante.`,
    `LOGIQUE DU COMBAT : ${logic}`,
    audioBlock,
    shots
  ].join("\n\n");

  document.getElementById("compiledPrompt").textContent = prompt;
  document.getElementById("promptCharCount").textContent = `${prompt.length} car.`;
}

function copyCompiledPrompt() { copyText(document.getElementById("compiledPrompt").textContent, "Prompt vidéo copié !"); }

// ÉTAPE 5 — PUBLISH & CREDITS
function renderPublish() {
  const fight = getActiveFight();
  if (fight) {
    document.getElementById("pubCaption").value = fight.tiktokCaption || "";
    document.getElementById("pubPinned").value = fight.pinnedComment || "";
  }
  document.getElementById("creditPlatform").value = state.wallet.platform || "kling";
  document.getElementById("creditRemaining").value = state.wallet.remaining ?? 660;
  document.getElementById("ffmpegCmdBox").textContent =
    `.\\scripts\\postprocess-kling.ps1 -InputFile renders\\raw\\ep01.mp4 -OutputFile renders\\ready\\ep01-tiktok.mp4 -TrimStart 0.55 -Format tiktok-letterbox -Handle "${state.branding.selectedHandle}"`;
}

function saveCreditSettings() {
  state.wallet.platform = document.getElementById("creditPlatform").value;
  state.wallet.remaining = Math.max(0, parseInt(document.getElementById("creditRemaining").value, 10) || 0);
  saveState();
}
function adjustCredits(delta) {
  state.wallet.remaining = Math.max(0, (state.wallet.remaining || 0) + delta);
  saveState();
  renderPublish();
}
function setCredits(val) {
  state.wallet.remaining = val;
  saveState();
  renderPublish();
  showToast(`Crédits réglés sur ${val}`);
}

// IMPORT / EXPORT JSON
document.getElementById("btnExportJson").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "factory-data.json";
  a.click();
  showToast("factory-data.json exporté !");
});

document.getElementById("inputImportJson").addEventListener("change", e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = ev => {
    try {
      state = { ...structuredClone(window.FACTORY_DEFAULT_DATA), ...JSON.parse(ev.target.result) };
      saveState();
      renderBranding(); initAnimeFilters(); renderBacklog(); renderPublish();
      showToast("Sauvegarde importée !");
    } catch { showToast("JSON invalide."); }
  };
  r.readAsText(file);
});

// BOOT
checkExistingSession();
renderBranding();
initAnimeFilters();
renderBacklog();
loadStudioPreset("ep01-moro");
onPlatformChange();
renderScanGallery();
renderPublish();
