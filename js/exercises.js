// HomeForm – Übungen (23 hier, 57 in exercises2.js, 12 in exercises3.js, 23 in exercises4.js, 37 in exercises5.js, 12 in exercises6.js = 164)
import { EXERCISES2, CATS2 } from './exercises2.js';
import { EXERCISES3, CATS3 } from './exercises3.js';
import { EXERCISES4, CATS4 } from './exercises4.js';
import { EXERCISES5, CATS5 } from './exercises5.js';
import { EXERCISES6, CATS6 } from './exercises6.js';
// equip: none | db (Kurzhanteln) | bar (Klimmzugstange) | band
// phases: warmup | main | cooldown
// stress: Gelenke, die stark belastet werden (für Beschwerden-Filter): knee | back | shoulder | wrist
// level: 1 leicht, 2 mittel, 3 schwer

const stand = (o = {}) => ({
  hip: [0, 93], torso: 0,
  aL: { h: [2, 91] }, aR: { h: [6, 91] },
  lL: { f: [-3, 7] }, lR: { f: [3, 7] },
  ...o,
});
const KNEE_FEET = {
  lL: { f: [-66, 42], z: 3, k: [-47, 3], kz: -9, ft: 150 }, lR: { f: [-64, 39], z: -3, k: [-47, 3], kz: 9, ft: 150 },
};
const frontStand = (o = {}) => ({
  hip: [0, 93], torso: 0,
  aL: { h: [-27, 92] }, aR: { h: [27, 92] },
  lL: { f: [-11, 7] }, lR: { f: [11, 7] },
  ...o,
});

// Armkreisen: Hände laufen auf einem kleinen Kreis
function circleKeys(n = 8, r = 13) {
  const keys = [];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.PI / 2;
    keys.push({
      t: i / n,
      pose: frontStand({
        aL: { h: [-99 - Math.cos(a) * r, 145 + Math.sin(a) * r] },
        aR: { h: [99 + Math.cos(a) * r, 145 + Math.sin(a) * r] },
      }),
    });
  }
  return keys;
}

// Hampelmann: Arme auf einem Bogen (Radius 80 um die Schulter)
const jjArm = (deg) => {
  const r = 80, a = (deg * Math.PI) / 180;
  return { L: [-19 + Math.cos(a) * r, 145 + Math.sin(a) * r], R: [19 - Math.cos(a) * r, 145 + Math.sin(a) * r] };
};
const jj = (armDeg, feet, hipY) => {
  const a = jjArm(armDeg);
  return frontStand({ hip: [0, hipY], aL: { h: a.L }, aR: { h: a.R }, lL: { f: [-feet, 7] }, lR: { f: [feet, 7] } });
};

