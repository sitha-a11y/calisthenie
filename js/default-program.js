// default-program.js — ton programme de départ, chargé au premier lancement
// (et par Réglages → « Charger mon programme de départ »).
//
// P(nom, catégorie, options) décrit un exercice ; W(...) pareil pour un échauffement.
// Options :
//   lib       : nom exact dans la bibliothèque (relie l'exercice au chart) ;
//               sans "lib", l'exercice est ajouté à la famille "Hors chart"
//   family    : sans "lib", famille de la bibliothèque où l'ajouter à la place de "Hors chart"
//   noLibrary : true = ne pas l'ajouter à la bibliothèque (ex. échauffements généraux)
//   type      : 'reps' (par défaut), 'hold' (secondes) ou 'distance' (mètres)
//   sets, target : ex. 3 × 12 → sets: 3, target: 12 ; "1 × 5 min" → type 'hold', sets: 1, target: 300
//   toMax     : true = "max"
//   perSide   : 'côté', 'jambe' ou 'bras'
//   vest      : true = avec le gilet lesté
//   rest      : repos en secondes (sinon : la règle par défaut, voir defaultRest)
//   note      : note libre
//   howTo     : explication "Comment faire" (bloc dépliable)
const P = (name, category, options = {}) => Object.assign({ name, category }, options);
const W = (name, category, options = {}) => P(name, category, Object.assign({ warmup: true }, options));

// Repos
const REST_SKILL = 150; // 2 min 30 : skills et force
const REST_OTHER = 90;  // 1 min 30 : le reste
const REST_CORE = 60;   // 1 min : gainage et cou

const BOX_NOTE = 'Banc, marche ou muret';
const HIP_THRUST_NOTE = 'Gilet sur les hanches, dos sur un canapé ou un lit';
const MAX_MINUS_ONE = 'S’arrêter 1 rep avant l’échec – noter le nombre de reps';

// "max (−1)" = Max activé + la note ci-dessus
const maxMinusOne = (name, category, options = {}) =>
  P(name, category, Object.assign({ sets: 1, toMax: true, note: MAX_MINUS_ONE }, options));

// Les exercices "1 × max (−1), gilet" de la fin de séance
const VESTED_MAX = {
  Pompes: { category: 'push', lib: 'Push Up' },
  Tractions: { category: 'pull', lib: 'Pull Up' },
  'Ring Dip': { category: 'push', lib: 'Ring Dip' },
};
const vestedMax = (name) => maxMinusOne(name, VESTED_MAX[name].category, { lib: VESTED_MAX[name].lib, vest: true });

// Repos par défaut : 2 min 30 pour les skills et la force, 1 min pour le gainage et le cou
// ("le reste" à 1 min 30 est indiqué exercice par exercice avec rest: REST_OTHER).
// Pas de repos pour les échauffements, les exercices en 1 seule série
// ni les étirements du matin.
function defaultRest(spec) {
  if (spec.rest !== undefined) return spec.rest;
  if (spec.warmup || spec.sets === undefined || spec.sets === 1 || spec.category === 'mobility') return null;
  if (spec.category === 'core' || spec.category === 'neck') return REST_CORE;
  return REST_SKILL;
}

// ---------- Séances identiques en semaine A et B ----------

const L_SIT_PRESS = P('L-sit press au mur', 'push', { family: 'handstand', sets: 3, target: 5, rest: REST_OTHER,
  howTo: 'Pieds contre le mur, jambes tendues, mains au sol un peu devant les hanches. Pousse fort, arrondis le haut du dos '
    + 'et avance les épaules devant les mains pour décoller les pieds. Tiens 1-2 s, redescends lentement. '
    + 'Trop dur : rapproche-toi du mur. Trop facile : recule.' });

