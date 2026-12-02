"use strict";
/* CAGE LEGACY — mgmt-corps.js
   ============================================================================
   MODE MANAGEMENT — le corps et la soirée : état physique caché (traumatisme
    0-100, récupération lente au repos avec une part acquise), vieillissement
    dérivé séparément, sans rnd pour les niveau 1, profil de combat régénéré à
    l'identique (SEED sauvegardé puis restauré),
   couplage au moteur sans le modifier (simulateFight appelé, jamais édité),
   conséquences (blessures, suspensions, fin de carrière médicale), soirée
   calculée en une fois et trace rejouable de chaque combat (lot 3 T1 :
   l'instantané d'avant combat + l'état de la RNG, jamais le déroulé). Issu
   de mgmt-bureau.js, découpage de la dette
   CLAUDE.md §10 (ancre MGMT_LOT3A_CORPS, avec MGMT_LOT1_STYLE_STABLE
   imbriquée où elle est). Aucune voix, aucune réplique. Aucun accès DOM :
   le rendu vit dans mgmt-screens.js.

   Constantes évaluées au chargement : toutes littérales (MGMT_TRAUMA_MAX
   à MGMT_INJURY_KD) — aucune dépendance de chargement. Les fonctions
   dépendent au runtime de engine*.js (simulateFight, rollInjury, SEED,
   setSeed, makeFighter, num, clamp), ui-01-roster-matchmaking.js
   (correlatedRecord), mgmt-data.js (MGMT_EVENT_WEEKS, MGMT_BODY_THRESHOLD,
   MGMT_RAISONS), mgmt-bureau.js, mgmt-carte.js et mgmt-save.js.
   RNG : exclusivement la RNG à graine, jamais de tirage non seedé.
   ============================================================================ */

/* ==== [ANCRE: MGMT_LOT3A_CORPS] — Lot 3a le corps et la soirée : état
   physique caché (traumatisme 0-100, récupération lente au repos avec une
   part acquise), dérivation sans rnd pour les niveau 1, profil de combat
   régénéré à l'identique (SEED
   sauvegardé puis restauré), couplage au moteur sans le modifier
   (simulateFight appelé, jamais édité), conséquences (blessures,
   suspensions, fin de carrière médicale) et soirée calculée en une fois.
   Aucune voix, aucune réplique : là où Clara parlera (lot 3b), les écrans
   laissent l'emplacement vide. ==== */
const MGMT_TRAUMA_MAX=100;
const MGMT_TRAUMA_START_CAP=85;
const MGMT_KO_SHARE=26;
const MGMT_KO_TRAUMA=2;
const MGMT_TRAUMA_PERMANENT_SHARE=0.51;
const MGMT_TRAUMA_RECOVERY_PER_CYCLE=5;
const MGMT_CHIN_WEAR=0.55;
const MGMT_CHIN_FLOOR=0.35;
const MGMT_GAIN_CAP=45;
const MGMT_HEAD_SUSP=30;
const MGMT_INJURY_BASE=0.02;
const MGMT_INJURY_HEAD=0.004;
const MGMT_INJURY_TRAUMA=0.0015;
/* Combat lot 2 (22/10/2026, audit D9) : base 0,03 -> 0,02, knockdown 0,05 -> 0,02 — environ une blessure grave sur six combats, plus une sur trois. */
const MGMT_INJURY_KD=0.02;

/** Hachage stable FNV-1a 32 bits d'une chaîne : pur, ne consomme jamais
 *  rnd() — la dérivation du traumatisme n'avance pas la suite des tirages.
 *  @returns {number} entier non signé. */
function mgmtHashId(s){
  let h=0x811c9dc5;
  const str=String(s);
  for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,0x01000193); }
  return h>>>0;
}

/** Traumatisme initial d'une ligne (CDC §3, niveau 1 sans combat : rien
 *  n'est stocké). Il est dérivé du bilan et d'un hachage de l'id : les KO
 *  passés restent estimés, mais leur trace cicatrisée ne vaut plus une
 *  blessure fraîche entière. L'âge relève du déclin, pas du traumatisme.
 *  Plafonné à 85 : personne ne commence retraité. Pur et déterministe.
 *  @returns {number} 0 à 100. */
function mgmtInitialTrauma(f){
  if(!f) return 0;
  const W=Number.isSafeInteger(f.W)?f.W:0, L=Number.isSafeInteger(f.L)?f.L:0, D=Number.isSafeInteger(f.D)?f.D:0;
  const fights=W+L+D;
  let ko=0;
  for(let i=0;i<L;i++){ if(mgmtHashId(f.id+'#'+i)%100<MGMT_KO_SHARE) ko++; }
  const wear=Math.floor(Math.max(0,fights)/12);
  return Math.min(MGMT_TRAUMA_START_CAP,ko*MGMT_KO_TRAUMA+wear);
}

/** Part définitivement acquise. Les sauvegardes antérieures à la T1 ter
 *  n'en portent pas : leur dérivation initiale devient alors le plancher,
 *  borné par le total stocké. Pur. @returns {number} 0 à 100. */
function mgmtTraumaFloor(f){
  if(!f) return 0;
  const initial=mgmtInitialTrauma(f);
  if(typeof f.traumaFloor==='number'&&Number.isFinite(f.traumaFloor)){
    return clamp(f.traumaFloor,0,MGMT_TRAUMA_MAX);
  }
  if(typeof f.trauma==='number'&&Number.isFinite(f.trauma)){
    return Math.min(clamp(f.trauma,0,MGMT_TRAUMA_MAX),initial);
  }
  return initial;
}

/** Traumatisme courant. Après un combat, le total et sa part acquise sont
 *  écrits une fois ; au repos, seule la lecture dérive la récupération du
 *  nombre de cycles écoulés. Aucun cycle n'écrit la ligne. Pur et
 *  déterministe. @returns {number} 0 à 100. */
function mgmtTrauma(f,cycle){
  if(!f) return 0;
  if(typeof f.trauma!=='number'||!Number.isFinite(f.trauma)) return mgmtInitialTrauma(f);
  const total=clamp(f.trauma,0,MGMT_TRAUMA_MAX);
  const floor=Math.min(total,mgmtTraumaFloor(f));
  if(!Number.isSafeInteger(cycle)||!Number.isSafeInteger(f.lastCycle)||cycle<=f.lastCycle) return total;
  const recovered=(cycle-f.lastCycle)*MGMT_TRAUMA_RECOVERY_PER_CYCLE;
  return clamp(Math.max(floor,total-recovered),0,MGMT_TRAUMA_MAX);
}

/** Retrouve un niveau makeFighter en inversant correlatedRecord()
 *  (ui-01-roster-matchmaking.js:465) à partir du ratio de victoires,
 *  borné à 40-80. Pur et déterministe. */
function mgmtLevelForRecord(W,L,reel){
  const t=(Number.isSafeInteger(W)&&Number.isSafeInteger(L)&&(W+L)>0)?W/(W+L):0.5;
  /* Retours du 09/10/2026 : les parties neuves tirent leurs bilans sur la loi réelle (mgmtBilanReel) ; son inverse rend le niveau que le bilan dit, ce qui garde l'économie calibrée. */
  if(reel) return clamp(Math.round(MGMT_NIV_MIN+(MGMT_NIV_MAX-MGMT_NIV_MIN)*Math.pow(clamp((t-0.48)/0.42,0,1),1/1.6)),MGMT_NIV_MIN,MGMT_NIV_MAX);
  return clamp(Math.round(20+clamp((t-0.45)/0.43,0,1)*77),40,80);
}

