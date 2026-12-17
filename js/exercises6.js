// HomeForm – mehr Cardio (8): 5 leise ohne Sprung, 3 mit Sprüngen. Gleiches Format wie exercises.js.

const ST = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [2, 91] }, aR: { h: [6, 91] }, lL: { f: [-3, 7] }, lR: { f: [3, 7] }, ...o });
const FS = (o = {}) => ({ hip: [0, 93], torso: 0, aL: { h: [-27, 92] }, aR: { h: [27, 92] }, lL: { f: [-11, 7] }, lR: { f: [11, 7] }, ...o });
const quarter = (a, b, c, d) => [{ t: 0, pose: a }, { t: 0.25, pose: b }, { t: 0.5, pose: c }, { t: 0.75, pose: d }];

// Deckung: Fäuste vor dem Kinn, Ellbogen unten
const GUARD_L = { h: [20, 138], z: -10, kp: [6, 110], kpz: -22 };
const GUARD_R = { h: [20, 138], z: 10, kp: [6, 110], kpz: 22 };
const PUNCH_L = { h: [55, 140], z: -4 };
const PUNCH_R = { h: [55, 140], z: 4 };
const KNEE = { f: [16, 52], ft: -30 };

export const EXERCISES6 = [
  {
    id: 'boxKnee', name: 'Boxen mit Knieheben', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'Schultern', 'Hüftbeuger'], phases: ['main'], stress: [],
    tips: ['Leicht in die Knie, Fäuste vor dem Kinn', 'Mit rechts nach vorn boxen und dabei das linke Knie heben', 'Dann die Seite wechseln, Bauch fest', 'Zügiger Rhythmus, ohne Sprung'],
    view: 'side', cycle: 1600, yaw: 35,
    keys: quarter(
      ST({ hip: [0, 91], aL: GUARD_L, aR: PUNCH_R, lL: KNEE, lR: { f: [2, 7] } }),
      ST({ hip: [0, 90], aL: GUARD_L, aR: GUARD_R, lL: { f: [-2, 7] }, lR: { f: [2, 7] } }),
      ST({ hip: [0, 91], aL: PUNCH_L, aR: GUARD_R, lL: { f: [-2, 7] }, lR: KNEE }),
      ST({ hip: [0, 90], aL: GUARD_L, aR: GUARD_R, lL: { f: [-2, 7] }, lR: { f: [2, 7] } }),
    ),
  },
  {
    id: 'uppercuts', name: 'Speed-Boxen (Uppercuts)', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'Schultern', 'Bizeps'], phases: ['main'], stress: [],
    tips: ['Leicht in die Knie, Fäuste vor dem Kinn', 'Abwechselnd schnell von unten nach oben schlagen', 'Die Hüfte dreht bei jedem Schlag ein wenig mit', 'So schnell wie möglich, ohne Sprung'],
    view: 'side', cycle: 900, yaw: 30,
    keys: quarter(
      ST({ hip: [-4, 88], torso: 6, aL: GUARD_L, aR: { h: [30, 160], z: 4, kp: [26, 118], kpz: 18 }, lL: { f: [-6, 7] }, lR: { f: [6, 7] } }),
      ST({ hip: [-4, 86], torso: 6, aL: GUARD_L, aR: GUARD_R, lL: { f: [-6, 7] }, lR: { f: [6, 7] } }),
      ST({ hip: [-4, 88], torso: 6, aL: { h: [30, 160], z: -4, kp: [26, 118], kpz: -18 }, aR: GUARD_R, lL: { f: [-6, 7] }, lR: { f: [6, 7] } }),
      ST({ hip: [-4, 86], torso: 6, aL: GUARD_L, aR: GUARD_R, lL: { f: [-6, 7] }, lR: { f: [6, 7] } }),
    ),
  },
  {
    id: 'powerMarch', name: 'Power-Marsch', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'Schultern', 'Hüftbeuger'], phases: ['main'], stress: [],
    tips: ['Kräftig auf der Stelle marschieren, Knie auf Hüfthöhe', 'Bei jedem Schritt einen Arm gestreckt über den Kopf stoßen', 'Arm und Knie gegengleich: rechter Arm, linkes Knie', 'Hohes Tempo, aufrecht bleiben'],
    view: 'side', cycle: 1300, yaw: 40,
    keys: quarter(
      ST({ aL: { h: [16, 150], z: -18, kp: [4, 112], kpz: -26 }, aR: { h: [4, 200], z: 16, str: true }, lL: { f: [18, 48], ft: -20 }, lR: { f: [2, 7] } }),
      ST({ hip: [0, 92], aL: { h: [16, 150], z: -18, kp: [4, 112], kpz: -26 }, aR: { h: [16, 150], z: 18, kp: [4, 112], kpz: 26 }, lL: { f: [-2, 7] }, lR: { f: [2, 7] } }),
      ST({ aL: { h: [4, 200], z: -16, str: true }, aR: { h: [16, 150], z: 18, kp: [4, 112], kpz: 26 }, lL: { f: [-2, 7] }, lR: { f: [18, 48], ft: -20 } }),
      ST({ hip: [0, 92], aL: { h: [16, 150], z: -18, kp: [4, 112], kpz: -26 }, aR: { h: [16, 150], z: 18, kp: [4, 112], kpz: 26 }, lL: { f: [-2, 7] }, lR: { f: [2, 7] } }),
    ),
  },
  {
    id: 'skaterStep', name: 'Skater-Schritte ohne Sprung', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'Po', 'Beine'], phases: ['main'], stress: ['knee'],
    tips: ['Ein Bein schräg hinter das andere setzen, wie ein Eisschnellläufer', 'Das Standbein beugt sich, Oberkörper leicht nach vorn', 'Arme schwingen zur Seite des Standbeins', 'Zügig die Seite wechseln, ohne Sprung'],
    view: 'front', cycle: 1800, yaw: 60, box: { y0: -4 },
    keys: quarter(
      FS({ hip: [-14, 84], torso: -4, aL: { h: [-52, 104], z: 18 }, aR: { h: [-14, 110], z: 34 }, lL: { f: [-18, 7], kp: [-16, 50], kpz: 40 }, lR: { f: [-30, 9], z: -34, kp: [-14, 46], kpz: 30 } }),
      FS({ hip: [0, 91], aL: { h: [-24, 94], z: 8 }, aR: { h: [24, 94], z: 8 }, lL: { f: [-11, 7], kp: [-10, 50], kpz: 40 }, lR: { f: [11, 7], kp: [10, 50], kpz: 40 } }),
      FS({ hip: [14, 84], torso: 4, aL: { h: [14, 110], z: 34 }, aR: { h: [52, 104], z: 18 }, lL: { f: [30, 9], z: -34, kp: [14, 46], kpz: 30 }, lR: { f: [18, 7], kp: [16, 50], kpz: 40 } }),
      FS({ hip: [0, 91], aL: { h: [-24, 94], z: 8 }, aR: { h: [24, 94], z: 8 }, lL: { f: [-11, 7], kp: [-10, 50], kpz: 40 }, lR: { f: [11, 7], kp: [10, 50], kpz: 40 } }),
    ),
  },
  {
    id: 'sideKneeElbow', name: 'Seitliches Knie zum Ellbogen', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'seitlicher Bauch', 'Hüfte'], phases: ['main'], stress: [],
    tips: ['Hände an den Kopf, Ellbogen weit zur Seite', 'Knie seitlich hochziehen und den Ellbogen derselben Seite nach unten holen', 'Die Rumpfseite zieht sich dabei zusammen', 'Zügig die Seite wechseln'],
    view: 'front', cycle: 1600, box: { y0: -4 },
    keys: quarter(
      FS({ hip: [-4, 92], torso: 14, aL: { h: [-12, 166], z: 4, kp: [-48, 168], kpz: 0 }, aR: { h: [10, 168], z: 4, kp: [34, 128], kpz: 0 }, lL: { f: [-12, 7], kp: [-12, 50], kpz: 40 }, lR: { f: [46, 50], kp: [52, 84], kpz: 6 } }),
      FS({ aL: { h: [-12, 168], z: 4, kp: [-48, 168], kpz: 0 }, aR: { h: [12, 168], z: 4, kp: [48, 168], kpz: 0 }, lL: { f: [-11, 7], kp: [-11, 50], kpz: 40 }, lR: { f: [11, 7], kp: [11, 50], kpz: 40 } }),
      FS({ hip: [4, 92], torso: -14, aL: { h: [-10, 168], z: 4, kp: [-34, 128], kpz: 0 }, aR: { h: [12, 166], z: 4, kp: [48, 168], kpz: 0 }, lL: { f: [-46, 50], kp: [-52, 84], kpz: 6 }, lR: { f: [12, 7], kp: [12, 50], kpz: 40 } }),
      FS({ aL: { h: [-12, 168], z: 4, kp: [-48, 168], kpz: 0 }, aR: { h: [12, 168], z: 4, kp: [48, 168], kpz: 0 }, lL: { f: [-11, 7], kp: [-11, 50], kpz: 40 }, lR: { f: [11, 7], kp: [11, 50], kpz: 40 } }),
    ),
  },
  {
    id: 'sprintPlace', name: 'Sprint auf der Stelle', equip: 'none', level: 2,
    muscles: ['Ausdauer', 'Beine', 'Hüftbeuger'], phases: ['main'], stress: ['knee'],
    tips: ['Oberkörper leicht nach vorn, auf den Fußballen', 'So schnell wie möglich laufen, Knie kräftig nach vorn', 'Arme im rechten Winkel kräftig mitschwingen', 'Volles Tempo, kurze Bodenkontakte'],
    view: 'side', cycle: 560,
    keys: [
      { t: 0, pose: { hip: [0, 97], torso: 12, head: -10, aL: { h: [-18, 108], kp: [-16, 128] }, aR: { h: [38, 140], kp: [6, 118] }, lL: { f: [22, 52], ft: -40 }, lR: { f: [-8, 16], ft: -55 } } },
      { t: 0.5, pose: { hip: [0, 97], torso: 12, head: -10, aR: { h: [-18, 108], kp: [-16, 128] }, aL: { h: [38, 140], kp: [6, 118] }, lR: { f: [22, 52], ft: -40 }, lL: { f: [-8, 16], ft: -55 } } },
    ],
  },
  {
    id: 'skipping', name: 'Hopserlauf auf der Stelle', equip: 'none', level: 1,
    muscles: ['Ausdauer', 'Waden', 'Hüftbeuger'], phases: ['main'], stress: ['knee'],
    tips: ['Kleiner Hüpfer auf einem Fuß, das andere Knie geht hoch', 'Der Arm gegenüber dem Knie schwingt nach oben', 'Leicht und federnd auf den Fußballen landen', 'Locker im Wechsel, wie Hopserlauf aus der Kindheit'],
    view: 'side', cycle: 1200,
    keys: quarter(
      { hip: [0, 102], torso: 2, aL: { h: [-14, 100] }, aR: { h: [26, 178], kp: [20, 140] }, lL: { f: [18, 58], ft: -30 }, lR: { f: [2, 16], ft: -55 } },
      { hip: [0, 91], torso: 2, aL: { h: [4, 104] }, aR: { h: [12, 120] }, lL: { f: [6, 20], ft: -30 }, lR: { f: [2, 7] } },
      { hip: [0, 102], torso: 2, aR: { h: [-14, 100] }, aL: { h: [26, 178], kp: [20, 140] }, lR: { f: [18, 58], ft: -30 }, lL: { f: [-2, 16], ft: -55 } },
      { hip: [0, 91], torso: 2, aR: { h: [4, 104] }, aL: { h: [12, 120] }, lR: { f: [6, 20], ft: -30 }, lL: { f: [-2, 7] } },
    ),
  },
  {
    id: 'starJump', name: 'Sternsprung', equip: 'none', level: 2,
    muscles: ['Ausdauer', 'Beine', 'Schultern'], phases: ['main'], stress: ['knee'],
    tips: ['Halbe Hocke, Arme vor dem Körper', 'Explosiv hochspringen und Arme und Beine weit zum Stern öffnen', 'Beine vor der Landung wieder schließen', 'Weich in der Hocke landen und gleich weiter'],
    view: 'front', cycle: 1700, box: { y0: -4, h: 236 },
    keys: [
      { t: 0, pose: FS({ hip: [0, 64], aL: { h: [-10, 76], z: 30 }, aR: { h: [10, 76], z: 30 }, lL: { f: [-14, 7], kp: [-16, 50], kpz: 50 }, lR: { f: [14, 7], kp: [16, 50], kpz: 50 } }) },
      { t: 0.22, pose: FS({ hip: [0, 100], aL: { h: [-40, 170], z: 10 }, aR: { h: [40, 170], z: 10 }, lL: { f: [-16, 15], ft: -50 }, lR: { f: [16, 15], ft: -50 } }) },
      { t: 0.38, pose: FS({ hip: [0, 118], aL: { h: [-74, 196], str: true }, aR: { h: [74, 196], str: true }, lL: { f: [-44, 38], ft: -40 }, lR: { f: [44, 38], ft: -40 } }) },
      { t: 0.58, pose: FS({ hip: [0, 94], aL: { h: [-46, 130], z: 8 }, aR: { h: [46, 130], z: 8 }, lL: { f: [-14, 9], ft: -30 }, lR: { f: [14, 9], ft: -30 } }) },
      { t: 0.78, pose: FS({ hip: [0, 64], aL: { h: [-10, 76], z: 30 }, aR: { h: [10, 76], z: 30 }, lL: { f: [-14, 7], kp: [-16, 50], kpz: 50 }, lR: { f: [14, 7], kp: [16, 50], kpz: 50 } }) },
    ],
  },
];

export const CATS6 = Object.fromEntries(EXERCISES6.map((e) => [e.id, ['cardio']]));
CATS6.sideKneeElbow = ['cardio', 'core'];
// mit Sprüngen (laut)
for (const e of EXERCISES6) if (['sprintPlace', 'skipping', 'starJump'].includes(e.id)) e.loud = true;
