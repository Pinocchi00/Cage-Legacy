# Brief 014 — Une proposition s'affiche alors que rien n'est proposé (R23)

Décision d'Anthony (26/11) : tant que le joueur n'a rien réglé, « Tu proposes » et la durée du nouveau contrat restent vides.

## Objectif
Dans le panneau du nouveau contrat (Contrats), « Tu proposes, par combat » affiche « — » et aucune durée n'est présélectionnée tant que le joueur n'a pas touché la bourse ou la durée. « Proposer ce contrat » ne fait rien tant que les deux ne sont pas réglés. Le premier réglage part des valeurs d'aujourd'hui (la demande du combattant, la durée par défaut).

## Périmètre
- Fichiers à modifier : `mgmt-contrats-ecran.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-contrats-ecran.js`)
- Fichiers à créer : `tests/mgmtLot2ContratsProposition.test.js`
- Interdit de toucher : tout le reste (règles de négociation dans `mgmt-contrats.js` comprises)

## Contexte utile
- `mgmt-contrats-ecran.js:119` : `b = Number.isFinite(F.b) ? F.b : demande` ; affichage `:133` (« Il demande » / « Tu proposes »). Chercher de la même façon où la durée (sélecteur 1 à 8) prend sa valeur par défaut.
- Réglages : touches `+`/`−` (bourse) et `←`/`→` (durée), et leurs boutons ; action « Proposer ce contrat » (Entrée).
- Le « 3 sur 8 » relevé par Anthony est ce sélecteur prérempli, pas le compteur de combats restants (vérifié sur la capture) : le compteur ne change pas.
- L'état du panneau vit en mémoire (`F`), pas dans la sauvegarde.

## Étapes
1. Test d'abord : ouvrir un renouvellement sans rien toucher → « Tu proposes » affiche un montant ; constater.
2. Valeurs « non réglées » : bourse et durée vides à l'ouverture d'un contrat, et à chaque changement de combattant sélectionné.
3. Premier `+`/`−` : part de la demande ; premier `←`/`→` : part de la durée par défaut d'aujourd'hui.
4. « Proposer » sans les deux réglages : rien ne part (aucun appel de négociation).
5. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Test : à l'ouverture, le HTML du panneau contient « — » pour « Tu proposes » et aucune case de durée choisie.
- [ ] Test : Entrée sans réglage → aucune proposition ; après `+` et `→` → proposition envoyée avec ces valeurs.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0` ; si un test existant casse parce qu'il comptait sur le préremplissage, s'arrêter et le signaler sans le modifier.

## Rapport
Écrire `reports/014.md` selon le format de AGENTS.md.