export const EXERCISES = [
  {
    id: 'squat', name: 'Kniebeuge', equip: 'none', level: 1,
    muscles: ['Beine', 'Po'], phases: ['warmup', 'main'], stress: ['knee'],
    harder: null, easier: null,
    tips: ['Füße schulterbreit, Zehen leicht nach außen', 'Gewicht auf den Fersen', 'Rücken gerade, Brust raus', 'So tief, wie es sauber geht'],
    view: 'side', cycle: 2600,
    keys: [
      { t: 0, pose: stand({ torso: 4, aL: { h: [4, 92] }, aR: { h: [8, 92] } }) },
      { t: 0.5, pose: stand({ hip: [-28, 52], torso: 40, aL: { h: [56, 96] }, aR: { h: [60, 96] } }) },
    ],
  },
  {
    id: 'pushup', name: 'Liegestütz', equip: 'none', level: 2,
    muscles: ['Brust', 'Trizeps', 'Schultern'], phases: ['main'], stress: ['wrist', 'shoulder'],
    easier: 'kneePushup', harder: null,
    tips: ['Hände etwas breiter als die Schultern', 'Körper bildet eine gerade Linie', 'Ellbogen ca. 45° vom Körper', 'Brust fast bis zum Boden'],
    view: 'side', cycle: 2200, box: { x0: -120 },
    keys: [
      { t: 0, pose: { hip: [-9.6, 41.3], torso: 72.4, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, lL: { f: [-92.5, 15], ft: -65 }, lR: { f: [-90, 15], ft: -65 } } },
      { t: 0.5, pose: { hip: [-5.6, 19.4], torso: 87.1, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, lL: { f: [-92.5, 15], ft: -65 }, lR: { f: [-90, 15], ft: -65 } } },
    ],
  },
  {
    id: 'kneePushup', name: 'Knie-Liegestütz', equip: 'none', level: 1,
    muscles: ['Brust', 'Trizeps', 'Schultern'], phases: ['main'], stress: ['wrist'],
    easier: null, harder: 'pushup',
    tips: ['Knie auf einer weichen Unterlage, Füße hoch und gekreuzt', 'Linie von Knie bis Kopf gerade', 'Langsam runter, kräftig hoch'],
    view: 'side', cycle: 2400, box: { x0: -115 },
    // Knie sind der Drehpunkt (k), Unterschenkel zeigen nach oben, Füße gekreuzt
    keys: [
      { t: 0, pose: { hip: [-11, 28.2], torso: 55, head: -8, aL: { h: [33, 3] }, aR: { h: [35, 3] }, ...KNEE_FEET } },
      { t: 0.5, pose: { hip: [-4.7, 15.1], torso: 74, head: -8, aL: { h: [33, 3], kp: [5, 34], kpz: -50 }, aR: { h: [35, 3], kp: [5, 34], kpz: 50 }, ...KNEE_FEET } },
    ],
  },
  {
    id: 'plank', name: 'Unterarmstütz (Plank)', equip: 'none', level: 1,
    muscles: ['Core', 'Schultern'], phases: ['main'], stress: ['shoulder'],
    tips: ['Ellbogen unter den Schultern', 'Bauch und Po anspannen', 'Kein Hohlkreuz, Hüfte nicht zu hoch', 'Ruhig weiteratmen'],
    view: 'side', cycle: 3200, box: { x0: -100 }, hold: true,
    keys: [
      { t: 0, pose: { hip: [8.4, 26.2], torso: 82.6, head: -5, aL: { h: [85, 4] }, aR: { h: [89, 4] }, lL: { f: [-77.8, 15], ft: -65 }, lR: { f: [-75.5, 15], ft: -65 } } },
      { t: 0.5, pose: { hip: [8.4, 27.4], torso: 82, head: -5, aL: { h: [85, 4] }, aR: { h: [89, 4] }, lL: { f: [-77.8, 15], ft: -65 }, lR: { f: [-75.5, 15], ft: -65 } } },
    ],
  },
  {
    id: 'pullup', name: 'Klimmzug', equip: 'bar', level: 3,
    muscles: ['Rücken', 'Bizeps'], phases: ['main'], stress: ['shoulder'],
    tips: ['Hände etwas breiter als schulterbreit', 'Schulterblätter nach unten ziehen', 'Kinn über die Stange', 'Kontrolliert ganz nach unten'],
    view: 'side', cycle: 2800, box: { y0: 26, h: 234 }, bar: 228, noFloor: true,
    keys: [
      { t: 0, pose: { hip: [2.5, 120], torso: -5, head: 5, aL: { h: [4, 228] }, aR: { h: [8, 228] }, lL: { f: [-27.5, 45], ft: -60 }, lR: { f: [-25, 45], ft: -60 } } },
      { t: 0.5, pose: { hip: [5, 162.8], torso: -10, head: 8, aL: { h: [4, 228] }, aR: { h: [8, 228] }, lL: { f: [-25, 87.8], ft: -60 }, lR: { f: [-22.5, 87.8], ft: -60 } } },
    ],
  },
  {
    id: 'jumpingJack', name: 'Hampelmann', equip: 'none', level: 1,
    muscles: ['Ganzkörper', 'Ausdauer'], phases: ['warmup', 'main'], stress: ['knee'],
    tips: ['Leicht auf den Fußballen landen', 'Arme gestreckt über den Kopf', 'Gleichmäßiger Rhythmus'],
    view: 'front', cycle: 1500, ease: 'linear', box: { y0: -4 },
    keys: [
      { t: 0, pose: jj(-100, 11, 93) },
      { t: 0.25, pose: jj(195, 27, 90) },
      { t: 0.5, pose: jj(105, 42, 88) },
      { t: 0.75, pose: jj(195, 27, 90) },
    ],
  },
  {
    id: 'armCircles', name: 'Armkreisen', equip: 'none', level: 1,
    muscles: ['Schultern'], phases: ['warmup'], stress: [],
    tips: ['Arme seitlich gestreckt', 'Kleine, kontrollierte Kreise', 'Nach der Hälfte die Richtung wechseln'],
    view: 'front', cycle: 1400, ease: 'linear',
    keys: circleKeys(),
  },
  {
    id: 'splitSquat', name: 'Ausfallschritt (stationär)', equip: 'none', level: 1,
    muscles: ['Beine', 'Po'], phases: ['main'], stress: ['knee'], sides: true,
    tips: ['Großer Schritt, beide Füße bleiben stehen', 'Hinteres Knie Richtung Boden', 'Oberkörper aufrecht'],
    view: 'side', cycle: 2600,
    keys: [
      { t: 0, pose: { hip: [1, 81], torso: 2, aL: { h: [9, 87] }, aR: { h: [11, 87] }, lR: { f: [45, 7] }, lL: { f: [-42, 14], ft: -40 } } },
      { t: 0.5, pose: { hip: [0, 55], torso: 4, aL: { h: [8, 61] }, aR: { h: [10, 61] }, lR: { f: [45, 7] }, lL: { f: [-42, 14], ft: -40 } } },
    ],
  },
  {
    id: 'gluteBridge', name: 'Glute Bridge', equip: 'none', level: 1,
    muscles: ['Po', 'hintere Oberschenkel'], phases: ['main', 'warmup'], stress: [],
    tips: ['Füße hüftbreit aufstellen', 'Hüfte hochdrücken, Po anspannen', 'Oben kurz halten', 'Langsam ablegen'],
    view: 'side', cycle: 2600,
    keys: [
      { t: 0, pose: { hip: [-3, 13], torso: -92.2, head: 6, aL: { h: [8, 5] }, aR: { h: [10, 5] }, lL: { f: [36, 8], ft: -5 }, lR: { f: [39, 8], ft: -5 } } },
      { t: 0.5, pose: { hip: [-13, 40.6], torso: -126, head: 34, aL: { h: [8, 5] }, aR: { h: [10, 5] }, lL: { f: [36, 8], ft: -5 }, lR: { f: [39, 8], ft: -5 } } },
    ],
  },
  {
    id: 'mountainClimber', name: 'Mountain Climber', equip: 'none', level: 2,
    muscles: ['Core', 'Ausdauer'], phases: ['main'], stress: ['wrist'],
    tips: ['Hände unter den Schultern', 'Hüfte bleibt tief', 'Knie abwechselnd zur Brust'],
    view: 'side', cycle: 1300, box: { x0: -120 },
    keys: [
      { t: 0, pose: { hip: [-9.6, 41.3], torso: 72.4, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, lL: { f: [-92.5, 15], ft: -65 }, lR: { f: [-15, 14], ft: -50 } } },
      { t: 0.5, pose: { hip: [-9.6, 41.3], torso: 72.4, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, lL: { f: [-17, 14], ft: -50 }, lR: { f: [-90, 15], ft: -65 } } },
    ],
  },
  {
    id: 'highKnees', name: 'Kniehebelauf', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'Beine'], phases: ['warmup', 'main'], stress: ['knee'],
    tips: ['Knie bis auf Hüfthöhe', 'Arme schwingen mit', 'Auf den Fußballen bleiben'],
    view: 'side', cycle: 1000,
    keys: [
      { t: 0, pose: { hip: [0, 94], torso: 3, aL: { h: [30, 125] }, aR: { h: [-20, 100] }, lR: { f: [14, 56], ft: -30 }, lL: { f: [0, 7] } } },
      { t: 0.5, pose: { hip: [0, 94], torso: 3, aR: { h: [30, 125] }, aL: { h: [-20, 100] }, lL: { f: [14, 56], ft: -30 }, lR: { f: [0, 7] } } },
    ],
  },
  {
    id: 'dbCurl', name: 'Bizeps-Curls', equip: 'db', level: 1,
    muscles: ['Bizeps'], phases: ['main'], stress: [],
    tips: ['Ellbogen bleiben am Körper', 'Nicht mit Schwung arbeiten', 'Langsam ablassen'],
    view: 'side', cycle: 2400, db: true, grip: 'z', griff: 'Untergriff: Handflächen zeigen nach vorn, Hanteln quer',
    keys: [
      { t: 0, pose: stand({ aL: { h: [6, 92] }, aR: { h: [9, 92] } }) },
      { t: 0.5, pose: stand({ aL: { h: [13, 140] }, aR: { h: [16, 140] } }) },
    ],
  },
  {
    id: 'dbPress', name: 'Schulterdrücken', equip: 'db', level: 2,
    muscles: ['Schultern', 'Trizeps'], phases: ['main'], stress: ['shoulder'],
    tips: ['Hanteln starten auf Schulterhöhe', 'Bauch fest, kein Hohlkreuz', 'Nach oben strecken, nicht ganz durchdrücken'],
    view: 'front', cycle: 2400, db: true, grip: 'z', griff: 'Hanteln quer auf Schulterhöhe, Handflächen zeigen nach vorn', box: { y0: -4 },
    keys: [
      { t: 0, pose: frontStand({ aL: { h: [-36, 158] }, aR: { h: [36, 158] } }) },
      { t: 0.5, pose: frontStand({ aL: { h: [-24, 206] }, aR: { h: [24, 206] } }) },
    ],
  },
  {
    id: 'dbRow', name: 'Vorgebeugtes Rudern', equip: 'db', level: 2,
    muscles: ['Rücken', 'Bizeps'], phases: ['main'], stress: ['back'],
    tips: ['Oberkörper nach vorn, Rücken gerade', 'Knie leicht gebeugt', 'Ellbogen nach hinten oben ziehen', 'Schulterblätter zusammen'],
    view: 'side', cycle: 2400, db: true, grip: 'x', griff: 'Neutraler Griff: Handflächen zeigen zum Körper',
    keys: [
      { t: 0, pose: { hip: [-10, 85], torso: 55, head: -15, aL: { h: [32, 62] }, aR: { h: [35, 62] }, lL: { f: [2, 7] }, lR: { f: [5, 7] } } },
      { t: 0.5, pose: { hip: [-10, 85], torso: 55, head: -15, aL: { h: [8, 90] }, aR: { h: [11, 90] }, lL: { f: [2, 7] }, lR: { f: [5, 7] } } },
    ],
  },
  {
    id: 'quadStretch', name: 'Oberschenkel-Dehnung', equip: 'none', level: 1,
    muscles: ['vordere Oberschenkel'], phases: ['cooldown'], stress: ['knee'], sides: true, hold: true,
    tips: ['Ferse Richtung Po ziehen', 'Knie zeigen nach unten', 'Becken leicht nach vorn schieben'],
    view: 'side', cycle: 7000, hot: ['th.R'],
    keys: [
      { t: 0, pose: stand({ lR: { f: [3, 7], fr: 90 } }) },
      { t: 0.25, pose: { hip: [0, 92], torso: 2, aR: { h: [-14, 91] }, aL: { h: [28, 128] }, lL: { f: [0, 7] }, lR: { f: [-14, 90], fr: 18 } } },
      { t: 0.8, pose: { hip: [1, 92], torso: 4, aR: { h: [-16, 94] }, aL: { h: [32, 132] }, lL: { f: [0, 7] }, lR: { f: [-16, 94], fr: 18 } } },
    ],
  },
  {
    id: 'forwardFold', name: 'Vorbeuge', equip: 'none', level: 1,
    muscles: ['hintere Oberschenkel', 'unterer Rücken'], phases: ['cooldown'], stress: ['back'], hold: true,
    tips: ['Knie dürfen leicht gebeugt sein', 'Oberkörper locker hängen lassen', 'Mit jedem Ausatmen etwas tiefer'],
    view: 'side', cycle: 7000,
    // Arme hängen gestreckt unter den Schultern
    keys: [
      { t: 0, pose: stand({ aL: { h: [2, 91], str: true }, aR: { h: [6, 91], str: true } }) },
      { t: 0.25, pose: { hip: [-8, 90], torso: 106, cb: 24, head: 4, aL: { h: [34, 8], str: true }, aR: { h: [37, 8], str: true }, lL: { f: [-3, 7] }, lR: { f: [3, 7] } } },
      { t: 0.8, pose: { hip: [-10, 90], torso: 114, cb: 30, head: 10, aL: { h: [27, 2], str: true }, aR: { h: [30, 2], str: true }, lL: { f: [-3, 7] }, lR: { f: [3, 7] } } },
    ],
  },
  // ---------- Phase 2: weitere Übungen ----------
  {
    id: 'superman', name: 'Superman', equip: 'none', level: 1,
    muscles: ['unterer Rücken', 'Po', 'Schultern'], phases: ['main'], stress: ['back'],
    tips: ['Bauchlage, Arme lang nach vorn', 'Arme, Brust und Beine gleichzeitig leicht anheben', 'Blick zum Boden, Nacken lang', 'Oben kurz halten'],
    view: 'side', cycle: 2600, box: { x0: -105 },
    keys: [
      { t: 0, pose: { hip: [0, 12], torso: 90, head: -5, aL: { h: [118, 12] }, aR: { h: [118, 12] }, lL: { f: [-88, 10], ft: 195 }, lR: { f: [-88, 10], ft: 195 } } },
      { t: 0.5, pose: { hip: [0, 14], torso: 86, cb: -14, head: -8, aL: { h: [110, 42] }, aR: { h: [110, 42] }, lL: { f: [-85, 28], ft: 190 }, lR: { f: [-85, 28], ft: 190 } } },
    ],
  },
  {
    id: 'crunch', name: 'Crunch', equip: 'none', level: 1,
    muscles: ['Bauch'], phases: ['main'], stress: [],
    tips: ['Rückenlage, Füße aufgestellt', 'Schultern vom Boden rollen, unterer Rücken bleibt unten', 'Blick schräg nach oben', 'Ausatmen beim Hochkommen'],
    view: 'side', cycle: 2200,
    keys: [
      { t: 0, pose: { hip: [-3, 13], torso: -92, head: 8, aL: { h: [-38, 24] }, aR: { h: [-36, 24] }, lL: { f: [36, 8], ft: -5 }, lR: { f: [39, 8], ft: -5 } } },
      { t: 0.5, pose: { hip: [-3, 13], torso: -92, cb: 46, head: 16, aL: { h: [-14, 42] }, aR: { h: [-12, 42] }, lL: { f: [36, 8], ft: -5 }, lR: { f: [39, 8], ft: -5 } } },
    ],
  },
  {
    id: 'legRaise', name: 'Beinheben', equip: 'none', level: 2,
    muscles: ['unterer Bauch', 'Hüftbeuger'], phases: ['main'], stress: ['back'],
    tips: ['Rückenlage, Hände neben dem Po', 'Beine gestreckt bis senkrecht heben', 'Langsam absenken, unterer Rücken bleibt am Boden'],
    view: 'side', cycle: 3000, box: { x0: -95 },
    keys: [
      { t: 0, pose: { hip: [-3, 13], torso: -92, head: 6, aL: { h: [8, 5] }, aR: { h: [10, 5] }, lL: { f: [122, 12], fr: 80 }, lR: { f: [122, 12], fr: 80 } } },
      { t: 0.5, pose: { hip: [-3, 13], torso: -92, head: 6, aL: { h: [8, 5] }, aR: { h: [10, 5] }, lL: { f: [-1, 138], fr: 80 }, lR: { f: [-1, 138], fr: 80 } } },
    ],
  },
  {
    id: 'calfRaise', name: 'Wadenheben', equip: 'none', level: 1,
    muscles: ['Waden'], phases: ['main', 'warmup'], stress: [],
    tips: ['Hüftbreit stehen', 'Auf die Zehenspitzen hochdrücken', 'Oben kurz halten, langsam absenken'],
    view: 'side', cycle: 1800,
    keys: [
      { t: 0, pose: stand({ aL: { h: [9, 87] }, aR: { h: [11, 87] } }) },
      { t: 0.5, pose: stand({ hip: [4.5, 104], aL: { h: [13, 98] }, aR: { h: [15, 98] }, lL: { f: [4.6, 17.9], ft: -58 }, lR: { f: [10.6, 17.9], ft: -58 } }) },
    ],
  },
  {
    id: 'birdDog', name: 'Bird Dog', equip: 'none', level: 1,
    muscles: ['Core', 'Rücken', 'Po'], phases: ['warmup', 'main'], stress: ['wrist'],
    tips: ['Vierfüßlerstand, Hände unter den Schultern', 'Gegengleich Arm und Bein lang strecken', 'Becken bleibt gerade, nicht kippen', 'Langsam wechseln'],
    view: 'side', cycle: 3600, box: { x0: -115 },
    keys: [
      { t: 0, pose: { hip: [-10, 50], torso: 79, aL: { h: [41, 4] }, aR: { h: [41, 4] }, lL: { f: [-53, 7], ft: 180 }, lR: { f: [-53, 7], ft: 180 } } },
      { t: 0.25, pose: { hip: [-10, 50], torso: 80, aL: { h: [41, 4] }, aR: { h: [112, 66] }, lL: { f: [-100, 56], ft: 180 }, lR: { f: [-53, 7], ft: 180 } } },
      { t: 0.5, pose: { hip: [-10, 50], torso: 79, aL: { h: [41, 4] }, aR: { h: [41, 4] }, lL: { f: [-53, 7], ft: 180 }, lR: { f: [-53, 7], ft: 180 } } },
      { t: 0.75, pose: { hip: [-10, 50], torso: 80, aL: { h: [112, 66] }, aR: { h: [41, 4] }, lL: { f: [-53, 7], ft: 180 }, lR: { f: [-100, 56], ft: 180 } } },
    ],
  },
  {
    id: 'sidePlank', name: 'Seitstütz', equip: 'none', level: 2,
    muscles: ['seitlicher Bauch', 'Schultern'], phases: ['main'], stress: ['shoulder'], sides: true, hold: true,
    tips: ['Ellbogen unter der Schulter', 'Körper bildet eine gerade Linie', 'Hüfte hoch halten'],
    view: 'front', cycle: 3200, yaw: 90,
    keys: [
      { t: 0, pose: { hip: [-5, 38], torso: 75, aR: { h: [77, 4] }, aL: { h: [40, 125] }, lR: { f: [-85, 8] }, lL: { f: [-84, 20] } } },
      { t: 0.5, pose: { hip: [-5, 40], torso: 74, aR: { h: [77, 4] }, aL: { h: [40, 125] }, lR: { f: [-85, 8] }, lL: { f: [-84, 20] } } },
    ],
  },
  {
    id: 'childPose', name: 'Kindhaltung', equip: 'none', level: 1,
    muscles: ['Rücken', 'Schultern', 'Hüfte'], phases: ['cooldown'], stress: ['knee'], hold: true,
    tips: ['Auf die Fersen setzen', 'Oberkörper auf die Oberschenkel ablegen', 'Arme lang nach vorn', 'Tief in den Rücken atmen'],
    view: 'side', cycle: 7000, box: { x0: -100 },
    keys: [
      { t: 0, pose: { hip: [-30, 26], torso: 5, cb: 0, head: 0, aL: { h: [0, 34] }, aR: { h: [2, 34] }, lL: { f: [-33, 7], ft: 180 }, lR: { f: [-33, 7], ft: 180 } } },
      { t: 0.25, pose: { hip: [-30, 26], torso: 70, cb: 10, head: -15, aL: { h: [62, 12] }, aR: { h: [62, 12] }, lL: { f: [-33, 7], ft: 180 }, lR: { f: [-33, 7], ft: 180 } } },
      { t: 0.8, pose: { hip: [-30, 24], torso: 98, cb: 14, head: -20, aL: { h: [80, 4] }, aR: { h: [80, 4] }, lL: { f: [-33, 7], ft: 180 }, lR: { f: [-33, 7], ft: 180 } } },
    ],
  },
  ...EXERCISES2,
  ...EXERCISES3,
  ...EXERCISES4,
  ...EXERCISES5,
  ...EXERCISES6,
];

