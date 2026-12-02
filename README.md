# 🧠 Neura — l'IA qui apprend de ses erreurs

**Neura** est une application web 100 % locale (aucun serveur, aucune dépendance) qui combine :

- 🎯 **Un quiz** contre l'IA : Neura répond en premier, se trompe parfois… mais **chaque erreur est enregistrée** : elle ne refait jamais deux fois la même faute et sa maîtrise monte à chaque erreur corrigée.
- 💬 **Un chat** : pose tes questions, elle répond à partir de sa base de connaissances (culture, sciences, histoire, géo, maths, logique, sport, arts, tech, nature). Si elle se trompe, clique **« Corriger »** — ou enseigne-lui avec `apprends : Question ? => Réponse` — et elle le saura pour toujours.
- 📈 **Un tableau de progrès** : niveau (1 à 10), maîtrise par domaine, nombre d'erreurs apprises, mémoire des leçons que tu lui as apprises.

## Comment lancer l'appli

1. Télécharge les fichiers (`index.html`, `style.css`, `app.js`, `brain.js`, `data.js`).
2. Ouvre `index.html` dans ton navigateur (double-clic suffit).
3. C'est tout ! Tout est stocké localement dans ton navigateur (localStorage).

## Comment elle « apprend »

- Chaque connaissance a un score de **maîtrise** (0 → 100 %).
- Au quiz, sa probabilité de bien répondre suit sa maîtrise.
- **Erreur** → grosse progression (+24 %) : elle apprend de ses erreurs.
- **Bonne réponse** → petite progression (+6 %) : renforcement.
- Elle s'entraîne en priorité sur ses **points faibles**.
- Les corrections que tu lui enseignes sont enregistrées **pour toujours** (priorité maximale).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Interface (quiz, chat, progrès) |
| `style.css` | Design (thème sombre, responsive) |
| `brain.js` | Moteur d'apprentissage (mémoire, maîtrise, correction) |
| `data.js` | Base de connaissances initiale (48 questions, 10 domaines) |
| `app.js` | Logique de l'interface |

## Remise à zéro

Dans l'onglet **Progrès**, le bouton « Effacer la mémoire » fait repartir Neura de zéro.
