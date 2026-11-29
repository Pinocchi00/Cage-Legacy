# Brief 015 — « Juste devant / juste derrière » lu à l'envers (R32)

Décision d'Anthony (26/11) : les données sont justes (vérifié sur sa capture) ; le libellé est ambigu. On écrit comme la maquette.

## Objectif
L'encadré du classement des huit organisations écrit « Devant Split : Garden of Blood · 2e » et « Derrière Split : Knuckle Gate · 4e » (nom réel de l'organisation du joueur, rang de la voisine).

## Périmètre
- Fichiers à modifier : `mgmt-guerre-ecran.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-guerre-ecran.js`)
- Fichiers à créer : `tests/mgmtLot2Voisins.test.js`
- Interdit de toucher : tout le reste (`mgmtGuerreClassement` est juste : ne pas le modifier)

## Contexte utile
- `mgmt-guerre-ecran.js:36-46` : `devant`/`derriere` lus dans `split.duelSplit` ; texte `Juste devant : ${devant}` / `Juste derrière : ${derriere}`, « Personne » si vide.
- Le rang d'une ligne : `rows.find(x=>x.id===…).rang`. Nom de l'organisation du joueur : `mgmtOrgNom(m)`. Toujours passer par `esc()`.
- Ordinal : « 1re », puis « 2e », « 3e »…
- Sans voisine : « Personne devant Split » / « Personne derrière Split ».

## Étapes
1. Test d'abord : sur une partie avec monde vivant, l'encadré contient `Devant <org> : <nom> · <rang>e` où `<rang>` vaut le rang de Split moins 1 ; constater l'échec.
2. Changer les deux libellés.
3. Test aussi pour Split 1re (personne devant).

## Critères de fin (vérifiables)
- [ ] Le test échoue avant, passe après.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/015.md` selon le format de AGENTS.md.
