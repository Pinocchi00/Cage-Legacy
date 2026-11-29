# Brief 017 — Mettre à jour les tests que les décisions du lot 2 rendent caducs

## Objectif
Cinq tests existants vérifient l'ancien comportement que des décisions d'Anthony ont changé. Les mettre à jour, en citant la décision au-dessus de chaque assertion modifiée. Aucun code du jeu ne change.

## Périmètre
- Fichiers à modifier : `tests/mgmtLot43T2.test.js`, `tests/mgmtLot57T1.test.js`, `tests/mgmtLot55T1.test.js` (le seul test « Fidélité lot 85 »), `tests/mgmtPasse.test.js` (le seul test « empreinte »)
- Fichiers à créer : aucun
- Interdit de toucher : tout le reste, en particulier le test « Carnet — le passé ne remplit pas les compteurs… » de `mgmtLot55T1.test.js` (c'est une vraie régression, traitée à part).

## Changements
1. `mgmtLot43T2.test.js`, trois tests (lignes ~9, ~19, ~29) : ils attendent trois étapes d'arrivée (« 1 TON CONTRAT · 2 CE QUI MANQUE · 3 TES TROIS ESPOIRS », 3 panneaux). Décision Q3 d'Anthony : « Ton contrat » et « Ce qui manque » fusionnent ; il y a deux étapes (« TON CONTRAT · CE QUI MANQUE », puis « TES TROIS ESPOIRS »). Adapter aux deux étapes réelles en gardant tout ce qui vérifie les données (valeurs des objectifs, six cartes, sélection actionnable).
2. `mgmtLot57T1.test.js`, deux tests (lignes ~87, ~291) : ils attendent « Juste devant ». Décision R32 d'Anthony (26/11) : « Devant <organisation> : <nom> · <rang>e ». Adapter l'expression régulière ; garder la vérification de la voisine et de l'échappement.
3. `mgmtLot55T1.test.js`, test « Fidélité lot 85 » : il inscrit `m.defis.ok` avec `s:2` dans une partie dont le passé compte 3 soirées, puis attend 1 défi réussi. Décision R35 : un succès daté du passé hérité ne compte pas. Dater ce succès après le passé (`s` > `m.passe.soirees`, en ajustant `m.eventsPlayed` si nécessaire) ; garder les autres assertions.
4. `mgmtPasse.test.js`, test « empreinte » (ligne ~75) : l'empreinte d'une partie de trois soirées change parce que le brief 003 enregistre maintenant la vraie place du combat principal dans `m.hist` (décision R37). Vérifier d'abord, en affichant les deux états, que la seule différence est le champ `position` des combats ; si c'est le cas, mettre à jour l'empreinte attendue avec le commentaire de décision ; sinon s'arrêter et le dire (statut BLOQUÉ).

## Critères de fin (vérifiables)
- [ ] `node --test tests/mgmtLot43T2.test.js tests/mgmtLot57T1.test.js tests/mgmtPasse.test.js` → 0 échec.
- [ ] `node --test tests/mgmtLot55T1.test.js` → seul le test « Carnet — le passé ne remplit pas les compteurs… » échoue encore.
- [ ] Chaque assertion modifiée porte un commentaire `// Décision <Q3|R32|R35|R37> d'Anthony`.

## Rapport
Écrire `reports/017.md` selon le format de AGENTS.md.
