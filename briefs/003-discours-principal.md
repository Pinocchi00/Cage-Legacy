# Brief 003 — Principal et co-principal mal repérés pour le discours (R37)

## Objectif
Seuls le combat principal (place 1) et le co-principal (place 2) de la carte principale sont reconnus comme tels. Le combat 6 de la soirée (place 4, combat d'ouverture) n'est plus étiqueté « COMBAT PRINCIPAL ».

## Périmètre
- Fichiers à modifier : `mgmt-corps.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-corps.js`)
- Fichiers à créer : `tests/mgmtLot2Discours.test.js`
- Interdit de toucher : tout le reste (en particulier `mgmt-discours.js` et la règle de surprise, traitées dans un lot suivant)

## Contexte utile
- Cause vérifiée : `mgmt-corps.js:634` calcule `position = main.length-1-index`. Depuis le Monde lot 15, `m.card.main[0]` est la place 1 et les combats d'ouverture sont à la FIN du tableau (`mgmt-carte.js:438-462`, `mgmtCartePlaces`). Le dernier combat d'ouverture reçoit donc `position 0` (principal) et l'avant-dernier `1` (co-principal).
- `mgmtDiscoursEligibilite` (`mgmt-discours.js:4`) lit `position` : 0 = principal, 1 = co-principal. Ne pas le modifier.
- `position` est aussi recopié dans `m.hist` (`mgmt-corps.js:684`).
- Carte réduite : `mgmtCartePlaces(m)` donne la vraie place de chaque combat ; s'en servir plutôt que de recalculer.

## Étapes
1. Test d'abord : une carte principale complète avec deux combats d'ouverture ; vérifier que `position` du combat en place 1 vaut 0, en place 2 vaut 1, et que les combats d'ouverture ne valent ni 0 ni 1. Constater l'échec.
2. Corriger le calcul à `mgmt-corps.js:634` : `position` = place − 1 (place 1 → 0).
3. Ajouter au test une carte réduite (moins de combats que `sizeMain`).
4. Test dans `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Le test échoue avant, passe après.
- [ ] Sur une soirée jouée de bout en bout, `mgmtDiscoursEligibilite` ne renvoie `principal`/`co-principal` que pour les places 1 et 2.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0` ; aucun test existant modifié.

## Rapport
Écrire `reports/003.md` selon le format de AGENTS.md.
