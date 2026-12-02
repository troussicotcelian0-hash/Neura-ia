# 🧠 Neura — l'IA qui apprend de ses erreurs

**Neura** est une assistante conversationnelle 100 % locale (aucun serveur, aucune dépendance) : tu lui poses des questions, elle répond dans de nombreux domaines — et **elle apprend de ses erreurs**.

## 💬 Ce qu'elle sait faire

- **Répondre à tes questions** : 124 connaissances dans 12 domaines — sciences, histoire, géographie, maths, culture générale, technologie, français, anglais, santé, nature, arts & littérature, et la conversation courante.
- **Faire des calculs** : « combien font 45 × 12 ? », « combien font 15 % de 240 ? », « 3 + 7 * 2 »…
- **Discuter** : bonjour, blagues, « qui es-tu », « que sais-tu faire »…
- **Apprendre** :
  - clique **« Corriger »** sous une réponse : elle remplace sa réponse par la tienne, pour toujours ;
  - ou enseigne-lui avec `apprends : Question ? => Réponse`.

## 📈 Ses progrès

L'onglet **Progrès** montre son niveau (1 → 10, de Débutante à Omnisciente), le nombre de connaissances, les réponses données, les corrections reçues, et la mémoire des leçons que tu lui as apprises. Tout est stocké localement dans ton navigateur (localStorage) et survit à la fermeture de l'appli.

## 🚀 Lancer l'appli

- **En ligne** : https://troussicotcelian0-hash.github.io/Neura-ia/
- **Hors ligne** : télécharge le dépôt et ouvre `index.html` dans un navigateur.

## 📂 Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Interface (discussion, progrès) |
| `style.css` | Design (thème sombre, responsive) |
| `brain.js` | Moteur : compréhension des questions, mémoire, apprentissage |
| `data.js` | Base de connaissances (124 connaissances, 12 domaines) |
| `app.js` | Logique du chat, calculatrice, corrections |
