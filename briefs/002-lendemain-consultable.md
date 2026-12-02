# Brief 002 — Le lendemain reste consultable depuis les Résultats (R41)

Prérequis : brief 001 validé.

## Objectif
Depuis l'écran Résultats, la dernière soirée jouée offre « Le lendemain », qui rouvre l'écran du lendemain en simple consultation. En sortir ramène aux Résultats sans refaire la clôture (l'agenda n'avance pas une deuxième fois).

## Périmètre
- Fichiers à modifier : `mgmt-suivi-cadre.js`, `mgmt-lendemain-cadre.js`, `package.json` (liste `test`), `index.html` (`?v=` des deux `.js`)
- Fichiers à créer : `tests/mgmtLot2Lendemain.test.js`
- Interdit de toucher : tout le reste

## Contexte utile
- Résultats : `scr_mgmt_resultats()` (`mgmt-suivi-cadre.js:610`), touches `keysRegister('mgmt_resultats',…)` (`:898`). La dernière soirée jouée : `s.n===m.eventsPlayed` (variable `derniere`, `:628`).
- Sortie normale du lendemain : `CL.mgmtLendemainResultats()` (`mgmt-lendemain-cadre.js:112`) ; elle fait la clôture (`mgmtAgendaSuivante`, `mgmtNewPile`…). En consultation, elle ne doit rien faire de tout cela.
- Les boutons passent par `mfBouton(libellé,{touche,onclick})`, comme le reste de l'écran.
- Un état d'écran en mémoire (pas dans la sauvegarde) suffit pour le mode consultation, sur le modèle de `MGMT_SU_RE`.

## Étapes
1. Vérifier que l'écran `mgmt_lendemain` s'affiche encore correctement après la clôture (mêmes combattants touchés, mêmes textes). Si ce n'est pas le cas, s'arrêter et l'expliquer dans le rapport (statut BLOQUÉ).
2. Ajouter un mode consultation au lendemain : toutes ses sorties ramènent à `mgmt_resultats` sans appeler la clôture.
3. Ajouter sur les Résultats, pour la dernière soirée jouée seulement, un bouton « Le lendemain » qui ouvre ce mode.
4. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Test : soirée jouée, sortie par « Tous les résultats », clic « Le lendemain » → `G.screen==='mgmt_lendemain'` ; sortie → `mgmt_resultats` ; `m.cal` et `m.cycle` identiques avant et après la consultation.
- [ ] Test : le bouton n'apparaît pas pour une soirée plus ancienne.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/002.md` selon le format de AGENTS.md.
