# Brief 016 — La croissance annonce des effets qui n'existent pas (R33)

Décision d'Anthony (26/11) : au lot 2, les libellés disent l'effet réel du jeu ; donner un vrai effet aux pistes qui n'en ont pas viendra au lot de l'organisation.

## Objectif
Sur l'onglet « La croissance », chaque palier des quatre pistes (salles, diffuseur, recruteur, agents libres) décrit exactement ce que le code fait à ce niveau, lu dans les constantes du jeu et non écrit en dur. Une piste sans effet en jeu le dit (« Pas encore d'effet en jeu »).

## Périmètre
- Fichiers à modifier : `mgmt-ecran-organisation.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-ecran-organisation.js`)
- Fichiers à créer : `tests/mgmtLot2Croissance.test.js`
- Interdit de toucher : tout le reste (aucun changement de règle)

## Contexte utile
- Les quatre pistes sont écrites en dur : `mgmtCroissanceHtml` (`mgmt-ecran-organisation.js:116-123`), niveaux lus dans `mgmtPaliersCalculer(m).effets`.
- Recruteur, vérifié : le seul effet est −1 % du coût de mission par niveau (`mgmtCroissanceCoutRecruteur`, `mgmt-recruteur.js:15`) ; une seule mission à la fois (`etat.mission`). « La France / l'Europe / le monde » et « 2 missions » sont donc faux.
- Agents libres : aucun usage de `effets.agents` trouvé hors de cet écran (à confirmer par `grep -rn "effets.agents\|\.agents\b" mgmt-*.js`).
- Salles (capacités 1 500 / 4 000 / 9 000 / 16 000) et diffuseur (zones) : vérifier chaque valeur contre le code qui l'applique (`grep -rn "effets.salle\|effets.diffuseur" mgmt-*.js`) ; lire la valeur dans la constante quand elle existe.
- Rester sobre et court : un nom de palier, une ligne de détail chiffrée. Pas de nom géographique si la piste n'a pas d'effet géographique (pour le recruteur : « Niveau 1 » à « Niveau 4 »).

## Étapes
1. Pour chaque piste et chaque niveau, trouver dans le code l'effet réel ; le noter dans le rapport (fichier:ligne).
2. Test d'abord : le détail affiché pour le recruteur au niveau 2 doit contenir « 2 % » ; constater l'échec.
3. Réécrire les quatre lignes `axes` en lisant les constantes ; « Pas encore d'effet en jeu » pour une piste sans effet.
4. Test : pour chaque piste avec effet, le détail affiché correspond à la valeur calculée par le code.

## Critères de fin (vérifiables)
- [ ] Le rapport liste l'effet réel de chaque piste avec sa source.
- [ ] `grep -n "LA FRANCE\|2 missions" mgmt-ecran-organisation.js` → aucune ligne.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/016.md` selon le format de AGENTS.md.