/* ==== [ANCRE: MGMT_LOT2B_T2BIS_DECLIN] — Lot 2B T2 bis le temps passe
   (docs/LOT-2B-LE-VIVIER-SE-RENOUVELLE.md §T2 bis) : même courbe que
   applyAging (engine-progression.js, ancre V2-39), mais dérivée depuis l'id
   et chaque âge annuel par duelFnv1a32 + mulberry32. Aucun rnd() de la partie,
   aucune mutation de la ligne, aucun agedCeilings : le profil est régénéré à
   l'âge courant. Le résultat reste distinct du traumatisme. ==== */
/** Usure cumulée pour atteindre l'âge courant, selon l'ordre de tirage exact
 *  d'applyAging. Un profil âgé de 38 ans a subi l'année commencée à 37 ans.
 *  @returns {{attrs:Object,morale:number}} */
function mgmtAgingWear(f){
  const losses={};
  let morale=0;
  if(!f||!Number.isFinite(f.age)) return {attrs:losses,morale};
  const heavy=f.div==='H-heavy'||f.div==='H-lheavy';
  const declineAge=heavy?39:37;
  const endAge=Math.floor(f.age);
  const dec=(r,key,cap)=>{ losses[key]=(losses[key]||0)+Math.floor(r()*(cap+1)); };
  for(let age=declineAge;age<endAge;age++){
    const r=mulberry32(duelFnv1a32('mgmt-aging|'+String(f.id)+'|'+age));
    const cap=age-declineAge<3?1:2;
    dec(r,'footSpeed',cap);
    dec(r,'handSpeed',cap);
    dec(r,'cardio',cap);
    dec(r,'explosiveness',cap);
    if(age>=39){ dec(r,'power',cap); dec(r,'recovery',cap); }
    if(age>=38) dec(r,'chin',cap);
    if(r()<0.3) morale+=5;
  }
  return {attrs:losses,morale};
}

/** Applique le déclin dérivé au clone régénéré, jamais à la ligne persistée. */
function mgmtApplyAgingWear(p,f){
  const wear=mgmtAgingWear(f);
  if(!p||!p.attrs) return wear;
  for(const key of Object.keys(wear.attrs)){
    p.attrs[key]=clamp(num(p.attrs[key])-wear.attrs[key],1,100);
  }
  p.morale=clamp(num(p.morale)-wear.morale,0,100);
  p.overall=overall(p);
  return wear;
}
/* ==== [FIN ANCRE] ==== */

/** Profil de combat d'une ligne : régénéré à chaque appel, jamais stocké.
 *  SEED sauvegardé, tirage sous hachage de l'id, SEED restauré — le même
 *  combattant donne exactement le même profil sans avancer la suite des
 *  tirages de la partie. L'identifiant de uniqueFighterId() n'est jamais
 *  conservé. */
/* ==== [ANCRE: MONDE34T1B_PROFIL_ATTRIBUTS] — Monde lot 34 T1b ==== */
function mgmtCombatProfile(f,profil){
  const saved=SEED;
  let p;
  try{
    /* ==== [ANCRE: MGMT_LOT1_STYLE_STABLE] — Lot 1 le style stable (audit
       X2, §3.2 du lot 3a) : la graine du profil est le hachage de l'id de
       la ligne. Sans ce setSeed, chaque appel consommait le flux courant
       restauré à l'identique : tous les combattants générés au même
       instant recevaient le même style, et un même combattant changeait de
       style d'une soirée à l'autre. ==== */
    setSeed(mgmtHashId(f.id));
    const d=divById(f.div);
    /* Brief du 06/10, lot 2 : le niveau est celui de la ligne quand elle en a un ; sinon l'ancienne loi (le bilan). */
    const opt={div:f.div,gender:d?d.gender:'H',level:typeof mgmtNiveauCombat==='function'?mgmtNiveauCombat(f):mgmtLevelForRecord(f.W,f.L),age:f.age};
    // Lot 5 H3 : seule la génération neuve change de loi. Le chemin ancien
    // garde exactement les options et l'ordre de tirage de makeFighter.
    if(f.generation===MGMT_IDENTITE_GENERATION) opt.style=mgmtIdentiteStyle(f);
    p=makeFighter(opt);
    /* ==== [ANCRE: MONDE34T1B_ATTRIBUTS_CREATION] — Monde lot 34 T1b ==== */
    const origine=/^o([0-7])mg\d+$/.exec(f.id);
    const org=origine?MGMT_ORGANISATIONS[Number(origine[1])]:null;
    mgmtOrgAttributsTirage(p,profil===undefined?(org&&org.profil):profil);
  }finally{
    setSeed(saved);
  }
  p.id=f.id; p.name=f.name; p.first=f.first; p.last=f.last; p.age=f.age;
  p.W=f.W; p.L=f.L; p.D=f.D;
  mgmtApplyAgingWear(p,f);
  return p;
}

/** Facteur d'usure menton/résistance : exactement 1 à traumatisme 0
 *  (combat strictement identique au moteur nu, même graine), décroissant
 *  ensuite, plancher anti-effondrement. Pur. */
function mgmtTraumaFactor(t){
  if(!(t>0)) return 1;
  return Math.max(MGMT_CHIN_FLOOR,1-(t/MGMT_TRAUMA_MAX)*MGMT_CHIN_WEAR);
}

/** Clone prêt à combattre : profil régénéré avec son déclin d'âge, puis copié
 *  en profondeur. Le traumatisme réduit ensuite attrs.chin (engine.js:97,
 *  eff() en :413) et attrs.durability (engine.js:97, eff() en :423). Les deux
 *  causes restent séparées ; à traumatisme 0, le clone est inchangé. */
function mgmtFightReady(f,cycle){
  const c=JSON.parse(JSON.stringify(mgmtCombatProfile(f)));
  const k=mgmtTraumaFactor(mgmtTrauma(f,cycle));
  if(k!==1&&c&&c.attrs){
    c.attrs.chin=Math.max(1,Math.round(num(c.attrs.chin)*k));
    c.attrs.durability=Math.max(1,Math.round(num(c.attrs.durability)*k));
  }
  /* Lot 5 H5 : la forme baisse quand l'année a été chargée. Lue dans les
     faits gardés de la partie (jusqu'au cycle du combat) : le rejeu d'un
     combat passé retrouve exactement la même forme. */
  const partie=(typeof G!=='undefined'&&G&&G.mgmt)?G.mgmt:null;
  /* Demande d'Anthony du 08/10/2026 : chaque combat joué chez l'organisation le fait progresser (mgmt-anciens.js), lu dans m.hist avant ce cycle. */
  if(partie&&typeof mgmtExperience==='function') mgmtApplyExperience(c,f,mgmtExperience(partie,f,cycle));
  /* Lot 5 T7 : le camp (sa qualité, le rodage après un changement) joue aussi, lu dans
     les moments de vie gardés — le rejeu d'un combat passé retrouve la même forme. */
  const baisse=(partie?mgmtVieFormeBaisse(partie,f,cycle):0)+(partie&&typeof mgmtCampForme==='function'?mgmtCampForme(partie,f,cycle):0)
    -(partie&&typeof mgmtRouille==='function'?mgmtRouille(partie,f,cycle):0);
  if(baisse!==0&&c){ c.dynamic=num(c.dynamic)+baisse; c.overall=overall(c); }
  if(partie&&typeof mgmtTraitsAppliquer==='function')mgmtTraitsAppliquer(partie,f,cycle,c);
  return c;
}