const MONDAY = {
  title: 'Handstand + équilibre', note: 'Natation', exercises: () => [
    W('Poignets', 'mobility', { type: 'hold', sets: 1, target: 120 }),
    W('Frog Stand', 'push', { lib: 'Frog Stand / Crow Pose', type: 'hold', sets: 3, target: 15 }),
    P('Handstand ventre face au mur', 'push', { lib: 'Wall HS', type: 'hold', sets: 4, target: 40 }),
    P('Kick-ups libres', 'push', { lib: 'Handstand', type: 'hold', sets: 1, target: 300, note: 'Viser 2-3 s sans le mur' }),
    L_SIT_PRESS,
    P('Side to Side Shift', 'push', { lib: 'Side to Side Shift', sets: 3, target: 10, note: 'Ventre face au mur · 5 par côté' }),
    vestedMax('Tractions'),
  ],
};

const NECK_DAY = {
  title: 'Cou + prévention', note: '~30 min', exercises: () => [
    P('Neck curls', 'neck', { sets: 2, target: 15 }),
    P('Neck extensions', 'neck', { sets: 2, target: 15 }),
    P('Neck side crunches', 'neck', { sets: 2, target: 12, perSide: 'côté' }),
    P('Neck bridges chaise', 'neck', { sets: 2, target: 10, note: 'Léger et contrôlé' }),
    P('Shrugs', 'neck', { sets: 3, target: 12, vest: true }),
    P('YTL anneaux', 'pull', { sets: 2, target: 8, rest: REST_OTHER }),
    P('RTO Support Hold', 'push', { lib: 'RTO Support Hold', type: 'hold', sets: 3, target: 20, rest: REST_OTHER }),
    P('Hefesto curl', 'pull', { sets: 3, target: 5, rest: REST_OTHER }),
    P('Pompes doigts', 'push', { sets: 2, toMax: true, rest: REST_OTHER, note: 'Pour les doigts, MMA plus tard' }),
  ],
};

// Échauffements et fins de séance qui reviennent
const wristsScap = () => W('Poignets + scap push-ups', 'mobility', { noLibrary: true, sets: 2, target: 10 });
const legsWarmup = () => W('Squats + fentes + chevilles', 'mobility', { noLibrary: true, type: 'hold', sets: 1, target: 300 });
const scapPulls = () => W('Scapular pulls', 'pull', { lib: 'Scapular Shrug', sets: 2, target: 8 });
const sundayWarmup = () => W('Footwork + montées de genoux + 2 sprints progressifs', 'mobility',
  { noLibrary: true, type: 'hold', sets: 1, target: 480 });
const legsEnd = () => [
  P('Hip thrust', 'legs', { sets: 3, target: 12, vest: true, rest: REST_OTHER, note: HIP_THRUST_NOTE }),
  P('Mollets 1 jambe', 'legs', { sets: 3, target: 15, perSide: 'jambe', vest: true, rest: 60 }),
  P('Exo anti-périostite', 'legs', { sets: 2, target: 20, rest: 60 }),
];
const SUNDAY_NOTE = '~45 min · Récup complète entre les séries, vitesse max';

