const brain = new Brain();

const $ = (id) => document.getElementById(id);
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function renderMarkdown(text) {
  const d = document.createElement("div");
  const safe = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  d.innerHTML = safe.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
  return d;
}

function updateLevel() {
  const lv = brain.level();
  $("levelNum").textContent = "Niv. " + lv.level;
  $("levelTitle").textContent = lv.title;
  $("levelFill").style.width = lv.pct + "%";
}

document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x.dataset.tab === t.dataset.tab));
    document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + t.dataset.tab));
    if (t.dataset.tab === "stats") renderStats();
  })
);

function addMsg(content, who, extra) {
  const box = $("chatBox");
  const div = document.createElement("div");
  div.className = "msg " + who;
  if (typeof content === "string") {
    div.appendChild(renderMarkdown(content));
  } else {
    div.appendChild(content);
  }
  if (extra) div.appendChild(extra);
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function addLearnedNote(question, answer) {
  const span = document.createElement("span");
  span.className = "msg-domain";
  span.textContent = "📌 Enregistré dans ma mémoire : " + question + " => " + answer;
  return span;
}

function attachCorrectionActions(msg, fact) {
  const actions = document.createElement("div");
  actions.className = "msg-actions";
  const okBtn = document.createElement("button");
  okBtn.textContent = "👍 Bonne réponse";
  const fixBtn = document.createElement("button");
  fixBtn.textContent = "✏️ Corriger";
  actions.appendChild(okBtn);
  actions.appendChild(fixBtn);
  msg.appendChild(actions);

  okBtn.addEventListener("click", () => {
    actions.remove();
    addMsg("Merci ! 😊", "ai");
  });
  fixBtn.addEventListener("click", () => {
    const correction = prompt("Quelle est la bonne réponse ?");
    if (correction && correction.trim()) {
      const res = brain.teachFromCorrection(fact, correction.trim());
      actions.remove();
      const note = addLearnedNote((res.fact.q[0] || res.fact.q), correction.trim());
      addMsg("Oups, merci pour la correction ! Je ne ferai plus l'erreur. 📝", "ai", note);
      updateLevel();
    }
  });
}

function computeMath(text) {
  let m = text.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:de|du|d'|des|sur)\s*(\d+(?:[.,]\d+)?)/i);
  if (m) {
    const result = (parseFloat(m[1].replace(",", ".")) / 100) * parseFloat(m[2].replace(",", "."));
    return m[1] + " % de " + m[2] + " = **" + (Number.isInteger(result) ? result : Math.round(result * 1000) / 1000) + "**";
  }

  const cleaned = text
    .toLowerCase()
    .replace(/combien font|combien fait|calcul(e|er)?|egal|ég(al|ale)|resultat de|c est quoi|\?|=|font|fait/g, " ")
    .replace(/×|x(?=\s*\d)/g, "*")
    .replace(/÷|:/g, "/")
    .replace(/plus/g, "+")
    .replace(/moins/g, "-")
    .replace(/fois/g, "*")
    .replace(/,/g, ".")
    .replace(/\s+/g, "");

  if (/^[\d+\-*/().]+$/.test(cleaned) && /[+\-*/]/.test(cleaned) && /\d/.test(cleaned)) {
    try {
      const result = Function('"use strict"; return (' + cleaned + ")")();
      if (typeof result === "number" && isFinite(result)) {
        return cleaned.replace(/\*/g, " × ").replace(/\//g, " ÷ ") + " = **" + (Number.isInteger(result) ? result : Math.round(result * 10000) / 10000) + "**";
      }
    } catch (e) {}
  }
  return null;
}

async function handleChat() {
  const input = $("chatInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  addMsg(text, "user");

  const teach = brain.parseTeach(text);
  if (teach) {
    const res = brain.teach(teach.question, teach.answer);
    const note = addLearnedNote(teach.question, teach.answer);
    addMsg(res.updated ? "C'est noté, j'ai mis à jour ma réponse ! 🎓" : "C'est noté ! J'ai appris quelque chose de nouveau. 🎓", "ai", note);
    updateLevel();
    return;
  }

  const math = computeMath(text);
  if (math) {
    brain.countAnswer();
    await delay(300 + Math.random() * 300);
    const msg = addMsg(math, "ai");
    attachCorrectionActions(msg, { q: [text], a: math, taught: false, domain: "Maths" });
    return;
  }

  const thinking = addMsg("…", "ai");
  await delay(400 + Math.random() * 400);
  thinking.remove();

  const match = brain.chatAnswer(text);
  if (match) {
    brain.countAnswer();
    const label = document.createElement("span");
    label.className = "msg-domain";
    label.textContent = "(" + match.fact.domain + ")";
    const msg = addMsg(match.fact.a, "ai", label);
    attachCorrectionActions(msg, match.fact);
  } else {
    const related = brain.suggestRelated(text, 3);
    if (related.length) {
      const intro = document.createElement("div");
      intro.textContent = "Je ne connais pas encore la réponse exacte à ça. 🤔 Mais je peux te parler de sujets proches :";
      const box = document.createElement("div");
      box.className = "msg-actions related";
      for (const f of related) {
        const q = Array.isArray(f.q) ? f.q[0] : f.q;
        const btn = document.createElement("button");
        btn.textContent = "💡 " + q;
        btn.addEventListener("click", () => {
          $("chatInput").value = q;
          handleChat();
        });
        box.appendChild(btn);
      }
      const msg = addMsg("…", "ai");
      msg.innerHTML = "";
      msg.appendChild(intro);
      msg.appendChild(box);
      const tip = document.createElement("div");
      tip.className = "msg-domain";
      tip.textContent = "Ou apprends-le-moi : apprends : " + text + " => ta réponse";
      msg.appendChild(tip);
    } else {
      addMsg(
        "Je ne connais pas encore la réponse à ça. 🤔 Apprends-la-moi en écrivant :\n**apprends : " + text + " => ta réponse**\n\n…ou reformule avec d'autres mots, je comprends les fautes de frappe, les synonymes et les tournures informelles !",
        "ai"
      );
    }
  }
}

$("chatSend").addEventListener("click", handleChat);
$("chatInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleChat();
});

document.querySelectorAll(".suggestion").forEach((b) =>
  b.addEventListener("click", () => {
    $("chatInput").value = b.dataset.text;
    $("chatInput").focus();
  })
);

function renderStats() {
  const s = brain.state.stats;
  const cards = [
    { v: brain.level().level + " — " + brain.level().title, l: "Niveau" },
    { v: brain.totalFacts(), l: "Connaissances en mémoire" },
    { v: brain.state.taught.length, l: "Leçons apprises par toi" },
    { v: s.answers, l: "Réponses données" },
    { v: s.corrections, l: "Corrections reçues" }
  ];
  $("statsGrid").innerHTML = cards
    .map((c) => '<div class="stat-card"><div class="stat-value">' + c.v + '</div><div class="stat-label">' + c.l + "</div></div>")
    .join("");

  const max = Math.max(...brain.domainStats().map((d) => d.count), 1);
  $("domainBars").innerHTML = brain
    .domainStats()
    .map(
      (d) =>
        '<div class="domain-row"><span class="domain-name">' +
        d.domain +
        '</span><div class="domain-bar"><div class="domain-fill" style="width:' +
        Math.round((d.count / max) * 100) +
        '%"></div></div><span class="domain-pct">' +
        d.count +
        "</span></div>"
    )
    .join("");

  const taught = brain.state.taught;
  $("memoryList").innerHTML = taught.length
    ? taught.map((f) => '<div class="memory-item"><b>' + escapeHtml(f.q[0] || f.q) + "</b> → " + escapeHtml(f.a) + "</div>").join("")
    : '<div class="memory-item">Aucune leçon apprise par toi pour l\'instant. Utilise « apprends : … => … » dans la discussion !</div>';
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

$("resetBtn").addEventListener("click", () => {
  if (confirm("Effacer toute la mémoire de Neura ? Elle repartira de zéro.")) {
    brain.reset();
    updateLevel();
    renderStats();
    $("chatBox").innerHTML = "";
    greet();
  }
});

function greet() {
  addMsg(
    "Bonjour ! 👋 Je suis **Neura**, ton assistante. Je connais plein de domaines : sciences, histoire, géographie, maths, français, anglais, technologie, santé, nature…\n\nJe sais aussi faire des calculs : essaie « combien font 45 × 12 ? » ou « combien font 15 % de 240 ? ».\n\nSi je ne sais pas répondre, apprends-le-moi avec : **apprends : Question ? => Réponse**",
    "ai"
  );
}

updateLevel();
greet();
