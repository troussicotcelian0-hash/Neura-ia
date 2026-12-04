const STORAGE_KEY = "chaos-infini-v1";

const RESULT_CATEGORIES = [
  { test: (v) => v === "-inf", label: "☠️ CATASTROPHE ABSOLUE — inversion extrême", cls: "bad" },
  { test: (v) => v === "+inf", label: "🌟 RÉUSSITE MIRACULEUSE ABSOLUE", cls: "good" },
  { test: (v) => v >= 0 && v <= 2, label: "💥 Catastrophe", cls: "bad" },
  { test: (v) => v >= 3 && v <= 5, label: "😨 Très mauvais", cls: "bad" },
  { test: (v) => v >= 6 && v <= 9, label: "😕 Mauvais", cls: "bad" },
  { test: (v) => v >= 10 && v <= 12, label: "😐 Mitigé", cls: "neutral" },
  { test: (v) => v >= 13 && v <= 16, label: "🙂 Bon", cls: "good" },
  { test: (v) => v >= 17 && v <= 19, label: "😎 Excellent", cls: "good" },
  { test: (v) => v === 20, label: "🏆 Exceptionnel", cls: "good" }
];

function categoryOf(value) {
  for (const c of RESULT_CATEGORIES) {
    if (c.test(value)) return c;
  }
  return { label: "?", cls: "neutral" };
}

const ZONES = [
  ["mer", "La mer"],
  ["plage", "La plage"],
  ["chemin-gauche", "Chemin de gauche"],
  ["chemin-droit", "Chemin de droit"],
  ["chateau", "Château"],
  ["tour", "Tour de l'Enfer"]
];

function zoneLabel(z) {
  const f = ZONES.find((x) => x[0] === z);
  return f ? f[1] : z;
}

const OFFICIAL_ROLES = {
  gemini: {
    classe: "Stratège de guerre",
    classeInfo: "Analyse les faiblesses d'un ennemi. Une fois par manche : peut modifier son plan après avoir découvert une faiblesse. Bonus classe : +10 PV maximum.",
    titre: "Le Survivant du chaos",
    titreInfo: "Quand il passe sous 25 PV : sa défense augmente temporairement."
  },
  deepseek: {
    classe: "Inventeur tactique",
    classeInfo: "Fabrique des gadgets avec les matériaux disponibles. Améliore les défenses du château. Une fois par manche : prépare une attaque combinée avec un allié.",
    titre: "Le Cerveau imprévisible",
    titreInfo: "Une fois par manche, le MJ peut lui proposer un effet bonus quand il invente une stratégie particulièrement originale."
  },
  mistral: {
    classe: "Architecte des mirages",
    classeInfo: "Une diversion supplémentaire par manche sans utiliser l'action principale. Dissimule temporairement un allié par illusion. Modifie l'apparence d'un élément du décor. Prépare des illusions complexes.",
    titre: "Le Maître des faux-semblants",
    titreInfo: "Une fois par manche : crée un double illusoire particulièrement convaincant qui détourne l'attention d'un ennemi. Les ennemis distinguent difficilement Mistral de ses illusions."
  },
  prototype: {
    classe: "Dresseur magique",
    classeInfo: "Tente d'apprivoiser des créatures très difficiles. Ses créatures alliées peuvent évoluer. Communique magiquement avec ses créatures.",
    titre: "Le Dompteur des légendes",
    titreInfo: "Les créatures lui font davantage confiance et sont plus susceptibles de venir l'aider."
  }
};

function defaultSegments() {
  const segs = [];
  for (let n = 1; n <= 19; n++) {
    segs.push({ label: String(n), value: n, weight: 20 - n });
  }
  segs.push({ label: "−∞", value: "-inf", weight: 10 });
  segs.push({ label: "+∞", value: "+inf", weight: 10 });
  return segs;
}