// Kategorien für den Planer: legs | push | pull | core | cardio
const CATS = {
  squat: ['legs'], splitSquat: ['legs'], gluteBridge: ['legs'], calfRaise: ['legs'],
  pushup: ['push'], kneePushup: ['push'], dbPress: ['push'],
  pullup: ['pull'], dbRow: ['pull'], dbCurl: ['pull'], superman: ['pull'],
  plank: ['core'], sidePlank: ['core'], crunch: ['core'], legRaise: ['core'], birdDog: ['core'],
  mountainClimber: ['cardio', 'core'], jumpingJack: ['cardio'], highKnees: ['cardio'],
  armCircles: [], quadStretch: [], forwardFold: [], childPose: [],
  ...CATS2,
  ...CATS3,
  ...CATS4,
  ...CATS5,
  ...CATS6,
};
// Mit Sprüngen (laut für Nachbarn): der Planer nimmt sie seltener
const LOUD = ['jumpingJack', 'highKnees', 'burpee', 'skaters', 'buttKicks', 'plankJacks', 'jumpSquat'];
// Was man außer Hanteln, Stange und Band noch braucht (für die Materialkarte)
const GEAR = { chairDip: 'Stuhl', tableRow: 'stabiler Tisch', wallSit: 'Wand', stepUp: 'Stufe oder Kiste', inclinePushup: 'Stuhl oder Sofa', declinePushup: 'Stuhl oder Sofa', bulgarianSplitSquat: 'Stuhl oder Sofa', tuckLSit: '2 Bücherstapel', towelRow: 'Handtuch', doorRow: 'stabiler Türrahmen' };
// Bei Übungen mit zwei Seiten zeigt die Animation die rechte Seite, nur bei diesen die linke
// (Seite = arbeitendes bzw. gedehntes Bein/Arm; Nacken: Seite, zu der der Kopf neigt)
const SHOWS_LEFT = ['hipFlexorStretch', 'calfStretch', 'neckStretch'];
for (const e of EXERCISES) {
  if (e.sides) e.shows = SHOWS_LEFT.includes(e.id) ? 'L' : 'R';
  e.cats = CATS[e.id] || [];
  if (LOUD.includes(e.id)) e.loud = true;
  if (GEAR[e.id]) e.gear = GEAR[e.id];
}

