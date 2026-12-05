// HomeForm – weitere Übungen: Calisthenics (Körpergewicht) und Kurzhanteln
// Gleiches Format wie exercises.js / exercises2.js.

const ST = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [2, 91] }, aR: { h: [6, 91] }, lL: { f: [-3, 7] }, lR: { f: [3, 7] }, ...o });
const SUP = (o = {}) => ({ hip: [-3, 13], torso: -92, head: 6, aL: { h: [8, 5] }, aR: { h: [10, 5] }, lL: { f: [36, 8], ft: -5 }, lR: { f: [39, 8], ft: -5 }, ...o });
const HANG = (o = {}) => ({ hip: [2.5, 120], torso: -5, head: 5, aL: { h: [4, 228] }, aR: { h: [8, 228] }, lL: { f: [-1, 34], fr: 30 }, lR: { f: [1, 34], fr: 30 }, ...o });
const BAR = { view: 'side', box: { y0: 26, h: 234 }, bar: 228, noFloor: true };
const two = (a, b) => [{ t: 0, pose: a }, { t: 0.5, pose: b }];

// Archer: Hände sehr weit, Körper wandert zu einer Hand, der andere Arm bleibt gestreckt
const ARCH_FEET = { lL: { f: [-91, 15], ft: -65, z: -12 }, lR: { f: [-91, 15], ft: -65, z: 12 } };
const archTop = () => ({ hip: [-9.6, 33], torso: 76, head: -8, hz: 0, aL: { h: [42, 3], z: -54 }, aR: { h: [42, 3], z: 54 }, ...ARCH_FEET });
// Arm-Ziele sind relativ zu den Schultern (sz = hz), deshalb die Hände um hz zurückrechnen
const archDown = (hz) => ({ hip: [-5.6, 19.4], torso: 87.1, head: -8, hz, aL: { h: [42, 3], z: -54 - hz }, aR: { h: [42, 3], z: 54 - hz }, ...ARCH_FEET });

// Hindu-Liegestütz: umgedrehtes V → mit der Brust knapp über den Boden nach vorn tauchen → heraufschauender Hund
const HINDU_LEGS = { lL: { f: [-80, 7], ft: -50 }, lR: { f: [-80, 7], ft: -50 } };
const HINDU_HANDS = { aL: { h: [55, 3] }, aR: { h: [55, 3] } };

// Bärengang: Knie schweben knapp über dem Boden, diagonal Hand und Fuß ein Stück versetzen
const BEAR = (o = {}) => ({ hip: [-12, 54], torso: 82, head: -10, aL: { h: [40, 5] }, aR: { h: [40, 5] }, lL: { f: [-50, 13], ft: -45 }, lR: { f: [-50, 13], ft: -45 }, ...o });

// L-Sitz gehockt: Hände auf zwei Bücherstapeln neben der Hüfte
const LSIT_HANDS = (v) => ({ aL: { h: [2, v], z: -26 }, aR: { h: [2, v], z: 26 } });

// Renegade Row: hohe Plank auf den Hanteln, abwechselnd eine Hantel zur Hüfte ziehen
const RENE = (o = {}) => ({ hip: [-9.6, 46], torso: 72.4, head: -8,
  aL: { h: [40, 8], kp: [5, 90], kpz: -26 }, aR: { h: [40, 8], kp: [5, 90], kpz: 26 },
  lL: { f: [-90, 15], ft: -65, z: -20 }, lR: { f: [-90, 15], ft: -65, z: 20 }, ...o });

// Arnold-Drücken: Ellbogen vorn, Hanteln vor dem Kinn → Ellbogen öffnen zur Seite → über den Kopf
const ARN = (h, z, kp, kpz) => ST({ aL: { h, z: -z, kp, kpz: -kpz }, aR: { h, z, kp, kpz } });

const WOOD_LEGS = { lL: { f: [-3, 7], z: -16 }, lR: { f: [3, 7], z: 16 } };