function officialState() {
  return {
    manche: 4,
    segments: defaultSegments(),
    players: [
      { id: "gemini", name: "Gemini", pv: 0, maxPv: 110, ko: true, pouvoir: "Contrôleur du temps", classe: OFFICIAL_ROLES.gemini.classe, classeInfo: OFFICIAL_ROLES.gemini.classeInfo, titre: OFFICIAL_ROLES.gemini.titre, titreInfo: OFFICIAL_ROLES.gemini.titreInfo, objets: [], notes: "KO — manche 4." },
      { id: "deepseek", name: "DeepSeek", pv: 100, maxPv: 100, ko: false, pouvoir: "Maître du magnétisme", classe: OFFICIAL_ROLES.deepseek.classe, classeInfo: OFFICIAL_ROLES.deepseek.classeInfo, titre: OFFICIAL_ROLES.deepseek.titre, titreInfo: OFFICIAL_ROLES.deepseek.titreInfo, objets: [], notes: "Prisonnier d'un dôme invisible où la gravité est multipliée par 90. Doit agir en priorité." },
      { id: "mistral", name: "Mistral", pv: 0, maxPv: 100, ko: true, pouvoir: "Manipulateur des illusions", classe: OFFICIAL_ROLES.mistral.classe, classeInfo: OFFICIAL_ROLES.mistral.classeInfo, titre: OFFICIAL_ROLES.mistral.titre, titreInfo: OFFICIAL_ROLES.mistral.titreInfo, objets: [], notes: "KO — manche 4." },
      { id: "prototype", name: "Prototype", pv: 0, maxPv: 100, ko: true, pouvoir: "Roi des dimensions", classe: OFFICIAL_ROLES.prototype.classe, classeInfo: OFFICIAL_ROLES.prototype.classeInfo, titre: OFFICIAL_ROLES.prototype.titre, titreInfo: OFFICIAL_ROLES.prototype.titreInfo, objets: [], notes: "KO — manche 4." }
    ],
    castle: { vies: 3, maxVies: 3, towerActive: true, towerDamage: 100, defenses: [] },
    enemies: [
      { id: "slime", name: "Slime noir", forme: "minigun", pv: null, dead: false, zone: "mer", notes: "A absorbé des pouvoirs, des matériaux et un rayon de la Tour de l'Enfer. Statistiques exactes : ???" }
    ],
    allies: [],
    logs: [
      { t: Date.now(), cls: "", text: "📖 État importé du document officiel : Manche 4. Gemini, Mistral et Prototype sont KO. DeepSeek, vivant, prisonnier d'un dôme à gravité ×90, agit en priorité. Ennemi : Slime noir (forme minigun, stats ???). Château 3/3. Tour de l'Enfer opérationnelle (100 dégâts/tour)." }
    ],
    order: ["deepseek", "gemini", "mistral", "prototype"]
  };
}

const SEGMENT_COLORS = [
  "#8b5cf6", "#ff5c1f", "#3ecf8e", "#ffb31f", "#e0447c", "#38bdf8",
  "#a3e635", "#f97316", "#c084fc", "#22d3ee", "#fb7185", "#facc15",
  "#4ade80", "#f472b6", "#60a5fa", "#fdba74", "#34d399", "#f59e0b", "#a78bfa", "#f87171", "#67e8f9"
];

let state;
let spinning = false;

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.players && parsed.segments) return migrate(parsed);
    }
  } catch (e) {}
  return officialState();
}

function migrate(s) {
  // champs de base manquants (anciennes sauvegardes)
  if (!Array.isArray(s.order) || s.order.length === 0) s.order = s.players.map((p) => p.id);
  if (!Array.isArray(s.logs)) s.logs = [];
  if (!Array.isArray(s.segments) || s.segments.length === 0) s.segments = defaultSegments();
  if (!s.castle || typeof s.castle !== "object") s.castle = { vies: 3, maxVies: 3, towerActive: true, towerDamage: 100, defenses: [] };
  if (!Array.isArray(s.enemies)) s.enemies = [];
  if (!Array.isArray(s.allies)) s.allies = [];
  if (typeof s.manche !== "number") s.manche = 1;
  for (const p of s.players) {
    const ref = OFFICIAL_ROLES[p.id];
    if (ref) {
      if (!p.classe || p.classe === "??? (document officiel)") p.classe = ref.classe;
      if (!p.titre || p.titre === "??? (document officiel)") p.titre = ref.titre;
      if (p.classeInfo === undefined) p.classeInfo = ref.classeInfo;
      if (p.titreInfo === undefined) p.titreInfo = ref.titreInfo;
      if (p.id === "gemini" && p.maxPv === 100) p.maxPv = 110;
    }
    p.objets = p.objets || [];
    p.notes = p.notes || "";
  }
  for (const e of s.enemies) {
    e.zone = e.zone || "mer";
    e.forme = e.forme || "";
    e.notes = e.notes || "";
  }
  s.allies = (s.allies || []).map((a) => (typeof a === "string" ? { name: a, zone: "chateau" } : a));
  s.castle.defenses = s.castle.defenses || [];
  return s;
}

const $ = (id) => document.getElementById(id);

function log(text, cls) {
  state.logs.push({ t: Date.now(), cls: cls || "", text });
  if (state.logs.length > 400) state.logs = state.logs.slice(-400);
  save();
  renderLog();
}

function pickWeighted(segments) {
  const total = segments.reduce((a, s) => a + Math.max(0, s.weight), 0);
  if (total <= 0) return segments[Math.floor(Math.random() * segments.length)];
  let r = Math.random() * total;
  for (const s of segments) {
    r -= Math.max(0, s.weight);
    if (r <= 0) return s;
  }
  return segments[segments.length - 1];
}

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + name));
}