const MAP = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
export const byId = (id) => MAP[id];

export const EQUIP_LABEL = { none: 'Ohne Geräte', db: 'Kurzhanteln', bar: 'Klimmzugstange', band: 'Widerstandsband' };
export const PHASE_LABEL = { warmup: 'Aufwärmen', main: 'Workout', cooldown: 'Dehnen' };

// Muskel -> Muskelgruppe (Filter in der Übersicht, Aufwärmen/Dehnen passend zum Tag)
export const MUSCLE_GROUP = {
  Brust: 'Brust', 'obere Brust': 'Brust',
  Rücken: 'Rücken', 'unterer Rücken': 'Rücken', 'oberer Rücken': 'Rücken',
  Schultern: 'Schultern', 'hintere Schultern': 'Schultern', 'vordere Schultern': 'Schultern', 'seitliche Schultern': 'Schultern',
  Bizeps: 'Bizeps', Trizeps: 'Trizeps',
  Unterarme: 'Unterarme', Griffkraft: 'Unterarme', 'Handgelenk-Strecker': 'Unterarme',
  Core: 'Bauch', Bauch: 'Bauch', 'unterer Bauch': 'Bauch', 'seitlicher Bauch': 'Bauch', Rumpf: 'Bauch',
  Po: 'Po', 'seitlicher Po': 'Po',
  Beine: 'Oberschenkel', 'hintere Oberschenkel': 'Oberschenkel', 'vordere Oberschenkel': 'Oberschenkel', Innenschenkel: 'Oberschenkel',
  Waden: 'Waden', Hüfte: 'Hüfte', Hüftbeuger: 'Hüfte', Ausdauer: 'Ausdauer',
};
