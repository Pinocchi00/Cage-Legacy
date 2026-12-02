# Brief 011 — Un classé sans série ni dernier combat (R18, enquête)

## Objectif
Établir pourquoi un combattant classé (capture : n°4 des légers, George Morgan, 29-8-0) n'a ni série ni dernier combat, et corriger si la cause est un défaut de lecture. Si la cause est un combattant créé avec un palmarès sans combats détaillés, ne rien corriger : le rapport le prouve (ce sera le lot « Monde crédible »).

## Périmètre
- Fichiers à modifier : `mgmt-suivi-cadre.js` seulement si la cause est un défaut de lecture, `package.json` (liste `test`), `index.html` (`?v=` si `mgmt-suivi-cadre.js` change)
- Fichiers à créer : `tests/mgmtLot2ClassementHistorique.test.js`
- Interdit de toucher : tout le reste, en particulier la génération du monde et du passé.

## Contexte utile
- Ligne du classement : `mgmt-suivi-cadre.js:73-78` (`x.serie`, `x.dernier` ; « — » quand `dernier` est vide).
- Série : `mgmtSerieTexte(mgmtSerie(m,f))` (`:160`). Le combattant peut venir d'une autre organisation (`m.orgs[id].hist`) ou du passé hérité.
- Patron de partie : `tests/mgmtLot57T1.test.js` (`mgmtPasseGenerer`, `mgmtMondeVivantGenerer`).

## Étapes
1. Test : sur 3 graines, pour chaque catégorie, chaque classé du top 15 avec `W+L>0` doit avoir une série et un dernier combat. Lister les cas en échec.
2. Pour chaque cas : chercher ses combats dans `m.hist` et dans `m.orgs[*].hist`. S'ils existent et ne sont pas lus → défaut de lecture : corriger la lecture. S'ils n'existent nulle part → palmarès sans combats détaillés : ne pas corriger, marquer le test `todo` avec la raison, statut PARTIEL.
3. Rapport : nombre de cas, cause prouvée (identifiants, où le palmarès a été créé).

## Critères de fin (vérifiables)
- [ ] Le rapport donne la cause avec un exemple chiffré.
- [ ] Si correction : le test échoue avant, passe après.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/011.md` selon le format de AGENTS.md.