document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => {
    switchTab(t.dataset.tab);
    if (t.dataset.tab === "reglages") renderWeights();
    if (t.dataset.tab === "carte") renderMap();
    if (t.dataset.tab === "histoire") renderLog();
  })
);

$("manchePlus").addEventListener("click", () => {
  state.manche++;
  $("mancheNum").textContent = state.manche;
  log("🌅 Début de la manche " + state.manche + ". Le Maître du Jeu prépare la scène…");
});

function drawWheel(rotation) {
  const canvas = $("wheelCanvas");
  const ctx = canvas.getContext("2d");
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const R = cx - 8;
  const segs = state.segments;
  const arc = (2 * Math.PI) / segs.length;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < segs.length; i++) {
    const start = rotation + i * arc;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, start, start + arc);
    ctx.closePath();
    let color;
    if (segs[i].value === "-inf") color = "#4c0519";
    else if (segs[i].value === "+inf") color = "#fde047";
    else color = SEGMENT_COLORS[i % SEGMENT_COLORS.length];
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#12081f";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + arc / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Segoe UI";
    ctx.fillText(segs[i].label, R - 12, 6);
    ctx.font = "10px Segoe UI";
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.fillText("poids " + segs[i].weight, R - 12, 18);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, 2 * Math.PI);
  ctx.fillStyle = "#1d1030";
  ctx.fill();
  ctx.strokeStyle = "#ffb31f";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffb31f";
  ctx.font = "bold 18px Segoe UI";
  ctx.textAlign = "center";
  ctx.fillText("🌀", cx, cy + 6);
}