/* ==== [ANCRE: MGMT_LOT2B_T3_RETRAITE] — Lot 2B T3 les départs
   (docs/LOT-2B-LE-VIVIER-SE-RENOUVELLE.md §T3) : la retraite d'âge, seconde
   sortie ordinaire à côté de la retraite médicale. La loi est celle de la
   carrière (engine-career.js:161) : retraite obligatoire à 42 ans, avancée
   jusqu'à 39 selon la dégradation du menton — max(39, 42 −
   chinDegradationLevel). Le bonus meta01 (+2 ans) n'existe pas ici : le
   management n'a pas de compétences.

   La correspondance publiée (le management n'a pas de
   chinDegradationLevel) : le niveau se dérive des DEUX forces qui usent le
   menton d'une ligne, exprimées en points d'attribut sur l'échelle 1-100
   (MGMT_CHIN_LEVEL_POINTS points par niveau, borné à 3 niveaux — le
   plancher de la loi) :
   - le déclin d'âge : la perte de chin cumulée par mgmtAgingWear (T2 bis,
     RI(0,cap) par an à partir de 38 ans) ;
   - le traumatisme acquis : la perte que mgmtTraumaFactor (lot 3a) applique
     au chin régénéré — lue sur le profil réel du combattant
     (mgmtCombatProfile), pas sur une approximation.
   Un combattant au corps propre arrive à 42 ans ; chaque tranche de dix
   points de menton perdus avance la retraite d'un an, jusqu'à 39. La
   correspondance est mesurée dans tools/reports/LOT-2B-T3-LES-DEPARTS.md.

   Le test « est retiré » est GÉNÉRIQUE (mgmtIsRetired) : la retraite
   médicale n'est plus la seule valeur de f.retired, et aucun filtre du mode
   ne doit supposer le contraire (T3 étape 1). ==== */
const MGMT_RET_AGE_BASE=42;
const MGMT_RET_AGE_FLOOR=39;
const MGMT_CHIN_LEVEL_POINTS=10;

/** Test générique « est retiré » : toute valeur de f.retired (la retraite
 *  médicale du lot 3a, la retraite d'âge de la T3) sort le combattant du
 *  vivier, des classements et des propositions. Pur. @returns {boolean} */
function mgmtIsRetired(f){
  return !!(f&&f.retired);
}

/** La loi de la retraite, une seule (engine-career.js:161) : max(39,
 *  42 − niveau de dégradation du menton). Utilisée par le roster (niveau
 *  dérivé du corps) et par le monde extérieur (niveau dérivé de sa trace).
 *  Pur. @returns {number} 39 à 42. */
function mgmtRetireAgeFor(level){
  return Math.max(MGMT_RET_AGE_FLOOR,MGMT_RET_AGE_BASE-Math.max(0,Math.floor(Number(level)||0)));
}

/** Niveau de dégradation du menton d'une ligne (0..3) : la correspondance
 *  publiée de l'ancre — déclin d'âge (mgmtAgingWear) plus perte au
 *  traumatisme (mgmtTraumaFactor sur le chin régénéré), dix points de
 *  menton perdus par niveau. Pur et déterministe, ne consomme aucun tirage
 *  de la RNG du jeu (profil régénéré sous SEED restauré).
 *  @returns {number} 0 à 3. */
function mgmtChinDegradationLevel(f,cycle){
  if(!f) return 0;
  const wear=mgmtAgingWear(f);
  const agedLoss=(wear.attrs&&Number.isFinite(wear.attrs.chin))?wear.attrs.chin:0;
  const p=mgmtCombatProfile(f);
  const chin=(p&&p.attrs)?num(p.attrs.chin):0;
  const eff=Math.max(1,Math.round(chin*mgmtTraumaFactor(mgmtTrauma(f,cycle))));
  const loss=agedLoss+Math.max(0,chin-eff);
  return clamp(Math.floor(loss/MGMT_CHIN_LEVEL_POINTS),0,3);
}

/** Âge de retraite d'une ligne : la loi de la carrière appliquée à son
 *  niveau dérivé. Pur. @returns {number} 39 à 42. */
function mgmtRetireAge(f,cycle){
  if(!f) return MGMT_RET_AGE_BASE;
  return mgmtRetireAgeFor(mgmtChinDegradationLevel(f,cycle));
}

/** La retraite d'âge, à l'ouverture du cycle (après mgmtAdvanceRosterAges) :
 *  chaque ligne non retirée dont l'âge atteint sa retraite (loi de la
 *  carrière, niveau dérivé du corps) prend f.retired='age' — sans drame et
 *  sans réplique (décision 6, §T3). Elle sort du vivier et des classements
 *  par le test générique ; sa place dans le quota est reprise par
 *  l'extérieur au même cycle (mgmtExteriorArrive, appelé juste après). Un
 *  partant retire aussi de la carte posée les combats qui le portaient —
 *  même geste que mgmtRepair pour une ligne disparue : un retraité ne
 *  combat pas, et la soirée ne doit pas se trouver bloquée par un combat
 *  impossible. Aucun tirage de la RNG du jeu.
 *  @returns {number} le nombre de départs du cycle. */
function mgmtRetireRoster(m){
  if(!m||!Array.isArray(m.roster)) return 0;
  let n=0;
  for(const f of m.roster){
    if(!f||mgmtIsRetired(f)||!Number.isFinite(f.age)) continue;
    if(f.age>=mgmtRetireAge(f,m.cycle)){
      f.retired='age';
      mgmtRangsInvalider(m);   /* Monde lot 1 T1 : la retraite d'âge sort une entrée du classement vivant. */
      mgmtPromoteSilent(m,f,3);
      mgmtAddFact(m,{c:m.cycle,k:'retired',a:f.id});
      n++;
    }
  }
  if(n>0&&m.card){
    const partis=new Set(m.roster.filter(o=>mgmtIsRetired(o)).map(o=>o.id));
    for(const slot of ['main','prelims']){
      if(Array.isArray(m.card[slot])){
        m.card[slot]=m.card[slot].filter(x=>x&&!partis.has(x.a)&&!partis.has(x.b));
      }
    }
  }
  return n;
}
/* ==== [FIN ANCRE] ==== */

