// HomeForm – mehr Abwechslung beim Aufwärmen (15) und Dehnen (15)
// Gleiches Format wie exercises.js. Aufwärmen: 30 s, Dehnen: gehalten (hold), 40 s bzw. 60 s mit Seitenwechsel.

import { armSwingKeys, ytwKeys } from './motion.js';

const ST = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [2, 91] }, aR: { h: [6, 91] }, lL: { f: [-3, 7] }, lR: { f: [3, 7] }, ...o });
const FS = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [-27, 92] }, aR: { h: [27, 92] }, lL: { f: [-11, 7] }, lR: { f: [11, 7] }, ...o });
// Rückenlage (Kopf links), Beine aufgestellt
const SUP = (o = {}) => ({ hip: [-3, 13], torso: -92, head: 6, aL: { h: [8, 5] }, aR: { h: [10, 5] }, lL: { f: [36, 8], ft: -5 }, lR: { f: [39, 8], ft: -5 }, ...o });
// Vierfüßlerstand
const QUAD = (o = {}) => ({ hip: [-10, 50], torso: 79, aL: { h: [41, 4] }, aR: { h: [41, 4] }, lL: { f: [-53, 7], ft: 180 }, lR: { f: [-53, 7], ft: 180 }, ...o });
// Sitzen, Beine lang
const SIT = (o = {}) => ({ hip: [0, 12], torso: 2, aL: { h: [-12, 4], z: -22 }, aR: { h: [-12, 4], z: 22 }, lL: { f: [86, 9], ft: 80 }, lR: { f: [88, 9], ft: 80 }, ...o });
const HH = { aL: { hh: [40, 6, 4] }, aR: { hh: [40, 6, 4] } };
const HIPS_L = { aL: { h: [-4, 96], z: -24, kp: [-12, 112], kpz: -50 } };
const HIPS_R = { aR: { h: [-4, 96], z: 24, kp: [-12, 112], kpz: 50 } };
const two = (a, b) => [{ t: 0, pose: a }, { t: 0.5, pose: b }];
// Dehnung: Ausgang → hineingehen → tiefer halten
const hold3 = (a, b, c) => [{ t: 0, pose: a }, { t: 0.25, pose: b }, { t: 0.8, pose: c }];

