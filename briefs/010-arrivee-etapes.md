# Brief 010 — Arrivée : étape 2 en double et fiche qui fait sauter l'étape (R3, R4)

## Objectif
L'arrivée compte deux étapes au lieu de trois : « Ton contrat » (avec ce qui manque) puis « Tes espoirs » (décision d'Anthony, Q3 : fusion). Ouvrir la fiche d'un espoir puis revenir ramène à la même étape, au même espoir sélectionné, et la sortie finale va toujours à la carte.

## Périmètre
- Fichiers à modifier : `mgmt-ecran-espoirs-arrivee.js`, `package.json` (liste `test`), `index.html` (`?v=` de `mgmt-ecran-espoirs-arrivee.js`)
- Fichiers à créer : `tests/mgmtLot2Arrivee.test.js`
- Interdit de toucher : tout le reste. Pas de refonte visuelle (elle viendra avec la maquette `maquettes/lot1-charte/arrivee.js`) ; le nombre d'espoirs à garder ne change pas ici.

## Contexte utile
- `MGMT_ESP_ARRIVEE={etape,retour,i}` (`:20`). Avec un poste, il y a 3 étapes ; les étapes 1 et 2 rendent toutes deux `mgmtEspArriveeContratHtml` (`:25-35`), d'où le doublon.
- La logique « dernière étape = choix des espoirs » est écrite `etape===(G.mgmt.poste?3:2)` à plusieurs endroits (`:177`, `:186-188` et ailleurs dans le fichier : tout chercher).
- `mgmtEspArriveeFiche(id)` (`:180`) écrase `MGMT_ESP_ARRIVEE.retour` par `'mgmt_espoirs_arrivee'` : la destination finale (`'mgmt_carte'`, posée par `CL.mgmtArriveeFin`, `mgmt-prise-en-main.js:315`) est perdue. Le retour de fiche passe déjà par `CL.mgmtFiche` (`mgmt-screens.js:325`), qui revient à `G.screen`.
- Les tests existants de l'arrivée (`grep -l mgmt_espoirs_arrivee tests/*`) peuvent compter 3 étapes : s'ils cassent, les adapter en citant « décision Q3 d'Anthony : fusion » dans un commentaire, et le dire dans le rapport.

## Étapes
1. Test d'abord : (a) avec un poste, le contenu des étapes 1 et 2 est identique ; (b) étape des espoirs, sélection sur le 3e, ouverture de la fiche, retour → même étape, `i` inchangé, puis validation → `mgmt_carte`. Constater les échecs.
2. Fusionner : 2 étapes avec ou sans poste ; une seule constante ou fonction pour « l'étape des espoirs ».
3. Ne plus écraser `retour` dans `mgmtEspArriveeFiche`.
4. Test, `package.json`, `?v=`.

## Critères de fin (vérifiables)
- [ ] Les deux cas du test échouent avant, passent après.
- [ ] `grep -n "poste?3:2" mgmt-ecran-espoirs-arrivee.js` → aucune ligne.
- [ ] `npm run check 2>&1 | tail -30` → `# fail 0`

## Rapport
Écrire `reports/010.md` selon le format de AGENTS.md.