/* ==== [ANCRE: MGMT_LOT3_T1_TRACE] — Lot 3 T1 la trace (docs/LOT-3-L-ARENE.md
   §3 T1 ; constat C3, docs/AUDIT-17-09.md) : chaque combat laisse de quoi
   être REJOUÉ, pas le combat — garder le déroulé ferait enfler la sauvegarde
   sans fin, le dépôt régénère au lieu de stocker (mgmtCombatProfile, monde
   extérieur). Ce qu'un rejeu exige, et rien de plus :
   - l'instantané d'AVANT COMBAT des deux lignes. Le piège (C3) : les lignes
     changent après le combat — le bilan et le traumatisme avancent dans
     mgmtApplyFight — donc rejouer sur les lignes d'aujourd'hui ne redonne
     pas le combat d'hier. mgmtFightReady ne lit sur une ligne que l'id (qui
     sème le profil régénéré et la dérivation du traumatisme), la catégorie,
      l'âge, le bilan W/L/D, le traumatisme éventuel, sa part acquise, le
      cycle du dernier combat et les noms (cités par le déroulé du moteur) —
      l'instantané capture exactement ces champs ;
   - la valeur de SEED à l'instant de l'appel de simulateFight. Vérifié ligne
     à ligne dans engine-combat.js (simulateFight :618-2258) : tous les
     tirages passent par rnd() (pick/RI/gauss compris), G n'est lu que par
     applyResult (:2281,:2306 — jamais appelé par mgmtRunEvent),
     Date.now/Math.random ne sont consommés que par uniqueFighterId
     (engine.js:276, id écrasé par mgmtCombatProfile :101), plan/planB/opts
     sont null sur ce chemin — le déroulé d'un combat ne dépend donc que de
     (les deux combattants prêts, le nombre de rounds, l'état de la RNG).
   L'historique vit sur m.hist (append-only, chaque entrée auto-portante) :
   m.lastEvent garde son rôle, la trace ne l'écrase pas, et rien ne
   s'efface — la mémoire des combats ne disparaît pas (décision QO-9 du
   21/09 pour les faits, même esprit ici : la décision de tronquer
   appartient à l'auteur, pas au code). L'adversaire n'y figure que comme
   référence copiée : une ligne disparue du roster ne casse rien. ==== */

/** Instantané d'AVANT COMBAT d'une ligne : exactement les champs que
 *  mgmtFightReady lit pour reconstruire le combattant prêt — l'identité
 *  (l'id sème le profil régénéré et la dérivation du traumatisme ; les noms
 *  sont cités dans le déroulé), la catégorie, l'âge, le bilan (niveau dérivé
 *  et dérivation du traumatisme), le traumatisme de l'instant, sa part
 *  acquise et le cycle du dernier combat. null = champ absent à cet instant.
 *  Pur, ne consomme jamais rnd().
 *  @returns {object} */
function mgmtTraceSide(f){
  const t={id:f.id,name:f.name,first:f.first,last:f.last,div:f.div,age:f.age,
    W:f.W,L:f.L,D:f.D,
    trauma:(typeof f.trauma==='number'&&Number.isFinite(f.trauma))?f.trauma:null,
    traumaFloor:(typeof f.traumaFloor==='number'&&Number.isFinite(f.traumaFloor))?f.traumaFloor:null,
    lastCycle:Number.isSafeInteger(f.lastCycle)?f.lastCycle:null};
  if(f.generation===MGMT_IDENTITE_GENERATION){ t.ck=f.ck; t.generation=f.generation; }
  /* Brief du 06/10, lot 2 : le niveau d'AVANT combat voyage avec la trace — le rejeu retrouve le même combat. */
  if(Number.isFinite(f.niv)) t.niv=f.niv;
  /* Lot 9 : sous contrat, la rouille se lit sur l'attente depuis la signature — elle voyage avec la trace. */
  if(f.ct&&Number.isSafeInteger(f.ct.since)) t.rg=f.ct.since;
  return t;
}

/** Reconstitue la ligne d'avant combat depuis son instantané : l'état exact
 *  que mgmtFightReady attend, le champ trauma absent quand la trace porte
 *  null. Pur. @returns {object} */
function mgmtTraceLine(t){
  const f={id:t.id,name:t.name,first:t.first,last:t.last,div:t.div,age:t.age,W:t.W,L:t.L,D:t.D};
  if(t.generation===MGMT_IDENTITE_GENERATION){ f.ck=t.ck; f.generation=t.generation; }
  if(t.trauma!==null) f.trauma=t.trauma;
  if(t.traumaFloor!==null) f.traumaFloor=t.traumaFloor;
  if(t.lastCycle!==null) f.lastCycle=t.lastCycle;
  /* Brief du 06/10, lot 2 : le niveau d'avant combat — sans lui (trace d'avant le lot), l'ancienne loi. */
  if(Number.isFinite(t.niv)) f.niv=t.niv;
  if(Number.isSafeInteger(t.rg)) f.rg=t.rg;
  return f;
}

/** Rejoue un combat depuis sa trace : les deux combattants reconstruits à
 *  l'identique d'avant combat (mgmtFightReady sur les instantanés), la RNG
 *  restaurée à l'état capturé — le motif « SEED sauvegardé, opération, SEED
 *  restauré » de mgmtCombatProfile — puis simulateFight appelé tel quel.
 *  Le déroulé rendu est celui du combat joué : même vainqueur, même méthode,
 *  même round, même log moment pour moment. La RNG de la partie ne bouge
 *  pas d'un rejeu.
 *  @returns {object} le résultat complet du moteur (log, stats, juges...). */
function mgmtReplayFight(t){
  if(!t||!t.a||!t.b) return null;
  if(t.p===true) return null;   /* Monde lot 1 T5 : un combat du passé ne se rejoue pas (il n'en garde ni l'état de la RNG ni les corps) */
  if(t.duo&&typeof mgmtDuoRejouer==='function') return mgmtDuoRejouer(t);   /* Duo T1 : un combat de super carte se rejoue avec les deux organisations */
  const saved=SEED;
  let res;
  try{
    setSeed(t.seed);
    res=simulateFight(mgmtFightReady(mgmtTraceLine(t.a),t.c),mgmtFightReady(mgmtTraceLine(t.b),t.c),t.rounds);
  }finally{
    setSeed(saved);
  }
  return res;
}

/** Les combats d'un combattant (M4) : contre qui, quand, l'issue, et de quoi
 *  rejouer — lus sur la trace auto-portante, jamais sur le roster : une
 *  ligne disparue (retraité, partie) ne casse pas l'historique de celui qui
 *  reste. Pur. @returns {Array} */
function mgmtFightHistory(m,f){
  if(!m||!f||!Array.isArray(m.hist)) return [];
  return m.hist.filter(x=>x&&(x.a.id===f.id||x.b.id===f.id));
}
/* ==== [FIN ANCRE] ==== */

/** Famille d'une méthode pour l'écran de soirée (addendum 2 §6 : ni
 *  res.detail, ni statistiques, ni note). Blessure et disqualification sont
 *  des combats arrêtés par l'arbitre : famille 'stop'. */
function mgmtMethodFamily(method,winner){
  if(winner==='D') return 'draw';
  if(typeof method!=='string') return 'stop';
  if(method.indexOf('KO')===0) return 'ko';
  if(method.indexOf('Soumission')===0) return 'sub';
  if(method.indexOf('Décision')===0) return 'dec';
  if(method.indexOf('Nul')===0) return 'draw';
  return 'stop';
}