export const EXERCISES3 = [
  // ---------- Calisthenics ----------
  {
    id: 'archerPushup', name: 'Archer-Liegestütz', equip: 'none', level: 3,
    muscles: ['Brust', 'Trizeps', 'Schultern'], phases: ['main'], stress: ['wrist', 'shoulder'], easier: 'widePushup',
    tips: ['Hände sehr weit auseinander, Finger leicht nach außen', 'Zu einer Hand absenken, der andere Arm bleibt gestreckt', 'Körper bleibt eine gerade Linie', 'Abwechselnd links und rechts'],
    view: 'side', cycle: 3400, box: { x0: -120 }, yaw: 72,
    keys: [
      { t: 0, pose: archTop() },
      { t: 0.25, pose: archDown(18) },
      { t: 0.5, pose: archTop() },
      { t: 0.75, pose: archDown(-18) },
    ],
  },
  {
    id: 'hinduPushup', name: 'Hindu-Liegestütz', equip: 'none', level: 3,
    muscles: ['Brust', 'Schultern', 'Trizeps'], phases: ['main'], stress: ['wrist', 'shoulder', 'back'], easier: 'pikePushup',
    tips: ['Start im umgedrehten V: Po hoch, Füße weit hinten, Arme gestreckt', 'Arme beugen, Kopf und Brust tauchen dicht vor den Händen Richtung Boden', 'Brust knapp über dem Boden nach vorn schieben, dann Arme strecken und Brust heben', 'Kurz halten, dann mit gestreckten Armen die Hüfte zurück nach oben schieben'],
    view: 'side', cycle: 5200, box: { x0: -100, w: 210 }, yaw: 12,
    // 1 umgedrehtes V → 2 Kopf taucht zwischen den Händen ab → 3 Brust gleitet knapp über dem Boden nach vorn
    // → 4 heraufschauender Hund (halten) → zurück ins V
    keys: [
      { t: 0, pose: { hip: [-22, 72], torso: 122, head: -20, ...HINDU_HANDS, ...HINDU_LEGS } },
      { t: 0.08, pose: { hip: [-22, 72], torso: 122, head: -20, ...HINDU_HANDS, ...HINDU_LEGS } },
      { t: 0.28, pose: { hip: [-17, 50], torso: 120, head: -15, ...HINDU_HANDS, ...HINDU_LEGS } },
      { t: 0.42, pose: { hip: [-8, 30], torso: 97, head: -5, ...HINDU_HANDS, ...HINDU_LEGS } },
      { t: 0.56, pose: { hip: [6, 20], torso: 62, cb: -30, head: -10, ...HINDU_HANDS, ...HINDU_LEGS } },
      { t: 0.7, pose: { hip: [6, 20], torso: 62, cb: -30, head: -14, ...HINDU_HANDS, ...HINDU_LEGS } },
    ],
  },
  {
    id: 'pistolSquat', name: 'Pistol Squat', equip: 'none', level: 3,
    muscles: ['Beine', 'Po', 'Core'], phases: ['main'], stress: ['knee'], sides: true, easier: 'bulgarianSplitSquat',
    tips: ['Auf einem Bein stehen, das andere gestreckt nach vorn', 'Langsam so tief wie möglich setzen, Ferse bleibt am Boden', 'Arme nach vorn für das Gleichgewicht', 'Anfangs am Türrahmen festhalten, nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 3600, yaw: 30,
    keys: [
      { t: 0, pose: ST({ torso: 2, aL: { h: [48, 128] }, aR: { h: [48, 128] }, lR: { f: [0, 7] }, lL: { f: [34, 18] } }) },
      { t: 0.45, pose: { hip: [-22, 36], torso: 48, head: -10, aL: { h: [68, 84] }, aR: { h: [68, 84] }, lR: { f: [0, 7], ft: -5 }, lL: { f: [62, 32], ft: 50 } } },
      { t: 0.55, pose: { hip: [-22, 36], torso: 48, head: -10, aL: { h: [68, 84] }, aR: { h: [68, 84] }, lR: { f: [0, 7], ft: -5 }, lL: { f: [62, 32], ft: 50 } } },
    ],
  },
  {
    id: 'hangingLegRaise', name: 'Beinheben im Hang', equip: 'bar', level: 3,
    muscles: ['unterer Bauch', 'Hüftbeuger'], phases: ['main'], stress: ['shoulder'], easier: 'hangingKneeRaise',
    tips: ['An der Stange hängen, Schultern aktiv', 'Gestreckte Beine bis auf Hüfthöhe heben', 'Nicht schaukeln, Becken leicht einrollen', 'Langsam absenken'],
    ...BAR, cycle: 3000,
    keys: two(HANG(), HANG({ torso: -14, lL: { f: [84, 116], fr: 60 }, lR: { f: [86, 116], fr: 60 } })),
  },
  {
    id: 'tuckLSit', name: 'L-Sitz gehockt', equip: 'none', level: 3,
    muscles: ['Bauch', 'Hüftbeuger', 'Trizeps'], phases: ['main'], stress: ['wrist'], hold: true,
    tips: ['Hände neben der Hüfte auf zwei Bücherstapel oder Stuhlkanten', 'Arme durchstrecken, Schultern nach unten drücken', 'Po und Füße vom Boden heben, Knie zur Brust', 'So lange wie möglich halten'],
    view: 'side', cycle: 5000, box: { x0: -90 }, yaw: 35,
    props: [{ u0: -6, u1: 10, v0: 0, v1: 10, w0: 20, w1: 32 }, { u0: -6, u1: 10, v0: 0, v1: 10, w0: -32, w1: -20 }],
    keys: [
      { t: 0, pose: { hip: [0, 12], torso: 5, ...LSIT_HANDS(15), lL: { f: [44, 7] }, lR: { f: [46, 7] } } },
      { t: 0.25, pose: { hip: [0, 18], torso: 5, head: -5, ...LSIT_HANDS(15), lL: { f: [30, 24], ft: 20 }, lR: { f: [32, 24], ft: 20 } } },
      { t: 0.8, pose: { hip: [0, 18], torso: 5, head: -5, ...LSIT_HANDS(15), lL: { f: [30, 24], ft: 20 }, lR: { f: [32, 24], ft: 20 } } },
    ],
  },
  {
    id: 'bearCrawl', name: 'Bärengang', equip: 'none', level: 2,
    muscles: ['Core', 'Schultern', 'Ausdauer'], phases: ['main'], stress: ['wrist'],
    tips: ['Vierfüßlerstand, Knie schweben knapp über dem Boden', 'Rechte Hand und linker Fuß gleichzeitig ein kleines Stück vor', 'Rücken bleibt flach wie ein Tisch', 'Ein paar Schritte vor, dann zurück'],
    view: 'side', cycle: 1600, box: { x0: -100 }, yaw: 35,
    keys: [
      { t: 0, pose: BEAR() },
      { t: 0.25, pose: BEAR({ aR: { h: [54, 14] }, lL: { f: [-38, 18], ft: -45 } }) },
      { t: 0.5, pose: BEAR() },
      { t: 0.75, pose: BEAR({ aL: { h: [54, 14] }, lR: { f: [-38, 18], ft: -45 } }) },
    ],
  },
  // ---------- Kurzhanteln ----------
  {
    id: 'arnoldPress', name: 'Arnold-Drücken', equip: 'db', level: 2,
    muscles: ['Schultern', 'Trizeps'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'z', griff: 'Start: Handflächen zeigen zu dir, beim Hochdrücken nach vorn drehen',
    tips: ['Hanteln vor dem Kinn, Ellbogen vorn', 'Beim Hochdrücken Ellbogen zur Seite öffnen und Hände drehen', 'Oben Arme fast gestreckt', 'Auf dem gleichen Weg zurück'],
    view: 'side', cycle: 3200, yaw: 45, box: { y0: -4 },
    keys: [
      { t: 0, pose: ARN([16, 148], 8, [20, 110], 12) },
      { t: 0.3, pose: ARN([4, 175], 36, [0, 150], 70) },
      { t: 0.5, pose: ARN([2, 198], 22, [0, 175], 60) },
      { t: 0.7, pose: ARN([4, 175], 36, [0, 150], 70) },
    ],
  },
  {
    id: 'dbThruster', name: 'Thruster', equip: 'db', level: 2,
    muscles: ['Beine', 'Po', 'Schultern'], phases: ['main'], stress: ['knee', 'shoulder'], db: true, grip: 'x', griff: 'Hanteln auf den Schultern, Handflächen zeigen zueinander',
    tips: ['Hanteln auf den Schultern, tiefe Kniebeuge', 'Kraftvoll aufstehen und den Schwung nutzen', 'Hanteln in einem Zug über den Kopf drücken', 'Zurück auf die Schultern und direkt in die nächste Kniebeuge'],
    view: 'side', cycle: 3000, box: { y0: -4 },
    keys: [
      { t: 0, pose: ST({ hip: [-28, 54], torso: 38, aL: { h: [14, 98], z: -18, kp: [30, 70], kpz: -24 }, aR: { h: [14, 98], z: 18, kp: [30, 70], kpz: 24 } }) },
      { t: 0.32, pose: ST({ aL: { h: [10, 152], z: -18, kp: [30, 125], kpz: -24 }, aR: { h: [10, 152], z: 18, kp: [30, 125], kpz: 24 } }) },
      { t: 0.48, pose: ST({ aL: { h: [3, 199], z: -16, kp: [0, 175], kpz: -40 }, aR: { h: [3, 199], z: 16, kp: [0, 175], kpz: 40 } }) },
      { t: 0.75, pose: ST({ aL: { h: [10, 148], z: -18, kp: [30, 120], kpz: -24 }, aR: { h: [10, 148], z: 18, kp: [30, 120], kpz: 24 } }) },
    ],
  },
  {
    id: 'renegadeRow', name: 'Renegade Row', equip: 'db', level: 3,
    muscles: ['Rücken', 'Core', 'Bizeps'], phases: ['main'], stress: ['wrist'], db: true, grip: 'x', griff: 'Hanteln längs am Boden, Handflächen zeigen zueinander',
    tips: ['Hohe Plank, Hände auf den Hanteln, Füße breit', 'Eine Hantel zur Hüfte ziehen, Ellbogen nah am Körper', 'Hüfte bleibt ruhig und parallel zum Boden', 'Abwechselnd links und rechts'],
    view: 'side', cycle: 2600, box: { x0: -120 }, yaw: 40,
    keys: [
      { t: 0, pose: RENE() },
      { t: 0.25, pose: RENE({ aR: { h: [16, 50], kp: [5, 90], kpz: 26 } }) },
      { t: 0.5, pose: RENE() },
      { t: 0.75, pose: RENE({ aL: { h: [16, 50], kp: [5, 90], kpz: -26 } }) },
    ],
  },
  {
    id: 'dbPullover', name: 'Pullover am Boden', equip: 'db', level: 2,
    muscles: ['Rücken', 'Brust'], phases: ['main'], stress: ['shoulder'], db: 'one', oneAxis: 'arm', griff: 'Eine Hantel, beide Handflächen liegen unter dem oberen Gewicht',
    tips: ['Rückenlage, Füße aufgestellt', 'Hantel mit beiden Händen über der Brust, Arme leicht gebeugt', 'In einem Bogen hinter den Kopf Richtung Boden senken', 'Zurück über die Brust ziehen, Rücken bleibt flach'],
    view: 'side', cycle: 3000, box: { x0: -125, w: 230 }, yaw: 35,
    keys: two(
      SUP({ aL: { h: [-53, 64], z: -4 }, aR: { h: [-53, 64], z: 4 } }),
      SUP({ aL: { h: [-104, 18], z: -4 }, aR: { h: [-104, 18], z: 4 } }),
    ),
  },
  {
    id: 'dbSwing', name: 'Hantel-Swing', equip: 'db', level: 2,
    muscles: ['Po', 'hintere Oberschenkel', 'Ausdauer'], phases: ['main'], stress: ['back'], db: 'one', oneAxis: 'arm', griff: 'Eine Hantel senkrecht, beide Hände umfassen den Griff am oberen Gewicht',
    tips: ['Füße schulterbreit, Hantel mit beiden Händen', 'Hüfte nach hinten schieben, Hantel zwischen den Beinen durch', 'Hüfte explosiv nach vorn strecken, die Arme bleiben gestreckt und schwingen nur mit', 'Oben bis Brusthöhe, Rücken bleibt gerade'],
    view: 'side', cycle: 1800,
    keys: two(
      { hip: [-20, 86], torso: 70, head: -15, aL: { h: [-4, 60], z: -4, str: true }, aR: { h: [-4, 60], z: 4, str: true }, lL: { f: [-3, 7], z: -16 }, lR: { f: [3, 7], z: 16 } },
      { hip: [2, 93], torso: -3, aL: { h: [55, 132], z: -4, str: true }, aR: { h: [55, 132], z: 4, str: true }, lL: { f: [-3, 7], z: -16 }, lR: { f: [3, 7], z: 16 } },
    ),
  },
  {
    id: 'dbWoodchop', name: 'Holzhacker mit Hantel', equip: 'db', level: 2,
    muscles: ['seitlicher Bauch', 'Core', 'Schultern'], phases: ['main'], stress: ['back'], sides: true, db: 'one', oneAxis: 'arm', griff: 'Eine Hantel mit beiden Händen an den Enden fassen',
    tips: ['Hantel schräg über der rechten Schulter', 'Mit gestreckten Armen diagonal nach unten zum linken Knie ziehen, Oberkörper dreht mit', 'Knie leicht beugen, Rücken gerade', 'Kontrolliert zurück, nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 2600, yaw: 70, box: { y0: -4 },
    keys: two(
      { hip: [0, 93], torso: 0, tw: -35, aL: { h: [28.6, 183], z: 20, str: true }, aR: { h: [28.6, 183], z: 20, str: true }, ...WOOD_LEGS },
      { hip: [-14, 80], torso: 30, tw: 35, head: -10, aL: { h: [28.8, 83], z: -25, str: true }, aR: { h: [28.8, 83], z: -25, str: true }, ...WOOD_LEGS },
    ),
  },
];

export const CATS3 = {
  archerPushup: ['push'], hinduPushup: ['push'], pistolSquat: ['legs'], hangingLegRaise: ['core'], tuckLSit: ['core'], bearCrawl: ['cardio', 'core'],
  arnoldPress: ['push'], dbThruster: ['legs'], renegadeRow: ['pull', 'core'], dbPullover: ['pull'], dbSwing: ['legs', 'cardio'], dbWoodchop: ['core'],
};