const DEFAULT_PROGRAM = {
  A: {
    mon: MONDAY,
    tue: { title: 'Push horizontal (planche)', note: '~50 min', exercises: () => [
      wristsScap(),
      W('Planche Lean', 'push', { lib: 'Planche Lean', type: 'hold', sets: 3, target: 15 }),
      P('Tuck Planche', 'push', { lib: 'Tuck Planche', type: 'hold', sets: 3, target: 15 }),
      P('Adv Tuck Planche', 'push', { lib: 'Adv Tuck Planche', type: 'hold', sets: 4, target: 5 }),
      P('Tuck PL Push Up', 'push', { lib: 'Tuck PL PU', sets: 3, target: 5 }),
      P('One Arm Push Up', 'push', { lib: 'One Arm Push Up', sets: 3, target: 5, perSide: 'bras' }),
      P('RTO PP Push Up', 'push', { lib: 'RTO PP PU', sets: 3, target: 8, rest: REST_OTHER }),
    ] },
    wed: { title: 'Jambes', note: '~55 min', exercises: () => [
      legsWarmup(),
      W('Saut masaï', 'legs', { sets: 3, target: 20 }),
      P('Pistol Squat', 'legs', { lib: 'Pistol Squat', sets: 4, target: 5, perSide: 'jambe', vest: true,
        note: 'Si trop dur, 4 × 3 puis remonter à 5' }),
      P('Shrimp Squat', 'legs', { lib: 'Shrimp Squat', sets: 3, target: 6, perSide: 'jambe' }),
      P('Nordic Curl', 'legs', { lib: 'Nordic Curl', sets: 3, target: 5, note: 'Négatives si besoin' }),
      P('Sissy squat', 'legs', { sets: 3, target: 10, rest: REST_OTHER }),
      ...legsEnd(),
    ] },
    thu: NECK_DAY,
    fri: { title: 'Pull horizontal (levers)', note: '~50 min', exercises: () => [
      scapPulls(),
      W('Skin the Cat', 'pull', { lib: 'Skin the Cat', sets: 2, target: 3 }),
      P('Front Lever', 'pull', { lib: 'Front Lever', type: 'hold', sets: 1, toMax: true, note: 'Test, 1 seul essai' }),
      P('Straddle FL', 'pull', { lib: 'Straddle FL', type: 'hold', sets: 5, target: 6 }),
      P('Négatives front lever', 'pull', { lib: 'Front Lever', sets: 3, target: 3, note: '5 s de descente' }),
      P('Back lever', 'pull', { lib: 'Back Lever', type: 'hold', sets: 3, target: 10, note: 'À ton niveau : tuck, straddle ou full' }),
      P('Adv Tuck FL Row', 'pull', { lib: 'Adv Tuck FL Row', sets: 3, target: 8 }),
      P('One Arm Row', 'pull', { lib: 'One Arm Row', sets: 3, target: 6, perSide: 'bras', rest: REST_OTHER }),
    ] },
    sat: { title: 'Gainage', note: '~25 min', exercises: () => [
      P('Adv Tuck Dragon Flag', 'core', { lib: 'Advanced Tuck Dragon Flag', sets: 3, target: 5 }),
      P('Hanging Straight Leg Toes to Bar', 'core', { lib: 'Hanging Straight Leg Toes to Bar', sets: 3, target: 10 }),
      P('Ab wheel', 'core', { sets: 3, target: 8 }),
      P('Reverse Hyperextension', 'core', { lib: 'Reverse Hyperextension', sets: 3, target: 12,
        note: 'À plat ventre au bord du lit, lever les jambes. Sinon : arch body hold 2 × 20 s' }),
      P('Hollow rock hold', 'core', { type: 'hold', sets: 2, target: 30 }),
      vestedMax('Pompes'),
      vestedMax('Ring Dip'),
    ] },
    sun: { title: 'Explosivité', note: SUNDAY_NOTE, exercises: () => [
      sundayWarmup(),
      P('Box jumps', 'cardio', { sets: 4, target: 3, rest: 120, note: `Sans gilet · ${BOX_NOTE}` }),
      P('Sauts en longueur', 'cardio', { sets: 4, target: 3, rest: 120, note: 'Sans gilet' }),
      P('Saut masaï 1 jambe', 'cardio', { sets: 3, target: 10, perSide: 'jambe', rest: REST_OTHER }),
      P('Pompes claquées', 'push', { sets: 4, target: 5, rest: 120 }),
      P('Muscle Up explosifs', 'pull', { lib: 'Muscle Up', sets: 3, target: 2, note: 'Le plus haut possible' }),
      P('Sprints', 'cardio', { type: 'distance', sets: 6, target: 20, rest: 120 }),
      P('Finisher burpees + lunge claps', 'cardio', { type: 'hold', sets: 4, target: 20, rest: 40,
        note: '4 tours : 20 s effort / 40 s repos. Tant que pas de boxe' }),
    ] },
  },

  B: {
    mon: MONDAY,
    tue: { title: 'Push vertical (handstand)', note: '~45 min', exercises: () => [
      wristsScap(),
      W('Wall HS', 'push', { lib: 'Wall HS', type: 'hold', sets: 2, target: 30 }),
      P('Wall HS Push Up', 'push', { lib: 'Wall HS PU', sets: 4, target: 5, note: 'Négatives si besoin' }),
      P('Tuck Planche', 'push', { lib: 'Tuck Planche', type: 'hold', sets: 3, target: 15, note: 'Rappel planche' }),
      P('Bulgarian Dip', 'push', { lib: 'Bulgarian Dip', sets: 3, target: 8 }),
      P('V-sit to tuck planche', 'push', { sets: 3, target: 4 }),
      P('Bridge one leg push-ups', 'push', { sets: 2, target: 5, perSide: 'jambe', rest: REST_OTHER }),
    ] },
    wed: { title: 'Jambes', note: '~55 min', exercises: () => [
      legsWarmup(),
      W('Box jumps 1 jambe', 'legs', { sets: 4, target: 3, perSide: 'jambe', vest: true, note: BOX_NOTE }),
      P('Pistol Squat', 'legs', { lib: 'Pistol Squat', sets: 3, target: 6, perSide: 'jambe', note: 'Tempo lent, 3 s de descente' }),
      P('Elevated Shrimp Squat', 'legs', { lib: 'Elevated Shrimp Squat', sets: 3, target: 6, perSide: 'jambe' }),
      P('Nordic Curl', 'legs', { lib: 'Nordic Curl', sets: 3, target: 5 }),
      P('Sissy squat', 'legs', { sets: 3, target: 10, rest: REST_OTHER }),
      P('Sprinter lunge', 'legs', { sets: 3, target: 8, perSide: 'jambe', vest: true, rest: REST_OTHER }),
      ...legsEnd(),
    ] },
    thu: NECK_DAY,
    fri: { title: 'Pull vertical (one arm + muscle-up)', note: '~50 min', exercises: () => [
      scapPulls(),
      W('Pull-ups faciles', 'pull', { lib: 'Pull Up', sets: 2, target: 5 }),
      P('Muscle Up stricts', 'pull', { lib: 'Muscle Up', sets: 4, target: 4, note: 'Lents, sans kip' }),
      P('One Arm Pull Up', 'pull', { lib: 'One Arm Pull Up', sets: 3, target: 1, perSide: 'bras', rest: 180,
        note: 'Bras gauche en premier' }),
      P('One Arm Pull Up Negative', 'pull', { lib: 'One Arm Pull Up Negative', sets: 3, target: 1, perSide: 'bras',
        note: '5 s de descente' }),
      P('Archer pull-ups', 'pull', { sets: 3, target: 5, perSide: 'côté',
        note: 'Une semaine B sur deux, hammer pull-ups à la place' }),
      P('Straddle FL', 'pull', { lib: 'Straddle FL', type: 'hold', sets: 3, target: 6, note: 'Rappel front lever' }),
      P('Dead hang', 'pull', { type: 'hold', sets: 1, target: 60, rest: REST_OTHER }),
    ] },
    sat: { title: 'Gainage compression', note: '~25 min', exercises: () => [
      P('45° V-Sit', 'core', { lib: '45° V-Sit', type: 'hold', sets: 4, target: 8 }),
      P('L raise fesses au sol', 'core', { sets: 3, target: 10 }),
      P('Copenhagen plank', 'core', { type: 'hold', sets: 3, target: 20, perSide: 'côté' }),
      P('Arch body hold (superman)', 'core', { type: 'hold', sets: 3, target: 20 }),
      P('Hollow rock hold', 'core', { type: 'hold', sets: 2, target: 30 }),
      vestedMax('Pompes'),
      vestedMax('Ring Dip'),
    ] },
    sun: { title: 'Explosivité 2', note: SUNDAY_NOTE, exercises: () => [
      sundayWarmup(),
      P('Bonds sur 1 jambe', 'cardio', { sets: 4, target: 3, perSide: 'jambe', rest: 120 }),
      P('Squat jumps', 'cardio', { sets: 3, target: 5, rest: 120, note: 'Hauteur max, pas en cardio' }),
      P('Lunge claps', 'cardio', { sets: 3, target: 6, perSide: 'jambe', rest: REST_OTHER }),
      P('Pompes claquées pieds surélevés', 'push', { sets: 4, target: 4, rest: 120 }),
      P('Sprints en côte', 'cardio', { type: 'hold', sets: 6, target: 15, rest: 120, note: 'Ou sur le plat' }),
      P('Finisher carré grappling + burpees', 'cardio', { type: 'hold', sets: 4, target: 20, rest: 40,
        note: '4 tours : 20 s effort / 40 s repos' }),
    ] },
  },

  // howTo = explication "Comment faire" ; noLibrary = ne pas l'ajouter à la bibliothèque
  daily: [
    {
      name: 'Étirements matin (~8 min)',
      reminder: 'Tension 6-7/10, jamais de douleur, pas de rebond, respire lentement.',
      rules: 'Quand une position devient facile, va un peu plus loin en amplitude, sans allonger la durée. '
        + 'Une fois par mois, prends une photo de ton grand écart pour voir ta progression.',
      groups: [
        { name: 'Hanches + haut du corps (~8 min)', color: '#4dabf7', exercises: [
          W('Échauffement', 'mobility', { noLibrary: true, type: 'hold', sets: 1, target: 60,
            howTo: 'Cercles de bras, cercles de hanches, 20 jumping jacks. Juste de quoi te réchauffer.' }),
          P('Poignets', 'mobility', { type: 'hold', sets: 2, target: 30, note: '1 en flexion + 1 en extension',
            howTo: 'À quatre pattes, mains à plat. Doigts vers les genoux, recule doucement les fesses (extension). '
              + 'Puis dos des mains au sol, doigts vers toi (flexion). Bras tendus.' }),
          P('Figure 4 stretch (pigeon)', 'mobility', { type: 'hold', sets: 2, target: 30, perSide: 'côté',
            howTo: 'Au sol, jambe avant pliée devant toi, tibia en travers. Jambe arrière tendue derrière. '
              + 'Garde le bassin droit, puis penche le buste vers l’avant en gardant le dos long. '
              + 'Tu dois sentir la fesse de la jambe avant.' }),
          P('Hip flexor stretch', 'mobility', { type: 'hold', sets: 2, target: 30, perSide: 'côté',
            howTo: 'En fente, genou arrière au sol (sur un coussin). Serre la fesse de la jambe arrière et rentre le ventre '
              + 'pour basculer le bassin, puis avance doucement. Tu dois sentir l’avant de la hanche arrière. '
              + 'Essentiel pour le grand écart facial.' }),
          P('Chest stretch', 'mobility', { type: 'hold', sets: 1, target: 30, perSide: 'côté',
            howTo: 'Avant-bras contre un cadre de porte, coude à hauteur d’épaule (90°). Tourne doucement le buste vers '
              + 'l’autre côté. Tu dois sentir le pec et l’avant de l’épaule.' }),
          P('Lat stretch', 'mobility', { type: 'hold', sets: 1, target: 40,
            howTo: 'Mains sur une table ou sur la barre à hauteur de hanches. Recule les fesses, dos plat, et laisse '
              + 'descendre la poitrine vers le sol. Pour cibler un côté, décale les hanches de l’autre côté.' }),
          P('Chevilles', 'mobility', { type: 'reps', sets: 1, target: 10, perSide: 'côté',
            howTo: 'Face au mur, pied à environ 10 cm du mur, talon au sol. Pousse le genou vers le mur sans décoller '
              + 'le talon. Quand c’est facile, recule le pied de 1-2 cm.' }),
        ] },
        { name: 'Grand écart + arrière des jambes (~8 min)', color: '#9775fa', exercises: [
          W('Échauffement', 'mobility', { noLibrary: true, type: 'hold', sets: 1, target: 60,
            howTo: 'Cercles de hanches, 10 squats, 10 balancements de jambes de chaque côté.' }),
          P('Poignets', 'mobility', { type: 'hold', sets: 1, target: 30,
            howTo: 'Comme dans le groupe 1. À quatre pattes, doigts vers les genoux, recule doucement les fesses.' }),
          P('Pancake stretch', 'mobility', { type: 'hold', sets: 2, target: 45,
            note: 'Contracter-relâcher : 15 s relâché, 5 s pousser, relâcher plus bas',
            howTo: 'Assis, jambes écartées et tendues, genoux vers le plafond. Bascule le bassin vers l’avant '
              + '(le ventre va vers le sol, pas la tête), dos plat, mains devant toi. Pendant chaque série : '
              + '15 s de relâchement, 5 s à pousser les talons fort contre le sol, puis relâche et descends un peu plus. '
              + 'Répète jusqu’à 45 s.' }),
          P('Middle split (grand écart facial)', 'mobility', { type: 'hold', sets: 2, target: 45, note: 'Contracter-relâcher',
            howTo: 'Debout, mains au sol devant toi, écarte les jambes progressivement, pointes de pieds vers l’avant. '
              + 'Quand tu es au maximum : presse 5 s les pieds contre le sol comme pour les rapprocher, relâche, '
              + 'puis glisse un peu plus loin. Sur des chaussettes, ça glisse mieux.' }),
          P('Hamstring stretch', 'mobility', { type: 'hold', sets: 2, target: 30, perSide: 'côté',
            howTo: 'Talon posé sur un support bas (chaise, marche), jambe tendue. Garde le dos plat et penche-toi depuis '
              + 'les hanches, comme si tu poussais les fesses vers l’arrière. Ne t’enroule pas pour aller chercher les orteils.' }),
          P('Butterfly stretch', 'mobility', { type: 'hold', sets: 1, target: 45,
            howTo: 'Assis, plantes de pieds collées, talons proches du bassin. Dos droit, puis appuie doucement avec '
              + 'les coudes sur les genoux pour les faire descendre.' }),
          P('German hang', 'mobility', { lib: 'German Hang', type: 'hold', sets: 2, target: 20,
            howTo: 'Aux anneaux ou à la barre, passe les jambes entre les bras puis derrière toi (comme un skin the cat), '
              + 'et laisse doucement descendre les épaules vers l’arrière. Garde les pieds au sol si tu peux, pour doser. '
              + 'Si tu as une douleur pointue dans l’épaule, tu arrêtes. '
              + 'Si tu n’as pas de barre ce jour-là : épaules contre le mur, 3 × 30 s.' }),
        ] },
      ],
    },
  ],
};

