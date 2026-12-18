// HomeForm – berechnete Bewegungen für Übungen, bei denen wenige Keyframes nicht reichen
// (Arme im Bogen, Hand-für-Hand-Laufen, Sprung). Ergebnis: viele Keyframes, Übung braucht ease: 'linear'.
const R = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
// weicher Übergang 0 → 1 zwischen den Zeitpunkten a und b
const ramp = (u, a, b) => { const t = Math.min(1, Math.max(0, (u - a) / (b - a))); return t * t * (3 - 2 * t); };
const sampled = (n, fn) => Array.from({ length: n }, (_, i) => ({ t: i / n, pose: fn(i / n) }));

// Sprungkniebeuge: Arme schwingen gestreckt am Körper vorbei von hinten nach oben und zurück
export const jumpSquatKeys = () => sampled(32, (u) => {
  const q = 1 - ramp(u, 0.02, 0.24) + ramp(u, 0.5, 0.84);          // Tiefe der Hocke
  const toe = ramp(u, 0.15, 0.25) - ramp(u, 0.49, 0.57);           // Abdruck über den Fußballen
  const s = Math.min(1, Math.max(0, (u - 0.25) / 0.24));
  const fly = 20 * 4 * s * (1 - s);
  const hip = [-28 * q + 4 * toe, 93 - 39 * q + 10 * toe + fly], torso = 2 + 38 * q;
  const sh = [hip[0] + Math.sin(torso * R) * 52, hip[1] + Math.cos(torso * R) * 52];
  const a = (-50 + 190 * (ramp(u, 0.02, 0.32) - ramp(u, 0.42, 0.84))) * R;
  const arm = (d) => ({ h: [sh[0] + Math.sin(a) * 55 + d, sh[1] - Math.cos(a) * 55], str: true });
  const foot = (d) => ({ f: [d + 6 * toe, 7 + 11 * toe + fly], ft: -12 - 48 * toe });
  return { hip, torso, head: -torso * 0.4, aL: arm(0), aR: arm(3), lL: foot(-3), lR: foot(3) };
});

// Inchworm: Füße bleiben stehen, Hände laufen einzeln in die Plank und zurück, Arme und Beine fast gestreckt
export const inchwormKeys = () => {
  const D0 = 46, D1 = 140.4;
  // Handpositionen nach jedem Schritt [links, rechts]
  const walk = [[D0, D0], [D0, 58], [70, 58], [70, 82], [94, 82], [94, 106], [118, 106], [118, 130], [D1, 130], [D1, D1]];
  const n = walk.length - 1;
  const hands = (p) => { // p: 0 … n
    const i = Math.min(n - 1, Math.floor(p)), t = p - i, e = t * t * (3 - 2 * t), up = 6 * Math.sin(Math.PI * t);
    const one = (k) => (walk[i][k] === walk[i + 1][k] ? [walk[i][k], 3] : [mix(walk[i][k], walk[i + 1][k], e), 3 + up]);
    return [one(0), one(1)];
  };
  const body = (p) => {
    const [l, r] = hands(p), m = (l[0] + r[0]) / 2, s = (m - D0) / (D1 - D0);
    const al = 30 * (1 - s * s) * R, dir = [-Math.sin(al), Math.cos(al)];
    let L = 55;
    for (; L > 30; L -= 0.25) if ([l, r].every((h) => Math.hypot(m + dir[0] * L - h[0], 3 + dir[1] * L - h[1]) <= 55.2)) break;
    const sh = [m + dir[0] * L, 3 + dir[1] * L];
    const ft = -12 - 53 * ramp(s, 0.25, 0.95);
    const ank = [16.6 - 17 * Math.cos(ft * R), 3.5 - 17 * Math.sin(ft * R)];
    // Hüfte: Schnittpunkt aus Beinlänge (85) und Rumpflänge (52), oben
    const dx = sh[0] - ank[0], dy = sh[1] - ank[1], d = Math.min(136.9, Math.hypot(dx, dy));
    const c = (85 * 85 + d * d - 52 * 52) / (2 * 85 * d), g = Math.atan2(dy, dx) + Math.acos(Math.min(1, c));
    const hip = [ank[0] + 85 * Math.cos(g), ank[1] + 85 * Math.sin(g)];
    const torso = Math.atan2(sh[0] - hip[0], sh[1] - hip[1]) / R;
    const leg = (k) => ({ f: [ank[0] + k, ank[1]], ft });
    return { hip, torso, head: -8, aL: { h: l }, aR: { h: r }, lL: leg(-1.5), lR: leg(1.5) };
  };
  const fold = body(0);
  return sampled(120, (u) => {
    const down = ramp(u, 0, 0.14) - ramp(u, 0.86, 1);
    if (down < 1) {
      const arm = (s, d) => ({ h: [mix(2 + d, fold[s].h[0], down), mix(91, 3, down)] });
      return { hip: [mix(0, fold.hip[0], down), mix(93, fold.hip[1], down)], torso: fold.torso * down, head: -8 * down, aL: arm('aL', 0), aR: arm('aR', 4), lL: fold.lL, lR: fold.lR };
    }
    const w = Math.min(1, Math.max(0, (u - 0.14) / 0.32)) - Math.min(1, Math.max(0, (u - 0.54) / 0.32));
    return body(Math.min(n, Math.max(0, w * n)));
  });
};