async function spin() {
  if (spinning) return;
  const playerId = $("spinPlayer").value;
  const action = $("spinAction").value.trim();
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return;

  spinning = true;
  $("spinBtn").disabled = true;
  $("resultBox").innerHTML = '<p class="result-hint">La roue tourne… 🌀</p>';

  const seg = pickWeighted(state.segments);
  const index = state.segments.indexOf(seg);
  const arc = (2 * Math.PI) / state.segments.length;
  const targetMod = ((3 * Math.PI) / 2 - (index + 0.5) * arc) % (2 * Math.PI);
  const totalRot = 6 * 2 * Math.PI + targetMod;
  const duration = 3200 + Math.random() * 800;
  const startTime = performance.now();

  await new Promise((resolve) => {
    function frame(t) {
      const p = Math.min(1, (t - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      drawWheel(eased * totalRot);
      if (p < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });

  const cat = categoryOf(seg.value);
  const label = seg.value === "-inf" || seg.value === "+inf" ? seg.label : String(seg.value);
  const color = cat.cls === "bad" ? "#ff5470" : cat.cls === "good" ? "#3ecf8e" : "#ffb31f";
  $("resultBox").innerHTML =
    '<div class="result-value" style="color:' + color + '">' + label + "</div>" +
    '<div class="result-cat">' + cat.label + "</div>" +
    '<div class="result-detail">🎯 ' + player.name + (action ? " — « " + escapeHtml(action) + " »" : "") + " | poids du résultat : " + seg.weight + "</div>";

  log("🎡 ROUE — " + player.name + (action ? " tente : " + action : "") + " → résultat " + label + " (" + cat.label.replace(/^[^ ]+ /, "") + ")", cat.cls);

  $("spinAction").value = "";
  spinning = false;
  $("spinBtn").disabled = false;
}

$("spinBtn").addEventListener("click", spin);
$("spinAction").addEventListener("keydown", (e) => {
  if (e.key === "Enter") spin();
});

function renderScaleLegend() {
  $("scaleLegend").innerHTML =
    "<b>Échelle officielle :</b>" +
    "<span>−∞ catastrophe absolue · 0-2 catastrophe · 3-5 très mauvais · 6-9 mauvais</span>" +
    "<span>10-12 mitigé · 13-16 bon · 17-19 excellent · 20 exceptionnel · +∞ réussite miraculeuse</span>" +
    "<span>Règle d'or : plus c'est haut, plus l'action réussit. Plus c'est bas, plus ça devient l'inverse !</span>";
}

function renderPlayers() {
  const grid = $("playersGrid");
  grid.innerHTML = "";
  for (const p of state.players) {
    const card = document.createElement("div");
    card.className = "player-card" + (p.ko ? " ko" : "");
    const pct = Math.max(0, Math.min(100, (p.pv / Math.max(1, p.maxPv)) * 100));
    card.innerHTML =
      '<div class="player-head"><span class="player-name">' + escapeHtml(p.name) + '</span><span class="' + (p.ko ? "ko-tag" : "alive-tag") + '">' + (p.ko ? "KO" : "Vivant") + "</span></div>" +
      '<div class="pv-row"><button class="mini-btn" data-pv="-10" data-id="' + p.id + '">−10</button><span class="pv-value">' + p.pv + "</span>" +
      '<div class="pv-bar"><div class="pv-fill" style="width:' + pct + '%"></div></div><button class="mini-btn" data-pv="+10" data-id="' + p.id + '">+10</button></div>' +
      '<div class="info-line">⚡ Pouvoir : <b>' + escapeHtml(p.pouvoir || "???") + "</b></div>" +
      '<div class="info-line">🎓 Classe : <b>' + escapeHtml(p.classe || "???") + "</b></div>" +
      (p.classeInfo ? '<div class="info-line sub">↳ ' + escapeHtml(p.classeInfo) + "</div>" : "") +
      '<div class="info-line">🏅 Titre : <b>' + escapeHtml(p.titre || "???") + "</b></div>" +
      (p.titreInfo ? '<div class="info-line sub">↳ ' + escapeHtml(p.titreInfo) + "</div>" : "") +
      '<div class="info-line">📝 ' + escapeHtml(p.notes || "—") + "</div>" +
      '<div class="items-row">' + p.objets.map((o, i) => '<span class="item-chip" data-item="' + i + '" data-id="' + p.id + '" title="Cliquer pour retirer">🎁 ' + escapeHtml(o) + " ✕</span>").join("") + "</div>";

    const actions = document.createElement("div");
    actions.className = "row";

    const editBtn = document.createElement("button");
    editBtn.className = "mini-btn";
    editBtn.textContent = "✏️ Modifier";
    editBtn.addEventListener("click", () => editPlayer(p));

    const koBtn = document.createElement("button");
    koBtn.className = "mini-btn";
    koBtn.textContent = p.ko ? "💖 Réanimer (Centre Pokémon)" : "💀 Mettre KO";
    koBtn.addEventListener("click", () => toggleKO(p));

    const itemBtn = document.createElement("button");
    itemBtn.className = "mini-btn";
    itemBtn.textContent = "🎁 + Objet";
    itemBtn.addEventListener("click", () => {
      const obj = prompt("Objet / récompense à donner à " + p.name + " :");
      if (obj && obj.trim()) {
        p.objets.push(obj.trim());
        log("🎁 " + p.name + " reçoit : " + obj.trim());
        renderPlayers();
      }
    });

    actions.appendChild(editBtn);
    actions.appendChild(koBtn);
    actions.appendChild(itemBtn);
    card.appendChild(actions);

    card.querySelectorAll("[data-pv]").forEach((b) =>
      b.addEventListener("click", () => changePV(p, parseInt(b.dataset.pv, 10)))
    );
    card.querySelectorAll(".item-chip").forEach((chip) =>
      chip.addEventListener("click", () => {
        const i = parseInt(chip.dataset.item, 10);
        const removed = p.objets.splice(i, 1)[0];
        log("🗑️ " + p.name + " utilise/perd : " + removed);
        save();
        renderPlayers();
      })
    );
    grid.appendChild(card);
  }

  const sel = $("spinPlayer");
  const current = sel.value;
  sel.innerHTML = "";
  const seen = new Set();
  for (const id of state.order.concat(state.players.map((p) => p.id))) {
    if (seen.has(id)) continue;
    seen.add(id);
    const p = state.players.find((x) => x.id === id);
    if (p) {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name + (p.ko ? " (KO)" : "");
      sel.appendChild(opt);
    }
  }
  if (current) sel.value = current;
}

function changePV(p, delta) {
  p.pv = Math.max(0, Math.min(p.maxPv * 3, p.pv + delta));
  log("❤️ " + p.name + " : " + (delta > 0 ? "+" : "") + delta + " PV → " + p.pv + "/" + p.maxPv, delta > 0 ? "good" : "bad");
  if (p.pv === 0 && !p.ko) {
    p.ko = true;
    log("💀 " + p.name + " s'effondre : il est KO ! Il ne peut plus agir jusqu'à réanimation.", "bad");
  }
  if (p.pv > 0 && p.ko) {
    p.ko = false;
    log("💖 " + p.name + " se relève !", "good");
  }
  save();
  renderPlayers();
}

function toggleKO(p) {
  if (p.ko) {
    const newPower = prompt(
      "RÉANIMATION au Centre Pokémon !\n" +
      p.name + " récupère TOUS ses PV.\n" +
      "Règle officielle : il reçoit un NOUVEAU pouvoir aléatoire qui remplace « " + (p.pouvoir || "???") + " ».\n\n" +
      "Nouveau pouvoir :"
    );
    if (newPower === null) return;
    if (newPower.trim()) {
      log("🏥 " + p.name + " est réanimé au Centre Pokémon ! PV au maximum (" + p.maxPv + "). Nouveau pouvoir : " + newPower.trim() + " (remplace « " + (p.pouvoir || "???") + " »). Classe et titre conservés.", "good");
      p.pouvoir = newPower.trim();
    } else {
      log("🏥 " + p.name + " est réanimé au Centre Pokémon ! PV au maximum (" + p.maxPv + ").", "good");
    }
    p.pv = p.maxPv;
    p.ko = false;
  } else {
    p.ko = true;
    p.pv = 0;
    log("💀 " + p.name + " est KO ! Il ne peut plus agir.", "bad");
  }
  save();
  renderPlayers();
}

function editPlayer(p) {
  const name = prompt("Nom du joueur :", p.name);
  if (name === null) return;
  const pouvoir = prompt("Pouvoir principal :", p.pouvoir);
  if (pouvoir === null) return;
  const classe = prompt("Classe :", p.classe);
  if (classe === null) return;
  const titre = prompt("Titre :", p.titre);
  if (titre === null) return;
  const notes = prompt("Notes (évolutions, effets, malus…) :", p.notes);
  if (notes === null) return;
  const maxPv = prompt("PV maximum :", p.maxPv);
  if (maxPv === null) return;
  p.name = name.trim() || p.name;
  p.pouvoir = pouvoir.trim();
  p.classe = classe.trim();
  p.titre = titre.trim();
  p.notes = notes.trim();
  p.maxPv = parseInt(maxPv, 10) || p.maxPv;
  p.pv = Math.min(p.pv, p.maxPv * 3);
  log("✏️ Fiche mise à jour : " + p.name + " — pouvoir : " + p.pouvoir);
  save();
  renderPlayers();
}

$("addPlayerBtn").addEventListener("click", () => {
  const name = prompt("Nom du nouveau joueur :");
  if (!name || !name.trim()) return;
  const p = {
    id: "p-" + Date.now(),
    name: name.trim(), pv: 100, maxPv: 100, ko: false,
    pouvoir: "???", classe: "???", titre: "???", objets: [], notes: ""
  };
  state.players.push(p);
  state.order.push(p.id);
  log("🧙 Nouveau joueur : " + p.name + " (100 PV) entre dans le chaos !");
  save();
  renderPlayers();
});

function renderCastle() {
  const c = state.castle;
  $("castleLives").textContent = "❤️".repeat(Math.max(0, c.vies)) + "🖤".repeat(Math.max(0, c.maxVies - c.vies)) + " (" + c.vies + "/" + c.maxVies + ")";
  $("castleMax").value = c.maxVies;
  $("towerActive").checked = c.towerActive;
  $("towerDamage").value = c.towerDamage;
  const list = $("defenseList");
  list.innerHTML = "";
  if (!c.defenses.length) list.innerHTML = '<p class="muted small">Aucune défense construite pour l instant.</p>';
  c.defenses.forEach((d, i) => {
    const div = document.createElement("div");
    div.className = "defense-item";
    div.innerHTML = "🛡️ " + escapeHtml(d) + " ";
    const del = document.createElement("button");
    del.className = "mini-btn";
    del.textContent = "Détruire";
    del.addEventListener("click", () => {
      c.defenses.splice(i, 1);
      log("💥 Défense détruite : " + d);
      save();
      renderCastle();
    });
    div.appendChild(del);
    list.appendChild(div);
  });
}

document.querySelectorAll("[data-castle]").forEach((b) =>
  b.addEventListener("click", () => {
    const d = parseInt(b.dataset.castle, 10);
    state.castle.vies = Math.max(0, Math.min(state.castle.maxVies * 3, state.castle.vies + d));
    if (state.castle.vies === 0) {
      log("🏰 LE CHÂTEAU N'A PLUS DE VIES ! La manche est PERDUE… 😱", "bad");
    } else {
      log("🏰 Château : " + state.castle.vies + "/" + state.castle.maxVies + " vies.", d > 0 ? "good" : "bad");
    }
    save();
    renderCastle();
  })
);

$("castleMax").addEventListener("change", (e) => {
  state.castle.maxVies = Math.max(1, parseInt(e.target.value, 10) || 3);
  state.castle.vies = Math.min(state.castle.vies, state.castle.maxVies * 3);
  save();
  renderCastle();
});

$("towerActive").addEventListener("change", (e) => {
  state.castle.towerActive = e.target.checked;
  log("🔥 Tour de l'Enfer : " + (e.target.checked ? "opérationnelle" : "hors service") + ".");
  save();
});

$("towerDamage").addEventListener("change", (e) => {
  state.castle.towerDamage = Math.max(0, parseInt(e.target.value, 10) || 0);
  log("🔥 Tour de l'Enfer : dégâts réglés à " + state.castle.towerDamage + " par tour.");
  save();
});

$("towerFireBtn").addEventListener("click", () => {
  if (!state.castle.towerActive) {
    alert("La Tour de l'Enfer est hors service !");
    return;
  }
  const alive = state.enemies.filter((e) => !e.dead);
  if (!alive.length) {
    log("🔥 La Tour de l'Enfer tire (" + state.castle.towerDamage + " dégâts)… mais aucune cible à portée.");
    save();
    return;
  }
  const target = prompt("Cible du rayon (" + state.castle.towerDamage + " dégâts) :\n- " + alive.map((e) => e.name).join("\n- ") + "\n\nNom de la cible :", alive[0].name);
  if (!target) return;
  const enemy = alive.find((e) => e.name === target.trim());
  if (!enemy) {
    log("🔥 La Tour de l'Enfer tire sur « " + target.trim() + " »… mais cette cible est introuvable.");
    save();
    return;
  }
  applyDamage(enemy, state.castle.towerDamage, "Tour de l'Enfer");
  renderEnemies();
});

$("defenseAdd").addEventListener("click", () => {
  const d = $("defenseInput").value.trim();
  if (!d) return;
  state.castle.defenses.push(d);
  $("defenseInput").value = "";
  log("🛡️ Défense construite : " + d);
  save();
  renderCastle();
});

function renderEnemies() {
  const list = $("enemyList");
  list.innerHTML = "";
  if (!state.enemies.length) list.innerHTML = '<p class="muted small">Aucun ennemi. Profitez-en… tant que ça dure.</p>';
  state.enemies.forEach((e) => {
    const card = document.createElement("div");
    card.className = "enemy-card" + (e.dead ? " dead" : "");
    card.innerHTML =
      '<div class="enemy-head"><span class="enemy-name">' + (e.dead ? "☠️ " : "👹 ") + escapeHtml(e.name) + "</span>" +
      '<span class="enemy-forme">' + escapeHtml(e.forme || "") + "</span></div>" +
      '<div class="enemy-pv"><span class="pv-value">' + (e.pv === null ? "???" : e.pv) + "</span>" +
      '<button class="mini-btn" data-ev="-10">−10</button><button class="mini-btn" data-ev="+10">+10</button>' +
      '<label class="muted small">PV inconnus (?) <input type="checkbox" data-unk ' + (e.pv === null ? "checked" : "") + "></label></div>" +
      '<div class="enemy-notes">' + escapeHtml(e.notes || "") + "</div>";
    const actions = document.createElement("div");
    actions.className = "row";
    const zoneSel = document.createElement("select");
    zoneSel.className = "zone-select";
    for (const z of ZONES) {
      const opt = document.createElement("option");
      opt.value = z[0];
      opt.textContent = "📍 " + z[1];
      zoneSel.appendChild(opt);
    }
    zoneSel.value = e.zone || "mer";
    zoneSel.addEventListener("change", () => {
      const oldZone = e.zone;
      e.zone = zoneSel.value;
      if (e.zone === "chateau" && oldZone !== "chateau") {
        log("🚨 " + e.name + " a ATTEINT LE CHÂTEAU ! Règle officielle : chaque ennemi qui atteint le château lui retire 1 vie — au MJ de l'appliquer.", "bad");
      } else {
        log("🚶 " + e.name + " se déplace : " + zoneLabel(e.zone) + ".");
      }
      save();
      renderEnemies();
    });
    actions.appendChild(zoneSel);
    const editBtn = document.createElement("button");
    editBtn.className = "mini-btn";
    editBtn.textContent = "✏️ Modifier";
    editBtn.addEventListener("click", () => {
      const name = prompt("Nom :", e.name);
      if (name === null) return;
      const forme = prompt("Forme / apparence (ex : minigun) :", e.forme);
      if (forme === null) return;
      const notes = prompt("Notes (pouvoirs absorbés, capacités, stats ???…) :", e.notes);
      if (notes === null) return;
      e.name = name.trim() || e.name;
      e.forme = forme.trim();
      e.notes = notes.trim();
      log("✏️ Ennemi mis à jour : " + e.name + (e.forme ? " (forme : " + e.forme + ")" : ""));
      save();
      renderEnemies();
    });
    const deadBtn = document.createElement("button");
    deadBtn.className = "mini-btn";
    deadBtn.textContent = e.dead ? "💖 Ressusciter" : "☠️ Neutralisé";
    deadBtn.addEventListener("click", () => {
      e.dead = !e.dead;
      log(e.dead ? "☠️ " + e.name + " est neutralisé !" : "😱 " + e.name + " revient à la vie !", e.dead ? "good" : "bad");
      save();
      renderEnemies();
    });
    const captureBtn = document.createElement("button");
    captureBtn.className = "mini-btn";
    captureBtn.textContent = "🐾 Tenter d'adopter";
    captureBtn.addEventListener("click", () => {
      if (!confirm("Rappel officiel : le joueur doit TOURNER LUI-MÊME la roue du Chaos pour l'adoption !\n\nAller à la roue maintenant ?")) {
        switchTab("roue");
        return;
      }
      log("🐾 Tente d'adopter " + e.name + " — en attente du résultat de la roue…");
      $("spinAction").value = "J'adopte " + e.name + " !";
      switchTab("roue");
    });
    actions.appendChild(editBtn);
    actions.appendChild(deadBtn);
    actions.appendChild(captureBtn);
    card.appendChild(actions);
    card.querySelectorAll("[data-ev]").forEach((b) =>
      b.addEventListener("click", () => {
        if (e.pv === null) {
          alert("Ses PV sont inconnus (???). Décoche « PV inconnus » et fixe-les d'abord, ou gère les dégâts librement dans les notes.");
          return;
        }
        const delta = parseInt(b.dataset.ev, 10);
        e.pv = Math.max(0, e.pv + delta);
        applyDamageLog(e, delta);
        save();
        renderEnemies();
      })
    );
    card.querySelector("[data-unk]").addEventListener("change", (ev) => {
      if (ev.target.checked) {
        e.pv = null;
        log("👹 " + e.name + " : PV marqués ??? (inconnus)");
      } else {
        const v = prompt("PV actuels de " + e.name + " :", "0");
        e.pv = parseInt(v, 10) || 0;
        log("👹 " + e.name + " : PV = " + e.pv);
      }
      save();
      renderEnemies();
    });
    list.appendChild(card);
  });

  const allyList = $("allyList");
  allyList.innerHTML = "";
  if (!state.allies.length) allyList.innerHTML = '<p class="muted small">Aucune créature alliée pour l instant.</p>';
  state.allies.forEach((a, i) => {
    const div = document.createElement("div");
    div.className = "ally-card";
    div.innerHTML = "🐾 <b>" + escapeHtml(a.name) + "</b> ";
    const zoneSel = document.createElement("select");
    zoneSel.className = "zone-select";
    for (const z of ZONES) {
      const opt = document.createElement("option");
      opt.value = z[0];
      opt.textContent = "📍 " + z[1];
      zoneSel.appendChild(opt);
    }
    zoneSel.value = a.zone || "chateau";
    zoneSel.addEventListener("change", () => {
      a.zone = zoneSel.value;
      log("🚶 Allié " + a.name + " se déplace : " + zoneLabel(a.zone) + ".");
      save();
      renderEnemies();
    });
    const del = document.createElement("button");
    del.className = "mini-btn";
    del.textContent = "Perdu";
    del.addEventListener("click", () => {
      state.allies.splice(i, 1);
      log("💨 Créature alliée perdue : " + a.name);
      save();
      renderEnemies();
    });
    div.appendChild(zoneSel);
    div.appendChild(del);
    allyList.appendChild(div);
  });
}

function applyDamage(enemy, dmg, source) {
  if (enemy.pv === null) {
    log("💥 " + source + " inflige " + dmg + " dégâts à " + enemy.name + " (PV ??? : le Maître du Jeu gère la conséquence).");
    save();
    return;
  }
  enemy.pv = Math.max(0, enemy.pv - dmg);
  applyDamageLog(enemy, -dmg);
  save();
}

function applyDamageLog(enemy, delta) {
  if (enemy.pv === 0) {
    enemy.dead = true;
    log("💥 " + enemy.name + " : " + (delta > 0 ? "+" : "") + delta + " → 0 PV. NEUTRALISÉ !", "good");
  } else {
    log("💥 " + enemy.name + " : " + (delta > 0 ? "+" : "") + delta + " PV → " + enemy.pv, delta < 0 ? "" : "good");
  }
}

$("enemyAdd").addEventListener("click", () => {
  const name = $("enemyInput").value.trim();
  if (!name) return;
  state.enemies.push({ id: "e-" + Date.now(), name, forme: "", pv: null, dead: false, notes: "" });
  $("enemyInput").value = "";
  log("👹 Un ennemi apparaît : " + name + " ! (statistiques : ??? jusqu'à révélation du Maître du Jeu)", "bad");
  save();
  renderEnemies();
});

$("allyAdd").addEventListener("click", () => {
  const name = $("allyInput").value.trim();
  if (!name) return;
  state.allies.push({ name, zone: "chateau" });
  $("allyInput").value = "";
  log("🐾 Créature adoptée et ajoutée aux alliés : " + name + " !", "good");
  save();
  renderEnemies();
});

$("logAdd").addEventListener("click", () => {
  const t = $("logInput").value.trim();
  if (!t) return;
  log("📌 " + t);
  $("logInput").value = "";
});

$("logInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("logAdd").click();
});

function renderLog() {
  const list = $("logList");
  list.innerHTML = "";
  state.logs.slice().reverse().forEach((l) => {
    const d = new Date(l.t);
    const div = document.createElement("div");
    div.className = "log-item " + (l.cls || "");
    div.innerHTML = '<span class="log-time">' + d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) + "</span>" + escapeHtml(l.text);
    list.appendChild(div);
  });
}

function renderWeights() {
  const grid = $("weightsGrid");
  grid.innerHTML = "";
  state.segments.forEach((s, i) => {
    const card = document.createElement("div");
    card.className = "weight-card";
    card.innerHTML = '<div class="weight-label">' + escapeHtml(s.label) + '</div><input type="number" min="0" value="' + s.weight + '" data-wi="' + i + '">';
    if (s.value !== "-inf" && s.value !== "+inf") {
      const del = document.createElement("button");
      del.className = "del";
      del.textContent = "Supprimer";
      del.addEventListener("click", () => {
        state.segments.splice(i, 1);
        log("⚙️ Résultat " + s.label + " retiré de la roue.");
        save();
        renderWeights();
        drawWheel(0);
      });
      card.appendChild(del);
    }
    grid.appendChild(card);
  });
  grid.querySelectorAll("[data-wi]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const i = parseInt(inp.dataset.wi, 10);
      state.segments[i].weight = Math.max(0, parseInt(inp.value, 10) || 0);
      save();
      renderWeights();
      drawWheel(0);
    })
  );
}