// Identifiant d'un exercice du chart d'après son nom
const chartId = (name) => {
  const family = LIBRARY_DATA.flatMap((s) => s.families).find((f) => f.items.some(([n]) => n === name));
  return family ? `${family.id}-${slugify(name)}` : null;
};

// Exercice perso → on le cherche (ou on le crée) dans sa famille ("Hors chart" par défaut)
const customItem = (data, spec) => {
  const familyId = spec.family || CUSTOM_FAMILY_ID;
  let item = data.customLibrary.find((c) =>
    c.familyId === familyId && c.name.toLowerCase() === spec.name.toLowerCase());
  if (!item) {
    item = {
      id: `perso-${slugify(spec.name)}`,
      familyId,
      name: spec.name,
      level: null,
      milestone: false,
      type: spec.type || 'reps',
      category: spec.category,
    };
    data.customLibrary.push(item);
  }
  return item;
};

const makeExercise = (data, spec) => createExercise({
  name: spec.name,
  libraryId: spec.noLibrary ? null : (spec.lib ? chartId(spec.lib) : customItem(data, spec).id),
  category: spec.category,
  type: spec.type || 'reps',
  sets: spec.sets === undefined ? null : spec.sets,
  target: spec.target === undefined ? null : spec.target,
  toMax: !!spec.toMax,
  perSide: spec.perSide || null,
  vest: !!spec.vest,
  restSec: defaultRest(spec),
  role: spec.warmup ? 'warmup' : 'main',
  note: spec.note || '',
  howTo: spec.howTo || '',
});

