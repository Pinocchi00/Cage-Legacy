# Brief 009 — Jauge des objectifs pleine alors que l'objectif est « en cours » (R34)

Prérequis : brief 008 validé (`mgmtPosteAtteint`).

## Objectif
Sur l'écran Poste, la jauge et l'état de chaque objectif disent la même chose : jauge pleine seulement si l'objectif est atteint ; pour un objectif de rang (organisations, lourd, champion), pas de jauge partielle.

## Périmètre
- Fichiers à modifier : `mgmt-ecran-poste.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-ecran-poste.js`)
- Fichiers à créer : `tests/mgmtLot2ObjectifsJauge.test.js`
- Interdit de toucher : tout le reste

## Contexte utile
- `mgmt-ecran-poste.js:31` : `pourcent = valeur/cible*100`. Pour un rang, plus petit est meilleur : rang 2 pour une cible 4 donne 50 %, rang 4 pour une cible 4 donne 100 % alors que l'état reste « EN COURS ». Pour `lourd-top15`, `valeur` est un nombre de combattants et `cible` un rang : le rapport n'a pas de sens.
- Règle : `o.e` vaut `tenu` ou `fait` → 100 %. Sinon : objectifs de quantité (`popularite`, `salle`, `caisse`) → `valeur/cible` borné à 99 % ; objectifs de rang (`rang-orgs`, `lourd-top15`, `champion-top5`, `manque`) → 0 %.
- L'état affiché (`TENU`/`FAIT`/`EN COURS`) reste lu sur `o.e`, qui ne change qu'à la clôture de soirée. Jauge et état ne peuvent donc plus se contredire.

## Étapes
1. Test d'abord : objectif `rang-orgs` cible 4 et Split 4e avant toute soirée → jauge à 100 % et « EN COURS » ; constater.
2. Appliquer la règle ci-dessus dans le calcul de `pourcent`.
3. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Le test échoue avant, passe après.
- [ ] Aucune ligne de l'écran n'affiche une jauge à 100 % avec « EN COURS ».
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/009.md` selon le format de AGENTS.md.
