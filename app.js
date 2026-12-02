const brain = new Brain();

const $ = (id) => document.getElementById(id);
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

let session = { ai: 0, user: 0, round: 0 };
let currentFact = null;
let aiWasRight = false;
let quizLocked = false;

function updateLevel() {
  const lv = brain.level();
  $("levelNum").textContent = "Niv. " + lv.level;
  $("levelTitle").textContent = lv.title;
  $("levelFill").style.width = lv.pct + "%";
}

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + name));
  if (name === "stats") renderStats();
}

document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => switchTab(t.dataset.tab)));

async function nextQuestion() {
  quizLocked = true;
  session.round++;
  $("roundInfo").textContent = "Question " + session.round;
  $("aiScore").textContent = session.ai;
  $("userScore").textContent = session.user;
  $("quizContent").style.display = "none";
  $("aiThinking").style.display = "block";

  currentFact = brain.nextQuizFact();
  aiWasRight = brain.aiAttempt(currentFact);

  await delay(700 + Math.random() * 600);

  $("aiThinking").style.display = "none";
  $("quizContent").style.display = "block";
  $("quizDomain").textContent = currentFact.domain;
  $("quizQuestion").textContent = currentFact.q;
  $("quizFeedback").textContent = "";
  $("quizFeedback").className = "quiz-feedback";
  $("nextBtn").style.display = "none";

  const verdict = $("aiVerdict");
  if (aiWasRight) {
    verdict.className = "ai-verdict ok";
    verdict.textContent = "🤖 Neura répond : « " + currentFact.choices[currentFact.a] + " »";
  } else {
    verdict.className = "ai-verdict ko";
    verdict.textContent = "🤖 Neura se trompe et répond : « " + wrongChoice(currentFact) + " »… elle note la bonne réponse pour la prochaine fois !";
  }

  renderChoices();
  quizLocked = false;
}

function wrongChoice(fact) {
  const others = fact.choices.map((c, i) => i).filter((i) => i !== fact.a);
  return fact.choices[others[Math.floor(Math.random() * others.length)]];
}

function renderChoices() {
  const box = $("quizChoices");
  box.innerHTML = "";
  currentFact.choices.forEach((choice, i) => {
    const btn = document.createElement("button");
    btn.className = "choice";
    btn.textContent = choice;
    btn.addEventListener("click", () => answer(i, btn));
    box.appendChild(btn);
  });
}

function answer(i, btn) {
  if (quizLocked || btn.disabled) return;
  quizLocked = true;
  const correct = i === currentFact.a;
  brain.recordQuiz(currentFact, correct, "user");
  if (correct) session.user++; else session.ai++;

  document.querySelectorAll(".choice").forEach((b, idx) => {
    b.disabled = true;
    if (idx === currentFact.a) b.classList.add("correct");
    else if (idx === i) b.classList.add("wrong");
  });

  const fb = $("quizFeedback");
  if (correct) {
    fb.className = "quiz-feedback good";
    fb.textContent = "✅ Bravo ! C'est exact.";
  } else {
    fb.className = "quiz-feedback bad";
    fb.textContent = "❌ Raté. La bonne réponse était : " + currentFact.choices[currentFact.a];
  }

  $("aiScore").textContent = session.ai;
  $("userScore").textContent = session.user;
  $("nextBtn").style.display = "inline-block";
  updateLevel();
}

$("nextBtn").addEventListener("click", nextQuestion);