/** Gain de traumatisme après un combat, selon les dégâts subis : H les
 *  dégâts tête encaissés (res.stats[side].dmgHead — ce que le combattant a
 *  encaissé, engine-combat.js:1690-1691,1730), K les knockdowns encaissés
 *  (res.stats[side].wobbled — res.stats[side].kd compte ceux qu'il a
 *  infligés, engine-combat.js:1768,1774). Déterministe, borné, jamais
 *  négatif : un combat ne fait jamais descendre le total courant. */
function mgmtTraumaGain(method,fam,issue,H,K){
  const h=Math.max(0,Math.round(num(H))), k=Math.max(0,Math.round(num(K)));
  if(issue==='win'&&h===0&&k===0) return 0;
  let g;
  if(issue==='loss'){
    if(fam==='ko') g=11+k*3+Math.floor(h/15);
    else if(fam==='sub'||fam==='stop') g=(fam==='sub'?10:13)+k*3+Math.floor(h/15);
    else g=3+Math.min(3,Math.floor(h/12))+k*3;
  }else if(issue==='win'){
    g=(fam==='dec')?2+Math.min(3,Math.floor(h/12)):3;
  }else{
    g=3+Math.min(3,Math.floor(h/12))+k*3;
  }
  if(method==='Blessure'&&issue==='loss') g+=4;
  return clamp(Math.round(g),0,MGMT_GAIN_CAP);
}

/** Durée de suspension en jours d'un nom de blessure du moteur
 *  (INJURY_TYPES, engine-progression.js:67-73), selon la table du lot
 *  (§6.3). 0 si le nom est inconnu. */
function mgmtInjuryDays(name){
  if(typeof name!=='string') return 0;
  if(name.indexOf('Commotion')>=0||name.indexOf('Déchirure')>=0) return 180;
  if(name.indexOf('Fracture')>=0) return 90;
  if(name.indexOf('Entorse')>=0) return 60;
  return 0;
}

/** Dernier cycle où une suspension est encore active. Une soirée est
 *  espacée de MGMT_EVENT_WEEKS : si l'échéance en jours tombe avant la
 *  soirée suivante, le combattant y est disponible. Pur. */
function mgmtSuspensionUntil(cycle,days){
  const spans=Math.max(1,Math.ceil(Math.max(0,days)/(MGMT_EVENT_WEEKS*7)));
  return cycle+spans-1;
}

/** Disponibilité pour une proposition : ni retraité médical, ni suspendu
 *  (susp = cycle jusqu'auquel il est indisponible). */
function mgmtAvailable(m,f,contre){
  if(!f||f.retired) return false;
  /* Lot 9 : sans contrat, ou au dernier palier d'attente, il refuse tout combat. */
  if(typeof mgmtContratIndispo==='function'&&mgmtContratIndispo(m,f,contre)) return false;
  if(Number.isSafeInteger(f.susp)&&m&&Number.isSafeInteger(m.cycle)&&m.cycle<=f.susp) return false;
  return true;
}

/** Dossier sans interaction comptée (addendum §5 : ce n'est pas un choix du
 *  joueur) : la raison est attribuée, le compteur d'interactions ne bouge
 *  pas — ni vers le niveau 3, ni ailleurs. level 3 sur fin de carrière
 *  (CDC §3, « KO grave »). */
function mgmtPromoteSilent(m,f,level){
  if(!f) return null;
  if(f.level<2){ f.level=2; if(f.raison==null) f.raison=pick(MGMT_RAISONS).id; }
  if(level>=3) f.level=3;
  return f;
}

/** Rang de gravité pour le lendemain (du plus grave au moins grave) :
 *  fin de carrière d'abord, puis durée de suspension, puis blessure. */
function mgmtTouchedRank(t){
  return (t.retired?1000000:0)+(Number.isSafeInteger(t.days)?t.days:0)*10+(t.injury?1:0);
}

/** Combat lot 2 (22/10/2026, audit D9) : le TYPE de la blessure suit ce que le combat a fait au corps — une commotion exige un coup à la tête qui a compté
 *  (étourdissement, knockdown, KO ou dégâts à la tête importants), les ligaments et la cheville suivent les dégâts aux jambes, l'orbite les dégâts à la tête.
 *  Un seul tirage (comme rollInjury) : le flux du hasard n'est pas décalé. Pur hors rnd().
 *  @param {object|null} st statistiques du combattant dans ce combat @param {string} fam famille de la méthode @returns {{name:string,fights:number}} */
function mgmtRollInjuryFor(st,fam){
  const z=v=>Number.isFinite(v)?v:0;   /* num() de engine.js rend 50 pour une valeur absente : ici l'absence vaut 0 */
  const H=z(st&&st.dmgHead), L=z(st&&st.dmgLegs), B=z(st&&st.dmgBody), K=z(st&&st.wobbled)+z(st&&st.kd);
  const commotion=(K>0||fam==='ko'||H>=12)?(1+H*0.15+K*2):0;
  const poids={
    'Déchirure ligamentaire (genou)':1+L*1.2,
    'Fracture orbitale':1+H*0.25,
    'Fracture de la main':1.5,
    'Commotion cérébrale sévère':commotion,
    'Entorse grave à la cheville':1+L*0.8+B*0.1,
  };
  const liste=INJURY_TYPES.map(t=>({t,w:Math.max(0,z(poids[t.name]))})).filter(x=>x.w>0);
  let r=rnd()*liste.reduce((a,x)=>a+x.w,0);
  for(const x of liste){ r-=x.w; if(r<0) return x.t; }
  return liste[liste.length-1].t;
}

/** Applique à une ligne tout ce que son combat lui a fait (§6) : bilan,
 *  traumatisme (écrit sur la ligne — premier combat sur la carte),
 *  blessure (rollInjury(), inchangé), suspension (la plus longue l'emporte),
 *  fin de carrière médicale (traumatisme 100, ou commotion sévère sur un
 *  corps déjà au-dessus du seuil — définitive, sans réparation), promotions
 *  règle du bureau et faits (blessures, suspensions de 90 j et plus, fins
 *  de carrière — jamais les résultats ordinaires).
 *  @returns {object|null} la carte du lendemain pour ce combattant, ou null
 *  si rien ne le touche. */
