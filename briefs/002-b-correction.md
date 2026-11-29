# Brief 002-b — Correction : le mode consultation du lendemain peut rester allumé

## Objectif
Le drapeau `MGMT_LENDEMAIN_CONSULTATION` ne doit jamais survivre à une consultation. Aujourd'hui, si le joueur consulte le lendemain puis quitte par la barre latérale (Accueil, Carte…), le drapeau reste à `true` : le vrai lendemain de la soirée suivante sort alors « en consultation » et saute la clôture (agenda non avancé), soit le blocage du brief 001.

## Périmètre
- Fichiers à modifier : `mgmt-soiree-cadre.js`, `index.html` (`?v=` de ce fichier)
- Fichiers à créer : aucun (ajouter le cas à `tests/mgmtLot2Lendemain.test.js`)
- Interdit de toucher : tout le reste

## Étapes
1. Test d'abord : consulter le lendemain depuis les Résultats, partir par `CL.go('mgmt_accueil')`, jouer une soirée, finir par « Le lendemain » puis Entrée → l'agenda doit avancer. Constater l'échec.
2. Dans `CL.mgmtSoFin()` et `CL.mgmtSoFinResultats()`, remettre `MGMT_LENDEMAIN_CONSULTATION=false` avant d'ouvrir le lendemain ou les Résultats (la variable est globale, définie dans `mgmt-lendemain-cadre.js` ; garder un `typeof … !== 'undefined'`).

## Critères de fin (vérifiables)
- [ ] Le nouveau cas échoue avant, passe après ; `node --test tests/mgmtLot2Lendemain.test.js tests/mgmtLot2Resultats.test.js` → 0 échec.
- [ ] `npm run lint` passe.

## Rapport
Écrire `reports/002-b.md` selon le format de AGENTS.md.
