# Brief 004-b — Correction : frontière du passé et index des faits de titre

## Objectif
Le filtre des défis doit séparer le passé hérité de la partie du joueur avec la bonne unité, sans casser les références aux combats.

## Défauts relevés dans le brief 004 (`mgmt-defis.js`)
1. `hist.filter(t=>t.c>passe)` compare un **cycle** (`t.c`) à un **nombre de soirées** (`m.passe.soirees`). Rien ne garantit que les deux coïncident ; même défaut pour `f.c<=passe` sur les faits de titre.
2. `hist` est maintenant un tableau filtré, mais `titleFacts` fait encore `hist[f.fight]`, où `f.fight` est un index dans `m.hist` complet : le mauvais combat est lu. Les `{t,i}` de `soiree`/`saison` portent aussi un index qui ne correspond plus à `m.hist`.

## Périmètre
- Fichiers à modifier : `mgmt-defis.js`, `index.html` (`?v=`)
- Fichiers à créer : aucun (ajouter les cas à `tests/mgmtLot2Defis.test.js`)
- Interdit de toucher : tout le reste

## Étapes
1. Établir la frontière réelle : le cycle (ou l'index dans `m.hist`) du premier combat joué par le joueur. Chercher ce que `mgmt-passe.js` (`m.passe`, ligne 70) et la fin du passé enregistrent ; si rien n'existe, la frontière la plus sûre est « combat dont le numéro de soirée est > `m.passe.soirees` » quand ce numéro est disponible dans `m.hist`. Expliquer le choix dans le rapport.
2. Ne plus filtrer `m.hist` en le recopiant : garder `m.hist` entier et les vrais index, et ignorer les entrées du passé au moment du test (`if(avantArrivee(t)) continue;`).
3. Même frontière pour `mgmtDefisListe` (vieilles sauvegardes) si l'unité de `s` le permet ; sinon le dire.
4. Test : un fait de titre postérieur à l'arrivée renvoie bien au combat `m.hist[f.fight]` ; aucun défi réussi à l'arrivée (cas existant).

## Critères de fin (vérifiables)
- [ ] `node --test tests/mgmtLot2Defis.test.js` → 0 échec, avec le nouveau cas d'index.
- [ ] `npm run lint` passe.

## Rapport
Écrire `reports/004-b.md` selon le format de AGENTS.md.
