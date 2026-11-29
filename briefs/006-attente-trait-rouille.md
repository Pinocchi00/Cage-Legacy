# Brief 006 — « Sans combat depuis 553 cycles » (R23)

## Objectif
Le fait du trait « Rouillé » donne une durée juste et lisible (« sans combat depuis 8 mois », « depuis 2 ans »), jamais un nombre de cycles. La durée correspond au vrai dernier combat du combattant.

## Périmètre
- Fichiers à modifier : `mgmt-traits.js`, `mgmt-traits-textes.js`, `package.json` (liste `test`), `index.html` (`?v=` des deux `.js`)
- Fichiers à créer : `tests/mgmtLot2Attente.test.js`
- Interdit de toucher : tout le reste

## Contexte utile
- Texte : `mgmt-traits-textes.js:29`, `rouille:{fait:'sans combat depuis {cyclesDepuisDernier} cycles',…}`.
- Valeur : `mgmt-traits.js:120`, `cyclesDepuisDernier = cycle - all[all.length-1].c` (999 sans combat). Condition du trait : `mgmt-traits.js:44` (`>=39`). 553 cycles = 53 ans : la base de `c` des combats lus ne correspond probablement pas à `m.cycle` (passé hérité, autre organisation). À établir.
- Les gabarits ont déjà des formateurs (`{pct:…}`, `{mmss:…}`, `{dec:…}`) : trouver où ils sont appliqués et en ajouter un pour une durée, plutôt que d'écrire le texte à la main.
- Conversion déjà utilisée : `mois = cycles*MGMT_EVENT_WEEKS/4.345` (`mgmt-raisons.js:253`). Format : moins de 24 mois → « N mois » (1 mois au minimum) ; 24 mois et plus → « N ans » (arrondi à l'année inférieure).
- Patron de partie : `tests/mgmtLot57T1.test.js`.

## Étapes
1. Test d'abord : sur une partie avec passé, trouver un combattant dont le fait affiché contient « cycles », ou dont la durée ne correspond pas à son dernier combat de `m.hist`. Expliquer dans le rapport d'où venait le 553.
2. Corriger le calcul pour qu'il parte du dernier combat réel, dans la même base de cycles que `m.cycle`.
3. Remplacer `{cyclesDepuisDernier} cycles` par le formateur de durée. Ne pas changer la condition `>=39` du trait.
4. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Aucun fait de trait d'une partie de test ne contient le mot « cycle ».
- [ ] Pour 3 combattants rouillés, la durée affichée correspond à leur dernier combat dans `m.hist`.
- [ ] Le formateur est testé : 1, 23, 24, 53 mois → « 1 mois », « 23 mois », « 2 ans », « 4 ans ».
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/006.md` selon le format de AGENTS.md.
