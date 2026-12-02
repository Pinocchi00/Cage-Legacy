# Brief 012 — « La prochaine chose à faire » annonce la carte mais ouvre le contrat (R2)

Décision d'Anthony (26/11) : on garde l'ordre du jeu (contrat et espoirs d'abord, puis la carte, comme sur la maquette de l'arrivée) ; le bloc dit honnêtement où il mène.

## Objectif
Sur l'écran « Ton arrivée », tant que les espoirs ne sont pas choisis, le bloc jaune et la liste « Tes premiers pas » annoncent « Ton contrat et tes espoirs ». Une fois les espoirs choisis, le bloc annonce la carte et y mène directement.

## Périmètre
- Fichiers à modifier : `mgmt-prise-en-main.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-prise-en-main.js`)
- Fichiers à créer : `tests/mgmtLot2ArriveeBouton.test.js`
- Interdit de toucher : tout le reste

## Contexte utile
- Titre du bloc : `prochainTitre` (`mgmt-prise-en-main.js:228`), lu dans `mgmtAccueilContenu(m).attend.prochaine` (`mgmt-accueil.js:92-100`) ; clic : `CL.mgmtArriveeFin()` (`:315`), qui ouvre l'étape 1 des espoirs quand ils ne sont pas choisis (condition : `mgmtSoireesJoueur(m)===0`, passé fini, `m.espoirs` vide, `m.espoirsPropose` absent).
- Liste « Tes premiers pas » : `:268-272` (commence par « Ouvre la Carte »).
- Extraire la condition « espoirs à choisir » dans une petite fonction pure utilisée par `mgmtArriveeFin` et par l'affichage, pour qu'ils ne divergent plus.

## Étapes
1. Test d'abord : partie neuve, écran `mgmt_arrivee` → le titre du bloc annonce la carte alors que le clic ouvre `mgmt_espoirs_arrivee` ; constater.
2. Extraire la condition, l'utiliser dans `mgmtArriveeFin` et pour le titre : « Ton contrat et tes espoirs » quand elle est vraie.
3. Dans « Tes premiers pas », ajouter en premier « Lis ton contrat et choisis tes espoirs. » quand elle est vraie (numérotation décalée).
4. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Test : espoirs à choisir → titre « Ton contrat et tes espoirs », clic → `mgmt_espoirs_arrivee`.
- [ ] Test : espoirs choisis → titre inchangé par rapport à aujourd'hui, clic → `mgmt_carte`.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/012.md` selon le format de AGENTS.md.