// Applique le programme aux données et ajoute tes exercices perso dans la famille "Hors chart" (sans doublons).
// Les couleurs, la progression, le poids du gilet et les autres exercices perso sont toujours conservés.
//   weeks : remplacer les semaines A et B
//   daily : remplacer les routines quotidiennes (en gardant la rotation en cours)
function applyDefaultProgram(data, { weeks = true, daily = true } = {}) {
  if (weeks) {
    ['A', 'B'].forEach((w) => {
      data.weeks[w] = createEmptyWeek();
      DAY_KEYS.forEach((key) => {
        const planned = DEFAULT_PROGRAM[w][key];
        const day = data.weeks[w][key];
        if (!planned) { day.rest = true; return; }
        day.title = planned.title;
        day.note = planned.note || '';
        day.exercises = planned.exercises().map((spec) => makeExercise(data, spec));
        sortByRole(day);
      });
    });
  }

  if (daily) {
    data.dailyRoutines = DEFAULT_PROGRAM.daily.map((routine) => {
      // Si la routine existait déjà (même début de nom, même nombre de groupes),
      // on garde sa rotation : le groupe du jour ne change pas.
      const previous = (data.dailyRoutines || []).find((r) =>
        r.name.startsWith('Étirements matin') && r.groups.length === routine.groups.length);
      return createDailyRoutine({
        name: routine.name,
        reminder: routine.reminder || '',
        rules: routine.rules || '',
        startDate: previous ? previous.startDate : toISODate(new Date()), // sinon : aujourd'hui = groupe 1
        groups: routine.groups.map((g) => createDailyGroup({
          name: g.name,
          color: g.color,
          exercises: g.exercises.map((spec) => makeExercise(data, spec)),
        })),
      });
    });
  }

  return data;
}