function mgmtApplyFight(m,f,opp,res,side){
  if(!m||!f||!res) return null;
  const st=res.stats?res.stats[side]:null;
  const H=st?Math.max(0,Math.round(num(st.dmgHead))):0;
  const K=st?Math.max(0,Math.round(num(st.wobbled))):0;
  const fam=mgmtMethodFamily(res.method,res.winner);
  const issue=res.winner==='D'?'draw':(res.winner===side?'win':'loss');
  const T0=mgmtTrauma(f,m.cycle);
  const gain=mgmtTraumaGain(res.method,fam,issue,H,K);
  const T1=Math.min(MGMT_TRAUMA_MAX,T0+gain);
  const floor0=mgmtTraumaFloor(f);
  f.trauma=Math.max(T0,T1);
  f.traumaFloor=Math.min(f.trauma,Math.min(MGMT_TRAUMA_MAX,
    floor0+gain*MGMT_TRAUMA_PERMANENT_SHARE));
  /* Lot 2 T1 : dernier combat sous Split, écrit ici où le lot 3a écrit déjà
     le traumatisme. Absent = n'a jamais combattu sous Split. */
  f.lastCycle=m.cycle;
  if(issue==='win') f.W++;
  else if(issue==='loss') f.L++;
  else f.D++;
  mgmtRangsInvalider(m);   /* Monde lot 1 T1 : le bilan de la ligne vient de muter. */
  /* Brief du 06/10, lot 2 : le niveau avance (jamais de plus d'un point perdu sur une défaite). */
  if(typeof mgmtNiveauApresCombat==='function') mgmtNiveauApresCombat(m,f,issue);
  const loserSide=res.winner==='D'?null:(res.winner==='A'?'B':'A');
  let injury=null;
  if(res.method==='Blessure'&&loserSide===side){
    injury=mgmtRollInjuryFor(st,fam);
  }else{
    /* Lot 5 H5 : une année chargée (moments de vie, hors moments heureux)
       rend la blessure au camp plus probable ; 0 à charge faible, le combat
       d'avant est strictement identique. */
    const p=MGMT_INJURY_BASE+MGMT_INJURY_HEAD*H+MGMT_INJURY_TRAUMA*T0+(K>0?MGMT_INJURY_KD*K:0)
      +mgmtVieRisqueBlessure(m,f,m.cycle);
    if(rnd()<p) injury=mgmtRollInjuryFor(st,fam);
  }
  let days=0;
  if(injury) days=Math.max(days,mgmtInjuryDays(injury.name));
  if(issue==='loss'&&fam==='ko') days=Math.max(days,60);
  if(issue==='loss'&&res.method==='Arrêt médical') days=Math.max(days,30);
  if(fam==='dec'&&H>=MGMT_HEAD_SUSP) days=Math.max(days,30);
  if(days>0){
    const until=mgmtSuspensionUntil(m.cycle,days);
    f.susp=Math.max(Number.isSafeInteger(f.susp)?f.susp:0,until);
  }
  let retired=false;
  if(f.trauma>=MGMT_TRAUMA_MAX) retired=true;
  else if(injury&&typeof injury.name==='string'&&injury.name.indexOf('Commotion')>=0&&T0>MGMT_BODY_THRESHOLD) retired=true;
  if(retired){
    f.retired='medical';
    mgmtRangsInvalider(m);   /* Monde lot 1 T1 : la retraite médicale sort une entrée du classement vivant. */
    mgmtPromoteSilent(m,f,3);
    mgmtAddFact(m,{c:m.cycle,k:'retired',a:f.id});
  }else if(injury||days>=90){
    mgmtPromoteSilent(m,f,2);
    /* Monde lot 8 T4a (N2, §5) : le nom de la blessure est gardé dans le fait
       lui-même — il ne survit plus seulement dans m.lastEvent.touched, écrasé
       à la soirée suivante. Optionnel : les faits d'avant n'en portent pas. */
    mgmtAddFact(m,{c:m.cycle,k:injury?'injury':'susp',a:f.id,...(injury?{nom:injury.name}:{})});
  }
  if(!retired&&!injury&&!(days>0)) return null;
  return {id:f.id,retired:retired,injury:injury?injury.name:null,days:days};
}

/** Joue la soirée : les combats de la carte se règlent en une seule fois
 *  par simulateFight(A,B,rounds) — sans applyResult(), le bilan est mis à jour
 *  à la main — avec toutes leurs conséquences (§6). Lot 3b T1 (QO-5) : le
 *  même calcul unique porte la finance — attrait et cachets lus sur les
 *  lignes d'avant combat, spectacle observé sur les combats joués, recette
 *  nette R = billetterie + droits − cachets − bonus de victoire ajoutée
 *  au solde unique (remboursement automatique : tant que T < 0, rien n'est
 *  bénéfice), audience, historiques et E1 (patron : T < 0 avant la
 *  soirée et R > 0). Lot 2B T4 : le bonus de victoire se connaît APRÈS les
 *  combats — le vainqueur touche son cachet une seconde fois.
 *  Stocké dans m.lastEvent puis sauvegardé avant tout affichage : recharger
 *  la page ne rejoue rien. Lot 3 T1 : chaque combat laisse aussi sa trace
 *  dans m.hist (ancre MGMT_LOT3_T1_TRACE) — de quoi rejouer, jamais le
 *  combat ; m.lastEvent garde son rôle, l'historique vient à côté.
 *  La carte est vidée. Ne remplit jamais rien
 *  d'office : carte incomplète ou paire introuvable, on ne joue pas (null),
 *  avant toute mutation.
 *  @returns {object|null} m.lastEvent. */
