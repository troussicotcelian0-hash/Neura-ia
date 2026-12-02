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

const FILLERS = [
  "est ce que", "s il te plait", "s il vous plait", "stp", "svp", "peux tu", "tu peux",
  "pourrais tu", "pourriez vous", "je voudrais", "j aimerais", "je veux", "je cherche",
  "savoir", "me dire", "dis moi", "dites moi", "parle moi de", "parle moi", "explique moi",
  "tu connais", "vous connais", "tu sais", "vous savez", "reponds", "repond",
  "j ai une question", "une question", "question"
];

function stripFillers(text) {
  let t = " " + normalize(text) + " ";
  for (const f of FILLERS) {
    t = t.replace(" " + f + " ", " ");
  }
  return t.trim();
}

const STOPWORDS = new Set([
  "le", "la", "les", "un", "une", "des", "de", "du", "d", "l", "et", "ou", "a", "au", "aux",
  "en", "dans", "sur", "pour", "par", "avec", "sans", "que", "qui", "quoi", "quel", "quelle",
  "quels", "quelles", "est", "sont", "ce", "cet", "cette", "ces", "son", "sa", "ses", "je",
  "tu", "il", "elle", "nous", "vous", "ils", "elles", "combien", "comment", "pourquoi",
  "the", "of", "to", "c", "qu", "t", "ca", "sa", "vraiment", "alors", "donc",
  "mon", "ma", "mes", "ton", "ta", "tes", "votre", "vos", "leur", "leurs",
  "va", "vais", "vas", "vont", "aller", "fait", "fais", "faire", "suis", "es",
  "etait", "etais", "ete", "sera", "serai", "peux", "dois", "veux"
]);

function tokens(text) {
  return stripFillers(text)
    .split(" ")
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

const SYNONYM_GROUPS = [
  ["capitale", "ville", "principal"],
  ["auteur", "ecrit", "invente", "cree", "fabrique", "construit"],
  ["peint", "tableau", "peinture", "artiste"],
  ["rapide", "vitesse", "vite"],
  ["grand", "grande", "gros", "hauteur", "haut"],
  ["petit", "petite"],
  ["monnaie", "devise", "argent"],
  ["nourriture", "manger", "aliment", "cuisine"],
  ["sommeil", "dort", "dormir", "coucher", "nuit"],
  ["eau", "boire", "boit", "boisson"],
  ["malade", "maladie", "fievre", "temperature"],
  ["ordinateur", "pc", "machine"],
  ["telephone", "portable", "smartphone"],
  ["guerre", "bataille", "conflit"],
  ["roi", "monarque", "empereur", "reine"],
  ["animal", "bete", "espece"],
  ["plante", "vegetal", "fleur", "arbre"],
  ["joueurs", "equipe", "match", "jeu"],
  ["couleur", "couleurs", "couleur"],
  ["langue", "parle", "parler", "langage"],
  ["histoire", "passe", "epoque"],
  ["monde", "planete", "terre"]
];

const SYNONYM_MAP = {};
SYNONYM_GROUPS.forEach((group, i) => {
  for (const w of group) SYNONYM_MAP[w] = i;
});

function canonical(token) {
  const g = SYNONYM_MAP[token];
  return g === undefined ? token : "syn:" + g;
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 99;
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = cur;
  }
  return prev[n];
}

function fuzzyEqual(a, b) {
  if (a === b) return true;
  if (a[0] !== b[0]) return false;
  const len = Math.min(a.length, b.length);
  if (len < 5) return false;
  const tol = len >= 7 ? 2 : 1;
  return levenshtein(a, b) <= tol;
}

function tokensMatch(qt, tokenSet) {
  if (tokenSet.has(qt)) return 2;
  for (const t of tokenSet) {
    if (fuzzyEqual(qt, t)) return 1.6;
    if (canonical(t) === canonical(qt)) return 1.8;
    if (qt.length > 3 && t.length > 3 && (t.startsWith(qt) || qt.startsWith(t))) return 1;
  }
  return 0;
}

function variantTokensOf(fact, variant) {
  return {
    v: new Set(tokens(variant)),
    kw: new Set(tokens((fact.kw || []).join(" ")).concat(tokens(fact.domain)))
  };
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

  scoreVariant(qNorm, qTokens, fact, variant) {
    if (normalize(variant) === qNorm) return 100;
    if (!qTokens.length) return 0;
    const sets = variantTokensOf(fact, variant);
    let matched = 0;
    for (const qt of qTokens) {
      let m = tokensMatch(qt, sets.v);
      if (m < 2) m = Math.max(m, tokensMatch(qt, sets.kw));
      matched += m;
    }
    if (matched < 2) return 0;
    const coverage = matched / (qTokens.length * 2);
    const qSet = new Set(qTokens);
    let vMatched = 0;
    for (const vt of sets.v) {
      vMatched += tokensMatch(vt, qSet);
    }
    const precision = vMatched / Math.max(1, sets.v.size * 2);
    return coverage * 100 * (0.55 + 0.45 * Math.min(1, precision));
  }

  bestMatch(text) {
    const qNorm = stripFillers(text);
    const allFacts = this.allFacts();
    for (const fact of allFacts) {
      const variants = Array.isArray(fact.q) ? fact.q : [fact.q];
      for (const variant of variants) {
        if (stripFillers(variant) === qNorm) return { fact, score: 100 };
      }
    }
    const qTokens = tokens(text);
    if (!qTokens.length) return null;

    let best = null;
    let bestScore = 0;
    for (const fact of allFacts) {
      const variants = Array.isArray(fact.q) ? fact.q : [fact.q];
      for (const variant of variants) {
        const s = this.scoreVariant(qNorm, qTokens, fact, variant) * (fact.priority ? 1.4 : 1);
        if (s > bestScore) {
          bestScore = s;
          best = fact;
        }
      }
    }
    return best ? { fact: best, score: Math.round(bestScore) } : null;
  }

  chatAnswer(text) {
    const m = this.bestMatch(text);
    if (m && m.score >= 30) return m;
    return null;
  }

  suggestRelated(text, n) {
    const qTokens = tokens(text);
    if (!qTokens.length) return [];
    const scored = [];
    for (const fact of this.allFacts()) {
      const variants = Array.isArray(fact.q) ? fact.q : [fact.q];
      let best = 0;
      for (const variant of variants) {
        best = Math.max(best, this.scoreVariant(stripFillers(text), qTokens, fact, variant));
      }
      if (best > 5) scored.push({ fact, score: best });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, n || 3).map((s) => s.fact);
  }

  parseTeach(text) {
    const m = text.match(/^(?:apprends?|apprend)\s*:?\s*(.+?)\s*(?:=>|->|=)\s*(.+)$/i);
    if (!m) return null;
    return { question: m[1].trim(), answer: m[2].trim() };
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
