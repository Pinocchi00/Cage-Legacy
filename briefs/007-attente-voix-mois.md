# Brief 007 — « 53 mois que j'attends » (R23)

Prérequis : brief 006 validé (formateur de durée).

## Objectif
La parole d'un combattant inactif donne une durée juste et lisible : en mois sous deux ans, en années au-delà. La durée correspond à son vrai dernier combat.

## Périmètre
- Fichiers à modifier : `mgmt-voix.js`, `mgmt-voix-data.js`, `package.json` (liste `test`), `index.html` (`?v=` des deux `.js`)
- Fichiers à créer : aucun (ajouter les cas à `tests/mgmtLot2Attente.test.js`, créé au brief 006)
- Interdit de toucher : tout le reste

## Contexte utile
- `mgmt-voix.js:150-152` : `ctx.mois = round((m.cycle - f.lastCycle) * MGMT_VOIX_MOIS_PAR_CYCLE)` ; constante `mgmt-voix.js:20-21`.
- Gabarits : `mgmt-voix-data.js:42` et `:120` (« {mois} mois que j'attends »). « 53 mois » doit devenir « 4 ans » : le mot « mois » doit donc sortir du gabarit. Remplacer `{mois} mois` par un `{attente}` rempli avec le formateur de durée du brief 006 ; ne rien changer d'autre dans ces phrases.
- Vérifier que `f.lastCycle` est bien mis à jour par les combats joués hors de Split et par le passé hérité ; sinon partir du dernier combat réel de `m.hist`, comme au brief 006.

## Étapes
1. Test d'abord : un combattant de partie avec passé, situation `inactivite` ; comparer la durée dite et son dernier combat réel. Constater l'écart ou l'affichage « N mois » au-delà de 24 mois.
2. Corriger le calcul si besoin, remplir `{attente}`, adapter les deux gabarits.
3. Chercher (`grep "{mois}"`) d'autres gabarits de voix qui lisent `ctx.mois` ; les signaler dans le rapport sans les modifier.

## Critères de fin (vérifiables)
- [ ] Le test échoue avant, passe après.
- [ ] Aucune parole générée sur une partie de test ne contient « N mois » avec N ≥ 24.
- [ ] `npm run lint:content` passe (textes).
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/007.md` selon le format de AGENTS.md.