export const EXERCISES5 = [
  // =================== Aufwärmen ===================
  {
    id: 'legSwingFront', name: 'Beinpendel vor und zurück', equip: 'none', level: 1,
    muscles: ['Hüfte', 'hintere Oberschenkel', 'Hüftbeuger'], phases: ['warmup'], stress: [], sides: true,
    tips: ['Seitlich zur Wand stellen oder Arme zur Seite strecken', 'Ein Bein locker nach vorn und hinten schwingen', 'Oberkörper bleibt aufrecht, Schwung kommt aus der Hüfte', 'Langsam größer werden, nach der Hälfte Bein wechseln'],
    view: 'side', cycle: 1600, yaw: 20,
    keys: two(
      ST({ torso: -4, aL: { h: [2, 138], z: -64 }, aR: { h: [2, 138], z: 64 }, lR: { f: [54, 30], ft: 10 } }),
      ST({ torso: 6, aL: { h: [2, 138], z: -64 }, aR: { h: [2, 138], z: 64 }, lR: { f: [-36, 17], ft: -50 } }),
    ),
  },
  {
    id: 'legSwingSide', name: 'Beinpendel seitlich', equip: 'none', level: 1,
    muscles: ['Hüfte', 'Innenschenkel', 'seitlicher Po'], phases: ['warmup'], stress: [], sides: true,
    tips: ['Arme zur Seite strecken oder an einer Wand festhalten', 'Ein Bein seitlich nach außen schwingen', 'Dann vor dem Standbein vorbei zur anderen Seite', 'Hüfte zeigt nach vorn, nach der Hälfte Bein wechseln'],
    view: 'front', cycle: 1600, box: { y0: -4 },
    keys: [
      { t: 0, pose: FS({ hip: [-4, 93], torso: -6, aL: { h: [-80, 134], str: true }, aR: { h: [80, 134], str: true }, lL: { f: [-11, 7] }, lR: { f: [53, 21], kp: [30, 56], kpz: 40 } }) },
      { t: 0.25, pose: FS({ hip: [-3, 93], torso: -1, aL: { h: [-80, 134], str: true }, aR: { h: [80, 134], str: true }, lL: { f: [-11, 7] }, lR: { f: [7, 6], kp: [8, 50], kpz: 40 } }) },
      { t: 0.5, pose: FS({ hip: [-2, 93], torso: 4, aL: { h: [-80, 134], str: true }, aR: { h: [80, 134], str: true }, lL: { f: [-11, 7] }, lR: { f: [-22, 12], z: 12, kp: [-8, 56], kpz: 40 } }) },
      { t: 0.75, pose: FS({ hip: [-3, 93], torso: -1, aL: { h: [-80, 134], str: true }, aR: { h: [80, 134], str: true }, lL: { f: [-11, 7] }, lR: { f: [7, 6], kp: [8, 50], kpz: 40 } }) },
    ],
  },
  {
    id: 'armSwings', name: 'Arme öffnen und kreuzen', equip: 'none', level: 1,
    muscles: ['Brust', 'Schultern', 'oberer Rücken'], phases: ['warmup'], stress: [],
    tips: ['Locker stehen, Knie leicht gebeugt', 'Gestreckte Arme auf Schulterhöhe weit zur Seite öffnen, Brust raus', 'Dann vor der Brust überkreuzen wie eine Umarmung, einmal rechts oben, einmal links oben', 'Schwungvoll, aber ohne Ruck'],
    view: 'front', cycle: 2800, ease: 'linear', box: { y0: -4 }, yaw: 65,
    // offen → gekreuzt (rechter Arm oben) → offen → gekreuzt (linker Arm oben); Arme bleiben gestreckt
    keys: armSwingKeys(),
  },
  {
    id: 'sideReach', name: 'Seitliches Strecken', equip: 'none', level: 1,
    muscles: ['seitlicher Bauch', 'Rücken', 'Schultern'], phases: ['warmup'], stress: [],
    tips: ['Hüftbreit stehen, eine Hand an der Hüfte', 'Den anderen Arm über den Kopf zur Seite strecken', 'Rumpfseite lang machen, nicht nach vorn kippen', 'Ruhig im Wechsel links und rechts'],
    view: 'front', cycle: 5200, box: { y0: -4 },
    keys: [
      { t: 0, pose: FS({ aL: { h: [-24, 94], z: 4, kp: [-44, 112], kpz: 0 }, aR: { h: [24, 94], z: 4, kp: [44, 112], kpz: 0 } }) },
      { t: 0.25, pose: FS({ torso: 20, head: 6, aL: { h: [40, 192], z: 4 }, aR: { h: [24, 94], z: 4, kp: [44, 112], kpz: 0 } }) },
      { t: 0.5, pose: FS({ aL: { h: [-24, 94], z: 4, kp: [-44, 112], kpz: 0 }, aR: { h: [24, 94], z: 4, kp: [44, 112], kpz: 0 } }) },
      { t: 0.75, pose: FS({ torso: -20, head: -6, aR: { h: [-40, 192], z: 4 }, aL: { h: [-24, 94], z: 4, kp: [-44, 112], kpz: 0 } }) },
    ],
  },
  {
    id: 'lungeTwist', name: 'Ausfallschritt mit Drehung', equip: 'none', level: 1,
    muscles: ['Beine', 'Po', 'seitlicher Bauch'], phases: ['warmup'], stress: ['knee'], sides: true,
    tips: ['Schrittstellung, Hände locker am Hinterkopf', 'In den Ausfallschritt sinken, das hintere Knie geht Richtung Boden', 'Unten den Oberkörper zum vorderen Bein drehen', 'Zurück zur Mitte und hoch; nach der Hälfte Bein wechseln'],
    view: 'side', cycle: 3000, yaw: 30,
    keys: two(
      { hip: [-2, 80], torso: 0, ...HH, lR: { f: [40, 7] }, lL: { f: [-48, 9], ft: -50 } },
      { hip: [-2, 54], torso: 2, tw: 42, ...HH, lR: { f: [40, 7] }, lL: { f: [-48, 9], ft: -50 } },
    ),
  },
  {
    id: 'hipHinge', name: 'Hüftbeuge', equip: 'none', level: 1,
    muscles: ['hintere Oberschenkel', 'Po', 'unterer Rücken'], phases: ['warmup'], stress: ['back'],
    tips: ['Hüftbreit stehen, Hände locker am Hinterkopf', 'Knie leicht beugen, Hüfte weit nach hinten schieben', 'Rücken bleibt gerade, bis du hinten an den Beinen ziehst', 'Mit dem Po nach vorn zurück in den Stand'],
    view: 'side', cycle: 2600,
    keys: two(
      ST({ ...HH }),
      ST({ hip: [-16, 87], torso: 68, head: -10, ...HH }),
    ),
  },
  {
    id: 'kneeHug', name: 'Knie zur Brust im Stand', equip: 'none', level: 1,
    muscles: ['Po', 'Hüfte', 'unterer Rücken'], phases: ['warmup'], stress: [],
    tips: ['Aufrecht stehen', 'Ein Knie hochziehen und mit beiden Händen kurz zur Brust drücken', 'Standbein ist fest, Oberkörper bleibt gerade', 'Abstellen und das andere Knie'],
    view: 'side', cycle: 2800, yaw: 25,
    keys: [
      { t: 0, pose: ST() },
      { t: 0.22, pose: ST({ hip: [0, 94], aL: { h: [36, 110], z: 2 }, aR: { h: [36, 110], z: 14 }, lR: { f: [24, 76], ft: -30, z: 8, kp: [44, 124], kpz: 8 } }) },
      { t: 0.5, pose: ST() },
      { t: 0.72, pose: ST({ hip: [0, 94], aL: { h: [36, 110], z: -14 }, aR: { h: [36, 110], z: -2 }, lL: { f: [24, 76], ft: -30, z: -8, kp: [44, 124], kpz: -8 } }) },
    ],
  },
  {
    id: 'catCow', name: 'Katze und Kuh', equip: 'none', level: 1,
    muscles: ['Rücken', 'unterer Rücken', 'Bauch'], phases: ['warmup'], stress: ['wrist'],
    tips: ['Vierfüßlerstand: Hände unter den Schultern, Knie unter der Hüfte', 'Ausatmen: Rücken rund machen, Kinn zur Brust', 'Einatmen: Bauch sinkt, Brust und Blick gehen nach vorn', 'Langsam und fließend im Atemrhythmus'],
    view: 'side', cycle: 4000, box: { x0: -115 },
    keys: two(
      QUAD({ hip: [-10, 53], torso: 70, cb: 42, head: -36 }),
      QUAD({ hip: [-10, 47], torso: 86, cb: -32, head: 36 }),
    ),
  },
  {
    id: 'march', name: 'Marschieren auf der Stelle', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'Hüftbeuger', 'Beine'], phases: ['warmup'], stress: [],
    tips: ['Aufrecht stehen', 'Knie abwechselnd bis etwa Hüfthöhe heben', 'Arme schwingen gegengleich mit', 'Leise und gleichmäßig, ohne zu springen'],
    view: 'side', cycle: 1400, yaw: 25,
    keys: [
      { t: 0, pose: ST({ aL: { h: [26, 108], kp: [6, 112] }, aR: { h: [-16, 96] }, lR: { f: [26, 50], ft: -10 } }) },
      { t: 0.25, pose: ST({ aL: { h: [6, 98] }, aR: { h: [6, 98] } }) },
      { t: 0.5, pose: ST({ aR: { h: [26, 108], kp: [6, 112] }, aL: { h: [-16, 96] }, lL: { f: [26, 50], ft: -10 } }) },
      { t: 0.75, pose: ST({ aL: { h: [6, 98] }, aR: { h: [6, 98] } }) },
    ],
  },
  {
    id: 'lateralShift', name: 'Seitlicher Ausfallschritt im Wechsel', equip: 'none', level: 1,
    muscles: ['Innenschenkel', 'Po', 'Beine'], phases: ['warmup'], stress: ['knee'],
    tips: ['Breiter Stand, Fußspitzen zeigen nach vorn', 'Gewicht auf ein Bein verlagern und dieses Knie beugen', 'Das andere Bein bleibt lang, Po geht nach hinten', 'Langsam über die Mitte zur anderen Seite'],
    view: 'front', cycle: 3200, box: { y0: -4 },
    keys: two(
      FS({ hip: [26, 66], torso: -4, aL: { h: [22, 98], z: 30, kp: [-6, 104], kpz: 10 }, aR: { h: [30, 98], z: 30, kp: [58, 104], kpz: 10 }, lL: { f: [-46, 7] }, lR: { f: [46, 7], kp: [46, 44], kpz: 60 } }),
      FS({ hip: [-26, 66], torso: 4, aL: { h: [-30, 98], z: 30, kp: [-58, 104], kpz: 10 }, aR: { h: [-22, 98], z: 30, kp: [6, 104], kpz: 10 }, lL: { f: [-46, 7], kp: [-46, 44], kpz: 60 }, lR: { f: [46, 7] } }),
    ),
  },
  {
    id: 'toeTouchKick', name: 'Fußspitzen-Kick', equip: 'none', level: 2,
    muscles: ['hintere Oberschenkel', 'Hüftbeuger', 'Schultern'], phases: ['warmup'], stress: [],
    tips: ['Aufrecht stehen, Arme nach vorn gestreckt', 'Ein gestrecktes Bein nach vorn hochschwingen', 'Die gegenüberliegende Hand tippt Richtung Fußspitze', 'Nur so hoch, wie es locker geht; abwechselnd'],
    view: 'side', cycle: 1800, yaw: 35,
    keys: [
      { t: 0, pose: ST({ aL: { h: [54, 132] }, aR: { h: [54, 132] } }) },
      { t: 0.25, pose: ST({ torso: 12, aL: { h: [70, 96], z: 6 }, aR: { h: [-10, 120] }, lR: { f: [74, 52], ft: 0, z: 6 } }) },
      { t: 0.5, pose: ST({ aL: { h: [54, 132] }, aR: { h: [54, 132] } }) },
      { t: 0.75, pose: ST({ torso: 12, aR: { h: [70, 96], z: -6 }, aL: { h: [-10, 120] }, lL: { f: [74, 52], ft: 0, z: -6 } }) },
    ],
  },
  {
    id: 'windmill', name: 'Windmühle', equip: 'none', level: 1,
    muscles: ['hintere Oberschenkel', 'Rücken', 'seitlicher Bauch'], phases: ['warmup'], stress: ['back'],
    tips: ['Breiter Stand, Arme seitlich gestreckt', 'Vorbeugen und mit einer Hand zum gegenüberliegenden Fuß', 'Der andere Arm zeigt dabei zur Decke', 'Hoch über die Mitte, dann die andere Seite'],
    view: 'side', cycle: 3000, yaw: 55,
    keys: [
      { t: 0, pose: ST({ aL: { h: [0, 138], z: -70 }, aR: { h: [0, 138], z: 70 }, lL: { f: [-3, 7], z: -30 }, lR: { f: [3, 7], z: 30 } }) },
      { t: 0.25, pose: ST({ hip: [-14, 88], torso: 72, tw: 40, head: -10, aR: { h: [26, 0], z: -40, str: true }, aL: { h: [-10, 200], z: 50, str: true }, lL: { f: [-3, 7], z: -30 }, lR: { f: [3, 7], z: 30 } }) },
      { t: 0.5, pose: ST({ aL: { h: [0, 138], z: -70 }, aR: { h: [0, 138], z: 70 }, lL: { f: [-3, 7], z: -30 }, lR: { f: [3, 7], z: 30 } }) },
      { t: 0.75, pose: ST({ hip: [-14, 88], torso: 72, tw: -40, head: -10, aL: { h: [26, 0], z: 40, str: true }, aR: { h: [-10, 200], z: -50, str: true }, lL: { f: [-3, 7], z: -30 }, lR: { f: [3, 7], z: 30 } }) },
    ],
  },
  {
    id: 'squatReach', name: 'Kniebeuge mit Strecken', equip: 'none', level: 1,
    muscles: ['Beine', 'Po', 'Schultern'], phases: ['warmup'], stress: ['knee'],
    tips: ['Hüftbreit stehen', 'In die Kniebeuge sinken, Arme gehen nach vorn', 'Beim Hochkommen die Arme weit über den Kopf strecken', 'Oben kurz auf die Zehenspitzen'],
    view: 'side', cycle: 3000,
    keys: [
      { t: 0, pose: ST({ hip: [-28, 54], torso: 40, aL: { h: [56, 98] }, aR: { h: [60, 98] } }) },
      { t: 0.5, pose: ST({ hip: [0, 97], aL: { h: [4, 202], z: -14 }, aR: { h: [6, 202], z: 14 }, lL: { f: [-3, 11], ft: -35 }, lR: { f: [3, 11], ft: -35 } }) },
    ],
  },
  {
    id: 'jogInPlace', name: 'Lockeres Laufen auf der Stelle', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'Waden', 'Beine'], phases: ['warmup'], stress: ['knee'],
    tips: ['Locker auf den Fußballen laufen', 'Knie nur leicht anheben', 'Arme angewinkelt mitschwingen', 'Leise auftreten'],
    view: 'side', cycle: 800, ease: 'linear', yaw: 25,
    keys: two(
      ST({ hip: [0, 94], torso: 4, aL: { h: [22, 112], kp: [-4, 112] }, aR: { h: [-6, 104], kp: [-14, 116] }, lR: { f: [0, 30], ft: -40 }, lL: { f: [-3, 9], ft: -20 } }),
      ST({ hip: [0, 94], torso: 4, aR: { h: [22, 112], kp: [-4, 112] }, aL: { h: [-6, 104], kp: [-14, 116] }, lL: { f: [0, 30], ft: -40 }, lR: { f: [3, 9], ft: -20 } }),
    ),
  },
  {
    id: 'reachUp', name: 'Strecken auf die Zehen', equip: 'none', level: 1,
    muscles: ['Waden', 'Schultern', 'Rücken'], phases: ['warmup'], stress: [],
    tips: ['Hüftbreit stehen', 'Arme über den Kopf strecken und dabei auf die Zehenspitzen gehen', 'Ganz lang machen, kurz halten', 'Langsam die Fersen absenken und die Arme lockern'],
    view: 'side', cycle: 2600,
    keys: two(
      ST({ aL: { h: [4, 0], z: -14, str: true }, aR: { h: [6, 0], z: 14, str: true } }),
      ST({ hip: [0, 100], aL: { h: [6, 300], z: -16, str: true }, aR: { h: [8, 300], z: 16, str: true }, lL: { f: [-3, 13], ft: -45 }, lR: { f: [3, 13], ft: -45 } }),
    ),
  },

  // =================== Dehnen ===================
  {
    id: 'figureFour', name: 'Liegende Figur-4-Dehnung', equip: 'none', level: 1,
    muscles: ['Po', 'Hüfte'], phases: ['cooldown'], stress: [], sides: true, hold: true,
    tips: ['Rückenlage, beide Füße aufgestellt', 'Den rechten Knöchel auf das linke Knie legen, das rechte Knie fällt nach außen: Die Beine bilden eine „4“', 'Mit beiden Händen hinter den linken Oberschenkel greifen und ihn zur Brust ziehen', 'Dehnung im rechten Po; Kopf und Schultern bleiben entspannt'],
    view: 'side', cycle: 7000, box: { x0: -100 }, yaw: 130,
    keys: hold3(
      // Ausgang: beide Füße aufgestellt → rechter Knöchel auf das linke Knie, rechtes Knie fällt nach außen
      // → linkes Bein zur Brust ziehen, Hände greifen hinter den linken Oberschenkel
      SUP({ lR: { f: [39, 8], ft: -5, kp: [30, 50], kpz: 12 } }),
      SUP({ lL: { f: [36, 8], ft: -5, z: -8 }, lR: { f: [14, 52], z: -2, ft: 20, kp: [30, 30], kpz: 48 } }),
      SUP({ head: 16, aL: { h: [-8, 34], z: -12 }, aR: { h: [-8, 34], z: 2 }, lL: { f: [27, 58], ft: 10, z: -8, kp: [-14, 70], kpz: -8 }, lR: { f: [-12, 60], z: -2, ft: 30, kp: [14, 40], kpz: 48 } }),
    ),
  },
  {
    id: 'butterfly', name: 'Schmetterling', equip: 'none', level: 1,
    muscles: ['Innenschenkel', 'Hüfte'], phases: ['cooldown'], stress: [], hold: true,
    tips: ['Aufrecht sitzen, Fußsohlen aneinander', 'Fersen nah zum Körper ziehen, Hände halten die Füße', 'Knie sinken locker nach außen Richtung Boden', 'Mit geradem Rücken etwas nach vorn lehnen'],
    view: 'side', cycle: 7000, yaw: 60, box: { x0: -80 },
    keys: hold3(
      SIT({ aL: { h: [30, 12], z: -4 }, aR: { h: [30, 12], z: 4 }, lL: { f: [30, 8], ft: 40, z: -3, kp: [24, 28], kpz: -40 }, lR: { f: [30, 8], ft: 40, z: 3, kp: [24, 28], kpz: 40 } }),
      SIT({ aL: { h: [30, 12], z: -4 }, aR: { h: [30, 12], z: 4 }, lL: { f: [30, 8], ft: 40, z: -3, kp: [22, 14], kpz: -60 }, lR: { f: [30, 8], ft: 40, z: 3, kp: [22, 14], kpz: 60 } }),
      SIT({ torso: 22, cb: 8, head: -6, aL: { h: [32, 10], z: -4 }, aR: { h: [32, 10], z: 4 }, lL: { f: [30, 8], ft: 40, z: -3, kp: [22, 12], kpz: -60 }, lR: { f: [30, 8], ft: 40, z: 3, kp: [22, 12], kpz: 60 } }),
    ),
  },
  {
    id: 'standingHamstring', name: 'Beinrückseite im Stand', equip: 'none', level: 1,
    muscles: ['hintere Oberschenkel', 'Waden'], phases: ['cooldown'], stress: ['back'], sides: true, hold: true, hot: ['th.R'],
    tips: ['Eine Ferse vor dem Körper aufsetzen, Zehen zeigen nach oben', 'Das hintere Knie beugen, Hände auf den Oberschenkel', 'Mit geradem Rücken die Hüfte nach hinten schieben', 'Ziehen hinten am vorderen Bein, nicht schmerzhaft'],
    view: 'side', cycle: 7000,
    keys: hold3(
      ST(),
      ST({ hip: [-10, 84], torso: 30, aL: { h: [20, 72] }, aR: { h: [22, 72] }, lR: { f: [36, 7], ft: 60 }, lL: { f: [-12, 7] } }),
      ST({ hip: [-16, 80], torso: 48, head: -6, aL: { h: [24, 62] }, aR: { h: [26, 62] }, lR: { f: [36, 7], ft: 60 }, lL: { f: [-12, 7] } }),
    ),
  },
  {
    id: 'calfStretch', name: 'Waden-Dehnung', equip: 'none', level: 1,
    muscles: ['Waden'], phases: ['cooldown'], stress: [], sides: true, hold: true, hot: ['sh.L'],
    tips: ['Großer Schritt nach vorn, Hände auf das vordere Knie', 'Das hintere Bein ist gestreckt, die Ferse bleibt am Boden', 'Gewicht nach vorn verlagern, bis die Wade zieht', 'Fußspitzen zeigen beide nach vorn'],
    view: 'side', cycle: 7000,
    keys: hold3(
      ST(),
      ST({ hip: [6, 84], torso: 10, aL: { h: [34, 64] }, aR: { h: [36, 64] }, lR: { f: [32, 7] }, lL: { f: [-52, 7], ft: 0 } }),
      ST({ hip: [12, 80], torso: 14, aL: { h: [38, 62] }, aR: { h: [40, 62] }, lR: { f: [32, 7] }, lL: { f: [-50, 7], ft: 0 } }),
    ),
  },
  {
    id: 'latStretch', name: 'Seitliche Rumpf-Dehnung', equip: 'none', level: 1,
    muscles: ['Rücken', 'seitlicher Bauch'], phases: ['cooldown'], stress: [], sides: true, hold: true,
    tips: ['Hüftbreit stehen, eine Hand an der Hüfte', 'Den anderen Arm über den Kopf strecken', 'Zur Seite neigen, bis es an der Rumpfseite zieht', 'Nicht nach vorn kippen, ruhig atmen'],
    view: 'front', cycle: 7000, box: { y0: -4 },
    keys: hold3(
      FS(),
      FS({ torso: -14, aR: { h: [-12, 196], z: 4 }, aL: { h: [-24, 94], z: 4, kp: [-44, 112], kpz: 0 } }),
      FS({ torso: -24, head: -6, aR: { h: [-36, 186], z: 4 }, aL: { h: [-24, 94], z: 4, kp: [-44, 112], kpz: 0 } }),
    ),
  },
  {
    id: 'neckStretch', name: 'Nacken-Dehnung', equip: 'none', level: 1,
    muscles: ['oberer Rücken', 'Schultern'], phases: ['cooldown'], stress: [], sides: true, hold: true,
    tips: ['Aufrecht stehen oder sitzen, Schultern locker', 'Den Kopf zur Seite neigen, Ohr Richtung Schulter', 'Die Hand derselben Seite liegt nur leicht auf dem Kopf', 'Die andere Schulter bewusst nach unten ziehen'],
    view: 'front', cycle: 7000, box: { y0: -4 },
    keys: hold3(
      FS(),
      FS({ head: -22, aL: { h: [-6, 174], z: 4, kp: [-34, 160], kpz: 0 }, aR: { h: [30, 84] } }),
      FS({ head: -32, aL: { h: [-10, 170], z: 4, kp: [-36, 156], kpz: 0 }, aR: { h: [32, 82] } }),
    ),
  },
  {
    id: 'threadNeedle', name: 'Nadel einfädeln', equip: 'none', level: 1,
    muscles: ['oberer Rücken', 'hintere Schultern'], phases: ['cooldown'], stress: ['knee'], sides: true, hold: true,
    tips: ['Vierfüßlerstand', 'Einen Arm unter dem anderen hindurch zur Seite schieben', 'Schulter und Kopfseite sinken zum Boden', 'Die andere Hand bleibt aufgestützt, Hüfte bleibt oben'],
    view: 'side', cycle: 7000, box: { x0: -115 }, yaw: 40,
    keys: hold3(
      QUAD(),
      QUAD({ torso: 88, tw: 30, head: 10, aR: { h: [36, 6], z: -24 } }),
      QUAD({ torso: 96, tw: 50, head: 16, aR: { h: [30, 4], z: -46 } }),
    ),
  },
  {
    id: 'happyBaby', name: 'Glückliches Baby', equip: 'none', level: 1,
    muscles: ['Hüfte', 'Innenschenkel', 'unterer Rücken'], phases: ['cooldown'], stress: [], hold: true,
    tips: ['Rückenlage, Knie zur Brust ziehen', 'Mit den Händen die Fußaußenseiten greifen', 'Knie sinken neben den Oberkörper, Fußsohlen zeigen zur Decke', 'Rücken bleibt lang am Boden'],
    view: 'side', cycle: 7000, box: { x0: -100 }, yaw: 50,
    keys: hold3(
      SUP(),
      SUP({ aL: { h: [-14, 54], z: -24 }, aR: { h: [-14, 54], z: 24 }, lL: { f: [-12, 58], ft: 90, z: -26, kp: [-22, 34], kpz: -40 }, lR: { f: [-12, 58], ft: 90, z: 26, kp: [-22, 34], kpz: 40 } }),
      SUP({ aL: { h: [-20, 52], z: -28 }, aR: { h: [-20, 52], z: 28 }, lL: { f: [-18, 56], ft: 90, z: -30, kp: [-30, 30], kpz: -46 }, lR: { f: [-18, 56], ft: 90, z: 30, kp: [-30, 30], kpz: 46 } }),
    ),
  },
  {
    id: 'kneeToChest', name: 'Knie zur Brust im Liegen', equip: 'none', level: 1,
    muscles: ['Po', 'unterer Rücken'], phases: ['cooldown'], stress: [], sides: true, hold: true,
    tips: ['Rückenlage, ein Bein lang am Boden', 'Das andere Knie mit beiden Händen zur Brust ziehen', 'Kopf und Schultern bleiben entspannt liegen', 'Ruhig atmen, nach der Hälfte Bein wechseln'],
    view: 'side', cycle: 7000, box: { x0: -100 }, yaw: 35,
    keys: hold3(
      SUP({ lL: { f: [83, 8], ft: 90 }, lR: { f: [83, 8], ft: 90 } }),
      SUP({ aL: { h: [4, 44], z: 2 }, aR: { h: [4, 44], z: 18 }, lL: { f: [83, 8], ft: 90 }, lR: { f: [2, 44], ft: 20, z: 10 } }),
      SUP({ aL: { h: [-4, 46], z: 2 }, aR: { h: [-4, 46], z: 18 }, lL: { f: [83, 8], ft: 90 }, lR: { f: [-6, 46], ft: 20, z: 10 } }),
    ),
  },
  {
    id: 'puppyPose', name: 'Welpenhaltung', equip: 'none', level: 1,
    muscles: ['Schultern', 'Rücken', 'Brust'], phases: ['cooldown'], stress: ['knee', 'shoulder'], hold: true,
    tips: ['Aus dem Vierfüßlerstand die Hände weit nach vorn laufen lassen', 'Hüfte bleibt über den Knien', 'Brust sinkt Richtung Boden, Stirn ablegen', 'Arme bleiben lang, Schultern weg von den Ohren'],
    view: 'side', cycle: 7000, box: { x0: -115 },
    keys: hold3(
      QUAD(),
      QUAD({ hip: [-10, 48], torso: 100, cb: 6, head: -10, aL: { h: [70, 4] }, aR: { h: [70, 4] } }),
      QUAD({ hip: [-10, 46], torso: 112, cb: 10, head: -14, aL: { h: [82, 4] }, aR: { h: [82, 4] } }),
    ),
  },
  {
    id: 'deepSquatHold', name: 'Tiefe Hocke', equip: 'none', level: 1,
    muscles: ['Hüfte', 'Innenschenkel', 'Waden'], phases: ['cooldown'], stress: ['knee'], hold: true,
    tips: ['Etwas breiter als hüftbreit stehen, Zehen leicht nach außen', 'Langsam ganz tief in die Hocke sinken, Fersen bleiben unten', 'Hände vor der Brust, Ellbogen drücken die Knie sanft nach außen', 'Rücken so gerade wie möglich'],
    view: 'side', cycle: 7000, yaw: 45,
    keys: hold3(
      ST({ lL: { f: [-3, 7], z: -18, fo: 30 }, lR: { f: [3, 7], z: 18, fo: 30 } }),
      ST({ hip: [-16, 48], torso: 30, aL: { h: [24, 92], z: -4, kp: [16, 72], kpz: -24 }, aR: { h: [24, 92], z: 4, kp: [16, 72], kpz: 24 }, lL: { f: [-3, 7], z: -18, fo: 30, kp: [30, 44], kpz: -46 }, lR: { f: [3, 7], z: 18, fo: 30, kp: [30, 44], kpz: 46 } }),
      ST({ hip: [-12, 34], torso: 28, aL: { h: [22, 80], z: -4, kp: [14, 62], kpz: -26 }, aR: { h: [22, 80], z: 4, kp: [14, 62], kpz: 26 }, lL: { f: [-3, 7], z: -18, fo: 30, kp: [30, 40], kpz: -50 }, lR: { f: [3, 7], z: 18, fo: 30, kp: [30, 40], kpz: 50 } }),
    ),
  },
  {
    id: 'wristStretch', name: 'Unterarm-Dehnung', equip: 'none', level: 1,
    muscles: ['Unterarme'], phases: ['cooldown'], stress: ['wrist'], sides: true, hold: true,
    tips: ['Einen Arm gestreckt nach vorn, Handfläche nach vorn, Finger zeigen nach unten', 'Mit der anderen Hand die Finger sanft zum Körper ziehen', 'Halten, dann Handfläche nach unten drehen und die Handoberseite dehnen', 'Nach der Hälfte Arm wechseln'],
    view: 'side', cycle: 7000, yaw: 15,
    keys: hold3(
      ST(),
      ST({ aR: { h: [56, 132], z: 10, str: true }, aL: { h: [50, 128], z: 6, kp: [20, 112], kpz: -30 } }),
      ST({ aR: { h: [58, 130], z: 10, str: true }, aL: { h: [48, 126], z: 6, kp: [20, 110], kpz: -30 } }),
    ),
  },
  {
    id: 'claspedFold', name: 'Vorbeuge mit verschränkten Händen', equip: 'none', level: 1,
    muscles: ['Brust', 'vordere Schultern', 'hintere Oberschenkel'], phases: ['cooldown'], stress: ['shoulder', 'back'], hold: true,
    tips: ['Hände hinter dem Rücken verschränken, Arme lang', 'Knie leicht gebeugt, mit geradem Rücken nach vorn beugen', 'Die verschränkten Hände Richtung Decke heben', 'Nur so weit, wie es in den Schultern angenehm zieht'],
    view: 'side', cycle: 7000,
    keys: hold3(
      ST({ aL: { h: [-24, 90], z: 2 }, aR: { h: [-24, 90], z: -2 } }),
      ST({ hip: [-10, 89], torso: 50, head: -8, aL: { h: [-30, 124], z: 2, str: true }, aR: { h: [-30, 124], z: -2, str: true } }),
      ST({ hip: [-14, 88], torso: 80, head: -10, aL: { h: [-14, 160], z: 2, str: true }, aR: { h: [-14, 160], z: -2, str: true } }),
    ),
  },
  {
    id: 'seatedTwist', name: 'Sitzende Drehung', equip: 'none', level: 1,
    muscles: ['unterer Rücken', 'seitlicher Bauch', 'Po'], phases: ['cooldown'], stress: ['back'], sides: true, hold: true,
    tips: ['Sitzen, ein Bein lang', 'Den anderen Fuß über das lange Bein stellen, Knie zeigt nach oben', 'Oberkörper zum aufgestellten Knie drehen, Ellbogen außen ans Knie', 'Die hintere Hand stützt hinter dem Po, Rücken bleibt lang'],
    view: 'side', cycle: 7000, yaw: 35, box: { x0: -80 },
    keys: hold3(
      SIT(),
      SIT({ tw: 30, aL: { h: [36, 46], z: 6 }, aR: { h: [-26, 4], z: 26 }, lR: { f: [36, 8], z: -10, ft: -5 } }),
      SIT({ tw: 50, head: 10, aL: { h: [34, 46], z: 10 }, aR: { h: [-30, 4], z: 20 }, lR: { f: [36, 8], z: -12, ft: -5 } }),
    ),
  },
  {
    id: 'downDog', name: 'Herabschauender Hund', equip: 'none', level: 1,
    muscles: ['hintere Oberschenkel', 'Waden', 'Schultern'], phases: ['cooldown'], stress: ['wrist', 'shoulder'], hold: true,
    tips: ['Aus dem Vierfüßlerstand die Knie anheben', 'Po nach oben hinten schieben, der Körper bildet ein umgedrehtes V', 'Arme und Rücken lang, Kopf zwischen den Armen', 'Fersen sinken Richtung Boden, Knie dürfen leicht gebeugt sein'],
    view: 'side', cycle: 7000, box: { x0: -110 },
    keys: hold3(
      QUAD({ aL: { h: [66, 4] }, aR: { h: [66, 4] }, lL: { f: [-34, 7], ft: 180 }, lR: { f: [-34, 7], ft: 180 } }),
      { hip: [4, 82], torso: 138, head: 0, aL: { h: [66, 3] }, aR: { h: [66, 3] }, lL: { f: [-28, 12], ft: 320 }, lR: { f: [-26, 12], ft: 320 } },
      { hip: [6, 86], torso: 140, head: 0, aL: { h: [70, 3] }, aR: { h: [70, 3] }, lL: { f: [-28, 8], ft: 340 }, lR: { f: [-26, 8], ft: 340 } },
    ),
  },
  // =================== Workout: Beine ===================
  {
    id: 'toeSquat', name: 'Kniebeuge auf Zehenspitzen', equip: 'none', level: 2,
    muscles: ['vordere Oberschenkel', 'Waden', 'Beine'], phases: ['main'], stress: ['knee'],
    tips: ['Auf die Zehenspitzen stellen, Fersen bleiben die ganze Zeit oben', 'Langsam in die Hocke, Knie schieben nach vorn', 'Oberkörper aufrecht, Arme nach vorn zum Ausbalancieren', 'Nur so tief, wie du das Gleichgewicht hältst'],
    view: 'side', cycle: 3000,
    keys: two(
      ST({ hip: [4.5, 104], aL: { h: [34, 120] }, aR: { h: [38, 120] }, lL: { f: [4.6, 17.9], ft: -58 }, lR: { f: [10.6, 17.9], ft: -58 } }),
      ST({ hip: [-8, 50], torso: 12, aL: { h: [42, 100] }, aR: { h: [46, 100] }, lL: { f: [6, 15], ft: -62 }, lR: { f: [12, 15], ft: -62 } }),
    ),
  },
  {
    id: 'squatCalfRaise', name: 'Kniebeuge mit Zehenstand', equip: 'none', level: 1,
    muscles: ['Beine', 'Po', 'Waden'], phases: ['main'], stress: ['knee'],
    tips: ['Füße schulterbreit, ganz normal in die Kniebeuge', 'Kräftig aufstehen und oben auf die Zehenspitzen drücken', 'Oben kurz halten, dann Fersen absenken', 'Rücken gerade, Gewicht unten auf den Fersen'],
    view: 'side', cycle: 3400,
    keys: [
      { t: 0, pose: ST({ torso: 4, aL: { h: [4, 92] }, aR: { h: [8, 92] } }) },
      { t: 0.35, pose: ST({ hip: [-28, 52], torso: 40, aL: { h: [56, 96] }, aR: { h: [60, 96] } }) },
      { t: 0.68, pose: ST({ torso: 2, aL: { h: [6, 92] }, aR: { h: [10, 92] } }) },
      { t: 0.82, pose: ST({ hip: [4.5, 104], aL: { h: [13, 98] }, aR: { h: [15, 98] }, lL: { f: [4.6, 17.9], ft: -58 }, lR: { f: [10.6, 17.9], ft: -58 } }) },
    ],
  },
  // =================== Workout: Ziehen ohne Geräte ===================
  {
    id: 'proneYTW', name: 'Y-T-W in Bauchlage', equip: 'none', level: 1,
    muscles: ['oberer Rücken', 'hintere Schultern'], phases: ['main'], stress: ['back', 'shoulder'],
    tips: ['Bauchlage, Brust leicht anheben, Blick zum Boden', 'Arme schräg nach vorn (Y), dann zur Seite (T), dann Ellbogen an die Rippen (W)', 'Jede Position kurz halten, Schulterblätter zusammenziehen', 'Arme bleiben die ganze Zeit in der Luft'],
    view: 'side', cycle: 6500, ease: 'linear', box: { x0: -105, w: 240 }, yaw: 55, top: true,
    keys: ytwKeys(),
  },
  {
    id: 'pronePulldown', name: 'Latzug in Bauchlage', equip: 'none', level: 1,
    muscles: ['Rücken', 'oberer Rücken', 'Bizeps'], phases: ['main'], stress: ['back'],
    tips: ['Bauchlage, Arme lang nach vorn, Brust leicht anheben', 'Ellbogen kräftig zu den Rippen ziehen, als würdest du eine Stange heranziehen', 'Schulterblätter nach hinten unten, kurz halten', 'Hände bleiben in der Luft, langsam wieder strecken'],
    view: 'side', cycle: 2800, box: { x0: -105, w: 240 }, yaw: 45, top: true,
    keys: two(
      { hip: [0, 13], torso: 88, cb: -8, head: 2, aL: { h: [104, 24], z: -31, kp: [14, 24], kpz: -50 }, aR: { h: [104, 24], z: 31, kp: [14, 24], kpz: 50 }, lL: { f: [-87, 10], ft: 195 }, lR: { f: [-87, 10], ft: 195 } },
      { hip: [0, 13], torso: 86, cb: -16, head: 4, aL: { h: [54, 28], z: -38, kp: [14, 26], kpz: -44 }, aR: { h: [54, 28], z: 38, kp: [14, 26], kpz: 44 }, lL: { f: [-87, 10], ft: 195 }, lR: { f: [-87, 10], ft: 195 } },
    ),
  },
  {
    id: 'elbowDrive', name: 'Ellbogen-Drücken in Rückenlage', equip: 'none', level: 1,
    muscles: ['oberer Rücken', 'hintere Schultern'], phases: ['main'], stress: [],
    tips: ['Rückenlage, Füße aufgestellt, Ellbogen neben den Rippen, Fäuste zur Decke', 'Ellbogen fest in den Boden drücken, bis sich der obere Rücken hebt', 'Schulterblätter zusammenziehen und kurz halten', 'Po bleibt am Boden, Nacken locker'],
    view: 'side', cycle: 3000, yaw: 35,
    keys: two(
      SUP({ aL: { h: [-31, 31], z: -34, k: [-31, 4], kz: -34 }, aR: { h: [-31, 31], z: 34, k: [-31, 4], kz: 34 } }),
      SUP({ torso: -86, cb: 10, head: -4, aL: { h: [-34, 31], z: -33, k: [-34, 4], kz: -33 }, aR: { h: [-34, 31], z: 33, k: [-34, 4], kz: 33 } }),
    ),
  },
  {
    id: 'towelRow', name: 'Handtuch-Rudern im Sitzen', equip: 'none', level: 1,
    muscles: ['Rücken', 'hintere Schultern', 'Bizeps'], phases: ['main'], stress: [],
    tips: ['Aufrecht sitzen, Handtuch etwas breiter als die Schultern greifen', 'Das Handtuch die ganze Zeit kräftig auseinanderziehen', 'So gespannt zur Brust rudern, Ellbogen nach hinten', 'Unter Spannung langsam wieder nach vorn'],
    view: 'side', cycle: 2800, yaw: 40, box: { x0: -80 }, band: 'hands', towel: true,
    keys: two(
      SIT({ aL: { h: [56, 62], z: -25, kp: [-10, 40], kpz: -60 }, aR: { h: [56, 62], z: 25, kp: [-10, 40], kpz: 60 } }),
      SIT({ torso: -3, aL: { h: [16, 49], z: -25, kp: [-40, 46], kpz: -52 }, aR: { h: [16, 49], z: 25, kp: [-40, 46], kpz: 52 } }),
    ),
  },
  {
    id: 'doorRow', name: 'Rudern am Türrahmen', equip: 'none', level: 1,
    muscles: ['Rücken', 'Bizeps'], phases: ['main'], stress: [],
    tips: ['Nur an einem stabilen Türrahmen, rutschfeste Schuhe oder barfuß', 'Rahmen mit beiden Händen greifen, Füße nah heran, nach hinten lehnen', 'Brust zum Rahmen ziehen, Körper bleibt gerade', 'Langsam zurück, je weiter du dich lehnst, desto schwerer'],
    view: 'side', cycle: 2800, yaw: 30, props: [{ u0: 23, u1: 31, v0: 0, v1: 204, w0: -5, w1: 5 }],
    keys: two(
      ST({ hip: [-17.8, 90.4], torso: -14, head: 8, aL: { h: [21, 118], z: -6, kp: [-40, 105], kpz: -40 }, aR: { h: [21, 125], z: 6, kp: [-40, 105], kpz: 40 }, lL: { f: [1, 7] }, lR: { f: [5, 7] } }),
      ST({ hip: [0, 92.8], torso: -2, head: 2, aL: { h: [21, 118], z: -6, kp: [-40, 105], kpz: -40 }, aR: { h: [21, 125], z: 6, kp: [-40, 105], kpz: 40 }, lL: { f: [1, 7] }, lR: { f: [5, 7] } }),
    ),
  },
];

// Aufwärmen und Dehnen haben keine Workout-Kategorie
export const CATS5 = Object.fromEntries(EXERCISES5.map((e) => [e.id, []]));
CATS5.toeSquat = ['legs'];
CATS5.squatCalfRaise = ['legs'];
for (const id of ['proneYTW', 'pronePulldown', 'elbowDrive', 'towelRow', 'doorRow']) CATS5[id] = ['pull'];
