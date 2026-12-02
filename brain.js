const STORAGE_KEY = "ia-apprenante-v1";

function normalize(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOPWORDS = new Set([
  "le", "la", "les", "un", "une", "des", "de", "du", "d", "l", "et", "ou", "a", "au", "aux",
  "en", "dans", "sur", "pour", "par", "avec", "sans", "que", "qui", "quoi", "quel", "quelle",
  "quels", "quelles", "est", "sont", "ce", "cet", "cette", "ces", "son", "sa", "ses", "je",
  "tu", "il", "elle", "nous", "vous", "ils", "elles", "combien", "comment", "pourquoi", "ou",
  "quel", "est", "ce", "que", "y", "t", "il", "plus", "moins", "the", "of", "to"
]);

function tokens(text) {
  return normalize(text)
    .split(" ")
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

class Brain {
  constructor() {
    this.facts = QUESTION_BANK.map((f, i) => ({ id: "bank-" + i, taught: false, ...f }));
    this.state = this.load();
    for (const f of this.facts) {
      if (!this.state.mastery[f.id]) {
        this.state.mastery[f.id] = { m: 0.4 + Math.random() * 0.2, seen: 0, wrong: 0, right: 0 };
      }
    }
    this.save();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { mastery: parsed.mastery || {}, taught: parsed.taught || [], stats: parsed.stats || { aiRight: 0, aiWrong: 0, userRight: 0, userWrong: 0, learned: 0 } };
      }
    } catch (e) {}
    return { mastery: {}, taught: [], stats: { aiRight: 0, aiWrong: 0, userRight: 0, userWrong: 0, learned: 0 } };
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  masteryOf(fact) {
    return this.state.mastery[fact.id] || { m: 0.5, seen: 0, wrong: 0, right: 0 };
  }

  factsForChat() {
    return this.facts.concat(this.state.taught);
  }

  level() {
    const all = this.facts.concat(this.state.taught).map((f) => this.masteryOf(f).m);
    if (!all.length) return { level: 1, title: "Débutant", pct: 0 };
    const avg = all.reduce((a, b) => a + b, 0) / all.length;
    const level = Math.min(10, 1 + Math.floor(avg * 10));
    const titles = ["Débutant", "Apprenti", "Curieux", "Informé", "Compétent", "Averti", "Expert", "Maître", "Génie", "Omniscient", "Omniscient"];
    return { level, title: titles[level - 1] || "Omniscient", pct: Math.round(avg * 100) };
  }

  nextQuizFact() {
    const pool = this.facts;
    const weights = pool.map((f) => 1.05 - this.masteryOf(f).m);
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  aiAttempt(fact) {
    const mem = this.masteryOf(fact);
    const willBeRight = Math.random() < mem.m;
    this.recordQuiz(fact, willBeRight, "ai");
    return willBeRight;
  }

  recordQuiz(fact, wasRight, who) {
    const mem = this.state.mastery[fact.id] || (this.state.mastery[fact.id] = { m: 0.5, seen: 0, wrong: 0, right: 0 });
    if (who === "ai") {
      mem.seen++;
      if (wasRight) {
        mem.right++;
        mem.m = Math.min(0.99, mem.m + 0.06);
        this.state.stats.aiRight++;
      } else {
        mem.wrong++;
        mem.m = Math.min(0.99, mem.m + 0.24);
        this.state.stats.aiWrong++;
        this.state.stats.learned++;
      }
    } else {
      if (wasRight) this.state.stats.userRight++;
      else this.state.stats.userWrong++;
    }
    this.save();
  }

  chatAnswer(text) {
    const qTokens = tokens(text);
    if (!qTokens.length) return null;
    let best = null;
    let bestScore = 0;
    for (const fact of this.factsForChat()) {
      const factTokens = new Set(tokens(fact.q).concat(tokens(fact.domain)));
      const kwTokens = new Set(tokens((fact.keywords || []).join(" ")));
      let score = 0;
      for (const t of qTokens) {
        if (factTokens.has(t)) score += 2;
        else if (kwTokens.has(t)) score += 2;
        else {
          for (const ft of factTokens) {
            if (ft.length > 3 && (ft.startsWith(t) || t.startsWith(ft))) {
              score += 1;
              break;
            }
          }
        }
      }
      if (fact.priority) score *= 1.5;
      if (score > bestScore) {
        bestScore = score;
        best = fact;
      }
    }
    if (best && bestScore >= 4) return { fact: best, score: bestScore };
    return null;
  }

  parseTeach(text) {
    const m = text.match(/^(?:apprends?| learns?)\s*:?\s*(.+?)\s*(?:=>|->|=)\s*(.+)$/i);
    if (!m) return null;
    return { question: m[1].trim(), answer: m[2].trim() };
  }

  teach(question, answer, domain) {
    const existing = this.state.taught.find((f) => normalize(f.q) === normalize(question));
    if (existing) {
      existing.a = answer;
      existing.priority = true;
      this.save();
      return existing;
    }
    const fact = {
      id: "taught-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      taught: true,
      priority: true,
      domain: domain || "Appris par toi",
      q: question,
      a: answer,
      keywords: tokens(question)
    };
    this.state.taught.push(fact);
    this.state.mastery[fact.id] = { m: 0.95, seen: 0, wrong: 0, right: 0 };
    this.state.stats.learned++;
    this.save();
    return fact;
  }

  reset() {
    this.state = { mastery: {}, taught: [], stats: { aiRight: 0, aiWrong: 0, userRight: 0, userWrong: 0, learned: 0 } };
    for (const f of this.facts) {
      this.state.mastery[f.id] = { m: 0.4 + Math.random() * 0.2, seen: 0, wrong: 0, right: 0 };
    }
    this.save();
  }

  domainStats() {
    const map = {};
    for (const fact of this.factsForChat()) {
      const d = fact.domain;
      if (!map[d]) map[d] = { total: 0, sum: 0 };
      map[d].total++;
      map[d].sum += this.masteryOf(fact).m;
    }
    return Object.entries(map)
      .map(([domain, v]) => ({ domain, pct: Math.round((v.sum / v.total) * 100) }))
      .sort((a, b) => b.pct - a.pct);
  }
}