// Mise à jour (une seule fois) des étirements déjà enregistrés vers la version courte (~8 min).
// On change sur place les durées, les notes d'origine et les noms : identifiants, rotation des groupes,
// progrès, et exercices ou notes perso ne changent pas.
function shortenMorningStretches(data) {
  const planned = DEFAULT_PROGRAM.daily[0];
  const oldNotes = ['', 'Contracter-relâcher', '2 en flexion + 2 en extension'];
  const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const shared = (group, plannedGroup) => group.exercises.filter((ex) =>
    plannedGroup.exercises.some((spec) => sameName(ex.name, spec.name))).length;

  data.dailyRoutines.forEach((routine) => {
    if (!routine.name.startsWith('Étirements matin')) return;
    routine.name = planned.name;
    routine.groups.forEach((group) => {
      // Le groupe prévu qui a le plus d'exercices en commun
      const [best] = [...planned.groups].sort((a, b) => shared(group, b) - shared(group, a));
      if (shared(group, best) === 0) return;
      group.name = group.name.replace('(~15 min)', '(~8 min)');
      group.exercises.forEach((ex) => {
        const spec = best.exercises.find((s) => sameName(s.name, ex.name));
        if (!spec) return;
        Object.assign(ex, {
          type: spec.type, sets: spec.sets, target: spec.target, toMax: false, perSide: spec.perSide || null,
        });
        if (oldNotes.includes(ex.note)) ex.note = spec.note || '';
        if (spec.name === 'Pancake stretch') {
          ex.howTo = ex.howTo.replace('20 s de relâchement', '15 s de relâchement').replace('jusqu’à 60 s', 'jusqu’à 45 s');
        }
      });
    });
  });
}