function mgmtRunEvent(m){
  if(!m||!m.card||!Array.isArray(m.card.main)||!Array.isArray(m.card.prelims)) return null;
  /* Lot 5 T6 : une carte incomplète se joue seulement si le joueur a décidé la carte réduite ce cycle. */
  const reduite=!mgmtCardFull(m)&&typeof mgmtReduiteOuverte==='function'&&mgmtReduiteOuverte(m);
  if(!mgmtCardFull(m)&&!reduite) return null;
  /* Lot 2 T1 : chaque combat porte son emplacement (slot:'main'|'prelim')
     et la soirée joue la carte principale d'abord, puis les préliminaires. */
  const places=mgmtCartePlaces(m);
  const booked=mgmtCardFights(m).map(f=>({a:f.a,b:f.b,slot:f.slot==='main'?'main':'prelim',
    position:f.slot==='main'?places.findIndex(p=>p&&p.fight===f):null,
    title:f.title===true,rounds:mgmtBoutRounds(m,f),source:f}));
  /* ==== [ANCRE: MONDE_LOT58_T1_CHOC_COMBAT] — Monde lot 58 T1 ====
     Le champion invité prend le dernier emplacement principal de la soirée
     déjà programmée; le combat suit ensuite exactement le moteur normal. ==== */
  const choc=m.choc&&m.choc.etat==='programme'&&m.cal&&m.cal.prochaines&&m.cal.prochaines[0]&&m.cal.prochaines[0].jour===m.choc.jour?m.choc:null;
   if(choc&&typeof choc.a==='string'&&typeof choc.b==='string'){
     const principales=booked.filter(x=>x.slot==='main'),paires=Array.isArray(choc.paires)&&choc.paires.length?choc.paires:[{a:choc.a,b:choc.b}];
     const jouees=paires.slice(0,principales.length);
     jouees.forEach((paire,i)=>{const principal=principales[principales.length-jouees.length+i];if(principal){principal.a=paire.a;principal.b=paire.b;principal.title=false;principal.choc=true;}});
  }
  /* Lot 7 : avec l'agenda, l'ordre de passage est celui d'une vraie soirée — les premiers préliminaires (early prelims), les
     préliminaires, puis les combats de la carte principale en remontant, le principal en dernier. */
  if(typeof mgmtAgendaActif==='function'&&mgmtAgendaActif(m)){
    const pre=booked.filter(x=>x.slot==='prelim'), pri=booked.filter(x=>x.slot==='main').reverse();
    booked.length=0; booked.push(...pre,...pri);
  }
  /* Disponibilités vérifiées d'abord : une paire introuvable n'applique
     aucune conséquence — la soirée n'a pas commencé. */
  for(const cf of booked){
    const fa=mgmtFighterById(m,cf.a), fb=mgmtFighterById(m,cf.b);
    if(!fa||!fb||!mgmtAvailable(m,fa,fb)||!mgmtAvailable(m,fb,fa)) return null;
    if(cf.title&&!mgmtCanTitle(m,cf.source)) return null;
  }
  /* Cachets et attrait : la carte d'avant la soirée — le bilan et le corps
     d'avant combat, jamais d'après (les combats mutent les lignes). */
  /* Carte réduite : l'attrait, donc l'audience et la recette, baisse (QO-7). */
  const attraction=mgmtCardAttraction(m,booked)*(reduite?MGMT_REDUITE_PENALITE:1);
  const purses=mgmtPurses(m,booked);
  /* Lot 8 : la salle et le public se lisent sur la carte d'avant la soirée. */
  const agenda=typeof mgmtAgendaActif==='function'&&mgmtAgendaActif(m);
  const avantSalle=agenda?mgmtSallesAvant(m,booked):null;
  const fights=[];
  const touched=[];
  if(!Array.isArray(m.hist)) m.hist=[];
  const premier=m.hist.length;
  for(const cf of booked){
    const fa=mgmtFighterById(m,cf.a), fb=mgmtFighterById(m,cf.b);
    /* Lot 3 T1 : la trace se capture AVANT le combat — l'état de la RNG à
       l'instant de l'appel et les deux lignes d'avant combat (mgmtApplyFight
       avance bilan et traumatisme juste après). La capture lit SEED, ne le
       déplace pas : les combats sont tirés exactement comme avant (motif
       intact, aucun reseingage par combat). */
    const traceA=mgmtTraceSide(fa), traceB=mgmtTraceSide(fb);
    const seedFight=SEED;
    const res=simulateFight(mgmtFightReady(fa,m.cycle),mgmtFightReady(fb,m.cycle),cf.rounds);
    const fam=mgmtMethodFamily(res.method,res.winner);
    const roundF=Number.isSafeInteger(res.round)?res.round:cf.rounds;
    fights.push({a:fa.id,b:fb.id,winner:res.winner,family:fam,round:roundF,
      rounds:cf.rounds,title:cf.title,serre:mgmtDecisionSerree(res)});
    m.hist.push({c:m.cycle,slot:cf.slot,...(mgmtHorsPasse(m)&&cf.position!==null&&cf.position!==undefined?{position:cf.position}:{}),seed:seedFight,rounds:cf.rounds,a:traceA,b:traceB,
      winner:res.winner,family:fam,round:roundF,s:mgmtReleveDeResultat(res,cf.rounds,mgmtHorsPasse(m))});
    /* ==== [ANCRE: P7_T1_SALLE_PRIMES_SOIREE] — Monde lot 44 T1 ====
       L'ambiance se met à jour ENTRE deux combats, une fois le relevé écrit ;
       l'ordre de la carte compte. Le calcul ne tire aucun hasard. */
    if(typeof mgmtSalleAmbiance==='function'&&!(typeof MGMT_PREDECESSEUR_EN_COURS!=='undefined'&&MGMT_PREDECESSEUR_EN_COURS===true)&&!(m.passe&&m.passe.enCours===true)){
      m.soirees=mgmtSalleAmbiance(m,m.soirees,Object.assign({},m.hist[m.hist.length-1],{h:m.hist.length-1}));
    }
    mgmtRangsInvalider(m);   /* Monde lot 1 T1 : le score dérive de m.hist, muté à ce combat. */
    if(cf.title) mgmtAddFact(m,{c:m.cycle,k:'title_fight',div:fa.div,fight:m.hist.length-1});
    const ta=mgmtApplyFight(m,fa,fb,res,'A');
    mgmtRangsInvalider(m);   /* Monde lot 1 T1 : les bilans mutent dans mgmtApplyFight, avant le m.hist.push suivant. */
    const tb=mgmtApplyFight(m,fb,fa,res,'B');
    mgmtRangsInvalider(m);
    if(ta) touched.push(ta);
    if(tb) touched.push(tb);
  }
  /* Lot 9 : un combat de plus au contrat ; un contrat épuisé fait un sans-contrat. */
  if(agenda) mgmtContratsApresSoiree(m,booked.reduce((l,x)=>l.concat([x.a,x.b]),[]));
  touched.sort((x,y)=>mgmtTouchedRank(y)-mgmtTouchedRank(x));
  /* Lot 2B T4 : le bonus de victoire se calcule après les combats — le
     cachet reste le salaire de combat, le vainqueur touche le sien une
     seconde fois, et la recette nette le déduit. */
  const finance=mgmtEventRecette(attraction,mgmtSpectacle(fights),purses,fights.length,
    mgmtWinBonuses(m,booked,fights),m.card.sizeMain+m.card.sizePrelims);
  /* ==== [ANCRE: CROISSANCE_DIFFUSEUR] — Monde lot 56 T1 ====
     Le palier du diffuseur ajoute jusqu'à 3 % de droits, sans changer la
     formule de base ni les parties antérieures au monde vivant. */
  if(agenda&&m.mondeVivant===true&&typeof mgmtPaliersCalculer==='function'){
    const niveau=Math.max(0,Math.min(3,mgmtPaliersCalculer(m).effets.diffuseur));
    const bonus=Math.floor(finance.tv*niveau*0.01);
    finance.tv+=bonus;
    finance.recette+=bonus;
  }
   if(choc&&fights.some(f=>f.choc||f.a===choc.a&&f.b===choc.b)){
     const paires=Array.isArray(choc.paires)&&choc.paires.length?choc.paires:[{a:choc.a,b:choc.b}],resultats=paires.map(p=>({p,f:fights.find(f=>(f.a===p.a&&f.b===p.b)||(f.a===p.b&&f.b===p.a))})).filter(x=>x.f);
     if(resultats.length){
       const victoires=resultats.filter(({p,f})=>(f.winner==='A'&&f.a===p.a)||(f.winner==='B'&&f.b===p.a)).length;
       /* Les affiches sont jouées local d'abord ; le résultat de la première reste le champ historique compatible. */
       const premiere=resultats[0].f,premierePaire=resultats[0].p;
       const premierGagne=(premiere.winner==='A'&&premiere.a===premierePaire.a)||(premiere.winner==='B'&&premiere.b===premierePaire.a);
       choc.resultat=premierGagne?'victoire':'defaite';choc.victoires=victoires;choc.pairesJouees=resultats.length;choc.etat='termine';
       if(victoires>resultats.length/2){
        const partenaire=m.orgs&&m.orgs[choc.orgId];
        if(partenaire){partenaire.chocPrestige=(Number.isFinite(partenaire.chocPrestige)?partenaire.chocPrestige:0)+1;}
      }
    }
  }
  if(agenda) mgmtSallesApplique(m,finance,fights,avantSalle);
  /* Un seul solde (QO-5) : T ← T + R. Remboursement « avant tout bénéfice »
     automatique — tant que T < 0, rien n'est bénéfice. E1 si et seulement
     si T < 0 avant la soirée et R > 0. */
  const debtBefore=Number.isSafeInteger(m.treasury)&&m.treasury<0;
  const recette=finance.recette+(choc&&choc.etat==='termine'?Math.round(finance.ticketing*MGMT_CHOC_BILLETTERIE_BONUS):0);
  m.treasury=(Number.isSafeInteger(m.treasury)?m.treasury:MGMT_TREASURY_START)+recette;
  if(!Array.isArray(m.recettes)) m.recettes=[];
  m.recettes.push(recette);
  while(m.recettes.length>2) m.recettes.shift();
  if(!Array.isArray(m.audiences)) m.audiences=[];
  m.audiences.push(finance.audience);
  m.eventsPlayed=(Number.isSafeInteger(m.eventsPlayed)?m.eventsPlayed:0)+1;
  /* ==== [ANCRE: P7_T4_DISCOURS_ENREGISTREMENT] — Monde lot 50 T1 ==== */
  /* Poids de la sauvegarde (1,9 Mo, sacré) : les six ans de passé de chaque organisation ne reçoivent ni position ni discours, comme pour les primes. */
  if(typeof mgmtDiscoursEligibilite==='function'&&mgmtHorsPasse(m)){
    const discours=[];
    for(const t of m.hist.slice(premier)){
      const elig=mgmtDiscoursEligibilite(m,t); if(!elig||discours.length>=4)continue;
      const d=mgmtDiscoursComposer(m,t); if(!d)continue;
      discours.push({a:d.auteur,adv:d.adversaire,motif:elig.motif,ton:d.ton,lignes:d.lignes,interpelle:d.interpelle});
      mgmtAddFact(m,{c:m.cycle,k:'discours',a:d.auteur,adv:d.adversaire,interpelle:d.interpelle||null,motif:elig.motif});
    }
    m.discours={c:m.eventsPlayed,d:discours};
  }
  if(m.poste) mgmtPosteSoiree(m);
  delete m.semaine;
  /* Lot 5 H7 : les décisions contraires de la soirée deviennent des faits. */
  mgmtContrariesApresSoiree(m,m.hist.slice(premier));
  /* ==== [ANCRE: P2_T5_SURNOMS_GAGNES_FIN_SOIREE] — Monde lot 40 T1 ==== */
  mgmtSurnomsGagnesEvaluer(m);
  /* Monde lot 8 T4a : les événements de coût petit nés de la soirée (N3, N6,
     N7, N10). Après les contraires, avant m.lastEvent et saveMgmt ; la carte
     est encore entière mais on lit m.hist.slice(premier), jamais m.card
     (vidé quelques lignes plus bas). Aucune fenêtre, aucune minuterie. */
  mgmtMondeApresSoiree(m,premier);
  /* Poids de la sauvegarde (1,9 Mo, sacré ; `main` y est collé à 21 octets) : les six ans de passé de chaque organisation n'écrivent pas de mémoire. */
  if((m.memoire!==undefined||typeof mgmtMemoireSoiree==='function')&&!(typeof MGMT_PREDECESSEUR_EN_COURS!=='undefined'&&MGMT_PREDECESSEUR_EN_COURS===true)&&!(m.passe&&m.passe.enCours===true)) mgmtMemoireSoiree(m);
  if(typeof mgmtFinAnneeVerifier==='function') mgmtFinAnneeVerifier(m);
  if(recette!==finance.recette)finance.recette=recette;
  m.lastEvent={cycle:m.cycle,fights:fights,touched:touched,finance,e1:!!(debtBefore&&finance.recette>0)};
  /* ==== [ANCRE: P11_T2_DEFIS_FIN_SOIREE] — Monde lot 46 T1 ==== */
  /* Une seule évaluation par soirée jouée, à la clôture : lit m.hist,
     m.facts et m.lastEvent.finance, n'ajoute m.defis qu'au premier succès.
     Un défi réussi ne se perd jamais. */
  if(typeof mgmtDefisSoiree==='function'&&mgmtHorsPasse(m)){ mgmtDefisSoiree(m); mgmtRangsInvalider(m);   /* l'évaluation lit des classements : le cache de rangs repart propre */ }
  /* ==== [ANCRE: P7_T1_SALLE_PRIMES_CLOTURE] — Monde lot 44 T1 ====
     Les primes se choisissent sur les relevés de cette soirée seulement,
     puis la caisse paie ; E1 se lit après la prime, sur la recette nette.
     Le passé du prédécesseur n'ajoute ni premier ni prime : son état reste
     exactement celui d'avant, empreintes de mgmtPasse comprises. */
  if(!(typeof MGMT_PREDECESSEUR_EN_COURS!=='undefined'&&MGMT_PREDECESSEUR_EN_COURS===true)&&!(m.passe&&m.passe.enCours===true)){
    m.lastEvent.premier=premier;
    if(typeof mgmtPrimesSoiree==='function') mgmtPrimesSoiree(m);
    m.lastEvent.e1=!!(debtBefore&&finance.recette>0);
  }
  m.card.main=[];
  m.card.prelims=[];
  /* Lot 10 : la soirée jouée entre au fil (presse, ceintures, public). */
  if(typeof mgmtFilMettreAJour==='function') mgmtFilMettreAJour(m);
  saveMgmt();
  return m.lastEvent;
}

