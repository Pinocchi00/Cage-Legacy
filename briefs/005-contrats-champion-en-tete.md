# Brief 005 — Le champion en tête de la liste des Contrats (R23)

## Objectif
Dans les Contrats, pour chaque catégorie, le champion est toujours listé avant le n°1, puis les classés dans l'ordre affiché, puis les non-classés.

## Périmètre
- Fichiers à modifier : `mgmt-contrats-ecran.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-contrats-ecran.js`)
- Fichiers à créer : `tests/mgmtLot2ContratsTri.test.js`
- Interdit de toucher : tout le reste

## Contexte utile
- Cause vérifiée : le tri (`mgmt-contrats-ecran.js:23`) utilise `mgmtDivisionRank(m,f)`, le rang brut où le champion garde sa place de calcul (il peut être 2e). L'affichage utilise `mgmtRangAffichable(m,f)` (`mgmt-ecran-carte.js:62`) : `'C'` pour le champion, puis les autres renumérotés sans lui. D'où « 1 » listé avant « C ».
- Champion d'une catégorie : `mgmtSplitTitle(m,div)` (`t.id`).

## Étapes
1. Test d'abord : forcer une catégorie où le champion n'est pas 1er du classement brut ; vérifier l'ordre des lignes de l'écran (ou de la fonction qui construit la liste, ligne 23). Constater l'échec.
2. Trier sur l'ordre affiché : champion d'abord, puis le rang affiché, puis les non-classés ; garder ensuite le départage actuel par id.
3. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Le test échoue avant, passe après.
- [ ] Pour toutes les catégories d'une partie de test, la première ligne de chaque catégorie qui a un champion affiche `C`.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/005.md` selon le format de AGENTS.md.
