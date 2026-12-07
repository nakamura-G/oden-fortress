'use strict';
// =====================================================================
// 学校（試作その17で一から作り直し）
// 手本：滋賀県の豊郷小学校旧校舎群（ヴォーリズ設計・1937年）。実物の寸法感で作る。
// 縮尺：1メートル ＝ 36ドット（人の身長 60ドット ≒ 1.67m）
//   階高 4.0m（144）・天井高 3.7m・廊下 1階100m／2階88m・教室の幅 約9m・引き戸 0.9m×1.9m
//   階段：けあげ 16.7cm（6）・踏み面 28cm（10）。1階分を踊り場で折り返す2つの段（各12段）
// 並び（正面から見て左から）：図書館 ― 渡り廊下 ― 校舎（中央3階の塔屋・車寄せ）― 渡り廊下 ― 講堂（別館）
// =====================================================================
const MPX = 36;
const SCHOOL = {
  ox: 300, areaW: 6600,
  F: [null, 138, -6, -150],                 // 1階・2階・3階（＝屋上）の床（足もと）
  FH: 144, slab: 10,
  lib: [0, 648], wl: [648, 1008], main: [1008, 4608], main2: [1224, 4392], tower: [2484, 3132], wr: [4608, 4968], aud: [4968, 5976],
  door: 2820,                               // 正面玄関（車寄せ）
  stair: { a: 2958, run: 130, land: 40 },   // 中央階段：上り口のx、1つの段の長さ、踊り場の奥行き
  hall: { stage: 5736, ceil: -190, gal: [4968, 5268] },
  spiral: { x: 596, r: 22 },
};
const RISE = SCHOOL.FH / 2;
const SCH_SEGS = [
  { id: 'f1', fl: 1, x0: 10, x1: 5966 },
  { id: 'lib2', fl: 2, x0: 12, x1: 636 },
  { id: 'f2', fl: 2, x0: 1232, x1: 4384 },
  { id: 'f3', fl: 3, x0: 1236, x1: 4380 },
  { id: 'gal', fl: 2, x0: 4976, x1: 5262 },
];
function floorY(seg, lx) {
  if (seg === 'f1') {
    const H = SCHOOL.hall, a = SCHOOL.aud[0];
    if (lx >= H.stage) return SCHOOL.F[1] - 36;
    if (lx >= H.stage - 34) return SCHOOL.F[1] - 36 * (lx - (H.stage - 34)) / 34;
    if (lx > a + 20 && lx < H.stage - 34) return SCHOOL.F[1] - 22 * (1 - (lx - a - 20) / (H.stage - 54 - a));
    return SCHOOL.F[1];
  }
  if (seg === 'gal') return SCHOOL.F[2];
  return SCHOOL.F[{ lib2: 2, f2: 2, f3: 3 }[seg] || 1];
}
const SCH_ROOMS = [
  { fl: 1, x0: 1224, x1: 1539, name: '図書室', kind: 'books' },
  { fl: 1, x0: 1539, x1: 1854, name: '1年1組', kind: 'class' },
  { fl: 1, x0: 1854, x1: 2169, name: '1年2組', kind: 'class' },
  { fl: 1, x0: 2169, x1: 2484, name: '2年1組', kind: 'class' },
  { fl: 1, x0: 2484, x1: 2700, name: '校長室', kind: 'principal' },
  { fl: 1, x0: 3132, x1: 3447, name: '職員室', kind: 'staff' },
  { fl: 1, x0: 3447, x1: 3762, name: '2年2組', kind: 'class' },
  { fl: 1, x0: 3762, x1: 4077, name: '3年1組', kind: 'class' },
  { fl: 1, x0: 4077, x1: 4392, name: '保健室', kind: 'nurse' },
  { fl: 2, x0: 1224, x1: 1539, name: '4年1組', kind: 'class' },
  { fl: 2, x0: 1539, x1: 1854, name: '4年2組', kind: 'class' },
  { fl: 2, x0: 1854, x1: 2169, name: '5年1組', kind: 'class' },
  { fl: 2, x0: 2169, x1: 2484, name: '理科室', kind: 'science' },
  { fl: 2, x0: 2484, x1: 2700, name: '理科準備室', kind: 'prep' },
  { fl: 2, x0: 2700, x1: 2940, name: '貴賓室', kind: 'guest' },
  { fl: 2, x0: 3132, x1: 3447, name: '5年2組', kind: 'class' },
  { fl: 2, x0: 3447, x1: 3762, name: '6年1組', kind: 'class' },
  { fl: 2, x0: 3762, x1: 4077, name: '6年2組', kind: 'class' },
  { fl: 2, x0: 4077, x1: 4392, name: '復元教室', kind: 'oldclass' },
  { fl: 3, x0: 2484, x1: 2760, name: '唱歌室', kind: 'music' },
  { fl: 3, x0: 2760, x1: 2940, name: '会議室', kind: 'meeting' },
];
SCH_ROOMS.forEach((r, i) => { r.id = 'r' + i; r.doors = r.x1 - r.x0 >= 280 ? [r.x0 + 40, r.x1 - 40] : [Math.round((r.x0 + r.x1) / 2)]; });
const FLOOR_NAME2 = [null, '1階', '2階', '3階'];
const SCH_HDOORS = [
  { seg: 'f3', x: 2484, w: 32, kind: 'steel' }, { seg: 'f3', x: 3132, w: 32, kind: 'steel' },
  { seg: 'f1', x: 4968, w: 46, kind: 'double' }, { seg: 'f1', x: 648, w: 46, kind: 'double' },
];
function schStairPath(k) {
  const S = SCHOOL.stair, y0 = SCHOOL.F[k], ym = y0 - RISE, y1 = y0 - SCHOOL.FH;
  return [[S.a, y0], [S.a + S.run, ym], [S.a + S.run + S.land, ym], [S.a + S.run, ym], [S.a, y1]];
}
function schGalPath() { return [[5520, floorY('f1', 5520)], [5268, SCHOOL.F[2]]]; }
function schSpiralPath() {
  const S = SCHOOL.spiral, y0 = SCHOOL.F[1], y1 = SCHOOL.F[2], pts = [];
  for (let i = 0; i <= 24; i++) pts.push([S.x + Math.sin(i / 24 * Math.PI * 3) * S.r, y0 + (y1 - y0) * i / 24]);
  return pts;
}
const pathLen = (P) => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
function pathAt(P, s) {
  let d = s * pathLen(P);
  for (let i = 1; i < P.length; i++) {
    const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (d <= l || i === P.length - 1) { const u = l ? Math.min(1, d / l) : 0; return { x: P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, y: P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, dx: Math.sign(P[i][0] - P[i - 1][0]), seg: i }; }
    d -= l;
  }
  return { x: P[0][0], y: P[0][1], dx: 1, seg: 1 };
}
const schPathOf = (path) => (path.kind === 'spiral' ? schSpiralPath() : path.kind === 'gal' ? schGalPath() : schStairPath(path.k));

// ---------- 状態（旅の間ずっと残る） ----------
function schoolState() {
  if (run.school && run.school.v === 17) return run.school;
  const S = { v: 17, doors: {}, hdoors: SCH_HDOORS.map(() => ({ open: 0, want: 0, t: 0 })), objs: [], doodles: {}, chime: 0, stageLight: 0 };
  for (const r of SCH_ROOMS) r.doors.forEach((x, i) => { S.doors[r.id + '_' + i] = { open: 0, want: 0, x, room: r, closeT: 0 }; });
  const add = (o) => S.objs.push(Object.assign({ vx: 0, vy: 0, z: 0, rot: 0, t: 0, room: null }, o));
  for (const r of SCH_ROOMS) {
    const y = SCHOOL.F[r.fl], id = r.id;
    if (r.kind === 'class' || r.kind === 'oldclass') {
      add({ kind: 'board', x: r.x0 + 104, y, room: id, w: 130 });
      add({ kind: 'tdesk', x: r.x0 + 70, y, room: id });
      const n = r.kind === 'oldclass' ? 5 : 7;
      for (let i = 0; i < n; i++) { add({ kind: r.kind === 'oldclass' ? 'desk2' : 'desk', x: r.x0 + 136 + i * 22, y, room: id }); add({ kind: 'chair', x: r.x0 + 146 + i * 22, y, room: id }); }
      add({ kind: 'vase', x: r.x0 + 62, y: y - 27, room: id });
    } else if (r.kind === 'science') {
      for (const dx of [80, 170]) { add({ kind: 'labtable', x: r.x0 + dx, y, room: id }); add({ kind: 'beaker', x: r.x0 + dx - 8, y: y - 30, room: id }); add({ kind: 'beaker', x: r.x0 + dx + 10, y: y - 30, room: id }); }
      add({ kind: 'skeleton', x: r.x0 + 244, y, room: id }); add({ kind: 'stuffed', x: r.x0 + 280, y: y - 34, room: id });
    } else if (r.kind === 'prep') { add({ kind: 'jars', x: r.x0 + 60, y: y - 40, room: id }); add({ kind: 'jars', x: r.x0 + 150, y: y - 40, room: id }); }
    else if (r.kind === 'guest') { add({ kind: 'sofa', x: r.x0 + 64, y, room: id }); add({ kind: 'ltable', x: r.x0 + 120, y, room: id }); add({ kind: 'sofa', x: r.x0 + 176, y, room: id, flip: true }); add({ kind: 'vase', x: r.x0 + 120, y: y - 16, room: id }); }
    else if (r.kind === 'staff') { for (let i = 0; i < 5; i++) add({ kind: 'sdesk', x: r.x0 + 44 + i * 46, y, room: id }); add({ kind: 'chime', x: r.x1 - 30, y, room: id }); }
    else if (r.kind === 'principal') { add({ kind: 'pdesk', x: r.x0 + 70, y, room: id }); add({ kind: 'trophy', x: r.x0 + 160, y, room: id }); }
    else if (r.kind === 'nurse') { add({ kind: 'bed', x: r.x0 + 80, y, room: id }); add({ kind: 'bed', x: r.x0 + 170, y, room: id }); add({ kind: 'scale', x: r.x0 + 260, y, room: id }); }
    else if (r.kind === 'books') { for (let i = 0; i < 3; i++) add({ kind: 'rtable', x: r.x0 + 90 + i * 80, y, room: id }); }
    else if (r.kind === 'music') { add({ kind: 'piano', x: r.x0 + 60, y: y - 18, room: id }); for (let i = 0; i < 6; i++) add({ kind: 'chair', x: r.x0 + 130 + i * 22, y, room: id }); }
    else if (r.kind === 'meeting') { add({ kind: 'mtable', x: r.x0 + 90, y, room: id }); add({ kind: 'chair', x: r.x0 + 46, y, room: id }); add({ kind: 'chair', x: r.x0 + 134, y, room: id, flip: true }); }
  }
  for (let i = 0; i < 11; i++) { const x = 5040 + i * 58; add({ kind: 'pew', x, y: floorY('f1', x) }); }
  const sy = floorY('f1', SCHOOL.hall.stage + 10);
  add({ kind: 'piano', x: 5930, y: sy, grand: true }); add({ kind: 'drums', x: 5860, y: sy }); add({ kind: 'amp', x: 5800, y: sy }); add({ kind: 'amp', x: 5900, y: sy, small: true }); add({ kind: 'mic', x: 5778, y: sy }); add({ kind: 'mic', x: 5826, y: sy });
  add({ kind: 'lightsw', x: 5712, y: SCHOOL.F[1] });
  run.school = S;
  return S;
}

