# Brief 001 — « Tous les résultats » referme la soirée (R39, R41)

## Objectif
En fin de soirée, le bouton « Tous les résultats » (et sa touche R) referme la soirée comme le chemin normal, puis ouvre les Résultats. Le jeu ne bloque plus et la semaine suivante démarre.

## Périmètre
- Fichiers à modifier : `mgmt-soiree-cadre.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-soiree-cadre.js`)
- Fichiers à créer : `tests/mgmtLot2Resultats.test.js`
- Interdit de toucher : tout le reste

## Contexte utile
- Le bouton fait `CL.go("mgmt_resultats")` sans clôture : `mgmt-soiree-cadre.js:305` (bouton) et `:325` (touche R).
- Chemin normal : `CL.mgmtSoFin()` (`mgmt-soiree-cadre.js:432`) → écran `mgmt_lendemain` → `CL.mgmtLendemainResultats()` (`mgmt-lendemain-cadre.js:112`), qui fait `mgmtAgendaActiver`, `mgmtAgendaSuivante`, `mgmtNewPile`, `saveMgmt()`, remet `MGMT_SU_RE` à zéro, gère `mgmtDemoApresSoiree()`, puis ouvre `mgmt_resultats`.
- `mgmt-screens.js:397` relance une soirée encore « en cours » (`mgmtSoireeEnCours`) : c'est la piste du blocage.
- Patron de test : `tests/mgmtSoireeReprise.test.js` et `tests/mgmtLendemainDemo.test.js` (partie, soirée jouée jusqu'au bout).

## Étapes
1. Écrire d'abord le test qui reproduit le bug : soirée jouée jusqu'au dernier combat, appel de l'action « Tous les résultats », puis retour à l'accueil. Constater l'échec (soirée relancée, ou agenda non avancé). Noter dans le rapport ce qui bloquait exactement.
2. Ajouter dans `Object.assign(CL,{…})` de `mgmt-soiree-cadre.js` une action `mgmtSoFinResultats()` : mêmes gardes et même nettoyage que `mgmtSoFin()` (UI, `delete m.vues`), puis `CL.mgmtLendemainResultats()`. Pas de copie de la logique de clôture.
3. Brancher le bouton (`:305`) et la touche R (`:325`) sur `CL.mgmtSoFinResultats()`.
4. Ajouter le test à `package.json`, monter le `?v=` de `mgmt-soiree-cadre.js`.

## Critères de fin (vérifiables)
- [ ] Le test échoue sur le code d'avant (montré dans le rapport) et passe après.
- [ ] Le test vérifie : écran `mgmt_resultats` ouvert, `mgmtSoireeEnCours(G.mgmt)` faux, agenda avancé d'une soirée, Échap → `mgmt_accueil` sans retour à `mgmt_soiree`.
- [ ] Le chemin « Le lendemain » (Entrée) est inchangé (le test le couvre aussi).
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/001.md` selon le format de AGENTS.md.
