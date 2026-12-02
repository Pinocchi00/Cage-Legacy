# Brief 004-c — Défis : reprendre avec la frontière du passé qui existe déjà (R35)

Les briefs 004 et 004-b ont été rejetés : ils filtrent `m.hist` à l'intérieur de `mgmtDefisContexte`, ce qui fausse les index et retire les couronnements du passé dont dépend le décompte des défenses (test « Carnet — le passé ne remplit pas les compteurs, mais établit les couronnements antérieurs », `tests/mgmtLot55T1.test.js:257`, qui doit repasser sans être modifié).

## Objectif
Un défi n'est jamais réussi grâce au passé hérité. Le passé sert seulement de contexte (couronnements antérieurs), exactement comme le carnet le fait déjà.

## Périmètre
- Fichiers à modifier : `mgmt-defis.js`, `mgmt-ceremonie.js`, `index.html` (`?v=` des deux `.js`), `tests/mgmtLot2Defis.test.js`
- Fichiers à créer : aucun
- Interdit de toucher : tout le reste ; `mgmt-corps.js` garde la garde `mgmtHorsPasse(m)` du brief 004 telle quelle.

## Contexte utile
- La bonne frontière existe : `mgmtCarnetProgressionContexte` (`mgmt-ceremonie.js:133`) part de `mgmtDefisContexte(m)` complet, puis ne garde comme « du joueur » que les combats `t.p!==true && i>=m.passe.nHist` (et `nFacts` pour les faits), en laissant `null` à la place des autres pour garder les index.
- `mgmtDefiReussi` (`mgmt-defis.js`, vers la ligne 250) évalue sur `mgmtDefisContexte(m)` complet : c'est ce qui laisse le passé réussir des défis.

## Étapes
1. Remettre `mgmtDefisContexte` exactement comme sur `main` (aucun filtre de passé dedans) : `git show 14cc5712:mgmt-defis.js` donne la version d'origine ; ne reprendre que cette fonction.
2. Extraire la partie « joueur seulement » de `mgmtCarnetProgressionContexte` dans une fonction pure de `mgmt-defis.js`, `mgmtDefisContexteJoueur(m)`, et la faire appeler par `mgmtCarnetProgressionContexte` (même résultat qu'avant pour le carnet).
3. `mgmtDefiReussi` évalue sur `mgmtDefisContexteJoueur(m)`.
4. Garder le filtre de `mgmtDefisListe` (succès daté du passé ignoré, vieilles sauvegardes).
5. `tests/mgmtLot2Defis.test.js` : garder « 0 défi réussi à l'arrivée » et « vieille sauvegarde » ; remplacer le cas d'index de 004-b par : une défense jouée après l'arrivée, par un champion couronné dans le passé, compte comme défense.

## Critères de fin (vérifiables)
- [ ] `node --test tests/mgmtLot2Defis.test.js tests/mgmtLot55T1.test.js` → 0 échec, sans modifier `mgmtLot55T1.test.js`.
- [ ] `git diff 14cc5712 -- mgmt-defis.js` ne montre aucun changement dans le corps de `mgmtDefisContexte`.
- [ ] `npm run lint` passe. Pas de suite complète, pas de sous-agent.

## Rapport
Écrire `reports/004-c.md` selon le format de AGENTS.md.