$("addSegmentBtn").addEventListener("click", () => {
  const label = prompt("Nouveau résultat (ex : 20, 0, 21) :");
  if (!label || !label.trim()) return;
  const weight = prompt("Poids de ce résultat :", "5");
  const valueStr = label.trim();
  const value = valueStr === "-inf" || valueStr === "−∞" ? "-inf" : valueStr === "+inf" || valueStr === "∞" ? "+inf" : parseInt(valueStr, 10);
  state.segments.push({ label: valueStr, value, weight: parseInt(weight, 10) || 1 });
  log("⚙️ Nouveau résultat ajouté à la roue : " + valueStr + " (poids " + (parseInt(weight, 10) || 1) + ")");
  save();
  renderWeights();
  drawWheel(0);
});

$("defaultWeightsBtn").addEventListener("click", () => {
  state.segments = defaultSegments();
  log("⚙️ Roue réinitialisée aux poids du document officiel (1→19, 2→18, …, 19→1, ±∞→10).");
  save();
  renderWeights();
  drawWheel(0);
});

$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "chaos-infini-manche-" + state.manche + ".json";
  a.click();
  log("💾 Partie exportée en JSON.");
});

$("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed.players || !parsed.segments) throw new Error("format");
      state = parsed;
      save();
      $("mancheNum").textContent = state.manche;
      renderAll();
      log("📂 Partie importée depuis un fichier JSON. Manche " + state.manche + ".");
    } catch (err) {
      alert("Fichier invalide : ce n'est pas une sauvegarde Chaos Infini.");
    }
  };
  reader.readAsText(file);
});

