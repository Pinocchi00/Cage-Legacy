# Brief 008 — Objectifs du patron déjà atteints à l'arrivée (R2, R34)

## Objectif
À l'arrivée, aucun objectif du patron n'est déjà atteint : s'il l'est, il monte d'un cran ; au sommet, il devient « garder ». Le texte de chaque objectif dit sa vraie cible. Les échelles sont les mêmes pour toutes les organisations (décision d'Anthony, point tranché n° 9).

## Périmètre
- Fichiers à modifier : `mgmt-poste.js`, `mgmt-ecran-espoirs-arrivee.js`, `package.json` (liste `test`), `index.html` (`?v=` des deux `.js`)
- Fichiers à créer : `tests/mgmtLot2Objectifs.test.js`
- Interdit de toucher : tout le reste (la jauge de l'écran Poste est le brief 009)

## Contexte utile
- `mgmtPosteInit` (`mgmt-poste.js:24`) : `lourd-top15` (cible 15) et `champion-top5` (cible 5) sont ajoutés sans vérifier s'ils sont déjà acquis ; `rang-orgs` et `popularite` déjà acquis sont retirés.
- `mgmtPosteValeur` (`:43`) compte les lourds du top 15 et les champions du top 5 avec des seuils écrits en dur (15, 5) : il faut lire `o.cible`. Même chose pour le test « atteint » de `mgmtPosteSoiree` (`:55`).
- Textes : `mgmtPosteObjectifTexte` (`mgmt-ecran-espoirs-arrivee.js:10`) écrit « Finir dans les quatre premières organisations » quelle que soit la cible (Split est 3e et la cible vaut 2).
- Échelles (identiques partout) :
  - `rang-orgs` : cible = rang actuel − 1 ; déjà 1er → garder la 1re place.
  - `popularite` : seuil suivant de `MGMT_POSTE.seuils.popularite` ; au-delà du dernier → garder.
  - `lourd-top15` : meilleur rang mondial d'un lourd de Split ; crans 15, 10, 5, 1 ; cible = premier cran strictement meilleur ; déjà n°1 → garder.
  - `champion-top5` : meilleur rang mondial d'un champion de Split ; crans 5, 3, 1 ; même règle.
- Un objectif « garder » porte `garder:true` ; il est atteint tant que la condition tient. Les sauvegardes existantes (sans `garder`, cibles 15 et 5) doivent donner le même résultat qu'avant.

## Étapes
1. Test d'abord : partie où un lourd de Split est 2e mondial et Split 3e → aucun objectif atteint à l'arrivée ; constater l'échec.
2. Ajouter dans `mgmt-poste.js` une fonction pure `mgmtPosteAtteint(m,o)` (seule définition de « atteint ») et s'en servir dans `mgmtPosteInit` et `mgmtPosteSoiree`.
3. Appliquer les échelles ci-dessus dans `mgmtPosteInit` ; faire lire `o.cible` à `mgmtPosteValeur`.
4. Textes lisant la cible et `garder` (ex. « Finir dans les 2 premières organisations », « Garder la 1re place des huit », « Un poids lourd dans le top 10 mondial », « Garder un poids lourd n°1 mondial »).
5. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Test : pour 3 graines différentes, `mgmtPosteInit` ne crée aucun objectif non « garder » déjà atteint.
- [ ] Test : un objectif de sauvegarde ancienne (`lourd-top15`, cible 15) est évalué comme avant.
- [ ] Test : le texte de `rang-orgs` contient la cible réelle.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/008.md` selon le format de AGENTS.md.
