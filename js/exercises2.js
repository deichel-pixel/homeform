// HomeForm – Übungen Phase 3 (57 weitere)
// Gleiches Format wie exercises.js. Requisiten (Stuhl, Kiste, Tisch, Wand) als props, Bänder als band.

const ST = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [2, 91] }, aR: { h: [6, 91] }, lL: { f: [-3, 7] }, lR: { f: [3, 7] }, ...o });
const FS = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [-27, 92] }, aR: { h: [27, 92] }, lL: { f: [-11, 7] }, lR: { f: [11, 7] }, ...o });
const PU_FEET = { lL: { f: [-92.5, 15], ft: -65 }, lR: { f: [-90, 15], ft: -65 } };
const PUT = (o = {}) => ({ hip: [-9.6, 41.3], torso: 72.4, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, ...PU_FEET, ...o });
const PUD = (o = {}) => ({ hip: [-5.6, 19.4], torso: 87.1, head: -8, aL: { h: [40, 3] }, aR: { h: [44, 3] }, ...PU_FEET, ...o });
const SUP = (o = {}) => ({ hip: [-3, 13], torso: -92, head: 6, aL: { h: [8, 5] }, aR: { h: [10, 5] }, lL: { f: [36, 8], ft: -5 }, lR: { f: [39, 8], ft: -5 }, ...o });
const PRO = (o = {}) => ({ hip: [0, 12], torso: 90, head: -5, aL: { h: [5, 16] }, aR: { h: [5, 16] }, lL: { f: [-88, 10], ft: 195 }, lR: { f: [-88, 10], ft: 195 }, ...o });
const QUAD = (o = {}) => ({ hip: [-10, 50], torso: 79, aL: { h: [41, 4] }, aR: { h: [41, 4] }, lL: { f: [-53, 7], ft: 180 }, lR: { f: [-53, 7], ft: 180 }, ...o });
const BENT = (o = {}) => ({ hip: [-10, 85], torso: 55, head: -15, aL: { h: [32, 62] }, aR: { h: [35, 62] }, lL: { f: [2, 7] }, lR: { f: [5, 7] }, ...o });
const HANG = (o = {}) => ({ hip: [2.5, 120], torso: -5, head: 5, aL: { h: [4, 228] }, aR: { h: [8, 228] }, lL: { f: [-27.5, 45], ft: -60 }, lR: { f: [-25, 45], ft: -60 }, ...o });
const TOP = (o = {}) => ({ hip: [5, 162.8], torso: -10, head: 8, aL: { h: [4, 228] }, aR: { h: [8, 228] }, lL: { f: [-25, 87.8], ft: -60 }, lR: { f: [-22.5, 87.8], ft: -60 }, ...o });
const two = (a, b) => [{ t: 0, pose: a }, { t: 0.5, pose: b }];
// Schneeengel: Hände laufen auf einem Halbkreis um die Schulter (Hüfte → Seite → über den Kopf und zurück)
function angelKeys() {
  const keys = [], n = 8, shU = 51.7, r = 55;
  const at = (th) => {
    const u = shU - Math.cos(th) * r, z = 19 + Math.sin(th) * r;
    return PRO({ torso: 84, head: -8, aL: { h: [u, 24], z: -z }, aR: { h: [u, 24], z } });
  };
  for (let i = 0; i < n; i++) keys.push({ t: i / (2 * n), pose: at((Math.PI * i) / n) });
  for (let i = 0; i < n; i++) keys.push({ t: 0.5 + i / (2 * n), pose: at(Math.PI - (Math.PI * i) / n) });
  return keys;
}
// Hüftkreisen: Becken läuft auf einem Kreis (vor/zurück = u, seitlich = hz), Schultern bleiben fast ruhig,
// Hände liegen auf den Hüften und wandern mit dem Becken mit
function hipCircleKeys() {
  const keys = [], n = 8, r = 12;
  for (let i = 0; i < n; i++) {
    const th = (2 * Math.PI * i) / n, hu = r * Math.cos(th), hz = r * Math.sin(th), sz = -0.25 * hz;
    const rel = hz - sz; // Hände folgen der Hüfte, Arm-Ziele sind relativ zu den Schultern
    keys.push({ t: i / n, pose: {
      hip: [hu, 90], torso: -0.9 * hu, head: 0.9 * hu, hz, sz,
      aL: { h: [hu + 2, 104], z: -19 + rel, kp: [hu - 12, 120], kpz: -50 }, aR: { h: [hu + 2, 104], z: 19 + rel, kp: [hu - 12, 120], kpz: 50 },
      lL: { f: [0, 7], z: -16, fo: 10 }, lR: { f: [0, 7], z: 16, fo: 10 },
    } });
  }
  return keys;
}
const BAR = { view: 'side', box: { y0: 26, h: 234 }, bar: 228, noFloor: true };

