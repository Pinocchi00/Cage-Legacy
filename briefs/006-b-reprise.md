# Brief 006-b — Reprise du brief 006 : établir la cause en exécutant le jeu

Le brief 006 s'est arrêté sans rapport : la cause du « 553 cycles » n'a pas été établie. Elle s'établit en exécutant le jeu, pas en lisant le code. Pas de sous-agent : fais-le toi-même.

## Objectif
Le même que le brief 006 (le relire) : la durée du trait « Rouillé » est juste et lisible, jamais en cycles.

## Périmètre
Identique au brief 006 : `mgmt-traits.js`, `mgmt-traits-textes.js`, `package.json` (liste `test`), `index.html` (`?v=`), et création de `tests/mgmtLot2Attente.test.js`.

## Étapes
1. Écrire d'abord le test qui charge une partie comme `tests/mgmtLot57T1.test.js` (`newGameWindow({runMain:true})`, `setSeed`, `mgmtPasseGenerer`, `mgmtMondeVivantGenerer`) et, dans `w.eval`, liste pour chaque combattant du roster ayant le trait `rouille` : `m.cycle`, `cyclesDepuisDernier`, le `c` du dernier combat retenu et d'où il vient (`m.hist` ou `m.orgs[id].hist`). L'afficher dans la sortie du test pour le rapport.
2. Comparer la base de `c` de chaque source à `m.cycle`. Écrire la cause chiffrée dans le rapport.
3. Corriger le calcul, puis appliquer les étapes 3 et 4 du brief 006 (formateur de durée, aucun « cycles »).

## Critères de fin (vérifiables)
- Ceux du brief 006, sauf la suite complète : `node --test tests/mgmtLot2Attente.test.js`, `npm run lint`, `npm run lint:content`.

## Rapport
Écrire `reports/006.md` selon le format de AGENTS.md, avec la cause chiffrée.