/* ==== [FIN ANCRE] ==== */
/** Vrai hors du passé généré d'avance (prédécesseur ou création de partie) : ce qui est nouveau n'écrit rien dans le passé. */
function mgmtHorsPasse(m){
  return !(typeof MGMT_PREDECESSEUR_EN_COURS!=='undefined'&&MGMT_PREDECESSEUR_EN_COURS===true)&&!(m&&m.passe&&m.passe.enCours===true);
}

/* ==== [ANCRE: P11_T1_DECLENCHEUR_FIN_ANNEE] — Monde lot 62 T1 ==== */
/** Exécute les effets annuels à la première soirée jouée de l'année suivante. */
function mgmtFinAnneeVerifier(m){
  if(!m||!mgmtHorsPasse(m)||!Array.isArray(m.hist)||!m.hist.length||typeof mgmtJourDate!=='function')return false;
  const idx=m.hist.length-1,jour=typeof mgmtAgendaJour==='function'?mgmtAgendaJour(m,(m.eventsPlayed||0)):null;
  if(!Number.isFinite(jour))return false;
  const annee=new Date(mgmtJourDate(jour).ts).getUTCFullYear();
  const precedent=idx>0?m.hist[idx-1]:null;
  const jourPrecedent=precedent&&typeof mgmtAgendaJour==='function'?mgmtAgendaJour(m,(m.eventsPlayed||0)-1):null;
  const anneePrecedente=Number.isFinite(jourPrecedent)?new Date(mgmtJourDate(jourPrecedent).ts).getUTCFullYear():annee;
  if(annee<=anneePrecedente||m.guerre&&m.guerre.anneeTraitee===annee)return false;
  const prix=typeof mgmtCeremonieCalculer==='function'?mgmtCeremonieCalculer(m):[];
  if(typeof mgmtCeremonieInscrire==='function')mgmtCeremonieInscrire(m,prix,anneePrecedente);
  if(typeof mgmtGuerreFinAnnee==='function')mgmtGuerreFinAnnee(m,anneePrecedente);
  return true;
}
/* ==== [FIN ANCRE] ==== */