function addMsg(text, who, extra) {
  const box = $("chatBox");
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  if (extra) div.appendChild(extra);
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function addLearnedNotice(question, answer) {
  const span = document.createElement("span");
  span.className = "msg-domain";
  span.textContent = "📌 Enregistré dans ma mémoire : " + question + " => " + answer;
  return span;
}

async function handleChat() {
  const input = $("chatInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  addMsg(text, "user");

  const teach = brain.parseTeach(text);
  if (teach) {
    const fact = brain.teach(teach.question, teach.answer);
    const note = addLearnedNotice(fact.q, fact.a);
    addMsg("C'est noté ! J'ai appris quelque chose de nouveau. 🎓", "ai", note);
    updateLevel();
    return;
  }

  const thinking = addMsg("…", "ai");
  await delay(400 + Math.random() * 400);
  thinking.remove();

  const match = brain.chatAnswer(text);
  if (match) {
    const actions = document.createElement("div");
    actions.className = "msg-actions";
    const okBtn = document.createElement("button");
    okBtn.textContent = "👍 Bonne réponse";
    const fixBtn = document.createElement("button");
    fixBtn.textContent = "✏️ Corriger";
    actions.appendChild(okBtn);
    actions.appendChild(fixBtn);

    const label = document.createElement("span");
    label.className = "msg-domain";
    label.textContent = "(" + match.fact.domain + " — certitude " + Math.round(brain.masteryOf(match.fact).m * 100) + "%)";
    const msg = addMsg(match.fact.a, "ai", label);
    msg.appendChild(actions);

    okBtn.addEventListener("click", () => {
      brain.teach(match.fact.q, match.fact.a, match.fact.domain);
      actions.remove();
      addMsg("Merci ! Je renforce cette connaissance. 💪", "ai");
      updateLevel();
    });
    fixBtn.addEventListener("click", () => {
      const correction = prompt("Quelle est la bonne réponse à : « " + match.fact.q + " » ?");
      if (correction && correction.trim()) {
        brain.teach(match.fact.q, correction.trim(), match.fact.domain);
        actions.remove();
        const note = addLearnedNotice(match.fact.q, correction.trim());
        addMsg("Oups, merci pour la correction ! Je ne ferai plus l'erreur. 📝", "ai", note);
        updateLevel();
      }
    });
  } else {
    addMsg("Je ne connais pas encore la réponse à ça. Apprends-la-moi en écrivant :\napprends : " + text + " => ta réponse", "ai");
  }
}

$("chatSend").addEventListener("click", handleChat);
$("chatInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleChat();
});

function renderStats() {
  const s = brain.state.stats;
  const totalQ = brain.facts.length + brain.state.taught.length;
  const cards = [
    { v: brain.level().level + " — " + brain.level().title, l: "Niveau" },
    { v: brain.level().pct + "%", l: "Maîtrise globale" },
    { v: s.learned, l: "Erreurs apprises" },
    { v: s.aiRight + " / " + (s.aiRight + s.aiWrong), l: "Bonnes réponses de Neura" },
    { v: brain.state.taught.length, l: "Leçons apprises par toi" },
    { v: totalQ, l: "Connaissances suivies" }
  ];
  $("statsGrid").innerHTML = cards
    .map((c) => '<div class="stat-card"><div class="stat-value">' + c.v + "</div><div class=\"stat-label\">" + c.l + "</div></div>")
    .join("");

  $("domainBars").innerHTML = brain
    .domainStats()
    .map(
      (d) =>
        '<div class="domain-row"><span class="domain-name">' + d.domain + '</span><div class="domain-bar"><div class="domain-fill" style="width:' + d.pct + '%"></div></div><span class="domain-pct">' + d.pct + "%</span></div>"
    )
    .join("");

  const taught = brain.state.taught;
  $("memoryList").innerHTML = taught.length
    ? taught.map((f) => '<div class="memory-item"><b>' + escapeHtml(f.q) + "</b> → " + escapeHtml(f.a) + "</div>").join("")
    : '<div class="memory-item">Aucune leçon apprise par toi pour l\'instant. Utilise « apprends : … » dans la discussion !</div>';
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

$("resetBtn").addEventListener("click", () => {
  if (confirm("Effacer toute la mémoire de Neura ? Elle repartira de zéro.")) {
    brain.reset();
    session = { ai: 0, user: 0, round: 0 };
    updateLevel();
    renderStats();
    nextQuestion();
  }
});

updateLevel();
nextQuestion();
