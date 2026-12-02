# Brief 018 — Rendre déterministe le test « Monde lot 60 T1 — suivre sans doublon »

## Objectif
Le test échoue au hasard (environ une fois sur dix, vu en CI sur la PR 319) : il ne fixe pas de graine, donc la partie dépend de `Date.now()` (`engine.js:12`), et le recruteur peut revenir bredouille par conception (`mgmt-recruteur.js:50`), ce qui laisse `profils[0]` à `undefined`. Le test doit donner le même résultat à chaque exécution, sans changer ce qu'il vérifie.

## Périmètre
- Fichiers à modifier : `tests/mgmtLot60T1.test.js` (le seul test « suivre sans doublon », ligne 7)
- Fichiers à créer : aucun
- Interdit de toucher : tout le reste, en particulier `mgmt-recruteur.js` et ses données (le retour bredouille est voulu).

## Contexte utile
- `setSeed(s)` (`engine.js`) fixe la RNG ; `mgmtPasseGenerer` lit sa graine sur la RNG à cet instant.
- `setSeed(7919)` placé juste avant `mgmtPasseGenerer(...)` ramène des profils et fait passer le test (vérifié par Claude).
- Ne pas remplacer l'assertion par une condition qui accepte un retour vide : le test doit toujours vérifier qu'on suit un vrai profil sans doublon.

## Étapes
1. Ajouter `setSeed(7919);` en tête de l'expression évaluée, avant `mgmtPasseGenerer`.
2. Ajouter au-dessus du test un commentaire d'une ligne : graine fixée parce que le recruteur peut revenir bredouille par conception.

## Critères de fin (vérifiables)
- [ ] `node --test tests/mgmtLot60T1.test.js` lancé 3 fois → `fail 0` les 3 fois.
- [ ] `git diff --stat` → seul `tests/mgmtLot60T1.test.js` est modifié.
- [ ] `npm run lint` passe. Pas de suite complète, pas de sous-agent.

## Rapport
Écrire `reports/018.md` selon le format de AGENTS.md.
