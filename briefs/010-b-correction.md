# Brief 010-b — Correction : le style de l'étape « Ce qui manque » tombe sur les espoirs

## Objectif
Après la fusion, le bloc `<style>` de mise en page `mesure` (`mgmt-ecran-espoirs-arrivee.js`, ligne `const mesure=step===(m.poste?2:1)?…`) s'applique à l'étape des espoirs quand il y a un poste. Il doit s'appliquer à l'étape 1 dans les deux cas (avant la fusion, avec un poste, il habillait l'étape 2, dont le contenu est maintenant l'étape 1).

## Périmètre
- Fichiers à modifier : `mgmt-ecran-espoirs-arrivee.js`, `index.html` (`?v=`)
- Fichiers à créer : aucun (ajouter le cas à `tests/mgmtLot2Arrivee.test.js`)
- Interdit de toucher : tout le reste

## Étapes
1. Test d'abord : avec un poste, le HTML de l'étape 2 (espoirs) ne contient pas ce bloc de style (repérer une chaîne propre au bloc, ex. `.ma-scene{top:128px;height:856px}`), et l'étape 1 le contient. Constater l'échec.
2. Condition : `step===1`.
3. Chercher dans le fichier toute autre condition encore écrite pour trois étapes (`step<=2`, `step===2&&m.poste`…) et la signaler dans le rapport ; corriger seulement celles qui sont fausses avec deux étapes.

## Critères de fin (vérifiables)
- [ ] `node --test tests/mgmtLot2Arrivee.test.js` → 0 échec, nouveau cas compris.
- [ ] `npm run lint` passe.

## Rapport
Écrire `reports/010-b.md` selon le format de AGENTS.md.
