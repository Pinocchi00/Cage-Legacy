# Brief 004 — Défis réussis avant l'arrivée du joueur (R35)

## Objectif
Aucun défi n'est réussi à l'arrivée du joueur. Les défis ne comptent que ce qui se passe à partir de sa première soirée. Les parties déjà sauvegardées n'affichent plus les défis « réussis » pendant le passé hérité.

## Périmètre
- Fichiers à modifier : `mgmt-corps.js`, `mgmt-defis.js`, `package.json` (liste `test`), `index.html` (`?v=` des deux `.js`)
- Fichiers à créer : `tests/mgmtLot2Defis.test.js`
- Interdit de toucher : tout le reste (catalogue `mgmt-defis-data.js` compris)

## Contexte utile
- `mgmt-corps.js:777` appelle `mgmtDefisSoiree(m)` à chaque clôture de soirée, y compris pendant la simulation du passé hérité. Le passé se reconnaît avec `mgmtHorsPasse(m)` (`mgmt-corps.js:798`, faux pendant le passé).
- `mgmtDefisContexte(m)` (`mgmt-defis.js:70`) lit tout `m.hist` et tous les `title_fight` de `m.facts`, passé compris : les défis cumulés (champions, défenses, séries…) se remplissent avec l'histoire de l'organisation.
- Repère du passé : `m.passe.soirees` (nombre de soirées héritées) ; une soirée du joueur a `n > m.passe.soirees` (voir `mgmt-suivi-cadre.js:628`). Les entrées `m.defis.ok[id].s` portent `m.eventsPlayed` au moment du succès.
- Patron de partie avec passé : `tests/mgmtLot57T1.test.js` (`mgmtPasseGenerer`, `mgmtMondeVivantGenerer`).

## Étapes
1. Test d'abord : partie neuve avec passé hérité → `mgmtDefisListe(G.mgmt).filter(x=>x.ok).length` doit valoir 0. Constater l'échec.
2. `mgmt-corps.js:777` : n'évaluer les défis que si `mgmtHorsPasse(m)`.
3. `mgmtDefisContexte` : ne garder que les combats et les faits de titre postérieurs à l'arrivée du joueur.
4. `mgmtDefisListe` : ne pas compter comme réussi un défi dont `s <= m.passe.soirees` (vieilles sauvegardes). Lecture seule, rien n'est effacé de la sauvegarde.
5. Test : après une soirée du joueur, un défi de soirée simple (ex. `soiree_combats`) peut être réussi ; un défi cumulé n'est pas rempli par le passé.

## Critères de fin (vérifiables)
- [ ] Le test « 0 défi à l'arrivée » échoue avant, passe après.
- [ ] Le test « vieille sauvegarde » (entrée `ok` avec `s` dans le passé) → non comptée.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0` ; si un test existant casse, s'arrêter et le signaler sans le modifier.

## Rapport
Écrire `reports/004.md` selon le format de AGENTS.md.