// ---------- 学校の中の動き ----------
const schGX = () => gX(areaInfo('gakko'), SCHOOL.ox);
const schLX = (p) => p.x - schGX();
const schRoom = (id) => SCH_ROOMS.find((r) => r.id === id);
const schStairTop = () => SCHOOL.stair.a;
function schSeg(p) { return SCH_SEGS.find((s) => s.id === p.seg) || SCH_SEGS.find((s) => s.fl === p.fl && schLX(p) >= s.x0 - 4 && schLX(p) <= s.x1 + 4); }
// 擬音（文字は短く、すぐ消える）
function schSay(txt, lx, y, col) { st.schFx = st.schFx || []; st.schFx.push({ txt, x: schGX() + lx, y, t: 40, col: col || 'w' }); }
function schoolEnter(p) { p.fl = 1; p.seg = 'f1'; p.room = null; p.path = null; p.y = SCHOOL.F[1] + 2; SE.plop(); schSay('ギィ…', SCHOOL.door, SCHOOL.F[1] - 80); }
function schoolMove(p, mx, my, sp) {
  const S = schoolState();
  if (p.path) {
    const P = schPathOf(p.path), L = pathLen(P), cur = pathAt(P, p.path.s);
    if (input.jumpPressed && p.path.s > 0.06 && p.path.kind !== 'spiral') { p.path.slide = true; schSay('シャーッ', cur.x, cur.y - 70, 'c'); SE.jump(); }
    const v = p.path.slide ? -3.6 : (my < 0 ? 1 : my > 0 ? -1 : 0) || (mx && cur.dx ? mx * cur.dx : 0);
    p.path.s = Math.max(0, Math.min(1, p.path.s + v * sp / L));
    const q = pathAt(P, p.path.s);
    p.x = schGX() + q.x; p.y = q.y; p.z = 0;
    if (v) p.face = (v > 0 ? q.dx : -q.dx) || p.face;
    if (p.path.s >= 1) { const k = p.path.kind; p.fl = k === 'spiral' || k === 'gal' ? 2 : p.path.k + 1; p.seg = k === 'spiral' ? 'lib2' : k === 'gal' ? 'gal' : p.fl === 2 ? 'f2' : 'f3'; p.path = null; p.y = floorY(p.seg, schLX(p)); }
    else if (p.path.s <= 0) { const k = p.path.kind; p.fl = k === 'spiral' || k === 'gal' ? 1 : p.path.k; p.seg = p.fl === 1 ? 'f1' : 'f2'; if (p.path.slide) { shake = 4; } p.path = null; p.y = floorY(p.seg, schLX(p)); }
    return;
  }
  if (p.room) {
    const r = schRoom(p.room), fy = SCHOOL.F[r.fl];
    p.y = Math.max(fy - 3, Math.min(fy + 3, p.y));
    p.x = Math.max(schGX() + r.x0 + 12, Math.min(schGX() + r.x1 - 12, p.x));
    if (my > 0 && p.y >= fy + 2) { const di = r.doors.findIndex((dx) => Math.abs(schLX(p) - dx) < 14); if (di >= 0) schUseDoor(r, di, false); }
    return;
  }
  const seg = schSeg(p) || SCH_SEGS[0];
  p.seg = seg.id;
  // 長い廊下：同じ向きに歩き続けると走り出す（足もとに土ぼこり）
  if (mx && mx === p.runDir) p.runT = (p.runT || 0) + 1; else { p.runT = 0; p.runDir = mx; }
  if (p.runT > 24) { p.x += mx * sp * Math.min(1.2, (p.runT - 24) / 20); if (frame % 5 === 0) particles.push({ x: p.x - mx * 8, y: p.y - 2, vx: -mx * 0.6, vy: -0.4, life: 14, col: 'E', world: true }); }
  let x0 = seg.x0, x1 = seg.x1;
  SCH_HDOORS.forEach((d, i) => {
    if (d.seg !== seg.id) return;
    const D = S.hdoors[i], lx = schLX(p), side = lx < d.x ? -1 : 1;
    if (Math.abs(lx - d.x) < 22 && D.open < 0.85) {
      if (mx === -side && D.want === 0) { D.want = 1; D.t = 0; if (d.kind === 'double') { SE.plop(); schSay('ギィ', d.x, floorY(seg.id, d.x) - 104); } else { SE.clank(); schSay('ガチャ', d.x, floorY(seg.id, d.x) - 86); } }
      if (side < 0) x1 = Math.min(x1, d.x - 8); else x0 = Math.max(x0, d.x + 8);
    }
  });
  p.x = Math.max(schGX() + x0, Math.min(schGX() + x1, p.x));
  const lx = schLX(p), fy = floorY(seg.id, lx);
  p.y = Math.max(fy - 3, Math.min(fy + 3, p.y));
  const A = SCHOOL.stair.a;
  if ((seg.id === 'f1' || seg.id === 'f2') && my < 0 && Math.abs(lx - A) < 16) { p.x = schGX() + A; p.path = { k: seg.id === 'f1' ? 1 : 2, s: 0.004 }; return; }
  if ((seg.id === 'f2' || seg.id === 'f3') && my > 0 && Math.abs(lx - A) < 16 && p.y >= fy + 2) { p.x = schGX() + A; p.path = { k: seg.id === 'f2' ? 1 : 2, s: 0.996 }; return; }
  if (seg.id === 'f1' && my < 0 && Math.abs(lx - SCHOOL.spiral.x) < 18) { p.path = { kind: 'spiral', s: 0.004 }; return; }
  if (seg.id === 'lib2' && my > 0 && Math.abs(lx - pathAt(schSpiralPath(), 1).x) < 18) { p.path = { kind: 'spiral', s: 0.996 }; return; }
  if (seg.id === 'f1' && my < 0 && Math.abs(lx - 5520) < 18) { p.path = { kind: 'gal', s: 0.004 }; return; }
  if (seg.id === 'gal' && my > 0 && Math.abs(lx - 5262) < 14) { p.path = { kind: 'gal', s: 0.996 }; return; }
  if (my < 0 && p.y <= fy - 2 && (seg.id === 'f1' || seg.id === 'f2' || seg.id === 'f3')) for (const r of SCH_ROOMS) if (r.fl === seg.fl) { const di = r.doors.findIndex((dx) => Math.abs(lx - dx) < 12); if (di >= 0) { schUseDoor(r, di, true); return; } }
  if (seg.id === 'f1' && my > 0 && p.y >= fy + 2 && Math.abs(lx - SCHOOL.door) < 30) { p.fl = 0; p.seg = null; p.y = LANE_TOP + 1; SE.plop(); schSay('バタン', SCHOOL.door, SCHOOL.F[1] - 70); }
}
function schUseDoor(r, di, enter) {
  const S = schoolState(), D = S.doors[r.id + '_' + di], p = st.p;
  if (D.open < 0.92) { if (D.want === 0) { D.want = 1; SE.plop(); schSay('ガラッ', D.x, SCHOOL.F[r.fl] - 84); } return; }
  p.room = enter ? r.id : null; p.y = SCHOOL.F[r.fl] + (enter ? 2 : -2); p.x = schGX() + D.x;
  D.closeT = 40;
}
function schoolUpdate() {
  const S = schoolState(), p = st.p;
  for (const k in S.doors) {
    const D = S.doors[k];
    if (D.closeT > 0 && --D.closeT === 0) { D.want = 0; schSay('ピシャッ', D.x, SCHOOL.F[D.room.fl] - 84); SE.clank(); }
    D.open += (D.want - D.open) * 0.2;
  }
  S.hdoors.forEach((D, i) => {
    const d = SCH_HDOORS[i], near = p.seg === d.seg && Math.abs(schLX(p) - d.x) < 40;
    if (D.want === 1 && D.open > 0.9 && !near) { if (++D.t > 50) { D.want = 0; D.t = 0; schSay('バタン', d.x, floorY(d.seg, d.x) - 90); SE.clank(); if (d.kind === 'steel') shake = Math.max(shake, 2); } }
    D.open += (D.want - D.open) * 0.15;
  });
  for (const o of S.objs) {
    if (!o.flying) continue;
    o.t++; o.x += o.vx; o.z += o.vy; o.vy -= 0.35; o.rot += o.vr || 0.2; o.vx *= 0.98;
    if (o.lim) o.x = Math.max(o.lim[0], Math.min(o.lim[1], o.x));
    if (o.z <= 0) { o.z = 0; if (Math.abs(o.vy) > 2.6) { o.vy = -o.vy * 0.35; SE.plop(); } else { o.flying = false; o.down = true; if (o.kind === 'chair' || o.kind === 'desk' || o.kind === 'desk2') o.rot = Math.PI / 2 * (o.vx >= 0 ? 1 : -1); else o.rot = 0; } }
  }
  if (st.schFx) { for (const f of st.schFx) f.t--; st.schFx = st.schFx.filter((f) => f.t > 0); }
  if (S.chime > 0) S.chime--;
}
function schoolShotHit(s) {
  const p = st.p; if (!st.city || !(p.fl > 0)) return false;
  const S = schoolState(), lx = s.x - schGX();
  if (p.room) { const r = schRoom(p.room); if (lx < r.x0 + 2 || lx > r.x1 - 2) { particles.push({ x: s.x, y: s.y - 20, vx: 0, vy: -0.5, life: 10, col: 'E', world: true }); return true; } }
  if (!p.room) for (const k in S.doors) { const D = S.doors[k]; if (D.room.fl === p.fl && Math.abs(lx - D.x) < 10 && !s.schHit) { s.schHit = true; D.want = D.want ? 0 : 1; D.closeT = 0; schSay(D.want ? 'ガラッ' : 'ピシャッ', D.x, SCHOOL.F[p.fl] - 84); SE.clank(); } }
  for (const o of S.objs) {
    if ((o.room || null) !== (p.room || null) || o.flying || (o.broken && o.kind !== 'board')) continue;
    if (!o.room && Math.abs(o.y - p.y) > 60) continue;
    if (Math.abs(lx - o.x) > (o.w ? o.w / 2 : 12) || (s.hitObj && s.hitObj.has(o))) continue;
    (s.hitObj = s.hitObj || new Set()).add(o);
    schoolPoke(o, Math.sign(s.vx || s.face || 1));
    return o.kind !== 'board' && o.kind !== 'lightsw';
  }
  return false;
}
function schoolPoke(o, dir) {
  const S = schoolState(), r = o.room ? schRoom(o.room) : null, sx = o.x, sy = o.y - 60;
  const fly = (vx, vy, msg) => { o.flying = true; o.down = false; o.vx = vx * dir; o.vy = vy; o.vr = 0.25 * dir; if (r) o.lim = [r.x0 + 8, r.x1 - 8]; if (msg) schSay(msg, sx, sy); SE.hit(); };
  const notes = (fs, txt, col) => { fs.forEach((f, i) => setTimeout(() => beep(f, 0.3, 'triangle', 0.07), i * 120)); schSay(txt, sx, sy, col || 'y'); for (let i = 0; i < 8; i++) particles.push({ x: schGX() + sx + rand(-12, 12), y: o.y - 40, vx: rand(-0.5, 0.5), vy: -rand(0.5, 1.5), life: 40, col: 'y', world: true }); };
  switch (o.kind) {
    case 'desk': case 'desk2': case 'chair': case 'labtable': case 'rtable': case 'sdesk': case 'ltable': case 'mtable': fly(2.4, 4, pick(['ガターン', 'ガシャーン'])); break;
    case 'beaker': case 'vase': case 'jars': o.broken = true; fly(1.5, 3, 'パリーン'); noise(0.25, 0.08); break;
    case 'skeleton': o.broken = true; schSay('ガラガラ', sx, sy, 'c'); SE.clank(); for (let i = 0; i < 7; i++) S.objs.push({ kind: 'bone', x: sx, y: o.y, room: o.room, flying: true, vx: rand(-2, 2), vy: rand(2, 5), z: 40, rot: 0, vr: rand(-0.4, 0.4), t: 0, lim: r ? [r.x0 + 8, r.x1 - 8] : null }); break;
    case 'stuffed': fly(1.8, 5, 'ぽふっ'); break;
    case 'board': S.doodles[o.room] = Math.min(4, (S.doodles[o.room] || 0) + 1); schSay('カッカッ', sx, sy); SE.tick(); break;
    case 'piano': notes(o.grand ? [523, 659, 784, 1046] : [392, 440, 494, 523], '♪'); break;
    case 'drums': notes([110, 110, 220], 'ドドン', 'o'); shake = Math.max(shake, 4); break;
    case 'amp': notes([196, 247, 294, 392], 'ギュイーン', 'p'); break;
    case 'mic': schSay('キーン', sx, sy); beep(1800, 0.4, 'sine', 0.03); break;
    case 'lightsw': S.stageLight = S.stageLight ? 0 : 1; SE.tick(); break;
    case 'chime': if (S.chime > 0) break; S.chime = 300; schSay('♪キーンコーン', sx, sy, 'y'); [659, 523, 587, 392, 392, 587, 659, 523].forEach((f, i) => setTimeout(() => beep(f, 0.6, 'sine', 0.06), i * 520)); for (const e of st.enemies) if (!e.dead && e.state !== 'dead') { e.state = 'hurt'; e.t = 0; e.vx = 0; } break;
    case 'bed': schSay('ぼふっ', sx, sy); break;
    case 'trophy': o.broken = true; schSay('カラーン', sx, sy); SE.clank(); break;
    case 'scale': schSay('ガチャン', sx, sy); break;
    case 'sofa': fly(1.2, 2.5, 'ドスン'); break;
    case 'pew': schSay('ゴトン', sx, sy); break;
    default: fly(2, 3, null);
  }
}

