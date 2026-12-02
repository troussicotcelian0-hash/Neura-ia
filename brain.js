const STORAGE_KEY = "ia-apprenante-v2";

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
  "tu", "il", "elle", "nous", "vous", "ils", "elles", "combien", "comment", "pourquoi",
  "the", "of", "to", "c", "qu", "t"
]);

function tokens(text) {
  return normalize(text)
    .split(" ")
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

class Brain {
  constructor() {
    this.state = this.load();
    this.save();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          taught: parsed.taught || [],
          stats: parsed.stats || { answers: 0, corrections: 0, learned: 0 }
        };
      }
    } catch (e) {}
    return { taught: [], stats: { answers: 0, corrections: 0, learned: 0 } };
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  allFacts() {
    return KB.concat(this.state.taught);
  }

  totalFacts() {
    return KB.length + this.state.taught.length;
  }

  level() {
    const total = this.totalFacts();
    const level = Math.min(10, 1 + Math.floor(total / 20));
    const titles = ["Débutante", "Apprentie", "Curieuse", "Informée", "Compétente", "Avertie", "Bricoleuse du savoir", "Érudite", "Savant", "Génie", "Omnisciente"];
    const pct = Math.min(100, Math.round((total / 200) * 100));
    return { level, title: titles[level - 1] || "Omnisciente", pct };
  }

  chatAnswer(text) {
    const qNorm = normalize(text);
    if (!qNorm) return null;
    const qTokens = tokens(text);
    if (!qTokens.length) return null;

    let best = null;
    let bestScore = 0;
    for (const fact of this.allFacts()) {
      const variants = Array.isArray(fact.q) ? fact.q : [fact.q];
      for (const variant of variants) {
        const vNorm = normalize(variant);
        let score = 0;
        if (vNorm === qNorm) {
          score = 100;
        } else {
          const vTokens = new Set(tokens(variant));
          const kwTokens = new Set(tokens((fact.kw || []).join(" ")));
          for (const t of qTokens) {
            if (vTokens.has(t)) score += 2;
            else if (kwTokens.has(t)) score += 2;
            else {
              for (const vt of vTokens) {
                if (vt.length > 3 && (vt.startsWith(t) || t.startsWith(vt))) {
                  score += 1;
                  break;
                }
              }
            }
          }
          const vLen = Math.max(1, vTokens.size);
          if (qTokens.length > vLen * 2) score = Math.max(1, score - (qTokens.length - vLen));
        }
        if (fact.priority) score *= 1.4;
        if (score > bestScore) {
          bestScore = score;
          best = fact;
        }
      }
    }

    if (best && bestScore >= 4) return { fact: best, score: Math.round(bestScore) };
    return null;
  }

  parseTeach(text) {
    const m = text.match(/^(?:apprends?|apprend)\s*:?\s*(.+?)\s*(?:=>|->|=)\s*(.+)$/i);
    if (!m) return null;
    return { question: m[1].trim(), answer: m[2].trim() };
  }

  hasFactAbout(question) {
    const qNorm = normalize(question);
    return this.allFacts().some((f) => {
      const variants = Array.isArray(f.q) ? f.q : [f.q];
      return variants.some((v) => normalize(v) === qNorm);
    });
  }

  teach(question, answer) {
    const existing = this.state.taught.find((f) => normalize(f.q[0] || f.q) === normalize(question));
    if (existing) {
      existing.a = answer;
      existing.priority = true;
      this.state.stats.corrections++;
      this.save();
      return { fact: existing, updated: true };
    }
    const fact = {
      id: "taught-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      taught: true,
      priority: true,
      domain: "Appris par toi",
      q: [question],
      a: answer,
      kw: tokens(question)
    };
    this.state.taught.push(fact);
    this.state.stats.learned++;
    this.save();
    return { fact, updated: false };
  }

  teachFromCorrection(fact, newAnswer) {
    if (fact.taught) {
      fact.a = newAnswer;
      fact.priority = true;
      this.state.stats.corrections++;
      this.save();
      return { fact, updated: true };
    }
    return this.teach(fact.q[0] || fact.q, newAnswer);
  }

  countAnswer() {
    this.state.stats.answers++;
    this.save();
  }

  reset() {
    this.state = { taught: [], stats: { answers: 0, corrections: 0, learned: 0 } };
    this.save();
  }

  domainStats() {
    const map = {};
    for (const fact of this.allFacts()) {
      map[fact.domain] = (map[fact.domain] || 0) + 1;
    }
    return Object.entries(map)
      .map(([domain, count]) => ({ domain, count }))
      .sort((a, b) => b.count - a.count);
  }
}