export const EXERCISES2 = [
  // ---------- Drücken ohne Geräte ----------
  {
    id: 'inclinePushup', name: 'Liegestütz erhöht', equip: 'none', level: 1,
    muscles: ['Brust', 'Trizeps', 'Schultern'], phases: ['main'], stress: ['wrist'], harder: 'pushup',
    tips: ['Hände auf Stuhl, Sofa oder Tischkante', 'Körper bleibt eine gerade Linie', 'Brust zur Kante senken', 'Je höher die Kante, desto leichter'],
    view: 'side', cycle: 2200, box: { x0: -95 }, props: [{ u0: 30, u1: 75, v0: 0, v1: 45 }],
    keys: two(
      { hip: [6.2, 66.6], torso: 48.6, head: -8, aL: { h: [45, 47] }, aR: { h: [48, 47] }, lL: { f: [-59, 9], ft: -35 }, lR: { f: [-57, 9], ft: -35 } },
      { hip: [19.2, 47.2], torso: 64, head: -8, aL: { h: [45, 47] }, aR: { h: [48, 47] }, lL: { f: [-59, 9], ft: -35 }, lR: { f: [-57, 9], ft: -35 } },
    ),
  },
  {
    id: 'declinePushup', name: 'Liegestütz Füße erhöht', equip: 'none', level: 3,
    muscles: ['obere Brust', 'Schultern', 'Trizeps'], phases: ['main'], stress: ['wrist', 'shoulder'], easier: 'pushup',
    tips: ['Füße auf Stuhl oder Sofa', 'Hände etwas breiter als die Schultern', 'Hüfte nicht durchhängen lassen', 'Langsam absenken'],
    view: 'side', cycle: 2400, box: { x0: -130, w: 240 }, props: [{ u0: -118, u1: -72, v0: 0, v1: 40 }],
    keys: two(
      { hip: [-1, 56.3], torso: 89.2, head: -8, aL: { h: [53, 3] }, aR: { h: [56, 3] }, lL: { f: [-88, 55], ft: -65 }, lR: { f: [-86, 55], ft: -65 } },
      { hip: [-3.1, 36.2], torso: 102.5, head: -8, aL: { h: [53, 3] }, aR: { h: [56, 3] }, lL: { f: [-88, 55], ft: -65 }, lR: { f: [-86, 55], ft: -65 } },
    ),
  },
  {
    id: 'diamondPushup', name: 'Diamant-Liegestütz', equip: 'none', level: 3,
    muscles: ['Trizeps', 'Brust'], phases: ['main'], stress: ['wrist', 'shoulder'], easier: 'pushup',
    tips: ['Hände eng zusammen: Daumen und Zeigefinger berühren sich und bilden eine Raute', 'Hände unter der Brust', 'Ellbogen eng am Körper', 'Notfalls auf den Knien'],
    view: 'side', cycle: 2400, box: { x0: -120 }, yaw: 62, handShape: 'diamond',
    keys: two(PUT({ aL: { h: [40, 3], z: -4 }, aR: { h: [42, 3], z: 4 } }), PUD({ aL: { h: [40, 3], z: -4 }, aR: { h: [42, 3], z: 4 } })),
  },
  {
    id: 'widePushup', name: 'Breiter Liegestütz', equip: 'none', level: 2,
    muscles: ['Brust', 'Schultern'], phases: ['main'], stress: ['wrist', 'shoulder'], easier: 'kneePushup',
    tips: ['Hände deutlich breiter als die Schultern', 'Finger leicht nach außen', 'Körper gerade halten', 'Brust tief, Ellbogen nach außen'],
    view: 'side', cycle: 2400, box: { x0: -120 }, yaw: 40,
    keys: two(PUT({ aL: { h: [40, 3], z: -40 }, aR: { h: [42, 3], z: 40 } }), PUD({ aL: { h: [40, 3], z: -40 }, aR: { h: [42, 3], z: 40 } })),
  },
  {
    id: 'pikePushup', name: 'Pike-Liegestütz', equip: 'none', level: 2,
    muscles: ['Schultern', 'Trizeps'], phases: ['main'], stress: ['wrist', 'shoulder'],
    tips: ['Po hoch, Körper bildet ein umgedrehtes V', 'Kopf zwischen die Hände senken', 'Ellbogen nach hinten, nicht seitlich', 'Gut für starke Schultern'],
    view: 'side', cycle: 2400, box: { x0: -100 },
    keys: two(
      { hip: [-10, 82], torso: 129.5, head: -20, aL: { h: [40, 3] }, aR: { h: [43, 3] }, lL: { f: [-55, 7], ft: -50 }, lR: { f: [-53, 7], ft: -50 } },
      { hip: [-8, 80], torso: 145, head: -20, aL: { h: [40, 3] }, aR: { h: [43, 3] }, lL: { f: [-55, 7], ft: -50 }, lR: { f: [-53, 7], ft: -50 } },
    ),
  },
  {
    id: 'chairDip', name: 'Dips am Stuhl', equip: 'none', level: 2,
    muscles: ['Trizeps', 'Schultern', 'Brust'], phases: ['main'], stress: ['shoulder', 'wrist'],
    tips: ['Stabilen Stuhl an die Wand stellen', 'Hände an der Sitzkante, Finger nach vorn', 'Po dicht an der Kante', 'Nur so tief, wie die Schulter mitmacht'],
    view: 'side', cycle: 2400, box: { x0: -100 }, props: [{ u0: -55, u1: -22, v0: 0, v1: 45 }],
    keys: two(
      { hip: [-12, 49], torso: 5, aL: { h: [-24, 47] }, aR: { h: [-24, 47] }, lL: { f: [50, 7] }, lR: { f: [53, 7] } },
      { hip: [-12, 24], torso: 10, aL: { h: [-24, 47] }, aR: { h: [-24, 47] }, lL: { f: [50, 7] }, lR: { f: [53, 7] } },
    ),
  },
  // ---------- Ziehen ohne Stange ----------
  {
    id: 'reverseSnowAngel', name: 'Schneeengel in Bauchlage', equip: 'none', level: 1,
    muscles: ['oberer Rücken', 'Schultern'], phases: ['main'], stress: ['back'],
    tips: ['Bauchlage, Brust leicht anheben', 'Arme in einem großen Bogen über den Kopf', 'Daumen zeigen nach oben', 'Langsam und kontrolliert'],
    view: 'side', cycle: 4200, box: { x0: -105, w: 240 }, yaw: 55,
    ease: 'linear', keys: angelKeys(),
  },
  {
    id: 'tableRow', name: 'Rudern unter dem Tisch', equip: 'none', level: 2,
    muscles: ['Rücken', 'Bizeps'], phases: ['main'], stress: [],
    tips: ['Nur an einem sehr stabilen Tisch', 'Unter den Tisch legen, Tischkante greifen', 'Brust zur Kante ziehen, Körper gerade', 'Langsam ablassen'],
    view: 'side', cycle: 2600, box: { x0: -95 }, props: [{ u0: -2, u1: 95, v0: 74, v1: 80 }, { u0: 86, u1: 93, v0: 0, v1: 74 }],
    keys: two(
      { hip: [-24.5, 34.1], torso: 108, head: -90, aL: { h: [30, 72], b: 1 }, aR: { h: [32, 72], b: 1 }, lL: { f: [-60, 6], k: [-64, 56], ft: 182 }, lR: { f: [-57, 6], k: [-61, 56], ft: 182 } },
      { hip: [-23.9, 49.4], torso: 87.1, head: -90, aL: { h: [30, 72], b: 1 }, aR: { h: [32, 72], b: 1 }, lL: { f: [-60, 6], k: [-64, 56], ft: 182 }, lR: { f: [-57, 6], k: [-61, 56], ft: 182 } },
    ),
  },
  // ---------- Klimmzugstange ----------
  {
    id: 'chinup', name: 'Chin-up (Untergriff)', equip: 'bar', level: 3,
    muscles: ['Bizeps', 'Rücken'], phases: ['main'], stress: ['shoulder'], easier: 'negativePullup',
    tips: ['Handflächen zeigen zu dir', 'Hände schulterbreit', 'Kinn über die Stange', 'Ohne Schwung arbeiten'],
    ...BAR, cycle: 2800,
    keys: two(HANG({ aL: { h: [4, 228], z: -12 }, aR: { h: [8, 228], z: 12 } }), TOP({ aL: { h: [4, 228], z: -12 }, aR: { h: [8, 228], z: 12 } })),
  },
  {
    id: 'negativePullup', name: 'Negativ-Klimmzug', equip: 'bar', level: 2,
    muscles: ['Rücken', 'Bizeps'], phases: ['main'], stress: ['shoulder'], harder: 'pullup',
    tips: ['Mit Stuhl oder Sprung nach oben', 'Oben kurz halten', 'So langsam wie möglich ablassen (3–5 Sekunden)', 'Wieder hochsteigen'],
    ...BAR, cycle: 5000, ease: 'linear',
    keys: [
      { t: 0, pose: TOP() }, { t: 0.15, pose: TOP() }, { t: 0.8, pose: HANG() }, { t: 0.9, pose: HANG() },
    ],
  },
  {
    id: 'hangingKneeRaise', name: 'Knieheben im Hang', equip: 'bar', level: 2,
    muscles: ['unterer Bauch', 'Hüftbeuger'], phases: ['main'], stress: ['shoulder'],
    tips: ['An der Stange hängen, Schultern aktiv', 'Knie bis auf Hüfthöhe ziehen', 'Nicht schaukeln', 'Langsam absenken'],
    ...BAR, cycle: 2600,
    keys: two(HANG(), HANG({ torso: -10, lL: { f: [34, 82], ft: -50 }, lR: { f: [36, 82], ft: -50 } })),
  },
  // ---------- Kurzhanteln ----------
  {
    id: 'floorPress', name: 'Bodendrücken', equip: 'db', level: 1,
    muscles: ['Brust', 'Trizeps'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'z', griff: 'Hanteln quer, Handflächen zeigen Richtung Füße',
    tips: ['Rückenlage, Füße aufgestellt', 'Ellbogen setzen kurz am Boden auf', 'Hanteln über der Brust zusammen drücken', 'Ruhig ablassen'],
    view: 'side', cycle: 2400, box: { x0: -100 },
    keys: two(SUP({ aL: { h: [-52, 32], z: -36 }, aR: { h: [-50, 32], z: 36 } }), SUP({ aL: { h: [-54, 66], z: -14 }, aR: { h: [-52, 66], z: 14 } })),
  },
  {
    id: 'floorFly', name: 'Fliegende am Boden', equip: 'db', level: 2,
    muscles: ['Brust', 'Schultern'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'x', griff: 'Handflächen zeigen zueinander, Ellbogen leicht gebeugt und fest',
    tips: ['Rückenlage, Hanteln über der Brust, Arme leicht gebeugt', 'Der Ellbogenwinkel bleibt die ganze Zeit gleich: nicht drücken, nur die Arme im Bogen öffnen', 'Zur Seite senken, bis die Oberarme kurz den Boden berühren', 'Wie beim Umarmen eines Baums im Bogen zurück über die Brust'],
    view: 'side', cycle: 2800, box: { x0: -100 }, yaw: 45,
    // Ellbogenwinkel bleibt fest (~30° gebeugt): Hand immer gleich weit von der Schulter, Ellbogen zeigt nach außen unten
    keys: two(
      SUP({ aL: { h: [-54, 64], z: -12, reach: 52, kp: [-56, 40], kpz: -70 }, aR: { h: [-52, 64], z: 12, reach: 52, kp: [-54, 40], kpz: 70 } }),
      SUP({ aL: { h: [-54, 22], z: -66, reach: 52, kp: [-56, -10], kpz: -50 }, aR: { h: [-52, 22], z: 66, reach: 52, kp: [-54, -10], kpz: 50 } }),
    ),
  },
  {
    id: 'lateralRaise', name: 'Seitheben', equip: 'db', level: 1,
    muscles: ['seitliche Schultern'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'x', griff: 'Handflächen zeigen zum Körper, oben Richtung Boden',
    tips: ['Leichtes Gewicht wählen', 'Arme leicht schräg nach vorn bis Schulterhöhe heben, nicht höher', 'Ellbogen leicht gebeugt und führen die Bewegung', 'Schultern unten lassen, nicht mit Schwung'],
    view: 'front', cycle: 2600,
    // Schulterblattebene: Arme etwa 30° vor der Körperseite, Ellbogen leicht gebeugt und oben knapp über der Hand
    keys: two(
      FS({ aL: { h: [-24, 92], z: 8, k: [-24, 118], kz: 4 }, aR: { h: [24, 92], z: 8, k: [24, 118], kz: 4 } }),
      FS({ aL: { h: [-64, 141], z: 26, k: [-42, 147], kz: 13 }, aR: { h: [64, 141], z: 26, k: [42, 147], kz: 13 } }),
    ),
  },
  {
    id: 'frontRaise', name: 'Frontheben', equip: 'db', level: 1,
    muscles: ['vordere Schultern'], phases: ['main'], stress: ['shoulder'], db: true, grip: 'z', griff: 'Obergriff: Hanteln quer, Handflächen zeigen nach unten',
    tips: ['Arme gestreckt nach vorn bis Schulterhöhe', 'Oberkörper bleibt ruhig', 'Langsam ablassen'],
    view: 'side', cycle: 2400,
    keys: two(ST({ aL: { h: [6, 92] }, aR: { h: [9, 92] } }), ST({ aL: { h: [53, 143] }, aR: { h: [55, 143] } })),
  },
  {
    id: 'overheadTricep', name: 'Trizepsdrücken über Kopf', equip: 'db', level: 1,
    muscles: ['Trizeps'], phases: ['main'], stress: ['shoulder'], db: 'one', griff: 'Eine Hantel senkrecht, beide Hände umfassen das obere Gewicht',
    tips: ['Eine Hantel mit beiden Händen halten', 'Ellbogen zeigen nach oben und bleiben eng', 'Hantel hinter den Kopf senken', 'Arme nach oben strecken'],
    view: 'side', cycle: 2400, box: { y0: -4 },
    keys: two(
      ST({ aL: { h: [-18, 150], z: -5, k: [8, 185], kz: -12 }, aR: { h: [-18, 150], z: 5, k: [8, 185], kz: 12 } }),
      ST({ aL: { h: [6, 200], z: -5, k: [8, 185], kz: -12 }, aR: { h: [6, 200], z: 5, k: [8, 185], kz: 12 } }),
    ),
  },
  {
    id: 'kickback', name: 'Trizeps-Kickback', equip: 'db', level: 1,
    muscles: ['Trizeps'], phases: ['main'], stress: ['back'], db: true, grip: 'xs', griff: 'Handflächen zeigen zum Körper',
    tips: ['Hüfte nach hinten, Oberkörper weit vorgebeugt, Rücken gerade', 'Oberarme liegen eng am Körper, parallel zum Rücken', 'Nur der Ellbogen bewegt sich: Arm nach hinten ganz durchstrecken', 'Oben kurz halten, langsam zurück'],
    view: 'side', cycle: 2600,
    // Oberarm bleibt fest parallel zum Oberkörper (Ellbogen-Ziel), der Unterarm streckt sich nach hinten in Verlängerung
    keys: [
      { t: 0, pose: { hip: [-14, 84], torso: 65, head: -18, aL: { h: [4.5, 74], k: [4.5, 101] }, aR: { h: [4.5, 74], k: [4.5, 101] }, lL: { f: [2, 7] }, lR: { f: [5, 7] } } },
      { t: 0.4, pose: { hip: [-14, 84], torso: 65, head: -18, aL: { h: [-22.1, 96.3], k: [4.5, 101] }, aR: { h: [-22.1, 96.3], k: [4.5, 101] }, lL: { f: [2, 7] }, lR: { f: [5, 7] } } },
      { t: 0.55, pose: { hip: [-14, 84], torso: 65, head: -18, aL: { h: [-22.1, 96.3], k: [4.5, 101] }, aR: { h: [-22.1, 96.3], k: [4.5, 101] }, lL: { f: [2, 7] }, lR: { f: [5, 7] } } },
    ],
  },
  {
    id: 'hammerCurl', name: 'Hammer-Curls', equip: 'db', level: 1,
    muscles: ['Bizeps', 'Unterarme'], phases: ['main'], stress: [], db: true, grip: 'x', griff: 'Hammergriff: Daumen oben, Handflächen zeigen zueinander',
    tips: ['Daumen zeigen nach oben', 'Ellbogen bleiben am Körper', 'Ohne Schwung', 'Langsam ablassen'],
    view: 'side', cycle: 2400, db: true, yaw: 60,
    keys: two(ST({ aL: { h: [6, 92] }, aR: { h: [9, 92] } }), ST({ aL: { h: [18, 138] }, aR: { h: [21, 138] } })),
  },
  {
    id: 'gobletSquat', name: 'Goblet Squat', equip: 'db', level: 2,
    muscles: ['Beine', 'Po', 'Core'], phases: ['main'], stress: ['knee'], db: 'one', griff: 'Eine Hantel senkrecht vor der Brust, Hände halten das obere Gewicht', easier: 'squat',
    tips: ['Hantel senkrecht vor der Brust', 'Füße etwas breiter als hüftbreit', 'Ellbogen zwischen die Knie', 'Fersen bleiben am Boden'],
    view: 'side', cycle: 2800,
    keys: two(
      ST({ torso: 3, aL: { h: [16, 128], z: -5 }, aR: { h: [16, 128], z: 5 } }),
      ST({ hip: [-28, 52], torso: 38, aL: { h: [28, 94], z: -5 }, aR: { h: [28, 94], z: 5 } }),
    ),
  },
  {
    id: 'dbRdl', name: 'Rumänisches Kreuzheben', equip: 'db', level: 1,
    muscles: ['hintere Oberschenkel', 'Po', 'unterer Rücken', 'Rücken'], phases: ['main'], stress: ['back'], db: true, grip: 'z', griff: 'Obergriff: Hanteln quer, Handflächen zeigen zu den Oberschenkeln',
    tips: ['Leichtes Gewicht wählen und erst die Technik lernen', 'Knie leicht gebeugt, Rücken bleibt die ganze Zeit gerade, niemals rund', 'Hüfte weit nach hinten schieben, Hanteln eng an den Beinen entlang', 'Nur so tief, wie der Rücken gerade bleibt (etwa Mitte Schienbein), dann Po anspannen und hoch'],
    view: 'side', cycle: 2800,
    keys: two(
      ST({ aL: { h: [5, 84] }, aR: { h: [8, 84] } }),
      { hip: [-20, 88], torso: 75, head: -15, aL: { h: [30, 42] }, aR: { h: [33, 42] }, lL: { f: [0, 7] }, lR: { f: [3, 7] } },
    ),
  },
  {
    id: 'dbLunge', name: 'Ausfallschritt mit Hanteln', equip: 'db', level: 2,
    muscles: ['Beine', 'Po'], phases: ['main'], stress: ['knee'], db: true, grip: 'x', griff: 'Hanteln seitlich, Handflächen zeigen zum Körper', sides: true, easier: 'splitSquat',
    tips: ['Hanteln seitlich halten', 'Großer Schritt nach vorn', 'Hinteres Knie fast bis zum Boden', 'Kräftig zurückdrücken, nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 2800,
    keys: [
      { t: 0, pose: ST({ aL: { h: [2, 87] }, aR: { h: [5, 87] } }) },
      { t: 0.2, pose: ST({ hip: [8, 91], aL: { h: [9, 85] }, aR: { h: [12, 85] }, lR: { f: [30, 22] } }) },
      { t: 0.5, pose: { hip: [0, 55], torso: 4, aL: { h: [2, 52] }, aR: { h: [5, 52] }, lR: { f: [45, 7] }, lL: { f: [-42, 14], ft: -40 } } },
      { t: 0.8, pose: ST({ hip: [8, 91], aL: { h: [9, 85] }, aR: { h: [12, 85] }, lR: { f: [30, 22] } }) },
    ],
  },
  {
    id: 'reverseFly', name: 'Reverse Flys', equip: 'db', level: 2,
    muscles: ['hintere Schultern', 'oberer Rücken'], phases: ['main'], stress: ['back'], db: true, grip: 'x', griff: 'Handflächen zeigen zueinander',
    tips: ['Vorgebeugt, Rücken gerade', 'Arme leicht gebeugt zur Seite heben', 'Schulterblätter zusammenziehen', 'Leichtes Gewicht reicht'],
    view: 'side', cycle: 2600, yaw: 45,
    keys: two(BENT({ aL: { h: [34, 62], z: -12 }, aR: { h: [36, 62], z: 12 } }), BENT({ aL: { h: [32, 106], z: -68 }, aR: { h: [34, 106], z: 68 } })),
  },
  // ---------- Beine ----------
  {
    id: 'sumoSquat', name: 'Sumo-Kniebeuge', equip: 'none', level: 1,
    muscles: ['Innenschenkel', 'Po', 'Beine'], phases: ['main'], stress: ['knee'],
    tips: ['Füße deutlich breiter als schulterbreit, Zehen etwa 45° nach außen', 'Knie zeigen in Richtung Zehen, nicht nach innen fallen lassen', 'Po nach hinten unten, Brust bleibt aufrecht', 'Hände vor der Brust gefaltet'],
    view: 'side', cycle: 2800, yaw: 50,
    // Breiter Stand, Füße nach außen gedreht, Knie wandern über die Zehen (Pol nach vorn außen)
    keys: two(
      { hip: [0, 90], torso: 0, aL: { h: [20, 128], z: -4, kp: [5, 110], kpz: -45 }, aR: { h: [20, 128], z: 4, kp: [5, 110], kpz: 45 }, lL: { f: [0, 7], z: -32, fo: 45, kp: [28, 31], kpz: -55 }, lR: { f: [0, 7], z: 32, fo: 45, kp: [28, 31], kpz: 55 } },
      { hip: [-14, 55], torso: 18, head: -5, aL: { h: [17, 86], z: -4, kp: [-5, 72], kpz: -45 }, aR: { h: [17, 86], z: 4, kp: [-5, 72], kpz: 45 }, lL: { f: [0, 7], z: -32, fo: 45, kp: [28, 31], kpz: -55 }, lR: { f: [0, 7], z: 32, fo: 45, kp: [28, 31], kpz: 55 } },
    ),
  },
  {
    id: 'reverseLunge', name: 'Ausfallschritt rückwärts', equip: 'none', level: 1,
    muscles: ['Beine', 'Po'], phases: ['main'], stress: ['knee'], sides: true,
    tips: ['Großer Schritt nach hinten', 'Vorderes Knie bleibt über dem Fuß', 'Hinteres Knie Richtung Boden', 'Nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 2800,
    keys: [
      { t: 0, pose: ST() },
      { t: 0.2, pose: ST({ hip: [-6, 91], lL: { f: [-30, 22], ft: -30 } }) },
      { t: 0.5, pose: { hip: [-20, 55], torso: 4, aL: { h: [-12, 58] }, aR: { h: [-9, 58] }, lR: { f: [6, 7] }, lL: { f: [-62, 14], ft: -40 } } },
      { t: 0.8, pose: ST({ hip: [-6, 91], lL: { f: [-30, 22], ft: -30 } }) },
    ],
  },
  {
    id: 'sideLunge', name: 'Seitlicher Ausfallschritt', equip: 'none', level: 2,
    muscles: ['Innenschenkel', 'Beine', 'Po'], phases: ['main'], stress: ['knee'], sides: true,
    tips: ['Weiter Stand, Zehen zeigen nach vorn', 'Ein Bein beugen, das andere bleibt ganz gestreckt, beide Fersen am Boden', 'Po nach hinten, Brust aufrecht, Knie über dem großen Zeh', 'Nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 3000, yaw: 70,
    // Hüfte schiebt seitlich (hz) und nach hinten über das gebeugte Bein, das andere Bein ist durchgestreckt
    keys: [
      { t: 0, pose: { hip: [0, 84], torso: 5, hz: 0, aL: { h: [23, 122], z: -4, kp: [5, 106], kpz: -45 }, aR: { h: [23, 122], z: 4, kp: [5, 106], kpz: 45 }, lL: { f: [0, 7], z: -50, fo: 15 }, lR: { f: [0, 7], z: 50, fo: 15 } } },
      { t: 0.42, pose: { hip: [-22, 50], torso: 35, head: -12, hz: 31, aL: { h: [17, 71], z: -4, kp: [-5, 60], kpz: -45 }, aR: { h: [17, 71], z: 4, kp: [-5, 60], kpz: 45 }, lL: { f: [0, 7], z: -50, fo: 15 }, lR: { f: [0, 7], z: 50, fo: 15 } } },
      { t: 0.6, pose: { hip: [-22, 50], torso: 35, head: -12, hz: 31, aL: { h: [17, 71], z: -4, kp: [-5, 60], kpz: -45 }, aR: { h: [17, 71], z: 4, kp: [-5, 60], kpz: 45 }, lL: { f: [0, 7], z: -50, fo: 15 }, lR: { f: [0, 7], z: 50, fo: 15 } } },
    ],
  },
  {
    id: 'jumpSquat', name: 'Sprungkniebeuge', equip: 'none', level: 2,
    muscles: ['Beine', 'Po', 'Ausdauer'], phases: ['main'], stress: ['knee'], harder: null, easier: 'squat',
    tips: ['Tief in die Kniebeuge', 'Explosiv nach oben springen', 'Weich auf den Fußballen landen', 'Arme schwingen mit'],
    view: 'side', cycle: 2000,
    keys: [
      { t: 0, pose: ST({ hip: [-28, 54], torso: 40, aL: { h: [-30, 70] }, aR: { h: [-27, 70] } }) },
      { t: 0.3, pose: ST({ aL: { h: [20, 180] }, aR: { h: [23, 180] } }) },
      { t: 0.45, pose: ST({ hip: [0, 115], aL: { h: [16, 196] }, aR: { h: [19, 196] }, lL: { f: [-4, 29], ft: -60 }, lR: { f: [2, 29], ft: -60 } }) },
      { t: 0.65, pose: ST({ aL: { h: [20, 160] }, aR: { h: [23, 160] } }) },
    ],
  },
  {
    id: 'wallSit', name: 'Wandsitzen', equip: 'none', level: 1,
    muscles: ['vordere Oberschenkel', 'Po'], phases: ['main'], stress: ['knee'], hold: true,
    tips: ['Rücken flach an die Wand', 'Knie im rechten Winkel über den Füßen', 'Gewicht auf den Fersen', 'Ruhig weiteratmen'],
    view: 'side', cycle: 3200, box: { x0: -80 }, props: [{ u0: -54, u1: -46, v0: 0, v1: 175 }],
    keys: two(
      { hip: [-30, 50], torso: 0, aL: { h: [6, 56] }, aR: { h: [9, 56] }, lL: { f: [12, 7] }, lR: { f: [15, 7] } },
      { hip: [-30, 51], torso: 0, aL: { h: [6, 57] }, aR: { h: [9, 57] }, lL: { f: [12, 7] }, lR: { f: [15, 7] } },
    ),
  },
  {
    id: 'stepUp', name: 'Step-up', equip: 'none', level: 1,
    muscles: ['Beine', 'Po'], phases: ['main'], stress: ['knee'], sides: true,
    tips: ['Stabile Stufe oder Kiste', 'Ganzer Fuß auf die Stufe', 'Über das vordere Bein hochdrücken', 'Nach der Hälfte Bein wechseln'],
    view: 'side', cycle: 3200, box: { y0: -8, h: 230 }, props: [{ u0: 18, u1: 62, v0: 0, v1: 40 }],
    // rechter Fuß auf die Stufe → über das rechte Bein hoch, das linke Knie zieht gebeugt nach → oben stehen
    // → linker Fuß zurück auf den Boden (Knie gebeugt) → rechter Fuß folgt
    keys: [
      { t: 0, pose: ST({ hip: [0, 91], aL: { h: [2, 89] }, aR: { h: [6, 89] } }) },
      { t: 0.14, pose: ST({ hip: [6, 89], torso: 10, aL: { h: [12, 88] }, aR: { h: [16, 88] }, lR: { f: [36, 47], ft: 0 } }) },
      { t: 0.32, pose: ST({ hip: [26, 116], torso: 14, aL: { h: [34, 115] }, aR: { h: [38, 115] }, lR: { f: [36, 47], ft: 0 }, lL: { f: [12, 34], ft: -30 } }) },
      { t: 0.46, pose: ST({ hip: [34, 129], aL: { h: [36, 127] }, aR: { h: [40, 127] }, lL: { f: [31, 47], ft: 0 }, lR: { f: [37, 47], ft: 0 } }) },
      { t: 0.56, pose: ST({ hip: [34, 129], aL: { h: [36, 127] }, aR: { h: [40, 127] }, lL: { f: [31, 47], ft: 0 }, lR: { f: [37, 47], ft: 0 } }) },
      { t: 0.7, pose: ST({ hip: [24, 114], torso: 6, aL: { h: [28, 113] }, aR: { h: [32, 113] }, lR: { f: [36, 47], ft: 0 }, lL: { f: [8, 26], ft: -25 } }) },
      { t: 0.84, pose: ST({ hip: [6, 89], torso: 6, aL: { h: [10, 88] }, aR: { h: [14, 88] }, lR: { f: [36, 47], ft: 0 }, lL: { f: [-3, 7] } }) },
    ],
  },
  {
    id: 'bulgarianSplitSquat', name: 'Bulgarische Kniebeuge', equip: 'none', level: 3,
    muscles: ['Beine', 'Po'], phases: ['main'], stress: ['knee'], sides: true, easier: 'splitSquat',
    tips: ['Hinterer Fuß auf Stuhl oder Sofa', 'Vorderer Fuß weit genug vorn', 'Senkrecht nach unten gehen', 'Nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 2800, box: { x0: -105 }, props: [{ u0: -95, u1: -58, v0: 0, v1: 45 }],
    keys: two(
      { hip: [2, 80], torso: 4, aL: { h: [8, 80] }, aR: { h: [11, 80] }, lR: { f: [40, 7] }, lL: { f: [-62, 50], ft: 175 } },
      { hip: [-2, 52], torso: 10, aL: { h: [6, 54] }, aR: { h: [9, 54] }, lR: { f: [40, 7] }, lL: { f: [-62, 50], ft: 175 } },
    ),
  },
  {
    id: 'donkeyKick', name: 'Donkey Kick', equip: 'none', level: 1,
    muscles: ['Po'], phases: ['main'], stress: ['wrist'], sides: true,
    tips: ['Vierfüßlerstand', 'Knie bleibt gebeugt, Fußsohle zur Decke', 'Ferse nach oben drücken, Po anspannen', 'Kein Hohlkreuz'],
    view: 'side', cycle: 2400, box: { x0: -115 },
    keys: two(QUAD(), QUAD({ lR: { f: [-56, 96], ft: 180, b: 1 } })),
  },
  {
    id: 'fireHydrant', name: 'Fire Hydrant', equip: 'none', level: 1,
    muscles: ['seitlicher Po', 'Hüfte'], phases: ['main', 'warmup'], stress: ['wrist'], sides: true,
    tips: ['Vierfüßlerstand', 'Knie gebeugt seitlich anheben', 'Oberkörper bleibt ruhig', 'Nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 2400, box: { x0: -115 }, yaw: 140,
    // Knie-Zielpunkt in beiden Keyframes: unten unter der Hüfte am Boden, oben seitlich auf Hüfthöhe
    keys: two(QUAD({ lR: { f: [-53, 7], ft: 180, k: [-10, 7], kz: 10 } }), QUAD({ lR: { f: [-40, 46], ft: 180, z: 42, k: [-10, 40], kz: 44 } })),
  },
  // ---------- Core ----------
  {
    id: 'bicycleCrunch', name: 'Fahrrad-Crunch', equip: 'none', level: 2,
    muscles: ['Bauch', 'seitlicher Bauch'], phases: ['main'], stress: ['back'], easier: 'crunch',
    tips: ['Hände locker am Kopf, nicht ziehen', 'Ellbogen zum gegenüberliegenden Knie', 'Anderes Bein lang strecken', 'Langsam statt hektisch'],
    view: 'side', cycle: 2000, box: { x0: -100 }, yaw: 35,
    keys: two(
      SUP({ torso: -92, cb: 30, tw: 30, head: 14, aL: { h: [-62, 42], z: -8 }, aR: { h: [-62, 42], z: 8 }, lL: { f: [10, 42], ft: -10 }, lR: { f: [82, 26], ft: 10 } }),
      SUP({ torso: -92, cb: 30, tw: -30, head: 14, aL: { h: [-62, 42], z: -8 }, aR: { h: [-62, 42], z: 8 }, lR: { f: [10, 42], ft: -10 }, lL: { f: [82, 26], ft: 10 } }),
    ),
  },
  {
    id: 'russianTwist', name: 'Russian Twist', equip: 'none', level: 2,
    muscles: ['seitlicher Bauch', 'Bauch'], phases: ['main'], stress: ['back'],
    tips: ['Oberkörper leicht nach hinten lehnen', 'Rücken gerade, Brust raus', 'Hände von Seite zu Seite führen', 'Füße am Boden ist leichter'],
    view: 'side', cycle: 2000, box: { x0: -100 }, yaw: 40,
    keys: two(
      { hip: [0, 12], torso: -46, cb: 12, head: 10, tw: 40, aL: { h: [-6, 50], z: -30 }, aR: { h: [-4, 52], z: -24 }, lL: { f: [42, 18], ft: -10 }, lR: { f: [44, 18], ft: -10 } },
      { hip: [0, 12], torso: -46, cb: 12, head: 10, tw: -40, aL: { h: [-4, 52], z: 24 }, aR: { h: [-6, 50], z: 30 }, lL: { f: [42, 18], ft: -10 }, lR: { f: [44, 18], ft: -10 } },
    ),
  },
  {
    id: 'flutterKicks', name: 'Flutter Kicks', equip: 'none', level: 2,
    muscles: ['unterer Bauch', 'Hüftbeuger'], phases: ['main'], stress: ['back'],
    tips: ['Rückenlage, Hände unter dem Po', 'Beine gestreckt knapp über dem Boden', 'Abwechselnd kleine Schläge auf und ab', 'Unterer Rücken bleibt unten'],
    view: 'side', cycle: 1100, box: { x0: -95 },
    keys: two(
      SUP({ head: 10, lL: { f: [84, 36], ft: 70 }, lR: { f: [86, 16], ft: 70 } }),
      SUP({ head: 10, lL: { f: [86, 16], ft: 70 }, lR: { f: [84, 36], ft: 70 } }),
    ),
  },
  {
    id: 'deadBug', name: 'Dead Bug', equip: 'none', level: 1,
    muscles: ['Bauch', 'Core'], phases: ['main', 'warmup'], stress: [],
    tips: ['Rückenlage, Arme zur Decke, Knie im rechten Winkel', 'Gegengleich Arm und Bein lang strecken', 'Unterer Rücken bleibt am Boden', 'Langsam ausatmen'],
    view: 'side', cycle: 4000, box: { x0: -115 },
    keys: [
      { t: 0, pose: SUP({ aL: { h: [-55, 64] }, aR: { h: [-53, 64] }, lL: { f: [40, 57], b: 1, ft: -10 }, lR: { f: [42, 57], b: 1, ft: -10 } }) },
      { t: 0.25, pose: SUP({ aL: { h: [-55, 64] }, aR: { h: [-108, 18] }, lL: { f: [84, 18], ft: 10 }, lR: { f: [42, 57], b: 1, ft: -10 } }) },
      { t: 0.5, pose: SUP({ aL: { h: [-55, 64] }, aR: { h: [-53, 64] }, lL: { f: [40, 57], b: 1, ft: -10 }, lR: { f: [42, 57], b: 1, ft: -10 } }) },
      { t: 0.75, pose: SUP({ aL: { h: [-108, 18] }, aR: { h: [-53, 64] }, lL: { f: [40, 57], b: 1, ft: -10 }, lR: { f: [86, 18], ft: 10 } }) },
    ],
  },
  {
    id: 'hollowHold', name: 'Hollow Hold', equip: 'none', level: 2,
    muscles: ['Bauch', 'Core'], phases: ['main'], stress: ['back'], hold: true,
    tips: ['Rückenlage, unterer Rücken fest am Boden', 'Schultern und Beine leicht anheben', 'Arme lang über den Kopf', 'Leichter: Knie anziehen'],
    view: 'side', cycle: 3200, box: { x0: -125, w: 240 },
    keys: two(
      SUP({ torso: -84, cb: 10, head: 10, aL: { h: [-104, 46] }, aR: { h: [-102, 46] }, lL: { f: [84, 26], ft: 60 }, lR: { f: [85, 26], ft: 60 } }),
      SUP({ torso: -85, cb: 10, head: 10, aL: { h: [-104, 44] }, aR: { h: [-102, 44] }, lL: { f: [84, 24], ft: 60 }, lR: { f: [85, 24], ft: 60 } }),
    ),
  },
  {
    id: 'reverseCrunch', name: 'Reverse Crunch', equip: 'none', level: 1,
    muscles: ['unterer Bauch'], phases: ['main'], stress: [],
    tips: ['Rückenlage, Knie angewinkelt hoch', 'Becken einrollen, Knie zur Brust', 'Ohne Schwung', 'Langsam zurück'],
    view: 'side', cycle: 2400, box: { x0: -100 },
    keys: two(
      SUP({ lL: { f: [40, 57], b: 1, ft: -10 }, lR: { f: [42, 57], b: 1, ft: -10 } }),
      SUP({ hip: [-6, 22], torso: -112, cb: 20, lL: { f: [10, 72], b: 1, ft: -10 }, lR: { f: [12, 72], b: 1, ft: -10 } }),
    ),
  },
  {
    id: 'plankShoulderTaps', name: 'Plank mit Schultertippen', equip: 'none', level: 2,
    muscles: ['Core', 'Schultern'], phases: ['main'], stress: ['wrist', 'shoulder'],
    tips: ['Hohe Plank, Füße etwas breiter', 'Hand tippt die gegenüberliegende Schulter', 'Hüfte bleibt ruhig, nicht schaukeln', 'Abwechselnd'],
    view: 'side', cycle: 2000, box: { x0: -120 }, yaw: 50,
    keys: [
      { t: 0, pose: PUT({ lL: { f: [-92.5, 15], ft: -65, z: -18 }, lR: { f: [-90, 15], ft: -65, z: 18 } }) },
      { t: 0.25, pose: PUT({ aR: { h: [40, 58], z: -14 }, lL: { f: [-92.5, 15], ft: -65, z: -18 }, lR: { f: [-90, 15], ft: -65, z: 18 } }) },
      { t: 0.5, pose: PUT({ lL: { f: [-92.5, 15], ft: -65, z: -18 }, lR: { f: [-90, 15], ft: -65, z: 18 } }) },
      { t: 0.75, pose: PUT({ aL: { h: [40, 58], z: 14 }, lL: { f: [-92.5, 15], ft: -65, z: -18 }, lR: { f: [-90, 15], ft: -65, z: 18 } }) },
    ],
  },
  // ---------- Cardio ----------
  {
    id: 'burpee', name: 'Burpee', equip: 'none', level: 3,
    muscles: ['Ganzkörper', 'Ausdauer'], phases: ['main'], stress: ['knee', 'wrist'],
    tips: ['In die Hocke, Hände auf den Boden', 'Füße nach hinten in die Plank', 'Füße zurück, dann hochspringen', 'Leichter: ohne Sprung, Schritt statt Sprung'],
    view: 'side', cycle: 3800, box: { x0: -120, y0: -8, h: 230 },
    keys: [
      { t: 0, pose: ST() },
      { t: 0.15, pose: { hip: [-15, 50], torso: 75, head: -10, aL: { h: [38, 4] }, aR: { h: [41, 4] }, lL: { f: [0, 7] }, lR: { f: [3, 7] } } },
      { t: 0.3, pose: PUT() },
      { t: 0.45, pose: PUT() },
      { t: 0.6, pose: { hip: [-15, 50], torso: 75, head: -10, aL: { h: [38, 4] }, aR: { h: [41, 4] }, lL: { f: [0, 7] }, lR: { f: [3, 7] } } },
      { t: 0.78, pose: ST({ hip: [0, 115], aL: { h: [8, 200] }, aR: { h: [11, 200] }, lL: { f: [-4, 29], ft: -60 }, lR: { f: [2, 29], ft: -60 } }) },
    ],
  },
  {
    id: 'skaters', name: 'Eisschnellläufer', equip: 'none', level: 2,
    muscles: ['Beine', 'Po', 'Ausdauer'], phases: ['main'], stress: ['knee'],
    tips: ['Weit seitlich von einem Bein aufs andere springen', 'Das freie Bein kreuzt schräg hinter dem Standbein', 'Weich landen, Knie gebeugt, Oberkörper leicht vorgebeugt', 'Arme schwingen diagonal mit wie beim Eisschnelllauf'],
    view: 'side', cycle: 1900, yaw: 62, box: { x0: -125, w: 250 },
    // Landung rechts → Flugphase → Landung links → Flugphase; freies Bein kreuzt hinter dem Standbein
    keys: [
      { t: 0, pose: { hip: [-12, 68], torso: 35, head: -12, hz: 40, aL: { h: [30, 112], z: 8 }, aR: { h: [-30, 100], z: 24 }, lR: { f: [0, 7], z: 48, ft: -5 }, lL: { f: [-32, 30], z: 58, ft: -55 } } },
      { t: 0.25, pose: { hip: [-2, 98], torso: 15, head: -8, hz: 0, aL: { h: [12, 98], z: -18 }, aR: { h: [12, 98], z: 18 }, lL: { f: [-10, 26], z: -14, ft: -50 }, lR: { f: [-10, 26], z: 14, ft: -50 } } },
      { t: 0.5, pose: { hip: [-12, 68], torso: 35, head: -12, hz: -40, aR: { h: [30, 112], z: -8 }, aL: { h: [-30, 100], z: -24 }, lL: { f: [0, 7], z: -48, ft: -5 }, lR: { f: [-32, 30], z: -58, ft: -55 } } },
      { t: 0.75, pose: { hip: [-2, 98], torso: 15, head: -8, hz: 0, aL: { h: [12, 98], z: -18 }, aR: { h: [12, 98], z: 18 }, lL: { f: [-10, 26], z: -14, ft: -50 }, lR: { f: [-10, 26], z: 14, ft: -50 } } },
    ],
  },
  {
    id: 'buttKicks', name: 'Anfersen', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'hintere Oberschenkel'], phases: ['warmup', 'main'], stress: ['knee'],
    tips: ['Auf der Stelle laufen', 'Fersen zum Po', 'Auf den Fußballen bleiben', 'Arme schwingen mit'],
    view: 'side', cycle: 1100,
    // Fußwinkel relativ zum Schienbein (fr), damit der Fuß beim Hochschwingen nicht umklappt
    keys: [
      { t: 0, pose: { hip: [0, 94], torso: 4, aL: { h: [28, 118] }, aR: { h: [-18, 100] }, lR: { f: [-22, 72], fr: 45 }, lL: { f: [0, 7], fr: 85 } } },
      { t: 0.25, pose: { hip: [0, 92], torso: 4, aL: { h: [6, 108] }, aR: { h: [6, 108] }, lR: { f: [-2, 9], fr: 75 }, lL: { f: [0, 7], fr: 85 } } },
      { t: 0.5, pose: { hip: [0, 94], torso: 4, aR: { h: [28, 118] }, aL: { h: [-18, 100] }, lL: { f: [-22, 72], fr: 45 }, lR: { f: [0, 7], fr: 85 } } },
      { t: 0.75, pose: { hip: [0, 92], torso: 4, aL: { h: [6, 108] }, aR: { h: [6, 108] }, lL: { f: [-2, 9], fr: 75 }, lR: { f: [0, 7], fr: 85 } } },
    ],
  },
  {
    id: 'plankJacks', name: 'Plank Jacks', equip: 'none', level: 2,
    muscles: ['Core', 'Ausdauer', 'Schultern'], phases: ['main'], stress: ['wrist'],
    tips: ['Hohe Plank, Hände unter den Schultern', 'Füße auseinander und zusammen springen', 'Hüfte bleibt stabil', 'Leichter: Füße abwechselnd seitlich setzen'],
    view: 'side', cycle: 1300, ease: 'linear', box: { x0: -120 }, yaw: 60,
    // Sprung: Hüfte federt kurz hoch, beide Füße lösen sich gleichzeitig vom Boden und landen weit bzw. eng
    keys: [
      { t: 0, pose: PUT({ lL: { f: [-91, 15], ft: -65, z: -6 }, lR: { f: [-91, 15], ft: -65, z: 6 } }) },
      { t: 0.1, pose: PUT({ hip: [-9.6, 39.5], lL: { f: [-91, 15], ft: -65, z: -6 }, lR: { f: [-91, 15], ft: -65, z: 6 } }) },
      { t: 0.27, pose: PUT({ hip: [-11, 45], torso: 75.5, lL: { f: [-88, 31], ft: -50, z: -22 }, lR: { f: [-88, 31], ft: -50, z: 22 } }) },
      { t: 0.45, pose: PUT({ lL: { f: [-89, 15], ft: -65, z: -36 }, lR: { f: [-89, 15], ft: -65, z: 36 } }) },
      { t: 0.55, pose: PUT({ hip: [-9.6, 39.5], lL: { f: [-89, 15], ft: -65, z: -36 }, lR: { f: [-89, 15], ft: -65, z: 36 } }) },
      { t: 0.77, pose: PUT({ hip: [-11, 45], torso: 75.5, lL: { f: [-88, 31], ft: -50, z: -22 }, lR: { f: [-88, 31], ft: -50, z: 22 } }) },
      { t: 0.95, pose: PUT({ lL: { f: [-91, 15], ft: -65, z: -6 }, lR: { f: [-91, 15], ft: -65, z: 6 } }) },
    ],
  },
  {
    id: 'shadowBoxing', name: 'Schattenboxen', equip: 'none', level: 1,
    muscles: ['Schultern', 'Ausdauer', 'Core'], phases: ['warmup', 'main'], stress: [],
    tips: ['Leichte Schrittstellung, Knie locker', 'Fäuste vor dem Kinn', 'Abwechselnd gerade nach vorn schlagen', 'Locker auf den Fußballen federn'],
    view: 'side', cycle: 1200,
    keys: two(
      ST({ hip: [0, 91], tw: 18, aL: { h: [56, 140], z: -4 }, aR: { h: [16, 146], z: 12 }, lL: { f: [14, 7] }, lR: { f: [-14, 7] } }),
      ST({ hip: [0, 91], tw: -18, aR: { h: [56, 140], z: 4 }, aL: { h: [16, 146], z: -12 }, lL: { f: [14, 7] }, lR: { f: [-14, 7] } }),
    ),
  },
  // ---------- Aufwärmen ----------
  {
    id: 'hipCircles', name: 'Hüftkreisen', equip: 'none', level: 1,
    muscles: ['Hüfte', 'unterer Rücken'], phases: ['warmup'], stress: [],
    tips: ['Schulterbreit stehen, Knie locker, Hände in die Hüften', 'Becken kreist: vorn, Seite, hinten, andere Seite', 'Erst kleine, dann größere Kreise, langsam', 'Oberkörper bleibt ruhig, nach der Hälfte Richtung wechseln'],
    view: 'side', cycle: 3200, ease: 'linear', yaw: 35,
    keys: hipCircleKeys(),
  },
  {
    id: 'torsoTwist', name: 'Oberkörper drehen', equip: 'none', level: 1,
    muscles: ['Rumpf', 'Rücken'], phases: ['warmup'], stress: [],
    tips: ['Hüftbreit stehen, Knie locker', 'Arme vor der Brust angewinkelt', 'Oberkörper locker nach links und rechts drehen', 'Hüfte bleibt vorn'],
    view: 'side', cycle: 2000, yaw: 70,
    keys: two(
      ST({ tw: 50, aL: { h: [12, 140], z: -24 }, aR: { h: [20, 140], z: -14 }, lL: { f: [-3, 7], z: -12 }, lR: { f: [3, 7], z: 12 } }),
      ST({ tw: -50, aL: { h: [20, 140], z: 14 }, aR: { h: [12, 140], z: 24 }, lL: { f: [-3, 7], z: -12 }, lR: { f: [3, 7], z: 12 } }),
    ),
  },
  {
    id: 'inchworm', name: 'Inchworm', equip: 'none', level: 2,
    muscles: ['hintere Oberschenkel', 'Schultern', 'Core'], phases: ['warmup'], stress: ['wrist', 'back'],
    tips: ['Aus dem Stand nach vorn beugen, Hände zum Boden', 'Mit gestreckten Armen Hand für Hand bis in die Plank laufen', 'Kurz halten, Körper gerade, dann zurück zu den Füßen laufen', 'Knie dürfen leicht gebeugt sein'],
    view: 'side', cycle: 6500, box: { x0: -40, w: 210 },
    keys: [
      { t: 0, pose: ST() },
      { t: 0.15, pose: { hip: [-8, 90], torso: 150, head: -10, aL: { h: [54, 3] }, aR: { h: [54, 3] }, lL: { f: [0, 7] }, lR: { f: [3, 7] } } },
      { t: 0.32, pose: { hip: [40, 80], torso: 115, head: -8, aL: { h: [90, 3] }, aR: { h: [90, 3] }, lL: { f: [0, 9], ft: -40 }, lR: { f: [3, 9], ft: -40 } } },
      { t: 0.48, pose: { hip: [82.4, 41.3], torso: 72.4, head: -8, aL: { h: [132, 3] }, aR: { h: [132, 3] }, lL: { f: [0, 15], ft: -65 }, lR: { f: [3, 15], ft: -65 } } },
      { t: 0.58, pose: { hip: [82.4, 41.3], torso: 72.4, head: -8, aL: { h: [132, 3] }, aR: { h: [132, 3] }, lL: { f: [0, 15], ft: -65 }, lR: { f: [3, 15], ft: -65 } } },
      { t: 0.73, pose: { hip: [40, 80], torso: 115, head: -8, aL: { h: [90, 3] }, aR: { h: [90, 3] }, lL: { f: [0, 9], ft: -40 }, lR: { f: [3, 9], ft: -40 } } },
      { t: 0.88, pose: { hip: [-8, 90], torso: 150, head: -10, aL: { h: [54, 3] }, aR: { h: [54, 3] }, lL: { f: [0, 7] }, lR: { f: [3, 7] } } },
    ],
  },
  // ---------- Dehnen ----------
  {
    id: 'cobra', name: 'Kobra', equip: 'none', level: 1,
    muscles: ['Bauch', 'unterer Rücken'], phases: ['cooldown'], stress: ['back'], hold: true,
    tips: ['Bauchlage, Hände neben der Brust', 'Arme langsam durchstrecken, Oberkörper hebt sich', 'Becken bleibt am Boden, Po locker', 'Schultern weg von den Ohren'],
    view: 'side', cycle: 7000, box: { x0: -105 },
    // Hineingehen: aus der Bauchlage hochdrücken bis die Arme gestreckt sind, dann etwas tiefer in die Dehnung
    keys: [
      { t: 0, pose: PRO({ torso: 90, head: -5, aL: { h: [32, 3] }, aR: { h: [32, 3] } }) },
      { t: 0.3, pose: PRO({ hip: [0, 13], torso: 48, cb: -40, head: -6, aL: { h: [32, 3] }, aR: { h: [32, 3] } }) },
      { t: 0.8, pose: PRO({ hip: [0, 13], torso: 46, cb: -42, head: -10, aL: { h: [32, 3] }, aR: { h: [32, 3] } }) },
    ],
  },
  {
    id: 'chestStretch', name: 'Brust-Dehnung', equip: 'none', level: 1,
    muscles: ['Brust', 'vordere Schultern'], phases: ['cooldown'], stress: ['shoulder'], hold: true,
    tips: ['Hände hinter dem Rücken verschränken', 'Arme lang nach hinten unten ziehen', 'Brust nach vorn öffnen', 'Ruhig atmen'],
    view: 'side', cycle: 7000, yaw: 60,
    keys: [
      { t: 0, pose: ST() },
      { t: 0.25, pose: ST({ torso: -3, aL: { h: [-36, 100], z: -4 }, aR: { h: [-36, 100], z: 4 } }) },
      { t: 0.8, pose: ST({ torso: -6, head: 6, aL: { h: [-44, 108], z: -4 }, aR: { h: [-44, 108], z: 4 } }) },
    ],
  },
  {
    id: 'tricepStretch', name: 'Trizeps-Dehnung', equip: 'none', level: 1,
    muscles: ['Trizeps', 'Schultern'], phases: ['cooldown'], stress: ['shoulder'], sides: true, hold: true, hot: ['ua.R', 'shd.R'],
    tips: ['Einen Arm nach oben, Ellbogen beugen, Hand zwischen die Schulterblätter', 'Ellbogen zeigt zur Decke', 'Andere Hand zieht sanft am Ellbogen nach hinten', 'Kopf bleibt aufrecht, nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 7000, yaw: 75, box: { y0: -4 },
    keys: [
      { t: 0, pose: ST({ aR: { h: [6, 91], k: [3, 117], kz: 20 }, aL: { h: [2, 91], kp: [10, 100], kpz: -40 } }) },
      { t: 0.25, pose: ST({ aR: { h: [-12, 151], z: -2, k: [2, 174], kz: 21 }, aL: { h: [4, 178], z: 19, kp: [25, 165], kpz: -30 } }) },
      { t: 0.8, pose: ST({ aR: { h: [-17, 147], z: -6, k: [-4, 174], kz: 17 }, aL: { h: [-2, 178], z: 15, kp: [25, 165], kpz: -30 } }) },
    ],
  },
  {
    id: 'hipFlexorStretch', name: 'Hüftbeuger-Dehnung', equip: 'none', level: 1,
    muscles: ['Hüftbeuger', 'vordere Oberschenkel'], phases: ['cooldown'], stress: ['knee'], sides: true, hold: true,
    tips: ['Kniestand, ein Fuß vorn aufgestellt', 'Hüfte langsam nach vorn schieben', 'Oberkörper aufrecht, Po anspannen', 'Nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 7000, hot: ['th.L'],
    keys: [
      { t: 0, pose: { hip: [-4, 46], torso: 2, aL: { h: [32, 54] }, aR: { h: [34, 54] }, lR: { f: [40, 7] }, lL: { f: [-55, 7], ft: 180 } } },
      { t: 0.25, pose: { hip: [4, 44], torso: -2, aL: { h: [35, 54] }, aR: { h: [37, 54] }, lR: { f: [40, 7] }, lL: { f: [-55, 7], ft: 180 } } },
      { t: 0.8, pose: { hip: [8, 42], torso: -4, aL: { h: [37, 53] }, aR: { h: [39, 53] }, lR: { f: [40, 7] }, lL: { f: [-55, 7], ft: 180 } } },
    ],
  },
  {
    id: 'shoulderStretch', name: 'Schulter-Dehnung', equip: 'none', level: 1,
    muscles: ['hintere Schultern'], phases: ['cooldown'], stress: [], sides: true, hold: true, hot: ['shd.R', 'ua.R'],
    tips: ['Einen Arm gestreckt auf Schulterhöhe quer vor die Brust führen', 'Andere Hand drückt am Ellbogen den Arm zur Brust', 'Schulter bleibt unten', 'Nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 7000, yaw: 55,
    keys: [
      { t: 0, pose: ST({ aR: { h: [6, 91], kp: [20, 120], kpz: 30 }, aL: { h: [2, 91], kp: [20, 110], kpz: -40 } }) },
      { t: 0.25, pose: ST({ aR: { h: [16, 141], z: -34, kp: [30, 150], kpz: 0 }, aL: { h: [13, 140], z: -9, kp: [18, 115], kpz: -40 } }) },
      { t: 0.8, pose: ST({ aR: { h: [12, 141], z: -38, kp: [30, 150], kpz: 0 }, aL: { h: [11, 140], z: -10, kp: [18, 115], kpz: -40 } }) },
    ],
  },
  {
    id: 'seatedHamstring', name: 'Sitzende Vorbeuge', equip: 'none', level: 1,
    muscles: ['hintere Oberschenkel', 'unterer Rücken'], phases: ['cooldown'], stress: ['back'], hold: true,
    tips: ['Im Sitzen Beine lang nach vorn', 'Mit geradem Rücken nach vorn beugen', 'Hände zu den Schienbeinen oder Füßen', 'Knie dürfen leicht gebeugt sein'],
    view: 'side', cycle: 7000, box: { x0: -70 },
    keys: [
      { t: 0, pose: { hip: [0, 12], torso: 2, cb: 0, head: 0, aL: { h: [30, 22] }, aR: { h: [32, 22] }, lL: { f: [86, 9], ft: 80 }, lR: { f: [88, 9], ft: 80 } } },
      { t: 0.25, pose: { hip: [0, 12], torso: 36, cb: 20, head: -10, aL: { h: [68, 16] }, aR: { h: [70, 16] }, lL: { f: [86, 9], ft: 80 }, lR: { f: [88, 9], ft: 80 } } },
      { t: 0.8, pose: { hip: [0, 12], torso: 46, cb: 22, head: -10, aL: { h: [78, 14] }, aR: { h: [80, 14] }, lL: { f: [86, 9], ft: 80 }, lR: { f: [88, 9], ft: 80 } } },
    ],
  },
  {
    id: 'lyingTwist', name: 'Liegende Drehung', equip: 'none', level: 1,
    muscles: ['unterer Rücken', 'Hüfte'], phases: ['cooldown'], stress: ['back'], sides: true, hold: true,
    tips: ['Rückenlage, Arme seitlich ausbreiten', 'Angewinkelte Knie zu einer Seite sinken lassen', 'Schultern bleiben am Boden', 'Nach der Hälfte Seite wechseln'],
    view: 'side', cycle: 7000, box: { x0: -100 }, yaw: 60,
    keys: [
      { t: 0, pose: SUP({ aL: { h: [-55, 6], z: -74 }, aR: { h: [-55, 6], z: 74 }, lL: { f: [24, 8], z: -10, kp: [26, 70], kpz: -12 }, lR: { f: [26, 8], z: 10, kp: [26, 70], kpz: 12 } }) },
      { t: 0.25, pose: SUP({ aL: { h: [-55, 6], z: -74 }, aR: { h: [-55, 6], z: 74 }, lL: { f: [24, 10], z: 24, kp: [28, 20], kpz: 36 }, lR: { f: [26, 7], z: 38, kp: [26, 8], kpz: 48 } }) },
      { t: 0.8, pose: SUP({ aL: { h: [-55, 6], z: -74 }, aR: { h: [-55, 6], z: 74 }, lL: { f: [24, 9], z: 26, kp: [28, 17], kpz: 40 }, lR: { f: [26, 6], z: 40, kp: [26, 7], kpz: 50 } }) },
    ],
  },
  // ---------- Widerstandsband ----------
  {
    id: 'bandRow', name: 'Rudern mit Band', equip: 'band', level: 1,
    muscles: ['Rücken', 'Bizeps'], phases: ['main'], stress: [],
    tips: ['Band auf Brusthöhe fest verankern (z. B. Türanker)', 'Ellbogen eng nach hinten ziehen', 'Schulterblätter zusammen', 'Langsam nachgeben'],
    view: 'side', cycle: 2400, band: [112, 128],
    keys: two(ST({ aL: { h: [48, 128] }, aR: { h: [50, 128] } }), ST({ aL: { h: [8, 122] }, aR: { h: [10, 122] } })),
  },
  {
    id: 'bandPullApart', name: 'Band auseinanderziehen', equip: 'band', level: 1,
    muscles: ['hintere Schultern', 'oberer Rücken'], phases: ['main', 'warmup'], stress: [],
    tips: ['Band schulterbreit vor der Brust greifen', 'Arme gestreckt zur Seite ziehen', 'Schulterblätter zusammen', 'Kontrolliert zurück'],
    view: 'front', cycle: 2200, band: 'hands', yaw: 50,
    keys: two(FS({ aL: { h: [-16, 140], z: 50 }, aR: { h: [16, 140], z: 50 } }), FS({ aL: { h: [-70, 142], z: 12 }, aR: { h: [70, 142], z: 12 } })),
  },
  {
    id: 'bandCurl', name: 'Bizeps-Curls mit Band', equip: 'band', level: 1,
    muscles: ['Bizeps'], phases: ['main'], stress: [],
    tips: ['Mit beiden Füßen auf das Band stellen', 'Ellbogen bleiben am Körper', 'Hände zur Schulter ziehen', 'Langsam ablassen'],
    view: 'side', cycle: 2400, band: 'feet',
    keys: two(ST({ aL: { h: [6, 92] }, aR: { h: [9, 92] } }), ST({ aL: { h: [13, 140] }, aR: { h: [16, 140] } })),
  },
  {
    id: 'bandPress', name: 'Schulterdrücken mit Band', equip: 'band', level: 1,
    muscles: ['Schultern', 'Trizeps'], phases: ['main'], stress: ['shoulder'],
    tips: ['Auf das Band stellen, Enden auf Schulterhöhe', 'Nach oben drücken', 'Bauch fest, kein Hohlkreuz', 'Langsam zurück'],
    view: 'front', cycle: 2400, band: 'feet', box: { y0: -4 },
    keys: two(FS({ aL: { h: [-36, 158] }, aR: { h: [36, 158] } }), FS({ aL: { h: [-24, 206] }, aR: { h: [24, 206] } })),
  },
];

// Kategorien für den Planer
export const CATS2 = {
  inclinePushup: ['push'], declinePushup: ['push'], diamondPushup: ['push'], widePushup: ['push'], pikePushup: ['push'], chairDip: ['push'],
  floorPress: ['push'], floorFly: ['push'], lateralRaise: ['push'], frontRaise: ['push'], overheadTricep: ['push'], kickback: ['push'], bandPress: ['push'],
  reverseSnowAngel: ['pull'], tableRow: ['pull'], chinup: ['pull'], negativePullup: ['pull'], hammerCurl: ['pull'], reverseFly: ['pull'],
  bandRow: ['pull'], bandPullApart: ['pull'], bandCurl: ['pull'],
  gobletSquat: ['legs'], dbRdl: ['legs', 'pull'], dbLunge: ['legs'], sumoSquat: ['legs'], reverseLunge: ['legs'], sideLunge: ['legs'],
  wallSit: ['legs'], stepUp: ['legs'], bulgarianSplitSquat: ['legs'], donkeyKick: ['legs'], fireHydrant: ['legs'],
  jumpSquat: ['legs', 'cardio'],
  hangingKneeRaise: ['core'], bicycleCrunch: ['core'], russianTwist: ['core'], flutterKicks: ['core'], deadBug: ['core'],
  hollowHold: ['core'], reverseCrunch: ['core'], plankShoulderTaps: ['core'],
  burpee: ['cardio'], skaters: ['cardio'], buttKicks: ['cardio'], plankJacks: ['cardio', 'core'], shadowBoxing: ['cardio'],
};
