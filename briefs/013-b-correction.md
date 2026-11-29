# Brief 013-b — Correction : l'ancien test de l'accueil attend encore la présentation

## Objectif
`tests/mgmtAccueil.test.js`, test « T4 — chaque nom affiché ouvre la présentation du bon combattant actif » (lignes ~66-77), contredit la décision R6 et échouera à la suite complète. L'adapter : le clic ouvre la fiche du bon combattant.

## Périmètre
- Fichiers à modifier : `tests/mgmtAccueil.test.js` (ce test seulement)
- Fichiers à créer : aucun
- Interdit de toucher : tout le reste

## Étapes
1. Remplacer `assert.equal(r.ecran,'mgmt_presentation_combattant')` par l'attente `mgmt_fiche`, et le sujet lu dans `mgmtPresentationCadre()` par l'id de la fiche ouverte (`MGMT_FICHE.id`). Garder les autres assertions (liens, nom affiché).
2. Renommer le titre du test en « T4 — chaque nom affiché ouvre la fiche du bon combattant (décision R6 d'Anthony, 26/11) » et ajouter ce commentaire de décision au-dessus. Ne pas toucher à l'ancre.

## Critères de fin (vérifiables)
- [ ] `node --test tests/mgmtAccueil.test.js` → 0 échec.
- [ ] `git diff tests/mgmtAccueil.test.js` ne touche que ce test.

## Rapport
Écrire `reports/013-b.md` selon le format de AGENTS.md.