// Réorganisation (une seule fois) des jours déjà enregistrés : chaque séance part, telle quelle, sur son nouveau jour.
// Chaque séance est reconnue à son titre ; si tu l'as renommée, à son jour dans l'organisation précédente.
const WEEK_LAYOUT = [
  // [début du titre, jour en version 1, jour en version 2, nouveau jour]
  ['handstand', 'mon', 'mon', 'mon'],
  ['push', 'wed', 'tue', 'tue'],
  ['jambes', 'fri', 'wed', 'wed'],
  ['cou', 'thu', 'sat', 'thu'],
  ['pull', 'sat', 'fri', 'fri'],
  ['gainage', 'tue', 'thu', 'sat'],
  ['explosivité', 'sun', 'sun', 'sun'],
];
// Les "1 × max, gilet" qui changent de jour : [nom, jours où les enlever, jour où les mettre] (nouveaux jours)
const VESTED_MAX_MOVES = [
  ['Tractions', ['thu', 'sat'], 'mon'],
  ['Pompes', ['mon'], 'sat'],
  ['Ring Dip', ['thu'], 'sat'],
];

function reorganizeWeeksV3(data, fromVersion) {
  ['A', 'B'].forEach((w) => {
    const week = data.weeks[w];
    const from = {}; // nouveau jour → jour actuel
    WEEK_LAYOUT.forEach(([title, , , to]) => {
      const found = DAY_KEYS.filter((key) => week[key].title.trim().toLowerCase().startsWith(title));
      if (found.length === 1) [from[to]] = found;
    });
    WEEK_LAYOUT.forEach(([, v1, v2, to]) => { if (!from[to]) from[to] = fromVersion === 1 ? v1 : v2; });
    // Chaque jour doit servir exactement une fois, sinon on ne touche pas à cette semaine
    if (new Set(Object.values(from)).size !== DAY_KEYS.length) return;

    data.weeks[w] = {};
    DAY_KEYS.forEach((key) => { data.weeks[w][key] = week[from[key]]; });
    const days = data.weeks[w];

    days.mon.note = 'Natation';
    const withoutBoxing = (note) => note.replace(/\s*·?\s*Boxe plus tard/i, '').trim();
    DAY_KEYS.forEach((key) => {
      const owners = [days[key], ...days[key].exercises];
      owners.filter((o) => /Boxe plus tard/i.test(o.note)).forEach((o) => { o.note = withoutBoxing(o.note); });
    });

    VESTED_MAX_MOVES.forEach(([name, sources, target]) => {
      const matches = (ex) => ex.name.trim().toLowerCase() === name.toLowerCase() && ex.toMax && ex.role !== 'warmup';
      const moved = [target, ...sources].flatMap((key) => days[key].exercises).find(matches) || createExercise({
        name, category: VESTED_MAX[name].category, libraryId: chartId(VESTED_MAX[name].lib),
      });
      sources.forEach((key) => { days[key].exercises = days[key].exercises.filter((ex) => !matches(ex)); });
      days[target].exercises = [...days[target].exercises.filter((ex) => ex !== moved), moved];
      Object.assign(moved, { sets: 1, target: null, toMax: true, vest: true });
      if (!moved.note.includes('1 rep avant')) moved.note = [moved.note, MAX_MINUS_ONE].filter(Boolean).join(' · ');
    });
  });
}

// Ajoute (une seule fois) "L-sit press au mur" au lundi déjà enregistré, juste après les kick-ups.
function addLSitPress(data) {
  ['A', 'B'].forEach((w) => {
    const { exercises } = data.weeks[w].mon;
    if (exercises.some((ex) => ex.name.trim().toLowerCase() === L_SIT_PRESS.name.toLowerCase())) return;
    const kickUps = exercises.findIndex((ex) => ex.name.toLowerCase().includes('kick-ups'));
    exercises.splice(kickUps === -1 ? exercises.length : kickUps + 1, 0, makeExercise(data, L_SIT_PRESS));
    sortByRole(data.weeks[w].mon);
  });
}
