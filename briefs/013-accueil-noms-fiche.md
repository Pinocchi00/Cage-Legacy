# Brief 013 — Un nom cliqué à l'accueil ouvre un écran inconnu (R6)

Décision d'Anthony (R6, confirmée le 26/11) : un nom cliqué à l'accueil ouvre la fiche du combattant, pour tous les noms de l'accueil. La présentation reste accessible depuis la carte et la soirée.

## Objectif
Tout clic sur un nom de l'accueil (et la touche qui fait la même chose) ouvre `mgmt_fiche`, avec retour à l'accueil.

## Périmètre
- Fichiers à modifier : `mgmt-accueil.js`, `tests/mgmtPresentationEntrees.test.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-accueil.js`)
- Fichiers à créer : `tests/mgmtLot2AccueilFiche.test.js`
- Interdit de toucher : tout le reste (les entrées de présentation de la carte, des préliminaires et de la soirée restent)

## Contexte utile
- `mgmt-accueil.js:324` : `mgmtAccueilNom(id){if(!CL.mgmtPresentationOuvrir('combattant',[id])) CL.mgmtFiche(id);}` ; aussi appelé par la touche à `:338`.
- `tests/mgmtPresentationEntrees.test.js` attend la présentation depuis l'accueil (au moins les lignes ~30, 158-162, 194-196 : vérifier). Adapter UNIQUEMENT les assertions qui concernent l'accueil, avec le commentaire `// Décision R6 d'Anthony (26/11) : l'accueil ouvre la fiche.` Ne pas toucher aux assertions des autres entrées.
- `CL.mgmtFiche` (`mgmt-screens.js:325`) accepte déjà `mgmt_accueil` comme écran de retour.

## Étapes
1. Nouveau test d'abord : clic sur un nom de l'accueil → `G.screen==='mgmt_fiche'`, puis retour → `mgmt_accueil`. Constater l'échec.
2. `mgmtAccueilNom` ouvre la fiche directement.
3. Adapter `tests/mgmtPresentationEntrees.test.js` comme indiqué ; lister dans le rapport chaque assertion changée (ligne avant / après).
4. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Le nouveau test échoue avant, passe après.
- [ ] `git diff tests/mgmtPresentationEntrees.test.js` ne touche que des assertions de l'accueil, chacune avec le commentaire de décision.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/013.md` selon le format de AGENTS.md.
