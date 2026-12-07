// HomeForm – weitere Übungen: Unterarme, leises Cardio, Liegestütz-Varianten, Trizeps, Übungen mit Kiste als Bank
// Gleiches Format wie exercises.js. Zusätzliche Felder:
//   needs: 'box'  nur mit „Kiste als Bank“ (Profil)
//   dbN: 1        braucht nur eine Hantel (einarmig)
//   loud: true    mit Sprüngen (Planer nimmt sie seltener)

const ST = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [2, 91] }, aR: { h: [6, 91] }, lL: { f: [-3, 7] }, lR: { f: [3, 7] }, ...o });
const FS = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [-27, 92] }, aR: { h: [27, 92] }, lL: { f: [-11, 7] }, lR: { f: [11, 7] }, ...o });
const SUP = (o = {}) => ({ hip: [-3, 13], torso: -92, head: 6, aL: { h: [8, 5] }, aR: { h: [10, 5] }, lL: { f: [36, 8], ft: -5 }, lR: { f: [39, 8], ft: -5 }, ...o });
// Rückenlage auf der Kiste (Oberkante 42 cm), Füße am Boden
const BENCH = { u0: -80, u1: 6, v0: 0, v1: 42, w0: -16, w1: 16 };
const SUPB = (o = {}) => ({ hip: [-3, 55], torso: -92, head: 6, aL: { h: [6, 50], z: -26 }, aR: { h: [8, 50], z: 26 }, lL: { f: [32, 7], ft: -5, z: -14 }, lR: { f: [35, 7], ft: -5, z: 14 }, ...o });
const PU_FEET = { lL: { f: [-92.5, 15], ft: -65 }, lR: { f: [-90, 15], ft: -65 } };
const PUT = (o = {}) => ({ hip: [-9.6, 41.3], torso: 72.4, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, ...PU_FEET, ...o });
const PUD = (o = {}) => ({ hip: [-5.6, 19.4], torso: 87.1, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, ...PU_FEET, ...o });
const HANG = (o = {}) => ({ hip: [2.5, 120], torso: -5, head: 5, aL: { h: [4, 228] }, aR: { h: [8, 228] }, lL: { f: [-1, 34], fr: 30 }, lR: { f: [1, 34], fr: 30 }, ...o });
const BAR = { view: 'side', box: { y0: 26, h: 234 }, bar: 228, noFloor: true };
const two = (a, b) => [{ t: 0, pose: a }, { t: 0.5, pose: b }];

// Handgelenk-Curls: sitzen, Unterarme liegen auf den Oberschenkeln, nur die Hände bewegen sich
const SEAT = [{ u0: -24, u1: 12, v0: 0, v1: 44 }];
const WRIST = (v) => ({
  hip: [-4, 52], torso: 45, head: -22,
  aL: { h: [56, v], z: -10, k: [30, 61], kz: -10 }, aR: { h: [56, v], z: 10, k: [30, 61], kz: 10 },
  lL: { f: [42, 7], z: -12 }, lR: { f: [44, 7], z: 12 },
});

// Hände am Hinterkopf (figure.js: hh)
const HH = { aL: { hh: [40, 6, 4] }, aR: { hh: [40, 6, 4] } };

// Seitliches Schrittlaufen: Nachstellschritte, zweimal nach rechts, zweimal zurück.
// Jeder Schritt: Fuß hebt kurz ab und setzt 22 cm weiter auf, die Hüfte wandert mit.
function shuffleKeys() {
  // [linker Fuß, rechter Fuß, welcher Fuß ist in der Luft ('L'/'R'/'')]
  const seq = [
    [-45, -15, ''], [-45, 0, 'R'], [-45, 15, ''], [-30, 15, 'L'], [-15, 15, ''], [-15, 30, 'R'], [-15, 45, ''], [0, 45, 'L'],
    [15, 45, ''], [0, 45, 'L'], [-15, 45, ''], [-15, 30, 'R'], [-15, 15, ''], [-30, 15, 'L'], [-45, 15, ''], [-45, 0, 'R'],
  ];
  return seq.map(([l, r, up], i) => ({
    t: i / 16,
    pose: FS({
      hip: [(l + r) / 2, up ? 86 : 83],
      aL: { h: [(l + r) / 2 - 20, 100], z: 18, kp: [(l + r) / 2 - 30, 112], kpz: 8 },
      aR: { h: [(l + r) / 2 + 20, 100], z: 18, kp: [(l + r) / 2 + 30, 112], kpz: 8 },
      lL: { f: [l, up === 'L' ? 18 : 7], kp: [l, 44], kpz: 60 }, lR: { f: [r, up === 'R' ? 18 : 7], kp: [r, 44], kpz: 60 },
    }),
  }));
}