// =====================================================================
// 描画（動かない部分は先に大きな画像に描いておく）
// =====================================================================
let schCanv = null;
const SCH_W = 5976, SCH_Y0 = -340, SCH_H = 500;
const IV = '#efe6cf', IV2 = '#ddd2b8', IV3 = '#c4b898', WOOD = '#b98a56', WOOD2 = '#8e6638', WOOD3 = '#6a4a2a', FLOORW = '#a8774a', GLASS = '#bfe4f6', BRASS = '#c8a050';
function buildSchoolCanvases() {
  const mk = () => { const c = canvas(SCH_W, SCH_H); return { c, g: c.getContext('2d') }; };
  const I = mk(), Wl = mk(), Fa = mk();
  const Y = (y) => y - SCH_Y0;
  const R = (G, x, y, w, h, col) => { G.g.fillStyle = col; G.g.fillRect(Math.round(x), Math.round(Y(y)), Math.round(w), Math.round(h)); };
  const T = (G, s, x, y, size, col) => { G.g.fillStyle = col; G.g.font = 'bold ' + size + 'px "Hiragino Sans","Noto Sans JP",sans-serif'; G.g.textAlign = 'center'; G.g.textBaseline = 'middle'; G.g.fillText(s, Math.round(x), Math.round(Y(y))); };
  const poly = (G, pts, col) => { G.g.fillStyle = col; G.g.beginPath(); pts.forEach(([x, y], i) => (i ? G.g.lineTo(x, Y(y)) : G.g.moveTo(x, Y(y)))); G.g.closePath(); G.g.fill(); };
  const line = (G, x0, y0, x1, y1, col, w) => { G.g.strokeStyle = col; G.g.lineWidth = w || 1; G.g.beginPath(); G.g.moveTo(x0, Y(y0)); G.g.lineTo(x1, Y(y1)); G.g.stroke(); };
  const F = SCHOOL.F, FH = SCHOOL.FH, SL = SCHOOL.slab;
  const ceil = (fl) => F[fl] - FH + SL;
  const floorSlab = (G, x0, x1, fy) => { R(G, x0, fy, x1 - x0, 4, FLOORW); for (let x = x0; x < x1; x += 20) R(G, x, fy, 1, 4, WOOD3); R(G, x0, fy + 4, x1 - x0, SL - 4, '#9a9284'); R(G, x0, fy + SL - 1, x1 - x0, 1, '#7a7468'); };
  const windowTall = (G, x, top, w, h, col) => { R(G, x - 2, top - 2, w + 4, h + 4, '#e8e0cc'); R(G, x, top, w, h, col || GLASS); for (let k = 1; k < 3; k++) R(G, x + Math.round(w * k / 3) - 1, top, 2, h, '#e8e0cc'); for (let k = 1; k < 4; k++) R(G, x, top + Math.round(h * k / 4) - 1, w, 2, '#e8e0cc'); R(G, x - 3, top + h + 2, w + 6, 3, IV3); };
  // 階段の段（踏み面10・けあげ6）。下側は斜めのささらで閉じる
  function drawFlight(G, xa, ya, xb, yb, back) {
    const n = 12, dx = (xb - xa) / n, dy = (yb - ya) / n, top = back ? '#cfc2a4' : '#e2d6ba', face = back ? '#a89a7c' : '#bcae90', side = back ? '#b4a688' : '#c8ba9c';
    const pts = [];
    for (let i = 0; i < n; i++) { const x = xa + dx * i, y = ya + dy * (i + 1); pts.push([x, y], [x + dx, y]); }
    poly(G, [[xa, ya], ...pts, [xb, yb + 12], [xa, ya + 12]], side);
    for (let i = 0; i < n; i++) { const x = xa + dx * i, y = ya + dy * (i + 1); R(G, Math.min(x, x + dx), y, Math.abs(dx), 2, top); R(G, x + (dx < 0 ? -1 : 0), y, 1, -dy, face); }
    line(G, xa, ya + 12, xb, yb + 12, back ? '#8a7e64' : '#9a8e74', 2);
  }

  // ================= 部屋 =================
  for (const r of SCH_ROOMS) {
    const fy = F[r.fl], cy = ceil(r.fl), w = r.x1 - r.x0, h = fy - cy;
    R(I, r.x0, cy, w, h, r.kind === 'guest' ? '#ece0c4' : '#f3ebd8');
    R(I, r.x0, fy - 32, w, 32, r.kind === 'guest' ? '#8a5a3a' : '#d6c8a8'); R(I, r.x0, fy - 33, w, 1, WOOD2);
    R(I, r.x0, cy, w, 4, IV3);
    for (let x = r.x0 + 18; x < r.x1 - 50; x += 56) windowTall(I, x, fy - 126, 42, 92);
    for (const lx of [r.x0 + w * 0.3, r.x0 + w * 0.7]) { R(I, lx, cy + 4, 1, 12, '#6a6a6a'); R(I, lx - 8, cy + 16, 17, 4, '#f4f4e8'); R(I, lx - 6, cy + 20, 13, 1, '#fffbe0'); }
    if (r.kind === 'class' || r.kind === 'oldclass') {
      R(I, r.x0, fy - 8, 120, 8, WOOD); R(I, r.x0, fy - 9, 120, 1, '#d8a870');
      R(I, r.x0 + 36, fy - 86, 136, 46, '#2e5a3e'); R(I, r.x0 + 34, fy - 88, 140, 2, WOOD2); R(I, r.x0 + 34, fy - 40, 140, 4, WOOD); R(I, r.x0 + 60, fy - 41, 8, 2, '#c8a0a0');
      R(I, r.x0 + 70, fy - 108, 72, 12, '#f8f0d8'); T(I, pick(['なかよく', 'げんきに', 'すなおに', 'がんばる', 'ちくわ']), r.x0 + 106, fy - 102, 7, '#a83a3a');
      I.g.fillStyle = '#fcfcfc'; I.g.beginPath(); I.g.arc(r.x0 + 196, Y(fy - 112), 7, 0, 7); I.g.fill(); R(I, r.x0 + 195, fy - 117, 1, 5, '#222'); R(I, r.x0 + 195, fy - 112, 4, 1, '#222');
      R(I, r.x1 - 46, fy - 62, 40, 62, WOOD); for (let yy = fy - 60; yy < fy; yy += 12) for (let xx = r.x1 - 44; xx < r.x1 - 8; xx += 9) R(I, xx, yy, 7, 10, WOOD2);
      R(I, r.x1 - 66, fy - 64, 16, 64, '#8a8a90'); R(I, r.x1 - 56, fy - 36, 2, 5, '#3a3a3a');
      R(I, r.x1 - 92, fy - 120, 20, 26, '#f8f4e8'); for (let k = 0; k < 5; k++) R(I, r.x1 - 90, fy - 116 + k * 4, 16, 1, '#999');
    } else if (r.kind === 'science') {
      R(I, r.x0 + 30, fy - 86, 90, 44, '#2e5a3e'); R(I, r.x1 - 70, fy - 112, 60, 112, WOOD2); for (let yy = fy - 108; yy < fy - 4; yy += 22) { R(I, r.x1 - 68, yy, 56, 18, '#c8e0e8'); for (let k = 0; k < 5; k++) R(I, r.x1 - 64 + k * 11, yy + 6, 6, 12, ['#a8c8a0', '#e8d8a0', '#c8a8d8'][k % 3]); }
      R(I, r.x0 + 230, fy - 34, 60, 34, '#8a8a8a'); R(I, r.x0 + 236, fy - 30, 48, 8, '#bfe4f6');
    } else if (r.kind === 'prep') { for (let x = r.x0 + 10; x < r.x1 - 20; x += 66) { R(I, x, fy - 118, 60, 118, WOOD2); for (let yy = fy - 114; yy < fy - 4; yy += 22) { R(I, x + 2, yy, 56, 18, '#d8e8e0'); for (let k = 0; k < 5; k++) R(I, x + 4 + k * 11, yy + 5, 7, 13, '#a8c8a0'); } } }
    else if (r.kind === 'guest') { R(I, r.x0 + 10, fy - 2, w - 20, 2, '#8a2a2a'); R(I, r.x0 + 94, fy - 112, 52, 38, '#c8a040'); R(I, r.x0 + 98, fy - 108, 44, 30, '#6a8a6a'); I.g.fillStyle = '#f8e8a0'; I.g.beginPath(); I.g.arc(r.x0 + 120, Y(cy + 22), 9, 0, 7); I.g.fill(); for (let k = -2; k <= 2; k++) R(I, r.x0 + 119 + k * 5, cy + 4, 1, 16, '#c8a040'); }
    else if (r.kind === 'staff') { R(I, r.x0 + 14, fy - 92, 80, 44, '#2e5a3e'); for (let k = 0; k < 3; k++) R(I, r.x0 + 104 + k * 38, fy - 98, 30, 38, '#f8f4e8'); }
    else if (r.kind === 'principal') { R(I, r.x0 + 40, fy - 116, 60, 40, '#c8a040'); R(I, r.x0 + 44, fy - 112, 52, 32, '#7a9ab0'); R(I, r.x0 + 4, fy - 2, w - 8, 2, '#5a2a2a'); }
    else if (r.kind === 'nurse') { R(I, r.x0 + 40, cy + 22, 180, 4, '#9a9a94'); for (let x = r.x0 + 40; x < r.x0 + 220; x += 9) R(I, x, cy + 26, 8, 80, 'rgba(240,240,250,.9)'); }
    else if (r.kind === 'books') { for (let x = r.x0 + 10; x < r.x1 - 10; x += 52) { R(I, x, fy - 98, 46, 98, WOOD2); for (let yy = fy - 94; yy < fy - 2; yy += 18) for (let k = 0; k < 8; k++) R(I, x + 2 + k * 5.4, yy, 4, 15, ['#a83a3a', '#3a5a8a', '#3a7a4a', '#c8a040'][(k + yy) % 4]); } }
    else if (r.kind === 'music') { R(I, r.x0, fy - 16, 120, 16, WOOD2); R(I, r.x0, fy - 18, 120, 2, WOOD); R(I, r.x0 + 130, fy - 100, 136, 6, '#2a2a2a'); for (let k = 0; k < 5; k++) R(I, r.x0 + 130, fy - 88 + k * 4, 136, 1, '#2a2a2a'); for (let k = 0; k < 4; k++) { R(I, r.x0 + 136 + k * 32, cy + 16, 20, 26, '#f4f0e0'); R(I, r.x0 + 141 + k * 32, cy + 20, 10, 10, '#c8a080'); } }
    else if (r.kind === 'meeting') { R(I, r.x0 + 20, fy - 88, 90, 44, '#2e5a3e'); R(I, r.x1 - 34, fy - 76, 26, 76, WOOD2); }
    R(I, r.x1 - 2, cy, 4, h, IV3); R(I, r.x0 - 2, cy, 4, h, IV3);
  }
  floorSlab(I, 1008, 4608, F[1]); floorSlab(I, 1224, 4392, F[2]); floorSlab(I, 2484, 3132, F[3]);
  for (const [a, b] of [[1008, 1224], [4392, 4608]]) { R(I, a, ceil(1), b - a, FH - SL, '#efe4cc'); for (let x = a + 20; x < b - 40; x += 56) windowTall(I, x, F[1] - 126, 42, 92); }
  // 玄関ホール：下駄箱・掲示板・校章
  R(I, 2700, ceil(1), 240, FH - SL, '#ece2c8'); R(I, 2700, F[1] - 32, 240, 32, '#c8b898');
  for (let x = 2712; x < 2930; x += 20) { R(I, x, F[1] - 84, 18, 84, WOOD); for (let yy = F[1] - 82; yy < F[1] - 2; yy += 10) R(I, x + 1, yy, 16, 8, WOOD2); }
  R(I, 2780, F[1] - 124, 80, 34, '#c8a878'); R(I, 2783, F[1] - 121, 74, 28, '#e8dcc0'); for (let k = 0; k < 5; k++) R(I, 2788 + k * 14, F[1] - 116, 10, 14, ['#f4f4f0', '#f8e8a0', '#e8f0f8', '#f8e0e0', '#e0f0e0'][k]);
  I.g.fillStyle = BRASS; I.g.beginPath(); I.g.arc(2820, Y(F[1] - 132), 6, 0, 7); I.g.fill();
  // ================= 中央階段（実物大） =================
  const S = SCHOOL.stair;
  R(I, 2940, ceil(3), 192, F[1] - ceil(3), '#e9dfc6');
  for (let k = 1; k <= 2; k++) {
    const y0 = F[k], ym = y0 - RISE, y1 = y0 - FH;
    windowTall(I, S.a + S.run + 2, ym - 104, 34, 70);
    drawFlight(I, S.a + S.run, ym, S.a, y1, true);
    R(I, S.a + S.run - 2, ym, S.land + 6, 8, '#b8aa8c'); R(I, S.a + S.run - 2, ym, S.land + 6, 2, '#ddd0b4'); R(I, S.a + S.run - 2, ym + 8, S.land + 6, 4, '#9a8e74');
    drawFlight(I, S.a, y0, S.a + S.run, ym, false);
    line(I, S.a + S.run, ym - 30, S.a, y1 - 30, '#8a6a30', 2); for (let i = 0; i <= 12; i += 2) { const x = S.a + S.run - S.run * i / 12, y = ym - RISE * i / 12; line(I, x, y, x, y - 30, '#9a8a6a', 1); }
  }
  // ================= 図書館 =================
  const Lb = SCHOOL.lib;
  R(I, Lb[0], ceil(2), Lb[1] - Lb[0], F[1] - ceil(2), '#efe4cc');
  for (let x = 24; x < 520; x += 60) windowTall(I, x, F[1] - 126, 40, 92);
  floorSlab(I, Lb[0], Lb[1], F[1]); floorSlab(I, Lb[0], Lb[1], F[2]);
  for (let x = 20; x < 540; x += 58) for (let t = 0; t < 3; t++) { const yy = F[2] - 42 * (t + 1) + 4; R(I, x, yy, 50, 36, '#4a4a52'); for (let k = 0; k < 9; k++) R(I, x + 2 + k * 5.3, yy + 4, 4, 30, ['#a83a3a', '#3a5a8a', '#3a7a4a', '#c8a040', '#7a4a8a'][(k + t + x) % 5]); R(I, x, yy + 34, 50, 2, '#2a2a32'); }
  for (let t = 1; t < 3; t++) { R(I, 12, F[2] - 42 * t + 2, 540, 3, '#3a3a42'); for (let x = 16; x < 552; x += 6) R(I, x, F[2] - 42 * t - 6, 1, 8, '#5a5a62'); }
  const SP = schSpiralPath(); I.g.strokeStyle = '#3a3a42'; I.g.lineWidth = 3; I.g.beginPath(); SP.forEach(([x, y], i) => (i ? I.g.lineTo(x, Y(y)) : I.g.moveTo(x, Y(y)))); I.g.stroke();
  for (let i = 0; i < SP.length; i++) R(I, SP[i][0] - 6, SP[i][1], 12, 2, '#5a5a62');
  R(I, SCHOOL.spiral.x - 1, F[2], 3, F[1] - F[2], '#2a2a32');
  for (let x = 40; x < 400; x += 110) { R(I, x, F[1] - 26, 70, 3, '#a87a4a'); R(I, x + 4, F[1] - 23, 3, 23, WOOD3); R(I, x + 63, F[1] - 23, 3, 23, WOOD3); }
  // ================= 渡り廊下 =================
  for (const [a, b] of [SCHOOL.wl, SCHOOL.wr]) { R(I, a, F[1] - 104, b - a, 104, '#e8e0c8'); for (let x = a + 10; x < b - 10; x += 46) R(I, x, F[1] - 92, 34, 60, GLASS); for (let x = a; x < b; x += 46) R(I, x, F[1] - 104, 4, 104, IV3); floorSlab(I, a, b, F[1]); R(I, a, F[1] - 108, b - a, 6, IV3); }
  // ================= 講堂（別館） =================
  const Ad = SCHOOL.aud, Hc = SCHOOL.hall.ceil, Sx = SCHOOL.hall.stage, G2 = SCHOOL.hall.gal;
  R(I, Ad[0], Hc, Ad[1] - Ad[0], F[1] - Hc, '#efe6d2');
  for (let x = Ad[0]; x < Ad[1]; x += 72) R(I, x, Hc, 8, 18, WOOD2); R(I, Ad[0], Hc, Ad[1] - Ad[0], 6, WOOD3);
  for (let x = Ad[0] + 330; x < Sx - 60; x += 84) { R(I, x, F[1] - 250, 46, 196, GLASS); I.g.fillStyle = GLASS; I.g.beginPath(); I.g.arc(x + 23, Y(F[1] - 250), 23, Math.PI, 0); I.g.fill(); R(I, x + 22, F[1] - 272, 2, 218, '#e8e0cc'); for (let yy = F[1] - 230; yy < F[1] - 54; yy += 36) R(I, x, yy, 46, 2, '#e8e0cc'); R(I, x - 3, F[1] - 52, 52, 3, IV3); }
  for (let x = Ad[0] + 360; x < Sx - 40; x += 168) { R(I, x, Hc + 6, 1, 40, '#6a5a3a'); R(I, x - 12, Hc + 46, 25, 4, BRASS); for (let k = -2; k <= 2; k++) { R(I, x + k * 6, Hc + 50, 2, 6, BRASS); R(I, x + k * 6, Hc + 44, 2, 3, '#fff6c0'); } }
  poly(I, [[Ad[0], F[1] + SL], [Ad[0], floorY('f1', Ad[0] + 21)], [Ad[0] + 20, floorY('f1', Ad[0] + 21)], [Sx - 34, F[1]], [Sx - 34, F[1] + SL]], FLOORW);
  R(I, G2[0], F[2], G2[1] - G2[0], SL + 6, '#9a8a6a'); R(I, G2[0], F[2], G2[1] - G2[0], 3, FLOORW);
  R(I, G2[0], F[2] - 30, G2[1] - G2[0], 3, WOOD2); for (let x = G2[0]; x < G2[1]; x += 8) R(I, x, F[2] - 28, 2, 28, WOOD);
  for (const x of [5040, 5150]) R(I, x, F[2] + SL + 6, 8, F[1] - F[2] - SL - 26, IV3);
  drawFlight(I, 5520, floorY('f1', 5520), 5268, F[2], false); line(I, 5520, floorY('f1', 5520) - 30, 5268, F[2] - 30, '#8a6a30', 2);
  R(I, Sx - 34, F[1] - 36, 34, 36, WOOD2); for (let k = 0; k < 6; k++) R(I, Sx - 34 + k * 6, F[1] - 6 * (k + 1), 6, 6 * (k + 1), '#c8a070');
  R(I, Sx, F[1] - 36, Ad[1] - Sx, 36, WOOD3); R(I, Sx, F[1] - 36, Ad[1] - Sx, 4, '#c8925a'); for (let x = Sx; x < Ad[1]; x += 18) R(I, x, F[1] - 36, 1, 4, WOOD3);
  R(I, Sx, F[1] - 36 - 216, 12, 216, '#c8b890'); R(I, Sx, F[1] - 36 - 216, Ad[1] - Sx, 16, '#c8b890');
  R(I, Sx + 12, F[1] - 36 - 200, Ad[1] - Sx - 12, 200, '#3a3048');
  R(I, Sx + 12, F[1] - 36 - 200, Ad[1] - Sx - 12, 22, '#8a1a2a'); for (let x = Sx + 12; x < Ad[1]; x += 12) R(I, x, F[1] - 36 - 180, 6, 8, '#6a1020');
  for (const [a, w] of [[Sx + 12, 28], [Ad[1] - 30, 30]]) { R(I, a, F[1] - 36 - 178, w, 178, '#9a2030'); for (let x = a + 3; x < a + w; x += 6) R(I, x, F[1] - 36 - 178, 2, 178, '#7a1424'); R(I, a, F[1] - 36 - 70, w, 4, BRASS); }
  R(I, Sx + 40, F[1] - 36 - 160, Ad[1] - Sx - 80, 4, '#2a2a2a'); for (let x = Sx + 50; x < Ad[1] - 40; x += 28) { R(I, x, F[1] - 36 - 156, 8, 8, '#3a3a3a'); R(I, x + 2, F[1] - 36 - 149, 4, 2, '#f8e8a0'); }
  R(I, Ad[0], F[1] - 108, 10, 108, IV3);
  // ================= 廊下の奥の壁 =================
  for (const fl of [1, 2, 3]) {
    const fy = F[fl], cy = ceil(fl), xs = fl === 1 ? [1008, 4608] : fl === 2 ? [1224, 4392] : [2484, 3132];
    R(Wl, xs[0], cy, xs[1] - xs[0], fy - cy, IV);
    R(Wl, xs[0], fy - 32, xs[1] - xs[0], 32, '#c8b898'); R(Wl, xs[0], fy - 33, xs[1] - xs[0], 1, WOOD2); for (let x = xs[0]; x < xs[1]; x += 36) R(Wl, x, fy - 32, 1, 32, '#b4a484');
    R(Wl, xs[0], cy, xs[1] - xs[0], 5, IV3);
  }
  for (const r of SCH_ROOMS) {
    const fy = F[r.fl], cy = ceil(r.fl);
    R(Wl, r.x0 - 3, cy, 6, fy - cy, IV3);
    const gw = 60, gh = 60;
    for (let x = r.x0 + 70; x + gw < r.x1 - 60; x += gw + 26) { R(Wl, x - 3, fy - 33 - gh - 6, gw + 6, gh + 6, WOOD); R(Wl, x, fy - 33 - gh - 3, gw, gh, 'rgba(190,226,244,.5)'); for (let k = 1; k < 3; k++) { R(Wl, x + gw * k / 3 - 1, fy - 33 - gh - 3, 2, gh, WOOD); R(Wl, x, fy - 33 - gh - 3 + gh * k / 3 - 1, gw, 2, WOOD); } }
    for (let x = r.x0 + 20; x < r.x1 - 30; x += 40) R(Wl, x, cy + 10, 30, 14, 'rgba(190,226,244,.45)');
    for (let x = r.x0 + 70; x < r.x1 - 60; x += 26) { R(Wl, x, fy - 30, 24, 26, WOOD); R(Wl, x + 11, fy - 18, 2, 2, '#e8c870'); }
    R(Wl, (r.x0 + r.x1) / 2 - 30, cy + 28, 60, 12, '#f8f4e8'); T(Wl, r.name, (r.x0 + r.x1) / 2, cy + 34, 8, '#3a2a1a');
    for (const dx of r.doors) { Wl.g.clearRect(Math.round(dx - 16), Math.round(Y(fy - 68)), 32, 68); R(Wl, dx - 19, fy - 71, 38, 3, WOOD2); R(Wl, dx - 19, fy - 71, 3, 71, WOOD2); R(Wl, dx + 16, fy - 71, 3, 71, WOOD2); }
    if (r.x1 - r.x0 >= 280) { R(Wl, r.x0 + 14, fy - 112, 40, 30, '#b88a5a'); R(Wl, r.x0 + 16, fy - 110, 36, 26, '#d8c8a0'); for (let k = 0; k < 3; k++) R(Wl, r.x0 + 19 + k * 11, fy - 107 + (k % 2) * 5, 9, 12, ['#f8f8f0', '#f8e8a8', '#d8e8f8'][k]); }
  }
  for (const [fl, x] of [[1, 1250], [1, 4200], [2, 1250], [2, 4200]]) { const fy = F[fl]; R(Wl, x - 2, fy - 44, 50, 6, '#d8d8d4'); R(Wl, x, fy - 38, 46, 38, '#b8b8b4'); for (let k = 0; k < 4; k++) { R(Wl, x + 5 + k * 11, fy - 50, 2, 6, '#9a9a9a'); R(Wl, x + 4 + k * 11, fy - 50, 4, 1, '#9a9a9a'); } }
  for (const [fl, x] of [[1, 1200], [2, 2160], [1, 4380], [2, 3440]]) { const fy = F[fl]; R(Wl, x, fy - 92, 20, 30, '#c82a2a'); R(Wl, x + 2, fy - 88, 16, 5, '#f8f8f0'); }
  Wl.g.clearRect(2700, Y(ceil(1)), 432, FH - SL); Wl.g.clearRect(2940, Y(ceil(2)), 192, FH - SL); Wl.g.clearRect(2940, Y(ceil(3)), 192, FH - SL);
  R(Wl, 2697, ceil(1), 6, FH - SL, IV3); R(Wl, 2937, ceil(2), 6, FH - SL, IV3); R(Wl, 2937, ceil(3), 6, FH - SL, IV3);
  // 屋上：防水の床、奥の手すり壁（腰の高さ）、給水タンク、避雷針、物干し
  for (const [a, b] of [[1224, 2484], [3132, 4392]]) {
    R(I, a, F[3], b - a, SL, '#b8b0a0'); R(I, a, F[3] - 2, b - a, 2, '#d8d0c0');
    R(I, a, F[3] - 40, b - a, 38, '#e2d8c0'); R(I, a, F[3] - 42, b - a, 3, IV3); for (let x = a + 30; x < b; x += 72) R(I, x, F[3] - 40, 2, 38, '#cfc4a8');
    for (let x = a; x < b; x += 8) R(I, x, F[3] - 62, 1, 20, '#8a8a8a'); R(I, a, F[3] - 63, b - a, 2, '#9a9a9a'); // 後からつけた転落防止の柵
  }
  for (const x of [1500, 3900]) { R(I, x - 26, F[3] - 30, 4, 30, '#6a6a6a'); R(I, x + 22, F[3] - 30, 4, 30, '#6a6a6a'); R(I, x - 30, F[3] - 92, 60, 62, '#a8b8c0'); R(I, x - 30, F[3] - 92, 60, 4, '#c8d4d8'); for (let k = 0; k < 4; k++) R(I, x - 30, F[3] - 80 + k * 14, 60, 1, '#8a9aa0'); R(I, x - 4, F[3] - 100, 8, 8, '#8a9aa0'); }
  for (const x of [2100, 3500]) { R(I, x, F[3] - 50, 2, 50, '#8a8a8a'); R(I, x + 60, F[3] - 50, 2, 50, '#8a8a8a'); R(I, x, F[3] - 50, 62, 1, '#6a6a6a'); for (let k = 0; k < 4; k++) R(I, x + 6 + k * 14, F[3] - 49, 10, 14 + (k % 2) * 6, ['#f4f4f0', '#a8c8e8', '#f8e0e0', '#f4f4f0'][k]); }
  // ================= 外観（正面） =================
  const wall = (x0, x1, top, bot) => { R(Fa, x0, top, x1 - x0, bot - top, IV); R(Fa, x0, top, x1 - x0, 5, IV3); R(Fa, x0, bot - 8, x1 - x0, 8, '#b8ae98'); };
  wall(1224, 4392, ceil(2) - 14, F[1] + 10); wall(1008, 1224, ceil(1) - 10, F[1] + 10); wall(4392, 4608, ceil(1) - 10, F[1] + 10);
  for (const fl of [1, 2]) {
    const fy = F[fl], xs = fl === 1 ? [1022, 4594] : [1240, 4376];
    for (let x = xs[0]; x < xs[1] - 40; x += 54) { if (x > 2470 && x < 3140) continue; windowTall(Fa, x, fy - 126, 40, 104, '#9ac8e0'); }
    R(Fa, fl === 1 ? 1008 : 1224, fy + 4, fl === 1 ? 3600 : 3168, 3, IV3);
  }
  R(Fa, 1224, F[3] - 30, 1260, 30, IV); R(Fa, 3132, F[3] - 30, 1260, 30, IV); R(Fa, 1224, F[3] - 33, 1260, 4, IV3); R(Fa, 3132, F[3] - 33, 1260, 4, IV3);
  wall(2484, 3132, ceil(3) - 20, F[1] + 10);
  for (let x = 2494; x < 3122; x += 48) R(Fa, x, ceil(3) - 14, 8, F[1] - ceil(3) + 14, IV2);
  for (const fl of [1, 2, 3]) for (let x = 2510; x < 3110; x += 48) { if (fl === 1 && x > 2700 && x < 2940) continue; windowTall(Fa, x, F[fl] - 124, 26, 100, '#9ac8e0'); }
  R(Fa, 2484, ceil(3) - 26, 648, 8, IV3); for (let x = 2494; x < 3122; x += 24) R(Fa, x, ceil(3) - 34, 12, 8, IV2);
  R(Fa, 2700, F[1] - 112, 240, 14, IV); R(Fa, 2700, F[1] - 114, 240, 4, IV3); for (const x of [2708, 2760, 2870, 2922]) R(Fa, x, F[1] - 98, 10, 98, IV2);
  R(Fa, 2780, F[1] - 80, 80, 80, '#5a7a98'); R(Fa, 2819, F[1] - 80, 2, 80, '#3a4a5a'); for (const x of [2786, 2826]) R(Fa, x, F[1] - 74, 28, 40, '#8ab0c8'); R(Fa, 2740, F[1] + 2, 160, 8, '#c8c0b0');
  wall(0, 648, ceil(2) - 10, F[1] + 10);
  for (const fl of [1, 2]) for (let x = 28; x < 620; x += 66) { windowTall(Fa, x, F[fl] - 124, 40, 100, '#9ac8e0'); R(Fa, x - 6, F[fl] - 132, 52, 5, '#c8b080'); }
  for (let x = 0; x < 648; x += 30) R(Fa, x, ceil(2) - 18, 14, 8, '#c8b080');
  wall(Ad[0], Ad[1], Hc - 12, F[1] + 10);
  poly(Fa, [[Ad[0] - 10, Hc - 12], [(Ad[0] + Ad[1]) / 2, Hc - 90], [Ad[1] + 10, Hc - 12]], '#b8ac90');
  for (let x = Ad[0] + 40; x < Ad[1] - 40; x += 84) { R(Fa, x, F[1] - 250, 46, 196, '#9ac8e0'); Fa.g.fillStyle = '#9ac8e0'; Fa.g.beginPath(); Fa.g.arc(x + 23, Y(F[1] - 250), 23, Math.PI, 0); Fa.g.fill(); R(Fa, x + 22, F[1] - 272, 2, 218, IV); }
  for (const [a, b] of [SCHOOL.wl, SCHOOL.wr]) { R(Fa, a, F[1] - 112, b - a, 12, IV); for (let x = a + 4; x < b; x += 46) R(Fa, x, F[1] - 100, 8, 100, IV2); }
  schCanv = { interior: I.c, walls: Wl.c, facade: Fa.c };
}
function drawSchool() {
  if (!schCanv) buildSchoolCanvases();
  const S = schoolState(), p = st.p, ox = Math.round(schGX() - st.camX);
  if (ox > W || ox + SCH_W < 0) return;
  ctx.fillStyle = '#c8d8a0'; ctx.fillRect(ox + 1008, 132, 3600, 14);
  const fx = ox + 2400; ctx.fillStyle = '#b8b4a8'; ctx.fillRect(fx - 30, 138, 60, 8); ctx.fillStyle = '#8ac8e8'; ctx.fillRect(fx - 26, 138, 52, 4);
  for (let i = 0; i < 7; i++) { const t = (frame + i * 7) % 34; ctx.fillStyle = 'rgba(200,235,255,.8)'; ctx.fillRect(fx - 1 + (i - 3) * 4 * t / 34, 138 - 22 * Math.sin(t / 34 * Math.PI), 2, 2); }
  if (st.facade < 0.98) {
    ctx.drawImage(schCanv.interior, ox, SCH_Y0);
    if (S.stageLight) { const sx = ox + SCHOOL.hall.stage; ctx.fillStyle = 'rgba(255,240,180,.28)'; ctx.beginPath(); ctx.moveTo(sx + 70, SCHOOL.F[1] - 190); ctx.lineTo(sx + 20, SCHOOL.F[1] - 36); ctx.lineTo(sx + 230, SCHOOL.F[1] - 36); ctx.lineTo(sx + 180, SCHOOL.F[1] - 190); ctx.fill(); }
    for (const o of S.objs) drawSchObj(o, ox, S);
    const cur = p.room ? schRoom(p.room) : null;
    if (cur) {
      const top = SCHOOL.F[cur.fl] - SCHOOL.FH + SCHOOL.slab;
      ctx.save(); ctx.beginPath(); ctx.rect(ox + cur.x0, top, cur.x1 - cur.x0, SCHOOL.FH); ctx.clip(); ctx.globalAlpha = 0.16; ctx.drawImage(schCanv.walls, ox, SCH_Y0); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(-10, -1000, W + 20, 3000); ctx.rect(ox + cur.x1, top, -(cur.x1 - cur.x0), SCHOOL.FH); ctx.clip('evenodd'); ctx.drawImage(schCanv.walls, ox, SCH_Y0); ctx.restore();
    } else ctx.drawImage(schCanv.walls, ox, SCH_Y0);
    for (const k in S.doors) {
      const D = S.doors[k], fy = SCHOOL.F[D.room.fl], x = Math.round(ox + D.x - 16 + D.open * 30), a = cur === D.room ? 0.3 : 1;
      if (x > W + 40 || x < -40) continue;
      ctx.globalAlpha = a; ctx.fillStyle = WOOD; ctx.fillRect(x, fy - 68, 32, 68); ctx.fillStyle = WOOD2; ctx.fillRect(x, fy - 68, 32, 2); ctx.fillRect(x, fy - 2, 32, 2); ctx.fillRect(x, fy - 68, 2, 68); ctx.fillRect(x + 30, fy - 68, 2, 68);
      ctx.fillStyle = 'rgba(210,232,244,.9)'; ctx.fillRect(x + 4, fy - 64, 24, 28); ctx.fillStyle = WOOD2; ctx.fillRect(x + 15, fy - 64, 2, 28); ctx.fillRect(x + 4, fy - 51, 24, 2); ctx.fillRect(x + 25, fy - 34, 3, 8); ctx.globalAlpha = 1;
    }
    S.hdoors.forEach((D, i) => {
      const d = SCH_HDOORS[i], fy = floorY(d.seg, d.x), x = ox + d.x; if (x < -60 || x > W + 60) return;
      const c = Math.cos(D.open * Math.PI / 2);
      if (d.kind === 'double') { const w = Math.max(2, Math.round(d.w / 2 * c)); for (const s of [-1, 1]) { ctx.fillStyle = WOOD2; ctx.fillRect(x + (s < 0 ? -w : 0), fy - 96, w, 96); ctx.fillStyle = WOOD; if (w > 8) ctx.fillRect(x + (s < 0 ? -w + 3 : 3), fy - 90, w - 6, 84); ctx.fillStyle = BRASS; if (w > 6) ctx.fillRect(x + (s < 0 ? -5 : 3), fy - 50, 2, 8); } ctx.fillStyle = WOOD3; ctx.fillRect(x - d.w / 2 - 4, fy - 100, d.w + 8, 4); }
      else { const w = Math.max(2, Math.round(d.w * c)); ctx.fillStyle = '#7a8a9a'; ctx.fillRect(x, fy - 76, w, 76); ctx.fillStyle = '#c8d0d8'; if (w > 10) ctx.fillRect(x + 4, fy - 70, w - 8, 20); ctx.fillStyle = '#4a5a6a'; ctx.fillRect(x - 3, fy - 80, 3, 80); }
    });
  }
  if (st.facade > 0.02) { ctx.globalAlpha = Math.min(1, st.facade); ctx.drawImage(schCanv.facade, ox, SCH_Y0); ctx.globalAlpha = 1; }
}
function drawSchoolFront() {
  const p = st.p; if (!(p.fl > 0 || p.path) || !schCanv) return;
  const ox = Math.round(schGX() - st.camX), S = SCHOOL.stair;
  for (let k = 1; k <= 2; k++) {
    const y0 = SCHOOL.F[k], ym = y0 - RISE, X = (x) => ox + x;
    if (X(S.a) > W + 60 || X(S.a + S.run) < -60) continue;
    ctx.strokeStyle = 'rgba(200,160,80,.95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(S.a) - 6, y0 - 31); ctx.lineTo(X(S.a + S.run), ym - 31); ctx.lineTo(X(S.a + S.run + S.land + 4), ym - 31); ctx.stroke();
    ctx.fillStyle = 'rgba(150,120,70,.75)'; for (let i = 0; i <= 12; i++) { const x = X(S.a + S.run * i / 12), y = y0 - RISE * i / 12; ctx.fillRect(x, y - 30, 2, 30); }
    ctx.fillStyle = '#8a6a30'; ctx.fillRect(X(S.a) - 8, y0 - 36, 6, 36); ctx.fillRect(X(S.a + S.run + S.land + 2), ym - 36, 6, 36);
    const statue = (kind, x, y) => {
      ctx.fillStyle = '#b88a3a';
      if (kind === 'rabbit') { ctx.fillRect(x - 4, y - 6, 9, 5); ctx.fillRect(x + 3, y - 9, 4, 4); ctx.fillRect(x + 4, y - 14, 1, 5); ctx.fillRect(x + 6, y - 14, 1, 5); ctx.fillStyle = '#e0b860'; ctx.fillRect(x - 3, y - 6, 4, 1); }
      else if (kind === 'sleep') { ctx.fillRect(x - 5, y - 4, 11, 4); ctx.fillRect(x + 4, y - 6, 4, 3); ctx.fillRect(x + 7, y - 5, 5, 1); if (frame % 60 < 40) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 8, y - 11 - (frame % 60) / 10, 2, 2); } }
      else { ctx.fillRect(x - 5, y - 4, 10, 4); ctx.fillStyle = '#e0b860'; ctx.fillRect(x - 4, y - 6, 8, 2); ctx.fillStyle = '#b88a3a'; ctx.fillRect(x + 5, y - 4, 3, 3); ctx.fillRect(x - 4, y, 2, 1); ctx.fillRect(x + 3, y, 2, 1); }
    };
    if (k === 1) { statue('turtle', X(S.a) - 4, y0 - 37); statue('rabbit', X(S.a) + 8, y0 - 33); statue('turtle', X(S.a + S.run * 0.55), y0 - RISE * 0.55 - 33); }
    else statue('sleep', X(S.a + S.run + 12), ym - 33);
  }
  const y3 = SCHOOL.F[3]; if (ox + S.a > -40 && ox + S.a < W + 40) { ctx.fillStyle = '#b88a3a'; ctx.fillRect(ox + S.a + 2, y3 - 34, 10, 4); ctx.fillStyle = '#e0b860'; ctx.fillRect(ox + S.a + 3, y3 - 36, 8, 2); if (frame % 40 < 20) { ctx.fillStyle = '#f8e060'; ctx.fillRect(ox + S.a + 6, y3 - 42, 2, 2); ctx.fillRect(ox + S.a + 2, y3 - 40, 2, 2); ctx.fillRect(ox + S.a + 11, y3 - 40, 2, 2); } }
  for (const fl of [1, 2, 3]) {
    const fy = SCHOOL.F[fl], xs = fl === 1 ? [1008, 4608] : fl === 2 ? [1224, 4392] : [2484, 3132];
    const a = st.camX - schGX() - 40, b = st.camX - schGX() + W + 40;
    for (let x = xs[0] + Math.max(0, Math.ceil((a - xs[0]) / 216)) * 216; x <= Math.min(xs[1], b); x += 216) { ctx.fillStyle = 'rgba(232,222,196,.33)'; ctx.fillRect(ox + x - 6, fy - SCHOOL.FH + SCHOOL.slab, 12, SCHOOL.FH - SCHOOL.slab); ctx.fillStyle = 'rgba(170,160,140,.55)'; ctx.fillRect(ox + x + 40, fy - 6, 44, 8); for (let i = 0; i < 8; i++) ctx.fillRect(ox + x + 42 + i * 5, fy - 10, 2, 4); }
  }
  for (const f of st.schFx || []) text(f.txt, f.x - st.camX, f.y - (40 - f.t) * 0.3, 9, f.col);
}
function drawSchObj(o, ox, S) {
  const x = Math.round(ox + o.x); if (x < -60 || x > W + 60) return;
  const y = Math.round(o.y - o.z);
  const R = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(dx, dy, w, h); };
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1);
  switch (o.kind) {
    case 'desk': R(-10, -26, 20, 3, '#c8925a'); R(-9, -23, 2, 23, '#6a6a6a'); R(7, -23, 2, 23, '#6a6a6a'); R(-9, -22, 18, 6, '#8a6a4a'); break;
    case 'desk2': R(-16, -26, 32, 3, '#a87a4a'); R(-15, -23, 3, 23, '#6a4a2a'); R(12, -23, 3, 23, '#6a4a2a'); R(-15, -22, 30, 7, '#8a5a34'); break;
    case 'chair': R(-5, -15, 10, 2, '#c8925a'); R(3, -30, 2, 15, '#8a6a4a'); R(-1, -30, 6, 6, '#c8925a'); R(-5, -13, 1, 13, '#6a6a6a'); R(4, -13, 1, 13, '#6a6a6a'); break;
    case 'tdesk': R(-22, -27, 44, 3, '#8a6a4a'); R(-21, -24, 42, 24, '#a07850'); R(-6, -18, 12, 2, '#6a4a2a'); break;
    case 'board': { const n = S.doodles[o.room] || 0; ctx.fillStyle = '#fcfcfc'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; const msgs = ['おでん', 'ちくわ参上', '大根LOVE', 'たまごは正義']; for (let i = 0; i < n; i++) ctx.fillText(msgs[i], -32 + (i % 2) * 60, -74 + Math.floor(i / 2) * 16); break; }
    case 'labtable': R(-30, -30, 60, 4, '#2a2a2a'); R(-28, -26, 56, 26, '#5a5a5a'); R(-22, -38, 3, 8, '#9a9a9a'); R(-22, -38, 8, 2, '#9a9a9a'); break;
    case 'beaker': if (o.broken && !o.flying) { R(-4, -1, 8, 1, '#c8e8f0'); break; } R(-3, -9, 6, 9, 'rgba(200,235,245,.9)'); R(-3, -5, 6, 5, 'rgba(120,200,120,.8)'); break;
    case 'skeleton': if (o.broken) break; R(-4, -60, 8, 8, '#f4f4ec'); R(-1, -52, 2, 24, '#f4f4ec'); R(-8, -50, 16, 2, '#f4f4ec'); for (let i = 0; i < 5; i++) R(-5, -47 + i * 3, 10, 1, '#f4f4ec'); R(-4, -28, 1, 26, '#f4f4ec'); R(3, -28, 1, 26, '#f4f4ec'); R(-2, -57, 1, 2, '#222'); R(1, -57, 1, 2, '#222'); R(-2, -2, 4, 2, '#888'); break;
    case 'bone': R(-3, -1, 7, 2, '#f4f4ec'); break;
    case 'stuffed': R(-6, -12, 12, 9, '#8a6a4a'); R(4, -15, 5, 5, '#8a6a4a'); R(7, -14, 1, 1, '#000'); R(-7, -3, 14, 3, '#5a3a24'); break;
    case 'jars': if (o.broken && !o.flying) { R(-10, -1, 20, 1, '#a8c8a0'); break; } for (let i = 0; i < 3; i++) R(-10 + i * 7, -11, 5, 11, 'rgba(168,200,160,.9)'); break;
    case 'sofa': R(-22, -16, 44, 12, '#8a2a3a'); R(-22, -28, 8, 28, '#7a2030'); R(-22, -4, 3, 4, '#3a1a10'); R(19, -4, 3, 4, '#3a1a10'); break;
    case 'ltable': R(-16, -16, 32, 3, '#6a3a1a'); R(-2, -13, 4, 13, '#6a3a1a'); R(-8, -2, 16, 2, '#6a3a1a'); break;
    case 'vase': if (o.broken && !o.flying) { R(-4, -1, 8, 1, '#3a6aa8'); break; } R(-3, -9, 6, 9, '#3a6aa8'); R(-4, -16, 2, 7, '#3a8a3a'); R(1, -17, 3, 8, '#c83a5a'); break;
    case 'sdesk': R(-20, -27, 40, 3, '#8a8478'); R(-19, -24, 38, 24, '#a8a090'); R(-8, -38, 14, 11, '#3a3a44'); R(8, -30, 10, 3, '#f4f4f0'); break;
    case 'chime': R(-8, -52, 16, 22, '#c8c8c0'); R(-6, -48, 4, 4, S.chime > 0 ? '#f83a3a' : '#8a2a2a'); R(2, -48, 4, 4, '#3a8a3a'); R(-6, -40, 12, 2, '#6a6a6a'); R(-1, -30, 2, 30, '#8a8478'); break;
    case 'pdesk': R(-30, -28, 60, 4, '#5a3418'); R(-29, -24, 58, 24, '#6a4020'); R(-14, -36, 8, 8, '#c8a040'); break;
    case 'trophy': if (o.broken) { R(-6, -2, 12, 2, '#c8a040'); break; } R(-20, -64, 40, 64, '#6a4020'); for (const [dx, dy] of [[-14, -58], [2, -56], [-10, -34], [6, -32]]) { R(dx, dy, 7, 10, '#d8b040'); R(dx + 1, dy + 10, 5, 2, '#a88020'); } R(-16, -40, 32, 2, '#3a2a1a'); break;
    case 'bed': R(-30, -22, 60, 8, '#f4f4f8'); R(-30, -14, 60, 6, '#9a9a94'); R(-30, -26, 12, 4, '#f8f8fc'); R(-30, -8, 2, 8, '#6a6a6a'); R(28, -8, 2, 8, '#6a6a6a'); break;
    case 'scale': R(-8, -5, 16, 5, '#8a8a8a'); R(-1, -46, 2, 41, '#8a8a8a'); R(-6, -52, 12, 8, '#e8e8e0'); break;
    case 'rtable': R(-24, -26, 48, 3, '#a87a4a'); R(-22, -23, 3, 23, '#6a4a2a'); R(19, -23, 3, 23, '#6a4a2a'); break;
    case 'mtable': R(-44, -26, 88, 3, '#8a5a34'); R(-42, -23, 3, 23, '#5a3a20'); R(39, -23, 3, 23, '#5a3a20'); break;
    case 'piano': if (o.grand) { R(-44, -36, 80, 10, '#141418'); R(-44, -46, 52, 10, '#141418'); R(-40, -26, 4, 26, '#141418'); R(30, -26, 4, 26, '#141418'); R(-44, -30, 26, 3, '#f4f4f4'); R(-30, -12, 10, 2, '#141418'); } else { R(-24, -44, 48, 44, '#2a1a14'); R(-24, -24, 48, 4, '#f4f4f4'); R(-22, -42, 44, 14, '#3a2a20'); } break;
    case 'pew': R(-24, -16, 48, 3, '#8a5a34'); R(-24, -32, 4, 32, '#6a4020'); R(20, -14, 2, 14, '#5a3418'); R(-20, -16, 44, 1, '#a87a4a'); break;
    case 'drums': R(-14, -22, 18, 16, '#c83a3a'); R(-12, -20, 14, 12, '#e8e8e8'); R(6, -30, 10, 6, '#c83a3a'); R(-22, -30, 10, 5, '#c83a3a'); R(14, -44, 1, 14, '#888'); R(8, -44, 14, 2, '#e8c040'); R(-24, -40, 1, 10, '#888'); R(-30, -40, 12, 2, '#e8c040'); break;
    case 'amp': { const hh = o.small ? 26 : 44; R(-12, -hh, 24, hh, '#2a2a2a'); R(-10, -hh + 4, 20, hh - 14, '#4a4a4a'); R(-10, -8, 20, 3, '#c8a040'); break; }
    case 'mic': R(-1, -58, 2, 58, '#9a9a9a'); R(-3, -62, 6, 5, '#2a2a2a'); R(-6, -2, 12, 2, '#2a2a2a'); break;
    case 'lightsw': R(-8, -56, 16, 20, '#c8c8c0'); R(-5, -52, 4, 6, S.stageLight ? '#f8e040' : '#6a6a6a'); R(1, -52, 4, 6, '#6a6a6a'); R(-1, -36, 2, 36, '#8a8478'); break;
  }
  ctx.restore();
}
// 案内は矢印だけ（文字は出さない）
function drawSchoolHints() {
  const p = st.p; if (!(p.fl > 0) || p.path) return;
  const lx = schLX(p), ox = schGX() - st.camX, fy = p.y, bob = Math.round(Math.sin(frame / 6) * 2);
  const arrow = (x, y, up) => { const X = Math.round(ox + x), Y2 = Math.round(y + bob); ctx.fillStyle = 'rgba(248,216,120,.9)'; if (up) { ctx.fillRect(X - 1, Y2, 3, 6); ctx.fillRect(X - 3, Y2 + 1, 7, 1); ctx.fillRect(X - 2, Y2, 5, 1); } else { ctx.fillRect(X - 1, Y2 - 6, 3, 6); ctx.fillRect(X - 3, Y2 - 1, 7, 1); ctx.fillRect(X - 2, Y2, 5, 1); } };
  if (p.room) { const r = schRoom(p.room); for (const dx of r.doors) if (Math.abs(lx - dx) < 30) arrow(dx, fy + 10, false); return; }
  const seg = p.seg, A = SCHOOL.stair.a;
  if ((seg === 'f1' || seg === 'f2') && Math.abs(lx - A) < 40) arrow(A, fy - 74, true);
  if ((seg === 'f2' || seg === 'f3') && Math.abs(lx - A) < 40) arrow(A, fy + 10, false);
  if (seg === 'f1' && Math.abs(lx - SCHOOL.spiral.x) < 40) arrow(SCHOOL.spiral.x, fy - 74, true);
  if (seg === 'f1' && Math.abs(lx - 5520) < 40) arrow(5520, fy - 74, true);
  if (seg === 'f1' && Math.abs(lx - SCHOOL.door) < 50) arrow(SCHOOL.door, fy + 10, false);
  for (const r of SCH_ROOMS) if (r.fl === p.fl && (seg === 'f1' || seg === 'f2' || seg === 'f3')) for (const dx of r.doors) if (Math.abs(lx - dx) < 24) arrow(dx, fy - 80, true);
}
function schoolSpot(boss) {
  if (boss) return { fl: 3, room: null, x: pick([1700, 3900]) };
  const r = pick(SCH_ROOMS.filter((r) => r.kind === 'class' || r.kind === 'science' || r.kind === 'music' || r.kind === 'staff'));
  return Math.random() < 0.25 ? { fl: pick([1, 2]), room: null, x: rand(1300, 4300) } : { fl: r.fl, room: r.id, x: (r.x0 + r.x1) / 2 };
}
function schoolBounds(fl, room) {
  if (room) { const r = schRoom(room); return [schGX() + r.x0 + 12, schGX() + r.x1 - 12]; }
  if (fl === 1) return [schGX() + 1020, schGX() + 4596];
  const seg = SCH_SEGS.find((s) => s.id === (fl === 2 ? 'f2' : 'f3'));
  return [schGX() + seg.x0 + 8, schGX() + seg.x1 - 8];
}