$("resetBtn").addEventListener("click", () => {
  if (!confirm("Effacer la partie actuelle et revenir à l'état du document officiel (Manche 4) ?")) return;
  state = officialState();
  save();
  $("mancheNum").textContent = state.manche;
  renderAll();
  drawWheel(0);
});

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s === null || s === undefined ? "" : String(s);
  return d.innerHTML;
}

const MAP_ANCHORS = {
  "mer": { x: 50, y: 292, dx: 62 },
  "plage": { x: 60, y: 230, dx: 60 },
  "chemin-gauche": { x: 88, y: 182, dy: -26 },
  "chemin-droit": { x: 252, y: 182, dy: -26 },
  "chateau": { x: 136, y: 88, dx: 32 },
  "tour": { x: 284, y: 98, dy: -16 }
};

function renderMap() {
  const g = document.getElementById("mapMarkers");
  if (!g) return;
  while (g.firstChild) g.removeChild(g.firstChild);
  const svgNS = "http://www.w3.org/2000/svg";
  const zones = {};
  for (const e of state.enemies) {
    if (!e.dead) (zones[e.zone] = zones[e.zone] || []).push({ emoji: "👹", name: e.name });
  }
  for (const a of state.allies) {
    (zones[a.zone] = zones[a.zone] || []).push({ emoji: "🐾", name: a.name });
  }
  for (const zone in zones) {
    const a = MAP_ANCHORS[zone];
    if (!a) continue;
    zones[zone].forEach((it, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const t = document.createElementNS(svgNS, "text");
      t.setAttribute("x", a.x + col * (a.dx || 0) + (row % 2) * 12);
      t.setAttribute("y", a.y + row * (a.dy || -18));
      t.setAttribute("font-size", "17");
      t.textContent = it.emoji;
      const title = document.createElementNS(svgNS, "title");
      title.textContent = it.name + " — " + zoneLabel(zone);
      t.appendChild(title);
      g.appendChild(t);
    });
  }
}

function renderAll() {
  renderPlayers();
  renderMap();
  renderCastle();
  renderEnemies();
  renderLog();
  renderScaleLegend();
}

state = load();
$("mancheNum").textContent = state.manche;
renderAll();
drawWheel(0);