// Hampelmann-Bogen für die Arme (wie in exercises.js)
const jjArm = (deg) => {
  const r = 80, a = (deg * Math.PI) / 180;
  return { L: [-19 + Math.cos(a) * r, 145 + Math.sin(a) * r], R: [19 - Math.cos(a) * r, 145 + Math.sin(a) * r] };
};
const UP = jjArm(105), DOWN = jjArm(-100);

// Hantel hängt neben der Hüfte (Hände folgen der Hüfte)
const hangHands = (hu, hv) => ({ aL: { h: [hu + 2, hv - 2] }, aR: { h: [hu + 6, hv - 2] } });

export const EXERCISES4 = [
  // ---------- Unterarme ----------
  {
    id: 'wristCurl', name: 'Handgelenk-Curls', equip: 'db', level: 1,
    muscles: ['Unterarme'], phases: ['main'], stress: ['wrist'], db: true, grip: 'z', gear: 'Stuhl',
    griff: 'Untergriff: Handflächen zeigen nach oben',
    tips: ['Auf einen Stuhl setzen, Unterarme auf die Oberschenkel legen', 'Die Hände ragen über die Knie hinaus', 'Nur die Handgelenke bewegen: Hantel nach unten sinken lassen, dann hochrollen', 'Unterarme bleiben liegen, langsam und ohne Schwung'],
    view: 'side', cycle: 2200, yaw: 35, props: SEAT, hot: ['fa'],
    keys: two(WRIST(52), WRIST(68)),
  },
  {
    id: 'reverseWristCurl', name: 'Reverse Handgelenk-Curls', equip: 'db', level: 1,
    muscles: ['Unterarme', 'Handgelenk-Strecker'], phases: ['main'], stress: ['wrist'], db: true, grip: 'z', gear: 'Stuhl',
    griff: 'Obergriff: Handflächen zeigen nach unten',
    tips: ['Auf einen Stuhl setzen, Unterarme auf die Oberschenkel', 'Handrücken zeigen nach oben', 'Handrücken Richtung Decke heben, nur das Handgelenk bewegt sich', 'Leichteres Gewicht als bei den normalen Handgelenk-Curls'],
    view: 'side', cycle: 2200, yaw: 35, props: SEAT, hot: ['fa'],
    keys: two(WRIST(54), WRIST(67)),
  },
  {
    id: 'zottmanCurl', name: 'Zottman-Curls', equip: 'db', level: 2,
    muscles: ['Bizeps', 'Unterarme'], phases: ['main'], stress: [], db: true, grip: 'z',
    griff: 'Hoch im Untergriff (Handflächen nach oben), oben drehen, runter im Obergriff',
    tips: ['Hanteln im Untergriff hochcurlen', 'Oben die Hände drehen, bis die Handrücken nach oben zeigen', 'Im Obergriff langsam ablassen', 'Unten zurückdrehen, Ellbogen bleiben am Körper'],
    view: 'side', cycle: 3400, yaw: 45, hot: ['ua', 'fa'],
    keys: [
      { t: 0, pose: ST({ aL: { h: [6, 92] }, aR: { h: [9, 92] } }) },
      { t: 0.35, pose: ST({ aL: { h: [13, 140] }, aR: { h: [16, 140] } }) },
      { t: 0.45, pose: ST({ aL: { h: [13, 140] }, aR: { h: [16, 140] } }) },
    ],
  },
  {
    id: 'deadHang', name: 'Totes Hängen', equip: 'bar', level: 1,
    muscles: ['Unterarme', 'Griffkraft', 'Schultern'], phases: ['main'], stress: ['shoulder'], hold: true, hot: ['fa'],
    tips: ['Stange schulterbreit im Obergriff greifen', 'Locker hängen, Arme gestreckt', 'Schultern leicht nach unten ziehen, nicht in die Ohren sacken', 'So lange halten, wie der Griff hält'],
    ...BAR, cycle: 4000,
    keys: two(HANG(), HANG({ hip: [2.5, 119] })),
  },
  {
    id: 'farmersWalk', name: 'Farmer’s Walk', equip: 'db', level: 1,
    muscles: ['Unterarme', 'Griffkraft', 'Core'], phases: ['main'], stress: [], db: true, grip: 'x',
    griff: 'Schwere Hanteln seitlich, Handflächen zeigen zum Körper',
    tips: ['Hanteln fest greifen, Arme hängen gestreckt', 'Aufrecht gehen, Schultern nach hinten unten', 'Kleine, ruhige Schritte durch den Raum', 'Wenig Platz? Auf der Stelle gehen'],
    view: 'side', cycle: 1400, yaw: 40, hot: ['fa', 'shd'],
    keys: [
      { t: 0, pose: ST({ ...hangHands(0, 93), lL: { f: [-3, 7] }, lR: { f: [8, 20], ft: -10 } }) },
      { t: 0.25, pose: ST({ ...hangHands(1, 93), lL: { f: [-3, 7] }, lR: { f: [5, 7] } }) },
      { t: 0.5, pose: ST({ ...hangHands(0, 93), lR: { f: [3, 7] }, lL: { f: [6, 20], ft: -10 } }) },
      { t: 0.75, pose: ST({ ...hangHands(1, 93), lR: { f: [3, 7] }, lL: { f: [3, 7] } }) },
    ],
  },

  // ---------- Leises Cardio ----------
  {
    id: 'stepJacks', name: 'Step-Jacks', equip: 'none', level: 1,
    muscles: ['Ganzkörper', 'Ausdauer'], phases: ['warmup', 'main'], stress: [],
    tips: ['Hampelmann ohne Sprung: ein Fuß tippt zur Seite', 'Gleichzeitig beide Arme über den Kopf', 'Zurück zur Mitte, dann die andere Seite', 'Zügig im Rhythmus, leise für Nachbarn'],
    view: 'front', cycle: 2200, box: { y0: -4 },
    keys: [
      { t: 0, pose: FS({ aL: { h: DOWN.L }, aR: { h: DOWN.R } }) },
      { t: 0.25, pose: FS({ hip: [9, 91], aL: { h: UP.L }, aR: { h: UP.R }, lR: { f: [42, 7] } }) },
      { t: 0.5, pose: FS({ aL: { h: DOWN.L }, aR: { h: DOWN.R } }) },
      { t: 0.75, pose: FS({ hip: [-9, 91], aL: { h: UP.L }, aR: { h: UP.R }, lL: { f: [-42, 7] } }) },
    ],
  },
  {
    id: 'speedSquat', name: 'Speed-Kniebeugen', equip: 'none', level: 1,
    muscles: ['Beine', 'Po', 'Ausdauer'], phases: ['main'], stress: ['knee'],
    tips: ['Schnelle, halbtiefe Kniebeugen ohne Sprung', 'Arme schwingen beim Absenken nach vorn', 'Fersen bleiben am Boden', 'Hohes Tempo, aber sauber'],
    view: 'side', cycle: 1100,
    keys: two(
      ST({ torso: 4, aL: { h: [4, 92] }, aR: { h: [8, 92] } }),
      ST({ hip: [-20, 64], torso: 30, aL: { h: [48, 104] }, aR: { h: [52, 104] } }),
    ),
  },
  {
    id: 'crossKneeRaise', name: 'Kreuz-Knieheber', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'seitlicher Bauch', 'Hüftbeuger'], phases: ['warmup', 'main'], stress: [],
    tips: ['Aufrecht stehen, Hände locker an den Hinterkopf, Ellbogen weit offen', 'Ein Knie schräg vor den Körper hochziehen', 'Oberkörper beugen und drehen: rechter Ellbogen zum linken Knie, dann linker Ellbogen zum rechten Knie', 'Ruhig und kontrolliert abwechseln, ohne zu springen'],
    view: 'side', cycle: 3200, yaw: 40,
    keys: [
      { t: 0, pose: ST({ ...HH }) },
      { t: 0.25, pose: ST({ hip: [0, 89], torso: 32, cb: 32, tw: 35, head: 5, aL: { hh: [40, 6, 4] }, aR: { hh: [0, 30, -40] }, lL: { f: [24, 72], ft: -30, z: 4 } }) },
      { t: 0.5, pose: ST({ ...HH }) },
      { t: 0.75, pose: ST({ hip: [0, 89], torso: 32, cb: 32, tw: -35, head: 5, aR: { hh: [40, 6, 4] }, aL: { hh: [0, 30, -40] }, lR: { f: [24, 72], ft: -30, z: -4 } }) },
    ],
  },
  {
    id: 'lateralShuffle', name: 'Seitliches Schrittlaufen', equip: 'none', level: 1,
    muscles: ['Beine', 'Po', 'Ausdauer'], phases: ['main'], stress: ['knee'],
    tips: ['Tiefe Grundstellung: Knie gebeugt, Hände vor dem Körper', 'Der Fuß in Laufrichtung macht einen Schritt zur Seite, der andere zieht nach', 'Füße kreuzen nicht, Hüfte bleibt auf gleicher Höhe', 'Zwei Schritte nach rechts, zwei zurück, zügig im Wechsel'],
    view: 'front', cycle: 3000, ease: 'linear', box: { x0: -125, w: 250, y0: -4 },
    keys: shuffleKeys(),
  },
  {
    id: 'jumpRope', name: 'Seilspringen ohne Seil', equip: 'none', level: 1, loud: true,
    muscles: ['Ausdauer', 'Waden'], phases: ['warmup', 'main'], stress: ['knee'],
    tips: ['Kleine, schnelle Hüpfer auf den Fußballen', 'Hände kreisen neben der Hüfte, als hieltest du ein Seil', 'Knie federn weich ab', 'Locker bleiben, gleichmäßig atmen'],
    view: 'side', cycle: 800, ease: 'linear', yaw: 30,
    keys: [
      { t: 0, pose: ST({ hip: [0, 91], aL: { h: [16, 92] }, aR: { h: [18, 92] }, lL: { f: [-3, 7] }, lR: { f: [3, 7] } }) },
      { t: 0.25, pose: ST({ hip: [0, 95], aL: { h: [20, 96] }, aR: { h: [22, 96] }, lL: { f: [-3, 10], ft: -15 }, lR: { f: [3, 10], ft: -15 } }) },
      { t: 0.5, pose: ST({ hip: [0, 98], aL: { h: [16, 101] }, aR: { h: [18, 101] }, lL: { f: [-3, 13], ft: -25 }, lR: { f: [3, 13], ft: -25 } }) },
      { t: 0.75, pose: ST({ hip: [0, 95], aL: { h: [12, 96] }, aR: { h: [14, 96] }, lL: { f: [-3, 10], ft: -15 }, lR: { f: [3, 10], ft: -15 } }) },
    ],
  },
  {
    id: 'jumpLunge', name: 'Sprung-Ausfallschritte', equip: 'none', level: 3, loud: true,
    muscles: ['Beine', 'Po', 'Ausdauer'], phases: ['main'], stress: ['knee'], easier: 'reverseLunge',
    tips: ['Aus dem Ausfallschritt kraftvoll hochspringen', 'In der Luft die Beine wechseln', 'Weich im Ausfallschritt landen, hinteres Knie Richtung Boden', 'Oberkörper bleibt aufrecht'],
    view: 'side', cycle: 2000, yaw: 20,
    keys: [
      { t: 0, pose: { hip: [0, 55], torso: 4, aL: { h: [30, 92] }, aR: { h: [-16, 72] }, lR: { f: [45, 7] }, lL: { f: [-42, 14], ft: -40 } } },
      { t: 0.25, pose: { hip: [0, 104], torso: 2, aL: { h: [16, 112] }, aR: { h: [16, 112] }, lR: { f: [12, 24], ft: -20 }, lL: { f: [-12, 26], ft: -30 } } },
      { t: 0.5, pose: { hip: [0, 55], torso: 4, aR: { h: [30, 92] }, aL: { h: [-16, 72] }, lL: { f: [45, 7] }, lR: { f: [-42, 14], ft: -40 } } },
      { t: 0.75, pose: { hip: [0, 104], torso: 2, aL: { h: [16, 112] }, aR: { h: [16, 112] }, lL: { f: [12, 24], ft: -20 }, lR: { f: [-12, 26], ft: -30 } } },
    ],
  },

  // ---------- Liegestütz-Varianten ----------
  {
    id: 'pushupHold', name: 'Liegestütz unten halten', equip: 'none', level: 2,
    muscles: ['Brust', 'Trizeps', 'Core'], phases: ['main'], stress: ['wrist', 'shoulder'], hold: true, easier: 'negativePushup',
    tips: ['In die Liegestütz-Position gehen', 'Langsam absenken, bis die Brust knapp über dem Boden ist', 'Dort halten, Körper bleibt eine gerade Linie', 'Ellbogen etwa 45° vom Körper, ruhig weiteratmen'],
    view: 'side', cycle: 4000, box: { x0: -120 },
    keys: two(PUD(), PUD({ hip: [-5.6, 20.2] })),
  },
  {
    id: 'negativePushup', name: 'Negativ-Liegestütz', equip: 'none', level: 1,
    muscles: ['Brust', 'Trizeps', 'Schultern'], phases: ['main'], stress: ['wrist', 'shoulder'], harder: 'pushupHold',
    tips: ['Oben in der Liegestütz-Position starten', 'Ganz langsam absenken, etwa 4 Sekunden', 'Unten ablegen und über die Knie wieder nach oben', 'Körper bleibt beim Absenken gerade'],
    view: 'side', cycle: 5200, box: { x0: -120 },
    keys: [
      { t: 0, pose: PUT() },
      { t: 0.06, pose: PUT() },
      { t: 0.7, pose: PUD() },
      { t: 0.78, pose: PUD({ hip: [-4, 12], torso: 88 }) },
      { t: 0.88, pose: { hip: [-11, 28.8], torso: 57.3, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, lL: { f: [-85, 26.5], ft: -210 }, lR: { f: [-83, 26.5], ft: -210 } } },
    ],
  },

  // ---------- Trizeps ----------
  {
    id: 'oneArmOverheadTricep', name: 'Einarmiges Trizepsdrücken über Kopf', equip: 'db', level: 1,
    muscles: ['Trizeps'], phases: ['main'], stress: ['shoulder'], db: 'R', dbN: 1, sides: true, grip: 'xs', hot: ['ua.R'],
    griff: 'Eine Hantel, Handfläche zeigt nach innen',
    tips: ['Hantel mit einer Hand über den Kopf strecken', 'Oberarm bleibt senkrecht neben dem Kopf, Ellbogen zeigt zur Decke', 'Hantel hinter den Kopf senken, nur der Unterarm bewegt sich', 'Nach der Hälfte Arm wechseln, die freie Hand kann den Oberarm stützen'],
    view: 'side', cycle: 2600, box: { y0: -4 }, yaw: 35,
    keys: two(
      ST({ aR: { h: [-18, 152], z: 10, k: [6, 186], kz: 14 } }),
      ST({ aR: { h: [5, 203], z: 10, k: [6, 186], kz: 14 } }),
    ),
  },
  {
    id: 'dbSideBend', name: 'Seitbeugen mit Hantel', equip: 'db', level: 1,
    muscles: ['seitlicher Bauch', 'unterer Rücken'], phases: ['main'], stress: ['back'], db: 'R', dbN: 1, sides: true, grip: 'z',
    griff: 'Eine Hantel seitlich am Körper, Handfläche zeigt zum Bein',
    tips: ['Aufrecht stehen, Hantel in einer Hand, die andere Hand an der Hüfte', 'Langsam zur Hantelseite beugen, die Hantel gleitet am Bein entlang nach unten', 'Nur zur Seite, nicht nach vorn kippen, Hüfte bleibt ruhig', 'Mit der gegenüberliegenden Rumpfseite zurück nach oben ziehen; nach der Hälfte Seite wechseln'],
    view: 'front', cycle: 2800, box: { y0: -4 },
    keys: two(
      FS({ torso: -6, aR: { h: [26, 0], str: true }, aL: { h: [-24, 94], z: 4, kp: [-44, 112], kpz: 0 } }),
      FS({ torso: 26, head: -6, aR: { h: [30, 0], str: true }, aL: { h: [-24, 94], z: 4, kp: [-44, 112], kpz: 0 } }),
    ),
  },
  {
    id: 'skullCrusher', name: 'Skull Crusher', equip: 'db', level: 2,
    muscles: ['Trizeps'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'xs', hot: ['ua'],
    griff: 'Neutraler Griff: Handflächen zeigen zueinander',
    tips: ['Rückenlage, Arme senkrecht über den Schultern', 'Oberarme bleiben still', 'Hanteln mit den Unterarmen neben die Stirn senken', 'Nur über die Ellbogen wieder hochstrecken'],
    view: 'side', cycle: 2600, box: { x0: -110, w: 220 }, yaw: 30,
    keys: two(
      SUP({ aL: { h: [-58, 66], z: -10, k: [-60, 39], kz: -14 }, aR: { h: [-58, 66], z: 10, k: [-60, 39], kz: 14 } }),
      SUP({ aL: { h: [-86, 34], z: -10, k: [-60, 39], kz: -14 }, aR: { h: [-86, 34], z: 10, k: [-60, 39], kz: 14 } }),
    ),
  },

  // ---------- Mit Kiste als Bank ----------
  {
    id: 'benchPress', name: 'Bankdrücken mit Hanteln', equip: 'db', needs: 'box', level: 2,
    muscles: ['Brust', 'Trizeps', 'Schultern'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'z',
    griff: 'Hanteln quer, Handflächen zeigen Richtung Füße',
    tips: ['Rücken auf der Kiste, Füße fest am Boden', 'Hanteln seitlich der Brust, Ellbogen etwas unter der Kistenkante', 'Über der Brust nach oben drücken', 'Langsam und kontrolliert ablassen'],
    view: 'side', cycle: 2600, box: { x0: -110, w: 220 }, yaw: 30, props: [BENCH],
    keys: two(
      SUPB({ aL: { h: [-52, 70], z: -36 }, aR: { h: [-50, 70], z: 36 } }),
      SUPB({ aL: { h: [-54, 106], z: -14 }, aR: { h: [-52, 106], z: 14 } }),
    ),
  },
  {
    id: 'benchFly', name: 'Fliegende auf der Bank', equip: 'db', needs: 'box', level: 2,
    muscles: ['Brust', 'Schultern'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'x',
    griff: 'Handflächen zeigen zueinander, Ellbogen leicht gebeugt und fest',
    tips: ['Rücken auf der Kiste, Hanteln über der Brust', 'Der Ellbogenwinkel bleibt die ganze Zeit gleich: nicht drücken', 'Arme im weiten Bogen zur Seite senken, bis du die Brust dehnst', 'Wie beim Umarmen eines Baums zurück über die Brust'],
    view: 'side', cycle: 3000, box: { x0: -110, w: 220 }, yaw: 45, props: [BENCH],
    keys: two(
      SUPB({ aL: { h: [-54, 104], z: -12, reach: 52, kp: [-56, 80], kpz: -70 }, aR: { h: [-52, 104], z: 12, reach: 52, kp: [-54, 80], kpz: 70 } }),
      SUPB({ aL: { h: [-54, 64], z: -66, reach: 52, kp: [-56, 30], kpz: -50 }, aR: { h: [-52, 64], z: 66, reach: 52, kp: [-54, 30], kpz: 50 } }),
    ),
  },
  {
    id: 'benchSkullCrusher', name: 'Skull Crusher auf der Bank', equip: 'db', needs: 'box', level: 2,
    muscles: ['Trizeps'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'xs', hot: ['ua'],
    griff: 'Neutraler Griff: Handflächen zeigen zueinander',
    tips: ['Rücken auf der Kiste, Arme senkrecht über den Schultern', 'Oberarme bleiben still', 'Hanteln mit den Unterarmen neben die Stirn senken', 'Nur über die Ellbogen wieder hochstrecken'],
    view: 'side', cycle: 2600, box: { x0: -110, w: 220 }, yaw: 30, props: [BENCH],
    keys: two(
      SUPB({ aL: { h: [-58, 108], z: -10, k: [-60, 81], kz: -14 }, aR: { h: [-58, 108], z: 10, k: [-60, 81], kz: 14 } }),
      SUPB({ aL: { h: [-86, 76], z: -10, k: [-60, 81], kz: -14 }, aR: { h: [-86, 76], z: 10, k: [-60, 81], kz: 14 } }),
    ),
  },
  {
    id: 'benchPullover', name: 'Pullover auf der Bank', equip: 'db', needs: 'box', level: 2,
    muscles: ['Rücken', 'Brust'], phases: ['main'], stress: ['shoulder'], db: 'one', oneAxis: 'arm',
    griff: 'Eine Hantel, beide Handflächen liegen unter dem oberen Gewicht',
    tips: ['Rücken auf der Kiste, Füße fest am Boden', 'Hantel mit beiden Händen über der Brust, Arme leicht gebeugt', 'In einem Bogen hinter den Kopf senken, bis du die Dehnung spürst', 'Zurück über die Brust ziehen, Bauch bleibt fest'],
    view: 'side', cycle: 3200, box: { x0: -130, w: 240 }, yaw: 35, props: [BENCH],
    keys: two(
      SUPB({ aL: { h: [-53, 106], z: -4 }, aR: { h: [-53, 106], z: 4 } }),
      SUPB({ aL: { h: [-104, 64], z: -4 }, aR: { h: [-104, 64], z: 4 } }),
    ),
  },
  {
    id: 'oneArmRowBench', name: 'Einarmiges Rudern auf der Bank', equip: 'db', needs: 'box', level: 1,
    muscles: ['Rücken', 'Bizeps'], phases: ['main'], stress: [], db: 'R', dbN: 1, sides: true, grip: 'x',
    griff: 'Neutraler Griff: Handfläche zeigt zum Körper',
    tips: ['Ein Knie und dieselbe Hand auf die Kiste, anderer Fuß am Boden', 'Rücken flach wie ein Tisch', 'Hantel zur Hüfte ziehen, Ellbogen eng am Körper', 'Langsam ablassen, nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 2600, box: { x0: -90, w: 200 }, yaw: 30,
    props: [{ u0: -52, u1: 54, v0: 0, v1: 42, w0: -26, w1: 6 }],
    keys: two(
      { hip: [-5, 84], torso: 82, head: -12, aL: { h: [46, 45], z: -14 }, aR: { h: [42, 36], z: 20 }, lL: { f: [-44, 47], ft: 180, z: -9, kp: [-5, 30] }, lR: { f: [12, 7], z: 24 } },
      { hip: [-5, 84], torso: 82, head: -12, aL: { h: [46, 45], z: -14 }, aR: { h: [8, 82], z: 20, kp: [-6, 112], kpz: 24 }, lL: { f: [-44, 47], ft: 180, z: -9, kp: [-5, 30] }, lR: { f: [12, 7], z: 24 } },
    ),
  },
  {
    id: 'hipThrust', name: 'Hip Thrust', equip: 'none', needs: 'box', level: 1,
    muscles: ['Po', 'hintere Oberschenkel'], phases: ['main'], stress: [], hot: ['gl'],
    tips: ['Oberer Rücken an der Kistenkante, Füße hüftbreit aufgestellt, Hände auf der Hüfte', 'Hüfte hochdrücken, bis der Körper von Schultern bis Knie gerade ist', 'Oben den Po fest anspannen, Kinn zur Brust', 'Langsam absenken, Schultern bleiben auf der Kiste'],
    view: 'side', cycle: 2800, box: { x0: -90, w: 200 }, yaw: 25, props: [{ u0: -70, u1: -28, v0: 0, v1: 42 }],
    keys: [
      { t: 0, pose: { hip: [8, 18], torso: -56, head: 20, aL: { h: [2, 25], z: -22, kp: [-16, 30], kpz: -44 }, aR: { h: [2, 25], z: 22, kp: [-16, 30], kpz: 44 }, lL: { f: [44, 7] }, lR: { f: [46, 7] } } },
      { t: 0.4, pose: { hip: [19, 50], torso: -92, head: 38, aL: { h: [11, 54], z: -22, kp: [-10, 58], kpz: -44 }, aR: { h: [11, 54], z: 22, kp: [-10, 58], kpz: 44 }, lL: { f: [44, 7] }, lR: { f: [46, 7] } } },
      { t: 0.55, pose: { hip: [19, 50], torso: -92, head: 38, aL: { h: [11, 54], z: -22, kp: [-10, 58], kpz: -44 }, aR: { h: [11, 54], z: 22, kp: [-10, 58], kpz: 44 }, lL: { f: [44, 7] }, lR: { f: [46, 7] } } },
    ],
  },
  {
    id: 'boxStepUp', name: 'Step-up mit Hanteln', equip: 'db', needs: 'box', level: 2,
    muscles: ['Beine', 'Po'], phases: ['main'], stress: ['knee'], sides: true, db: true, grip: 'x', easier: 'stepUp',
    griff: 'Hanteln hängen seitlich, Handflächen zeigen zum Körper',
    tips: ['Ganzer Fuß auf die Kiste', 'Über das vordere Bein hochdrücken, nicht vom hinteren abstoßen', 'Oben aufrecht stehen, Hanteln hängen ruhig', 'Kontrolliert zurück, nach der Hälfte Bein wechseln'],
    view: 'side', cycle: 3000, box: { y0: -8, h: 230 }, props: [{ u0: 18, u1: 62, v0: 0, v1: 40 }],
    // rechter Fuß auf die Kiste → über das rechte Bein hoch, linkes Knie zieht gebeugt nach → oben stehen
    // → linker Fuß zurück auf den Boden → rechter Fuß folgt
    keys: [
      { t: 0, pose: ST({ hip: [0, 91], ...hangHands(0, 91) }) },
      { t: 0.14, pose: ST({ hip: [6, 89], torso: 10, ...hangHands(8, 89), lR: { f: [36, 47], ft: 0 } }) },
      { t: 0.32, pose: ST({ hip: [26, 116], torso: 14, ...hangHands(28, 116), lR: { f: [36, 47], ft: 0 }, lL: { f: [12, 34], ft: -30 } }) },
      { t: 0.46, pose: ST({ hip: [34, 129], ...hangHands(34, 129), lL: { f: [31, 47], ft: 0 }, lR: { f: [37, 47], ft: 0 } }) },
      { t: 0.56, pose: ST({ hip: [34, 129], ...hangHands(34, 129), lL: { f: [31, 47], ft: 0 }, lR: { f: [37, 47], ft: 0 } }) },
      { t: 0.7, pose: ST({ hip: [24, 114], torso: 6, ...hangHands(24, 114), lR: { f: [36, 47], ft: 0 }, lL: { f: [8, 26], ft: -25 } }) },
      { t: 0.84, pose: ST({ hip: [6, 89], torso: 6, ...hangHands(6, 89), lR: { f: [36, 47], ft: 0 }, lL: { f: [-3, 7] } }) },
    ],
  },
];

// Kategorien: 'fore' = Unterarme (eine Übung pro Pull-/Oberkörper-Tag)
export const CATS4 = {
  wristCurl: ['fore'], reverseWristCurl: ['fore'], zottmanCurl: ['pull', 'fore'], deadHang: ['fore'], farmersWalk: ['fore'],
  stepJacks: ['cardio'], speedSquat: ['cardio', 'legs'], crossKneeRaise: ['cardio', 'core'], lateralShuffle: ['cardio'], jumpRope: ['cardio'], jumpLunge: ['cardio', 'legs'],
  pushupHold: ['push'], negativePushup: ['push'], oneArmOverheadTricep: ['push'], dbSideBend: ['core', 'pull'], skullCrusher: ['push'],
  benchPress: ['push'], benchFly: ['push'], benchSkullCrusher: ['push'], benchPullover: ['pull'], oneArmRowBench: ['pull'], hipThrust: ['legs'], boxStepUp: ['legs'],
};