// Step-Jacks: ein Fuß macht einen Schritt zur Seite (hebt kurz ab), Arme gehen außen im Bogen hoch
export const stepJackKeys = () => sampled(32, (u) => {
  const right = u < 0.5, v = (u * 2) % 1;
  const r = ramp(v, 0, 0.44) - ramp(v, 0.54, 0.98);
  const lift = 7 * Math.sin(Math.PI * r), a = mix(260, 105, r) * R, x = (right ? 5 : -5) * r;
  const hand = (sg) => ({ h: [x + sg * (19 - Math.cos(a) * 80), 145 + Math.sin(a) * 80], str: true });
  const leg = (sg) => {
    const f = sg * (11 + ((sg > 0) === right ? 31 * r : 0));
    return { f: [f, 7 + ((sg > 0) === right ? lift : 0)], kp: [(f + sg * 9) / 2, 50], kpz: 40 };
  };
  return { hip: [x, 92 - 5 * r], torso: 0, aL: hand(-1), aR: hand(1), lL: leg(-1), lR: leg(1) };
});

// Arme öffnen und kreuzen: gestreckte Arme schwingen waagerecht, abwechselnd rechts und links oben
export const armSwingKeys = () => sampled(32, (u) => {
  const c = (1 - Math.cos(u * 4 * Math.PI)) / 2;                   // 0 offen, 1 gekreuzt
  const a = mix(98, -60, c) * R, top = (u < 0.5 ? 1 : -1) * 6 * c;
  const arm = (sg) => ({ h: [sg * (19 + Math.sin(a) * 55), 141 + sg * top], z: Math.cos(a) * 55, str: true });
  return { hip: [0, 91 + c], torso: 0, aL: arm(-1), aR: arm(1), lL: { f: [-11, 7] }, lR: { f: [11, 7] } };
});

// Y-T-W in Bauchlage: Arme schräg nach vorn (Y), zur Seite (T), Ellbogen an die Rippen (W)
export const ytwKeys = () => sampled(40, (u) => {
  const toT = ramp(u, 0.16, 0.34), toW = ramp(u, 0.48, 0.62), back = ramp(u, 0.78, 0.96);
  const a = mix(mix(mix(32, 88, toT), 62, toW), 32, back) * R, reach = mix(mix(55, 25, toW), 55, back);
  const arm = (sg) => ({ h: [51 + Math.cos(a) * reach, 27], z: sg * (19 + Math.sin(a) * reach), kp: [14, 27], kpz: sg * 62 });
  return { hip: [0, 13], torso: 87, cb: -12, head: 4, aL: arm(-1), aR: arm(1), lL: { f: [-87, 10], ft: 195 }, lR: { f: [-87, 10], ft: 195 } };
});

// Hopserlauf: kleiner Hüpfer auf dem Standbein, das andere Knie geht hoch, Arme gegengleich wie beim Laufen
export const skippingKeys = () => sampled(32, (u) => {
  const right = u < 0.5, v = (u * 2) % 1, lift = Math.sin(Math.PI * v), hop = Math.sin(Math.PI * Math.min(1, v / 0.7));
  const swing = { f: [4 + 14 * lift, 7 + 48 * lift], ft: -15 - 30 * lift };
  const stance = { f: [0, 7 + 7 * hop], ft: -12 - 38 * hop };
  // Arm gegenüber dem hohen Knie nach vorn oben (Ellbogen ~90°), der andere nach hinten
  const fwd = (sg) => ({ h: [mix(6, 30, lift), mix(100, 148, lift)], z: sg * 20, kp: [mix(-2, 14, lift), mix(120, 116, lift)], kpz: sg * 22 });
  const back = (sg) => ({ h: [mix(4, -28, lift), mix(96, 104, lift)], z: sg * 20, str: true });
  return {
    hip: [0, 93 + 8 * hop], torso: 3, head: -2,
    lL: right ? stance : swing, lR: right ? swing : stance,
    aL: right ? fwd(-1) : back(-1), aR: right ? back(1) : fwd(1),
  };
});

// Strecken auf die Zehen: gestreckte Arme gehen gleichmäßig vorn im Bogen nach oben, dabei Fersen hoch
export const reachUpKeys = () => sampled(32, (u) => {
  const r = (1 - Math.cos(2 * Math.PI * u)) / 2; // 0 unten → 1 oben → 0
  const a = r * 178 * R, toe = ramp(r, 0.55, 1);
  const hip = [0, 93 + 7 * toe], sh = [hip[0], hip[1] + 52];
  const arm = (sg, d) => ({ h: [sh[0] + d + Math.sin(a) * 55, sh[1] - Math.cos(a) * 55], z: sg * (14 + 2 * r), str: true });
  const foot = (d) => ({ f: [d + 6 * toe, 7 + 6 * toe], ft: -12 - 33 * toe });
  return { hip, torso: 0, aL: arm(-1, 4), aR: arm(1, 6), lL: foot(-3), lR: foot(3) };
});
