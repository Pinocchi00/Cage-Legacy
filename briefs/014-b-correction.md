# Brief 014-b — Correction : test non branché, durée qui passe d'un combattant à l'autre

## Objectif
1. `tests/mgmtLot2ContratsProposition.test.js` n'est pas dans `package.json` : il ne tourne jamais. Le brancher comme les autres tests du lot 2 (même endroit que `tests/mgmtLot2ContratsTri.test.js`).
2. Changer de combattant remet la bourse à vide (`b=null`) mais garde la durée (`n`) : la durée réglée pour l'un s'affiche pour le suivant. Remettre aussi `n=null` dans `mgmtContratsVa` et `mgmtContratsBouge` (`mgmt-contrats-ecran.js`, vers la ligne 145), ainsi qu'après une signature réussie.

## Périmètre
- Fichiers à modifier : `mgmt-contrats-ecran.js`, `package.json`, `index.html` (`?v=`)
- Fichiers à créer : aucun (ajouter le cas à `tests/mgmtLot2ContratsProposition.test.js`)
- Interdit de toucher : tout le reste

## Étapes
1. Test d'abord : régler la durée sur un combattant, passer au suivant → aucune durée choisie. Constater l'échec.
2. Corriger, brancher le test.

## Critères de fin (vérifiables)
- [ ] `grep -c "mgmtLot2ContratsProposition" package.json` → au moins 1.
- [ ] `node --test tests/mgmtLot2ContratsProposition.test.js tests/mgmtContrats.test.js` → 0 échec.
- [ ] `npm run lint` passe.

## Rapport
Écrire `reports/014-b.md` selon le format de AGENTS.md.
