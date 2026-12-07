'use strict';
// =====================================================================
// 学校（試作その16）
// 滋賀県の豊郷小学校旧校舎群（ヴォーリズ設計・1937年）の建物を手本にした、中を歩き回れる学校。
// ・正面から見て左から：図書館（2階建て）― 渡り廊下 ― 校舎（2階建て・中央だけ3階建ての塔屋、正面に車寄せ）― 渡り廊下 ― 講堂
// ・校舎は手前が長い廊下、奥に教室が並ぶ。廊下は1階が長く、2階は少し短い
// ・中央の階段は踊り場で折り返して3階まで。手すりには「ウサギとカメ」の像
//   （1階：並んでスタート／1階〜踊り場：歩くカメ／2階の踊り場：寝ているウサギ／3階：ゴールしたカメ）
// ・3階は唱歌室と会議室。塔屋の左右の扉から、2階の屋根の上（屋上）に出られる
// ・教室には引き戸から入る（ガラッ → 中へ → ピシャッ）。屋上の扉は開き戸（ガチャ → バタン）
// ・机やいす、黒板、ピアノ、理科室の骨格標本などに、おでんを当てると反応する（散らかしたままになる）
// 座標：学校の左端（図書館の左端）を0とする「学校の座標」。床の高さは足もとのy
// =====================================================================
const SCHOOL = {
  ox: 250,                                   // 学校エリアの中で、学校の左端の位置
  areaW: 4400,
  F: [null, 138, 10, -118],                  // 1階・2階・3階（＝屋上）の床
  FH: 128,
  lib: [0, 360], wl: [360, 480], main: [480, 3180], main2: [630, 3030], tower: [1590, 2070], wr: [3180, 3300], aud: [3300, 3900],
  door: 1830,                                // 正面玄関（車寄せ）
  stair: { x0: 1934, x1: 2044 },             // 中央階段（上り始めと踊り場）
  spiral: { x0: 300, x1: 344 },              // 図書館のらせん階段
  topY: -262, botY: 150,
};
// 歩ける床（つながっている範囲ごと）
const SCH_SEGS = [
  { id: 'f1', fl: 1, x0: 8, x1: 3892 },      // 1階：図書館・渡り廊下・校舎の廊下・講堂までひと続き
  { id: 'lib2', fl: 2, x0: 10, x1: 352 },     // 図書館2階（らせん階段で上がる）
  { id: 'f2', fl: 2, x0: 638, x1: 3022 },     // 校舎2階の廊下
  { id: 'f3', fl: 3, x0: 640, x1: 3020 },     // 3階：左の屋上・塔屋の廊下・右の屋上（扉で区切られる）
];
// 部屋（廊下の奥）。kind で中の家具が決まる
const SCH_ROOMS = [
  { fl: 1, x0: 630, x1: 870, name: '図書室', kind: 'books' },
  { fl: 1, x0: 870, x1: 1110, name: '1年1組', kind: 'class' },
  { fl: 1, x0: 1110, x1: 1350, name: '1年2組', kind: 'class' },
  { fl: 1, x0: 1350, x1: 1590, name: '2年1組', kind: 'class' },
  { fl: 1, x0: 1590, x1: 1740, name: '校長室', kind: 'principal' },
  { fl: 1, x0: 2070, x1: 2310, name: '職員室', kind: 'staff' },
  { fl: 1, x0: 2310, x1: 2550, name: '2年2組', kind: 'class' },
  { fl: 1, x0: 2550, x1: 2790, name: '3年1組', kind: 'class' },
  { fl: 1, x0: 2790, x1: 3030, name: '保健室', kind: 'nurse' },
  { fl: 2, x0: 630, x1: 870, name: '4年1組', kind: 'class' },
  { fl: 2, x0: 870, x1: 1110, name: '4年2組', kind: 'class' },
  { fl: 2, x0: 1110, x1: 1350, name: '5年1組', kind: 'class' },
  { fl: 2, x0: 1350, x1: 1590, name: '理科室', kind: 'science' },
  { fl: 2, x0: 1590, x1: 1740, name: '理科準備室', kind: 'prep' },
  { fl: 2, x0: 1740, x1: 1920, name: '貴賓室', kind: 'guest' },
  { fl: 2, x0: 2070, x1: 2310, name: '5年2組', kind: 'class' },
  { fl: 2, x0: 2310, x1: 2550, name: '6年1組', kind: 'class' },
  { fl: 2, x0: 2550, x1: 2790, name: '6年2組', kind: 'class' },
  { fl: 2, x0: 2790, x1: 3030, name: '復元教室', kind: 'oldclass' },
  { fl: 3, x0: 1590, x1: 1800, name: '唱歌室', kind: 'music' },
  { fl: 3, x0: 1800, x1: 1920, name: '会議室', kind: 'meeting' },
];
SCH_ROOMS.forEach((r, i) => { r.id = 'r' + i; r.doors = r.x1 - r.x0 >= 200 ? [r.x0 + 26, r.x1 - 26] : [(r.x0 + r.x1) / 2]; });
// 開き戸（屋上へ出る扉）。塔屋の左右の壁
const SCH_HDOORS = [{ fl: 3, x: 1590, side: -1 }, { fl: 3, x: 2070, side: 1 }];
// 階段：上る順の折れ線（床 → 踊り場 → 次の床）
function schStairPath(k) {
  const S = SCHOOL.stair, y0 = SCHOOL.F[k], ym = y0 - SCHOOL.FH / 2, y1 = y0 - SCHOOL.FH;
  return [[S.x0, y0], [S.x1, ym], [S.x1 + 16, ym], [S.x0 + 16, y1]];
}
function schSpiralPath() { // 図書館のらせん階段（小さく折り返しながら上る）
  const S = SCHOOL.spiral, y0 = SCHOOL.F[1], y1 = SCHOOL.F[2], pts = [];
  for (let i = 0; i <= 6; i++) pts.push([i % 2 ? S.x1 : S.x0, y0 + (y1 - y0) * i / 6]);
  return pts;
}
const pathLen = (P) => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
function pathAt(P, s) { // s=0〜1 → 位置と、その区間の横の向き
  const L = pathLen(P); let d = s * L;
  for (let i = 1; i < P.length; i++) {
    const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (d <= l || i === P.length - 1) { const u = l ? Math.min(1, d / l) : 0; return { x: P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, y: P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, dx: Math.sign(P[i][0] - P[i - 1][0]), dy: P[i][1] - P[i - 1][1] }; }
    d -= l;
  }
  return { x: P[0][0], y: P[0][1], dx: 1, dy: 0 };
}

// ---------- 状態（旅の間ずっと残る：開けた扉・散らかした机・黒板の落書き） ----------
function schoolState() {
  if (run.school) return run.school;
  const S = { doors: {}, hdoors: SCH_HDOORS.map(() => ({ open: 0, want: 0, t: 0 })), objs: [], doodles: {}, chime: 0 };
  for (const r of SCH_ROOMS) r.doors.forEach((x, i) => { S.doors[r.id + '_' + i] = { open: 0, want: 0, x, room: r, t: 0 }; });
  // 部屋の家具（当てると飛ぶ・壊れる・鳴る）
  const add = (o) => S.objs.push(Object.assign({ vx: 0, vy: 0, z: 0, rot: 0, down: false, t: 0 }, o));
  for (const r of SCH_ROOMS) {
    const y = SCHOOL.F[r.fl], w = r.x1 - r.x0;
    if (r.kind === 'class' || r.kind === 'oldclass') {
      add({ kind: 'board', x: r.x0 + 62, y, room: r.id, w: 70 });
      add({ kind: 'tdesk', x: r.x0 + 42, y, room: r.id });
      for (let i = 0; i < (r.kind === 'oldclass' ? 4 : 5); i++) { add({ kind: r.kind === 'oldclass' ? 'desk2' : 'desk', x: r.x0 + 104 + i * 26, y, room: r.id }); add({ kind: 'chair', x: r.x0 + 114 + i * 26, y, room: r.id }); }
    } else if (r.kind === 'science') {
      add({ kind: 'labtable', x: r.x0 + 70, y, room: r.id }); add({ kind: 'labtable', x: r.x0 + 140, y, room: r.id });
      add({ kind: 'beaker', x: r.x0 + 64, y: y - 15, room: r.id }); add({ kind: 'beaker', x: r.x0 + 146, y: y - 15, room: r.id });
      add({ kind: 'skeleton', x: r.x0 + 196, y, room: r.id }); add({ kind: 'stuffed', x: r.x0 + 222, y, room: r.id });
    } else if (r.kind === 'prep') { add({ kind: 'jars', x: r.x0 + 40, y, room: r.id }); add({ kind: 'jars', x: r.x0 + 100, y, room: r.id }); }
    else if (r.kind === 'guest') { add({ kind: 'sofa', x: r.x0 + 50, y, room: r.id }); add({ kind: 'ltable', x: r.x0 + 92, y, room: r.id }); add({ kind: 'sofa', x: r.x0 + 134, y, room: r.id, flip: true }); add({ kind: 'vase', x: r.x0 + 92, y: y - 12, room: r.id }); }
    else if (r.kind === 'staff') { for (let i = 0; i < 4; i++) add({ kind: 'sdesk', x: r.x0 + 40 + i * 44, y, room: r.id }); add({ kind: 'chime', x: r.x1 - 24, y, room: r.id }); }
    else if (r.kind === 'principal') { add({ kind: 'pdesk', x: r.x0 + 54, y, room: r.id }); add({ kind: 'trophy', x: r.x0 + 112, y, room: r.id }); }
    else if (r.kind === 'nurse') { add({ kind: 'bed', x: r.x0 + 60, y, room: r.id }); add({ kind: 'bed', x: r.x0 + 130, y, room: r.id }); add({ kind: 'scale', x: r.x0 + 200, y, room: r.id }); }
    else if (r.kind === 'books') { for (let i = 0; i < 3; i++) add({ kind: 'rtable', x: r.x0 + 70 + i * 60, y, room: r.id }); }
    else if (r.kind === 'music') { add({ kind: 'piano', x: r.x0 + 50, y: y - 10, room: r.id }); for (let i = 0; i < 4; i++) add({ kind: 'chair', x: r.x0 + 110 + i * 22, y, room: r.id }); }
    else if (r.kind === 'meeting') { add({ kind: 'mtable', x: r.x0 + 60, y, room: r.id }); add({ kind: 'chair', x: r.x0 + 30, y, room: r.id }); add({ kind: 'chair', x: r.x0 + 90, y, room: r.id, flip: true }); }
  }
  // 講堂：長いす、舞台のグランドピアノ
  for (let i = 0; i < 6; i++) add({ kind: 'pew', x: 3360 + i * 58, y: SCHOOL.F[1], room: null, slope: i });
  add({ kind: 'piano', x: 3820, y: SCHOOL.F[1] - 14, room: null, grand: true });
  // 図書館：閲覧机
  add({ kind: 'rtable', x: 90, y: SCHOOL.F[1], room: null }); add({ kind: 'rtable', x: 190, y: SCHOOL.F[1], room: null });
  run.school = S;
  return S;
}

// ---------- 学校の中の動き（cityMove から呼ぶ） ----------
const schGX = () => gX(areaInfo('gakko'), SCHOOL.ox);       // 学校の座標の0 → 通りの座標
const schLX = (p) => p.x - schGX();
function schSeg(p) { return SCH_SEGS.find((s) => s.fl === p.fl && (p.seg ? s.id === p.seg : schLX(p) >= s.x0 - 2 && schLX(p) <= s.x1 + 2)); }
const schRoom = (id) => SCH_ROOMS.find((r) => r.id === id);
function schoolEnter(p) { p.fl = 1; p.seg = 'f1'; p.room = null; p.y = SCHOOL.F[1] + 3; SE.plop(); schSay('ギィ…', SCHOOL.door, SCHOOL.F[1] - 70); floaters.push({ text: 'おじゃまします！', x: p.x - st.camX, y: p.y - 76, life: 50, col: 'w' }); }
function schSay(txt, lx, y, col) { st.schFx = st.schFx || []; st.schFx.push({ txt, x: schGX() + lx, y, t: 50, col: col || 'w' }); }
function schoolMove(p, mx, my, sp) {
  const S = schoolState(), lx = schLX(p);
  // 階段の上
  if (p.path) {
    const P = p.path.kind === 'spiral' ? schSpiralPath() : schStairPath(p.path.k), L = pathLen(P);
    const cur = pathAt(P, p.path.s);
    if (input.jumpPressed && p.path.s > 0.08) { p.path.slide = true; schSay('シャーーッ', cur.x, cur.y - 64, 'c'); SE.jump(); } // 手すりをすべり台に
    let v = p.path.slide ? -3.2 : (my < 0 ? 1 : my > 0 ? -1 : 0) || (mx && cur.dx ? mx * cur.dx : 0);
    p.path.s = Math.max(0, Math.min(1, p.path.s + v * sp / L));
    const q = pathAt(P, p.path.s);
    p.x = schGX() + q.x; p.y = q.y; p.z = 0;
    if (v) p.face = (v > 0 ? q.dx : -q.dx) || p.face;
    if (p.path.s >= 1) { p.fl = p.path.kind === 'spiral' ? 2 : p.path.k + 1; p.seg = p.path.kind === 'spiral' ? 'lib2' : (p.fl === 2 ? 'f2' : 'f3'); p.path = null; p.y = SCHOOL.F[p.fl]; }
    else if (p.path.s <= 0) { p.fl = p.path.kind === 'spiral' ? 1 : p.path.k; p.seg = p.fl === 1 ? 'f1' : 'f2'; if (p.path.slide) { shake = 4; schSay('すたっ', q.x, q.y - 60); } p.path = null; p.y = SCHOOL.F[p.fl]; }
    return;
  }
  const fy = SCHOOL.F[p.fl];
  p.y = Math.max(fy - 3, Math.min(fy + 3, p.y));
  // 部屋の中
  if (p.room) {
    const r = schRoom(p.room);
    p.x = Math.max(schGX() + r.x0 + 10, Math.min(schGX() + r.x1 - 10, p.x));
    if (my > 0 && p.y >= fy + 2) { const di = r.doors.findIndex((dx) => Math.abs(schLX(p) - dx) < 12); if (di >= 0) schUseDoor(r, di, false); }
    return;
  }
  const seg = schSeg(p) || SCH_SEGS[0];
  p.seg = seg.id;
  let x0 = seg.x0, x1 = seg.x1;
  // 屋上の扉：閉まっていたら通れない（近づくと開ける）
  if (seg.id === 'f3') {
    SCH_HDOORS.forEach((d, i) => {
      const D = S.hdoors[i], side = lx < d.x ? -1 : 1;
      if (Math.abs(lx - d.x) < 18 && D.open < 0.9) { if (mx === -side) { if (D.want === 0) { D.want = 1; SE.clank(); schSay('ガチャ', d.x, fy - 70); } } if (side < 0) x1 = Math.min(x1, d.x - 6); else x0 = Math.max(x0, d.x + 6); }
    });
  }
  p.x = Math.max(schGX() + x0, Math.min(schGX() + x1, p.x));
  const lx2 = schLX(p);
  // 階段に乗る
  if (seg.id === 'f1' && my < 0 && Math.abs(lx2 - SCHOOL.stair.x0) < 14) { p.path = { k: 1, s: 0.01 }; return; }
  if (seg.id === 'f2' && my < 0 && lx2 > SCHOOL.stair.x0 - 14 && lx2 < SCHOOL.stair.x0 + 22) { p.x = schGX() + SCHOOL.stair.x0; p.path = { k: 2, s: 0.01 }; return; } // 上を押し続けると3階まで
  if (seg.id === 'f2' && my > 0 && Math.abs(lx2 - (SCHOOL.stair.x0 + 16)) < 12) { p.path = { k: 1, s: 0.99 }; return; }
  if (seg.id === 'f3' && my > 0 && Math.abs(lx2 - (SCHOOL.stair.x0 + 16)) < 12) { p.path = { k: 2, s: 0.99 }; return; }
  if (seg.id === 'f1' && my < 0 && Math.abs(lx2 - SCHOOL.spiral.x0) < 12) { p.path = { kind: 'spiral', s: 0.01 }; return; }
  if (seg.id === 'lib2' && my > 0 && Math.abs(lx2 - pathAt(schSpiralPath(), 1).x) < 12) { p.path = { kind: 'spiral', s: 0.99 }; return; }
  // 教室の扉（上で入る）
  if (my < 0 && p.y <= fy - 2) {
    for (const r of SCH_ROOMS) if (r.fl === p.fl) { const di = r.doors.findIndex((dx) => Math.abs(lx2 - dx) < 10); if (di >= 0) { schUseDoor(r, di, true); return; } }
  }
  // 玄関から外へ
  if (seg.id === 'f1' && my > 0 && p.y >= fy + 2 && Math.abs(lx2 - SCHOOL.door) < 22) { p.fl = 0; p.seg = null; p.y = LANE_TOP + 1; SE.plop(); schSay('ギィ…バタン', SCHOOL.door, SCHOOL.F[1] - 60); }
}
// 引き戸：開ける → 通る → 閉まる
function schUseDoor(r, di, enter) {
  const S = schoolState(), D = S.doors[r.id + '_' + di], p = st.p;
  if (D.open < 0.95) { if (D.want === 0) { D.want = 1; SE.plop(); schSay('ガラッ', D.x, SCHOOL.F[r.fl] - 74); } return; }
  p.room = enter ? r.id : null; p.y = SCHOOL.F[r.fl] + (enter ? 2 : -2);
  D.closeT = 26; // 通ったら少しして閉まる
  if (enter && st.city) st.banner = { text: r.name, sub: FLOOR_NAME2[r.fl], t: 90 };
}
const FLOOR_NAME2 = [null, '1階', '2階', '3階'];
// 毎フレーム：扉の動き・飛んだ家具
function schoolUpdate() {
  const S = schoolState();
  for (const k in S.doors) {
    const D = S.doors[k];
    if (D.closeT > 0 && --D.closeT === 0) { D.want = 0; schSay('ピシャッ', D.x, SCHOOL.F[D.room.fl] - 74); SE.clank(); }
    D.open += (D.want - D.open) * 0.22;
  }
  S.hdoors.forEach((D, i) => {
    const d = SCH_HDOORS[i], p = st.p;
    if (D.want === 1 && D.open > 0.95 && !(p.fl === 3 && Math.abs(schLX(p) - d.x) < 26)) { D.t = (D.t || 0) + 1; if (D.t > 40) { D.want = 0; D.t = 0; schSay('バタン', d.x, SCHOOL.F[3] - 70); SE.clank(); shake = Math.max(shake, 2); } }
    D.open += (D.want - D.open) * 0.18;
  });
  for (const o of S.objs) {
    if (!o.flying) continue;
    o.t++; o.x += o.vx; o.z += o.vy; o.vy -= 0.35; o.rot += o.vr || 0.2; o.vx *= 0.98;
    if (o.lim) o.x = Math.max(o.lim[0], Math.min(o.lim[1], o.x));
    if (o.z <= 0) { o.z = 0; if (Math.abs(o.vy) > 2.5) { o.vy = -o.vy * 0.35; SE.plop(); } else { o.flying = false; o.down = true; o.rot = o.kind === 'chair' || o.kind === 'desk' ? Math.PI / 2 * (o.vx > 0 ? 1 : -1) : o.rot; } }
  }
  if (st.schFx) { for (const f of st.schFx) f.t--; st.schFx = st.schFx.filter((f) => f.t > 0); }
  if (S.chime > 0) S.chime--;
}
// おでんが学校の物に当たったとき（updateShots から）。当たったら true
function schoolShotHit(s) {
  const p = st.p; if (!st.city || !(p.fl > 0)) return false;
  const S = schoolState(), lx = s.x - schGX();
  if (p.room) { const r = schRoom(p.room); if (lx < r.x0 + 2 || lx > r.x1 - 2) { particles.push({ x: s.x, y: s.y - 20, vx: 0, vy: -0.5, life: 10, col: 'E', world: true }); return true; } } // 部屋の壁で止まる
  // 扉
  if (!p.room) for (const k in S.doors) { const D = S.doors[k]; if (D.room.fl === p.fl && Math.abs(lx - D.x) < 8 && Math.abs(s.y - SCHOOL.F[p.fl]) < 8 && !s.schHit) { s.schHit = true; D.want = D.want ? 0 : 1; schSay(D.want ? 'ガラッ' : 'ピシャッ', D.x, SCHOOL.F[p.fl] - 74); SE.clank(); return false; } }
  for (const o of S.objs) {
    if (o.room !== (p.room || null) || o.flying) continue;
    if (o.room === null && Math.abs(o.y - SCHOOL.F[p.fl]) > 30) continue;
    if (Math.abs(lx - o.x) > (o.w ? o.w / 2 : 10) || (s.hitObj && s.hitObj.has(o))) continue;
    (s.hitObj = s.hitObj || new Set()).add(o);
    schoolPoke(o, Math.sign(s.vx || s.face || 1));
    return o.kind !== 'board';
  }
  return false;
}
function schoolPoke(o, dir) {
  const S = schoolState(), r = o.room ? schRoom(o.room) : null, sx = o.x, sy = o.y - 50;
  const fly = (vx, vy, msg) => { o.flying = true; o.down = false; o.vx = vx * dir; o.vy = vy; o.vr = 0.25 * dir; if (r) o.lim = [r.x0 + 6, r.x1 - 6]; if (msg) schSay(msg, sx, sy); SE.hit(); };
  switch (o.kind) {
    case 'desk': case 'desk2': case 'chair': case 'labtable': case 'rtable': case 'sdesk': case 'ltable': case 'mtable': fly(2.4, 4, pick(['ガターン！', 'ガシャーン', 'ドンガラガッシャン'])); break;
    case 'beaker': case 'vase': case 'jars': o.broken = true; fly(1.5, 3, 'パリーン！'); noise(0.25, 0.08); break;
    case 'skeleton': o.broken = true; schSay('ガラガラガラ…（骨がばらばらに）', sx, sy, 'c'); SE.clank(); for (let i = 0; i < 6; i++) S.objs.push({ kind: 'bone', x: sx, y: o.y, room: o.room, flying: true, vx: rand(-2, 2), vy: rand(2, 5), z: 30, rot: 0, vr: rand(-0.4, 0.4), t: 0, lim: r ? [r.x0 + 6, r.x1 - 6] : null }); break;
    case 'stuffed': fly(1.8, 5, 'ぽふっ'); break;
    case 'board': { // 黒板に落書き
      const n = (S.doodles[o.room] || 0) + 1; S.doodles[o.room] = Math.min(4, n); schSay('カッカッカッ（落書き）', sx, sy, 'w'); SE.tick(); break;
    }
    case 'piano': { // ピアノが鳴る
      const notes = o.grand ? [523, 659, 784, 1046] : [392, 440, 494, 523];
      notes.forEach((f, i) => setTimeout(() => beep(f, 0.25, 'triangle', 0.07), i * 120));
      schSay(o.grand ? '♪ジャーン♪' : '♪ポロロン♪', sx, sy, 'y'); for (let i = 0; i < 6; i++) particles.push({ x: schGX() + sx + rand(-10, 10), y: o.y - 30, vx: rand(-0.5, 0.5), vy: -rand(0.5, 1.5), life: 40, col: 'y', world: true }); break;
    }
    case 'chime': { // 校内放送のチャイム
      if (S.chime > 0) break;
      S.chime = 300; schSay('キーンコーンカーンコーン', sx, sy, 'y');
      [659, 523, 587, 392, 392, 587, 659, 523].forEach((f, i) => setTimeout(() => beep(f, 0.6, 'sine', 0.06), i * 520));
      for (const e of st.enemies) if (!e.dead && e.state !== 'dead') { e.state = 'hurt'; e.t = 0; e.vx = 0; } // 宇宙人がびっくり
      break;
    }
    case 'bed': schSay('ぼふっ', sx, sy); break;
    case 'trophy': o.broken = true; schSay('カラーン', sx, sy); SE.clank(); break;
    case 'scale': schSay('ガチャン（体重計が鳴った）', sx, sy); break;
    case 'sofa': fly(1.2, 2.5, 'ドスン'); break;
    case 'pew': schSay('ゴトン', sx, sy); break;
    default: fly(2, 3, null);
  }
}

// =====================================================================
// 描画
// =====================================================================
let schCanv = null; // { interior, walls, facade } 静止している部分は先に描いておく
const SCH_W = 3900, SCH_Y0 = -270, SCH_H = 420;
const IV = '#efe6cf', IV2 = '#ddd2b8', IV3 = '#c8bc9e', WOOD = '#b98a56', WOOD2 = '#8e6638', FLOORW = '#a8774a';
function buildSchoolCanvases() {
  const mk = () => { const c = canvas(SCH_W, SCH_H); return { c, g: c.getContext('2d') }; };
  const I = mk(), Wl = mk(), Fa = mk();
  const Y = (y) => y - SCH_Y0;
  const R = (G, x, y, w, h, col) => { G.g.fillStyle = col; G.g.fillRect(Math.round(x), Math.round(Y(y)), Math.round(w), Math.round(h)); };
  const T = (G, s, x, y, size, col) => { G.g.fillStyle = col; G.g.font = 'bold ' + size + 'px "Hiragino Sans","Noto Sans JP",sans-serif'; G.g.textAlign = 'center'; G.g.textBaseline = 'middle'; G.g.fillText(s, Math.round(x), Math.round(Y(y))); };
  const F = SCHOOL.F, FH = SCHOOL.FH;
  // ---------- 中（部屋・図書館・講堂・階段） ----------
  // 教室の中：奥の壁（外の窓）・黒板・時計・後ろの棚
  for (const r of SCH_ROOMS) {
    const fy = F[r.fl], cy = fy - FH + 8, w = r.x1 - r.x0;
    R(I, r.x0, cy, w, fy - cy, r.kind === 'guest' ? '#e8dcc0' : '#f2ead6');
    R(I, r.x0, fy - 22, w, 22, r.kind === 'guest' ? '#8a5a3a' : '#d8ccb0'); // 腰壁
    R(I, r.x0, fy - 23, w, 1, WOOD2);
    // 外に面した大きな窓（天井近くまで）
    for (let x = r.x0 + 14; x < r.x1 - 24; x += 34) { R(I, x, cy + 12, 26, 64, '#bfe4f6'); R(I, x + 12, cy + 12, 2, 64, '#e8e0cc'); R(I, x, cy + 33, 26, 2, '#e8e0cc'); R(I, x, cy + 54, 26, 2, '#e8e0cc'); R(I, x - 1, cy + 76, 28, 3, '#d8ccb0'); }
    if (r.kind === 'class' || r.kind === 'oldclass') {
      R(I, r.x0 + 26, cy + 22, 74, 40, '#2e5a3e'); R(I, r.x0 + 24, cy + 20, 78, 2, WOOD2); R(I, r.x0 + 24, cy + 62, 78, 3, WOOD); // 黒板
      R(I, r.x0 + 6, fy - 6, 70, 6, WOOD); // 教壇
      I.g.fillStyle = '#fcfcfc'; I.g.beginPath(); I.g.arc(r.x0 + 63, Y(cy + 12), 5, 0, 7); I.g.fill(); R(I, r.x0 + 62, cy + 9, 1, 3, '#222'); // 時計
      R(I, r.x1 - 40, fy - 44, 34, 44, WOOD); for (let yy = fy - 42; yy < fy; yy += 11) for (let xx = r.x1 - 38; xx < r.x1 - 8; xx += 10) R(I, xx, yy, 8, 9, WOOD2); // 後ろの棚
      R(I, r.x1 - 60, cy + 20, 14, 20, '#f8f4e8'); R(I, r.x1 - 58, cy + 24, 10, 1, '#888'); R(I, r.x1 - 58, cy + 28, 10, 1, '#888'); // 時間割
      R(I, r.x0 + 30, cy + 4, 66, 9, '#f8f0d8'); T(I, pick(['なかよく', 'げんきに', 'すなおに', 'がんばる']), r.x0 + 63, cy + 8, 6, '#a83a3a'); // 学級目標
      R(I, r.x0 + 26, cy + 62, 74, 2, '#f8f8f0'); R(I, r.x0 + 40, cy + 60, 6, 2, '#c8a0a0'); // チョーク受けと黒板消し
      R(I, r.x1 - 58, fy - 50, 14, 50, '#8a8a90'); R(I, r.x1 - 57, fy - 48, 12, 1, '#6a6a70'); R(I, r.x1 - 47, fy - 30, 2, 4, '#3a3a3a'); // 掃除用具入れ
      for (const lx of [r.x0 + 70, r.x0 + 170]) { R(I, lx, cy, 1, 8, '#6a6a6a'); R(I, lx - 6, cy + 8, 13, 3, '#f4f4e8'); } // 天井の照明
    } else if (r.kind === 'science') { R(I, r.x0 + 20, cy + 22, 60, 34, '#2e5a3e'); R(I, r.x1 - 56, fy - 70, 50, 70, WOOD2); for (let yy = fy - 66; yy < fy - 4; yy += 16) R(I, r.x1 - 54, yy, 46, 12, '#c8e0e8'); }
    else if (r.kind === 'prep') { for (let x = r.x0 + 8; x < r.x1 - 10; x += 44) { R(I, x, fy - 76, 40, 76, WOOD2); for (let yy = fy - 72; yy < fy - 4; yy += 18) { R(I, x + 2, yy, 36, 14, '#d8e8e0'); for (let k = 0; k < 4; k++) R(I, x + 4 + k * 9, yy + 4, 5, 9, '#a8c8a0'); } } }
    else if (r.kind === 'guest') { R(I, r.x0 + 10, fy - 2, w - 20, 2, '#8a2a2a'); R(I, r.x0 + 70, cy + 18, 44, 30, '#c8a040'); R(I, r.x0 + 74, cy + 22, 36, 22, '#6a8a6a'); I.g.fillStyle = '#f8e8a0'; I.g.beginPath(); I.g.arc(r.x0 + 92, Y(cy + 8), 7, 0, 7); I.g.fill(); }
    else if (r.kind === 'staff') { R(I, r.x0 + 10, cy + 20, 60, 30, '#2e5a3e'); R(I, r.x1 - 34, fy - 36, 20, 24, '#9a9a94'); R(I, r.x1 - 30, fy - 32, 12, 6, '#3a3a3a'); }
    else if (r.kind === 'principal') { R(I, r.x0 + 30, cy + 18, 50, 30, '#c8a040'); R(I, r.x0 + 34, cy + 22, 42, 22, '#7a9ab0'); }
    else if (r.kind === 'nurse') { R(I, r.x0 + 30, cy + 20, 120, 4, '#9a9a94'); for (let x = r.x0 + 30; x < r.x0 + 150; x += 8) R(I, x, cy + 24, 7, 60, 'rgba(240,240,250,.9)'); }
    else if (r.kind === 'books') { for (let x = r.x0 + 8; x < r.x1 - 8; x += 38) { R(I, x, fy - 70, 34, 70, WOOD2); for (let yy = fy - 66; yy < fy - 2; yy += 14) for (let k = 0; k < 6; k++) R(I, x + 2 + k * 5, yy, 4, 11, ['#a83a3a', '#3a5a8a', '#3a7a4a', '#c8a040'][(k + yy) % 4]); } }
    else if (r.kind === 'music') { R(I, r.x0, fy - 10, 90, 10, WOOD2); R(I, r.x0, fy - 12, 90, 2, WOOD); for (let k = 0; k < 4; k++) { R(I, r.x0 + 104 + k * 24, cy + 14, 16, 20, '#f4f0e0'); R(I, r.x0 + 108 + k * 24, cy + 17, 8, 8, '#c8a080'); } R(I, r.x0 + 4, cy + 16, 80, 6, '#2a2a2a'); for (let k = 0; k < 5; k++) R(I, r.x0 + 4, cy + 30 + k * 3, 80, 1, '#2a2a2a'); }
    else if (r.kind === 'meeting') { R(I, r.x0 + 14, cy + 22, 60, 34, '#2e5a3e'); R(I, r.x1 - 26, fy - 50, 20, 50, WOOD2); }
  }
  // 玄関ホール（1階の中央）：奥の壁、下駄箱、掲示板、校章
  R(I, 1740, F[1] - FH + 8, 330, FH - 8, '#ece2c8'); R(I, 1740, F[1] - 22, 330, 22, '#c8b898'); R(I, 1740, F[1] - 23, 330, 1, WOOD2);
  for (let x = 1750; x < 1910; x += 16) { R(I, x, F[1] - 60, 14, 60, WOOD); for (let yy = F[1] - 58; yy < F[1] - 2; yy += 9) R(I, x + 1, yy, 12, 7, WOOD2); }
  R(I, 1800, F[1] - 104, 60, 34, '#c8a878'); R(I, 1803, F[1] - 101, 54, 28, '#e8dcc0'); for (let k = 0; k < 4; k++) R(I, 1808 + k * 12, F[1] - 96, 8, 10, ['#f4f4f0', '#f8e8a0', '#e8f0f8', '#f8e0e0'][k]);
  I.g.fillStyle = '#c8a050'; I.g.beginPath(); I.g.arc(1830, Y(F[1] - 116), 6, 0, 7); I.g.fill();
  // 廊下の床（木目）と天井
  const floorLine = (x0, x1, fy) => { R(I, x0, fy, x1 - x0, 6, FLOORW); for (let x = x0; x < x1; x += 22) R(I, x, fy, 1, 6, '#8a5a34'); R(I, x0, fy + 6, x1 - x0, 2, '#6a4a2a'); };
  for (const sg of [[480, 3180, F[1]], [630, 3030, F[2]]]) { floorLine(sg[0], sg[1], sg[2]); }
  floorLine(1590, 2070, F[3]);
  // 屋上（2階の屋根の上）：防水の床と手すり壁
  for (const [a, b] of [[630, 1590], [2070, 3030]]) { R(I, a, F[3], b - a, 8, '#b8b0a0'); R(I, a, F[3] - 2, b - a, 2, '#d8d0c0'); R(I, a, F[3] - 26, 6, 26, IV2); R(I, b - 6, F[3] - 26, 6, 26, IV2); }
  // 中央階段：踊り場で折り返す。手すりにウサギとカメ
  const S = SCHOOL.stair;
  for (let k = 1; k <= 2; k++) {
    const P = schStairPath(k), y0 = F[k], ym = y0 - FH / 2;
    R(I, S.x0 - 10, y0 - FH + 8, S.x1 - S.x0 + 46, FH - 8, '#e8dec4'); // 階段室の壁
    // 奥の段（踊り場→上の階）・手前の段（下の階→踊り場）
    for (const [a, b, back] of [[P[2], P[3], true], [P[0], P[1], false]]) {
      const n = 12;
      for (let i = 0; i < n; i++) {
        const u = i / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, sw = Math.abs(b[0] - a[0]) / n + 1;
        R(I, x - (b[0] < a[0] ? sw : 0), y - 2, sw, Math.max(4, y0 - y + 4), back ? '#b8aa8c' : '#c8b898'); R(I, x - (b[0] < a[0] ? sw : 0), y - 2, sw, 2, back ? '#d0c4a8' : '#e0d4b8');
      }
      // 手すり（真ちゅう色）
      I.g.strokeStyle = back ? '#8a6a30' : '#c8a050'; I.g.lineWidth = 2; I.g.beginPath(); I.g.moveTo(a[0], Y(a[1] - 18)); I.g.lineTo(b[0], Y(b[1] - 18)); I.g.stroke();
    }
    R(I, P[1][0], ym, 18, 6, '#c8b898'); // 踊り場
  }
  // ウサギとカメの像（手すりの上）
  const rabbit = (x, y, sleep) => { R(I, x - 3, y - 5, 7, 4, '#b88a3a'); R(I, x + 3, y - 7, 3, 3, '#b88a3a'); if (!sleep) { R(I, x + 4, y - 11, 1, 4, '#b88a3a'); R(I, x + 2, y - 11, 1, 4, '#b88a3a'); } else R(I, x + 6, y - 6, 3, 1, '#b88a3a'); };
  const turtle = (x, y) => { R(I, x - 4, y - 4, 7, 3, '#9a7a2a'); R(I, x - 3, y - 5, 5, 1, '#c8a050'); R(I, x + 3, y - 4, 2, 2, '#9a7a2a'); };
  const P1 = schStairPath(1), P2 = schStairPath(2);
  turtle(P1[0][0] + 4, P1[0][1] - 18); rabbit(P1[0][0] + 12, P1[0][1] - 19);            // 1階：並んでスタート
  turtle(P1[0][0] + (P1[1][0] - P1[0][0]) * 0.6, P1[0][1] + (P1[1][1] - P1[0][1]) * 0.6 - 18); // 踊り場までの手すり：歩くカメ
  rabbit(P2[1][0] + 8, P2[1][1] - 18, true);                                                   // 2階の踊り場：寝ているウサギ
  turtle(P2[3][0] + 6, P2[3][1] - 18); T(I, 'ゴール', P2[3][0] + 6, P2[3][1] - 30, 6, '#8a6a30'); // 3階：ゴールしたカメ
  // 図書館（2階建て。2階は鉄の3段の書架。らせん階段）
  const L = SCHOOL.lib;
  R(I, L[0], F[2] - FH + 8, L[1] - L[0], F[1] - F[2] + FH - 8, '#efe4cc');
  for (let x = 20; x < 280; x += 40) { R(I, x, F[1] - 92, 30, 66, '#bfe4f6'); R(I, x + 14, F[1] - 92, 2, 66, '#e8e0cc'); }
  floorLine(L[0], L[1], F[1]); floorLine(L[0], L[1], F[2]);
  for (let x = 16; x < 290; x += 46) for (let t = 0; t < 3; t++) { const yy = F[2] - 38 * (t + 1) + 6; R(I, x, yy, 40, 30, '#4a4a52'); for (let k = 0; k < 7; k++) R(I, x + 2 + k * 5.5, yy + 4, 4, 24, ['#a83a3a', '#3a5a8a', '#3a7a4a', '#c8a040', '#7a4a8a'][(k + t + x) % 5]); R(I, x, yy + 28, 40, 2, '#2a2a32'); }
  for (let t = 1; t < 3; t++) R(I, 10, F[2] - 38 * t + 6, 300, 2, '#3a3a42'); // 書架の通路（鉄の床）
  const SP = schSpiralPath(); I.g.strokeStyle = '#4a4a52'; I.g.lineWidth = 2; I.g.beginPath(); SP.forEach(([x, y], i) => (i ? I.g.lineTo(x, Y(y)) : I.g.moveTo(x, Y(y)))); I.g.stroke(); R(I, SCHOOL.spiral.x0 + (SCHOOL.spiral.x1 - SCHOOL.spiral.x0) / 2 - 1, F[2], 2, F[1] - F[2], '#4a4a52');
  T(I, '記念図書館', 160, F[1] - 104, 7, '#5a4a2a');
  // 渡り廊下（1階）
  for (const [a, b] of [SCHOOL.wl, SCHOOL.wr]) { R(I, a, F[1] - 70, b - a, 70, '#e8e0c8'); for (let x = a + 6; x < b - 6; x += 28) R(I, x, F[1] - 60, 20, 40, '#bfe4f6'); floorLine(a, b, F[1]); }
  // 講堂：高い天井・大きな窓・ゆるい坂の長いす・舞台
  const A = SCHOOL.aud;
  R(I, A[0], F[2] - FH + 8 - 30, A[1] - A[0], F[1] - F[2] + FH + 22, '#efe6d0');
  for (let x = A[0] + 30; x < A[1] - 160; x += 70) { R(I, x, F[1] - 200, 40, 150, '#bfe4f6'); I.g.fillStyle = '#bfe4f6'; I.g.beginPath(); I.g.arc(x + 20, Y(F[1] - 200), 20, Math.PI, 0); I.g.fill(); R(I, x + 19, F[1] - 214, 2, 164, '#e8e0cc'); }
  for (let x = A[0]; x < A[1]; x += 30) R(I, x, F[2] - FH - 20, 3, 30, WOOD2); // 天井の梁
  R(I, A[1] - 140, F[1] - 14, 140, 14, WOOD2); R(I, A[1] - 140, F[1] - 16, 140, 2, WOOD); R(I, A[1] - 150, F[1] - 140, 12, 126, '#8a2a2a'); // 舞台と幕
  floorLine(A[0], A[1], F[1]); T(I, '講堂', A[0] + 60, F[1] - 220, 8, '#5a4a2a');
  // ---------- 廊下の奥の壁（＝教室の前の壁）：引き戸のところは穴をあける ----------
  for (const fl of [1, 2, 3]) {
    const fy = F[fl], cy = fy - FH + 8, xs = fl === 1 ? [480, 3180] : fl === 2 ? [630, 3030] : [1590, 2070];
    R(Wl, xs[0], cy, xs[1] - xs[0], fy - cy, IV);
    R(Wl, xs[0], fy - 18, xs[1] - xs[0], 18, '#c8b898'); R(Wl, xs[0], fy - 19, xs[1] - xs[0], 1, WOOD2); // 腰板
    R(Wl, xs[0], cy, xs[1] - xs[0], 4, IV3);
  }
  for (const r of SCH_ROOMS) {
    const fy = F[r.fl], cy = fy - FH + 8;
    R(Wl, r.x0, cy, 3, fy - cy, IV3); // 部屋の境
    // 廊下側の窓：3列×3段（下の2段は内開き）
    for (let x = r.x0 + 52; x < r.x1 - 52; x += 46) { for (let row = 0; row < 3; row++) { R(Wl, x, cy + 20 + row * 22, 38, 20, 'rgba(190,226,244,.55)'); R(Wl, x + 12, cy + 20 + row * 22, 2, 20, WOOD); R(Wl, x + 25, cy + 20 + row * 22, 2, 20, WOOD); } R(Wl, x - 2, cy + 18, 42, 2, WOOD); R(Wl, x - 2, cy + 86, 42, 2, WOOD); }
    // 作りつけの物入れ（窓の下）
    for (let x = r.x0 + 52; x < r.x1 - 52; x += 23) { R(Wl, x, fy - 16, 20, 14, WOOD); R(Wl, x + 9, fy - 10, 2, 2, '#e8c870'); }
    R(Wl, (r.x0 + r.x1) / 2 - 24, cy + 6, 48, 10, '#f8f4e8'); T(Wl, r.name, (r.x0 + r.x1) / 2, cy + 11, 7, '#3a2a1a'); // 室名札
    for (const dx of r.doors) { Wl.g.clearRect(Math.round(dx - 10), Math.round(Y(fy - 52)), 20, 52); R(Wl, dx - 12, fy - 54, 24, 2, WOOD2); R(Wl, dx - 12, fy - 54, 2, 54, WOOD2); R(Wl, dx + 10, fy - 54, 2, 54, WOOD2); }
  }
  // 廊下の小物：掲示板・手洗い場・消火栓
  for (const r of SCH_ROOMS) {
    const fy = F[r.fl], cy = fy - FH + 8;
    if (r.x1 - r.x0 >= 200) { R(Wl, r.x0 + 6, cy + 24, 34, 26, '#b88a5a'); R(Wl, r.x0 + 8, cy + 26, 30, 22, '#d8c8a0'); for (let k = 0; k < 3; k++) R(Wl, r.x0 + 10 + k * 9, cy + 28 + (k % 2) * 4, 7, 9, ['#f8f8f0', '#f8e8a8', '#d8e8f8'][k]); }
  }
  for (const [fl, x] of [[1, 1000], [1, 2440], [2, 1000], [2, 2440]]) { const fy = F[fl]; R(Wl, x - 2, fy - 34, 30, 6, '#d8d8d4'); R(Wl, x, fy - 28, 26, 28, '#b8b8b4'); for (let k = 0; k < 3; k++) R(Wl, x + 3 + k * 8, fy - 38, 2, 4, '#9a9a9a'); }
  for (const [fl, x] of [[1, 620], [2, 1160], [1, 2780], [2, 2860]]) { const fy = F[fl]; R(Wl, x, fy - 70, 16, 24, '#c82a2a'); R(Wl, x + 2, fy - 66, 12, 4, '#f8f8f0'); T(Wl, '消火栓', x + 8, fy - 52, 4, '#fff'); }
  // 中央の玄関ホール（1階）：奥は開いていて、階段が見える
  Wl.g.clearRect(1740, Y(F[1] - FH + 8), 330, FH - 8);
  R(Wl, 1740, F[1] - FH + 8, 4, FH - 8, IV3); T(I, '玄関ホール', 1830, F[1] - 104, 7, '#5a4a2a');
  Wl.g.clearRect(1920, Y(F[2] - FH + 8), 150, FH - 8); Wl.g.clearRect(1920, Y(F[3] - FH + 8), 150, FH - 8); // 2・3階の階段室
  // 屋上の開き戸の枠
  for (const d of SCH_HDOORS) { R(Wl, d.x - 3, F[3] - 60, 6, 60, IV3); }
  // ---------- 外観（正面）：象牙色の壁、縦長の大きな窓、塔屋、車寄せ、図書館、講堂 ----------
  const wall = (x0, x1, top, bot) => { R(Fa, x0, top, x1 - x0, bot - top, IV); R(Fa, x0, top, x1 - x0, 4, IV3); R(Fa, x0, bot - 6, x1 - x0, 6, '#b8ae98'); };
  // 校舎（2階建て）
  wall(480, 3180, F[2] - FH + 8 - 10, F[1] + 8); // 両端の平屋部分も含む
  Fa.g.clearRect(480, 0, 150, Y(F[2] - 4)); Fa.g.clearRect(3030, 0, 150, Y(F[2] - 4));
  R(Fa, 480, F[2] - 6, 150, 6, IV3); R(Fa, 3030, F[2] - 6, 150, 6, IV3);
  for (const fl of [1, 2]) {
    const fy = F[fl], xs = fl === 1 ? [496, 3164] : [646, 3014];
    for (let x = xs[0]; x < xs[1] - 30; x += 40) { if (x > 1580 && x < 2080) continue; R(Fa, x, fy - 100, 28, 86, '#9ac8e0'); R(Fa, x + 13, fy - 100, 2, 86, IV); R(Fa, x, fy - 72, 28, 2, IV); R(Fa, x, fy - 44, 28, 2, IV); R(Fa, x - 2, fy - 14, 32, 3, IV2); }
    R(Fa, 480, fy + 4, 2700, 2, IV3); // 階ごとの帯
  }
  // 屋上の手すり壁
  R(Fa, 630, F[3] - 26, 960, 26, IV); R(Fa, 2070, F[3] - 26, 960, 26, IV); R(Fa, 630, F[3] - 28, 960, 3, IV3); R(Fa, 2070, F[3] - 28, 960, 3, IV3);
  // 塔屋（中央3階建て）：縦の柱型でアール・デコ風に
  wall(1590, 2070, F[3] - FH - 6, F[1] + 8);
  for (let x = 1600; x < 2060; x += 40) R(Fa, x, F[3] - FH, 6, F[1] - F[3] + FH, IV2);
  for (const fl of [1, 2, 3]) for (let x = 1612; x < 2050; x += 40) { R(Fa, x, F[fl] - 98, 22, 80, '#9ac8e0'); R(Fa, x + 10, F[fl] - 98, 2, 80, IV); }
  R(Fa, 1590, F[3] - FH - 10, 480, 6, IV3); for (let x = 1600; x < 2060; x += 20) R(Fa, x, F[3] - FH - 16, 10, 6, IV2);
  // 車寄せ（正面玄関に張り出した屋根と柱）
  R(Fa, 1740, F[1] - 70, 180, 10, IV); R(Fa, 1740, F[1] - 72, 180, 3, IV3); for (const x of [1746, 1790, 1862, 1906]) R(Fa, x, F[1] - 60, 8, 60, IV2);
  R(Fa, 1800, F[1] - 56, 60, 56, '#5a7a98'); R(Fa, 1829, F[1] - 56, 2, 56, '#3a4a5a'); R(Fa, 1760, F[1] + 2, 140, 6, '#c8c0b0');
  // 図書館の外観（2階建て・柱頭飾り）
  wall(0, 360, F[2] - FH + 2, F[1] + 8);
  for (const fl of [1, 2]) for (let x = 20; x < 340; x += 50) { R(Fa, x, F[fl] - 96, 30, 80, '#9ac8e0'); R(Fa, x + 14, F[fl] - 96, 2, 80, IV); R(Fa, x - 4, F[fl] - 100, 38, 4, '#c8b080'); }
  for (let x = 0; x < 360; x += 24) R(Fa, x, F[2] - FH, 12, 6, '#c8b080');
  // 講堂の外観（高い窓・切妻）
  wall(3300, 3900, F[2] - FH - 10, F[1] + 8);
  Fa.g.fillStyle = '#c8bca0'; Fa.g.beginPath(); Fa.g.moveTo(3290, Y(F[2] - FH - 10)); Fa.g.lineTo(3600, Y(F[2] - FH - 60)); Fa.g.lineTo(3910, Y(F[2] - FH - 10)); Fa.g.fill();
  for (let x = 3330; x < 3880; x += 70) { R(Fa, x, F[1] - 200, 36, 160, '#9ac8e0'); Fa.g.fillStyle = '#9ac8e0'; Fa.g.beginPath(); Fa.g.arc(x + 18, Y(F[1] - 200), 18, Math.PI, 0); Fa.g.fill(); R(Fa, x + 17, F[1] - 216, 2, 176, IV); }
  // 渡り廊下の外観
  for (const [a, b] of [SCHOOL.wl, SCHOOL.wr]) { R(Fa, a, F[1] - 74, b - a, 10, IV); for (let x = a + 4; x < b; x += 30) R(Fa, x, F[1] - 64, 6, 64, IV2); }
  schCanv = { interior: I.c, walls: Wl.c, facade: Fa.c };
}
// 前庭（噴水）は通りの背景の上に描く
function drawSchool() {
  if (!schCanv) buildSchoolCanvases();
  const S = schoolState(), p = st.p, ox = Math.round(schGX() - st.camX);
  if (ox > W || ox + SCH_W < 0) return;
  const inside = p.fl > 0 || p.path;
  // 前庭と噴水
  ctx.fillStyle = '#c8d8a0'; ctx.fillRect(ox + 480, 132, 2700, 14);
  const fx = ox + 1600; ctx.fillStyle = '#b8b4a8'; ctx.fillRect(fx - 20, 140, 40, 6); ctx.fillStyle = '#8ac8e8'; ctx.fillRect(fx - 17, 140, 34, 3);
  for (let i = 0; i < 5; i++) { const t = (frame + i * 7) % 30; ctx.fillStyle = 'rgba(200,235,255,.8)'; ctx.fillRect(fx - 1 + (i - 2) * 3 * t / 30, 140 - 16 * Math.sin(t / 30 * Math.PI), 2, 2); }
  if (st.facade < 0.98) {
    ctx.drawImage(schCanv.interior, ox, SCH_Y0);
    // 家具（散らかった状態も）
    for (const o of S.objs) drawSchObj(o, ox, S);
    // 廊下の奥の壁：今いる部屋の前だけ透ける
    const cur = p.room ? schRoom(p.room) : null;
    if (cur) {
      const fy = SCHOOL.F[cur.fl], top = fy - SCHOOL.FH + 8 - SCH_Y0;
      ctx.save(); ctx.beginPath(); ctx.rect(ox + cur.x0, SCH_Y0 + top, cur.x1 - cur.x0, SCHOOL.FH); ctx.clip(); ctx.globalAlpha = 0.18; ctx.drawImage(schCanv.walls, ox, SCH_Y0); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(0, -600, W, 2000); ctx.rect(ox + cur.x1, SCH_Y0 + top, -(cur.x1 - cur.x0), SCHOOL.FH); ctx.clip('evenodd'); ctx.drawImage(schCanv.walls, ox, SCH_Y0); ctx.restore();
    } else ctx.drawImage(schCanv.walls, ox, SCH_Y0);
    // 引き戸（木の枠・上半分はガラス）。開くと横の壁の前へすべる
    for (const k in S.doors) {
      const D = S.doors[k], fy = SCHOOL.F[D.room.fl], x = ox + D.x - 10 + D.open * 18, a = cur === D.room ? 0.3 : 1;
      ctx.globalAlpha = a; ctx.fillStyle = WOOD; ctx.fillRect(Math.round(x), fy - 52, 20, 52); ctx.fillStyle = 'rgba(190,226,244,.8)'; ctx.fillRect(Math.round(x) + 3, fy - 48, 14, 20); ctx.fillStyle = WOOD2; ctx.fillRect(Math.round(x) + 9, fy - 48, 2, 20); ctx.fillRect(Math.round(x) + 15, fy - 26, 2, 6); ctx.globalAlpha = 1;
    }
    // 屋上の開き戸（開くと細く見える）
    S.hdoors.forEach((D, i) => { const d = SCH_HDOORS[i], fy = SCHOOL.F[3], w = Math.max(2, Math.round(16 * Math.cos(D.open * Math.PI / 2))); ctx.fillStyle = '#7a8a9a'; ctx.fillRect(ox + d.x - (d.side < 0 ? w : 0), fy - 56, w, 56); ctx.fillStyle = '#c8d0d8'; if (w > 6) ctx.fillRect(ox + d.x - (d.side < 0 ? w : 0) + 3, fy - 50, w - 6, 16); });
  }
  if (st.facade > 0.02) { ctx.globalAlpha = Math.min(1, st.facade); ctx.drawImage(schCanv.facade, ox, SCH_Y0); ctx.globalAlpha = 1; }
}
// 手前のもの（切り取った壁の柱・暖房）。人の後に描く
function drawSchoolFront() {
  const p = st.p; if (!(p.fl > 0 || p.path) || !schCanv) return;
  const ox = Math.round(schGX() - st.camX);
  ctx.fillStyle = 'rgba(232,222,196,.35)';
  for (const fl of [1, 2, 3]) { const fy = SCHOOL.F[fl], xs = fl === 1 ? [480, 3180] : fl === 2 ? [630, 3030] : [1590, 2070]; for (let x = xs[0]; x <= xs[1]; x += 160) ctx.fillRect(ox + x - 4, fy - SCHOOL.FH + 8, 8, SCHOOL.FH - 4); ctx.fillStyle = 'rgba(160,150,130,.5)'; for (let x = xs[0] + 40; x < xs[1]; x += 160) ctx.fillRect(ox + x, fy - 4, 30, 6); ctx.fillStyle = 'rgba(232,222,196,.35)'; }
  for (const f of st.schFx || []) text(f.txt, f.x - st.camX, f.y - (50 - f.t) * 0.3, 9, f.col);
}
function drawSchObj(o, ox, S) {
  const x = Math.round(ox + o.x), y = Math.round(o.y - o.z);
  const R = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(dx, dy, w, h); };
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1);
  switch (o.kind) {
    case 'desk': R(-8, -14, 16, 3, '#c8925a'); R(-7, -11, 2, 11, '#6a6a6a'); R(5, -11, 2, 11, '#6a6a6a'); R(-7, -10, 14, 3, '#8a6a4a'); break;
    case 'desk2': R(-12, -14, 24, 3, '#a87a4a'); R(-11, -11, 2, 11, '#6a4a2a'); R(9, -11, 2, 11, '#6a4a2a'); R(-11, -10, 22, 4, '#8a5a34'); break;
    case 'chair': R(-4, -8, 8, 2, '#c8925a'); R(2, -18, 2, 10, '#8a6a4a'); R(-4, -6, 1, 6, '#6a6a6a'); R(3, -6, 1, 6, '#6a6a6a'); break;
    case 'tdesk': R(-14, -18, 28, 3, '#8a6a4a'); R(-13, -15, 26, 15, '#a07850'); break;
    case 'board': { const n = S.doodles[o.room] || 0; ctx.fillStyle = '#fcfcfc'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; const msgs = ['おでん', 'ちくわ参上', '大根LOVE', 'たまごは正義']; for (let i = 0; i < n; i++) ctx.fillText(msgs[i], -10 + (i % 2) * 22, -SCHOOL.FH + 46 + Math.floor(i / 2) * 12); break; }
    case 'labtable': R(-22, -18, 44, 4, '#2a2a2a'); R(-20, -14, 40, 14, '#5a5a5a'); R(-16, -22, 4, 4, '#9a9a9a'); break;
    case 'beaker': if (o.broken && !o.flying) { R(-4, -1, 8, 1, '#c8e8f0'); break; } R(-3, -8, 6, 8, 'rgba(200,235,245,.9)'); R(-3, -4, 6, 4, 'rgba(120,200,120,.8)'); break;
    case 'skeleton': if (o.broken) break; R(-3, -46, 6, 6, '#f4f4ec'); R(-1, -40, 2, 18, '#f4f4ec'); R(-6, -38, 12, 2, '#f4f4ec'); for (let i = 0; i < 4; i++) R(-4, -36 + i * 3, 8, 1, '#f4f4ec'); R(-3, -22, 1, 20, '#f4f4ec'); R(2, -22, 1, 20, '#f4f4ec'); R(-2, -44, 1, 1, '#222'); R(1, -44, 1, 1, '#222'); R(-1, -2, 2, 2, '#888'); break;
    case 'bone': R(-3, -1, 6, 2, '#f4f4ec'); break;
    case 'stuffed': R(-5, -10, 10, 8, '#8a6a4a'); R(3, -13, 4, 4, '#8a6a4a'); R(5, -12, 1, 1, '#000'); R(-6, -2, 12, 2, '#5a3a24'); break;
    case 'jars': if (o.broken && !o.flying) { R(-10, -1, 20, 1, '#a8c8a0'); break; } for (let i = 0; i < 3; i++) R(-10 + i * 7, -9, 5, 9, 'rgba(168,200,160,.9)'); break;
    case 'sofa': R(-16, -10, 32, 10, '#8a2a3a'); R(-16, -18, 6, 18, '#7a2030'); break;
    case 'ltable': R(-12, -10, 24, 2, '#6a3a1a'); R(-2, -8, 4, 8, '#6a3a1a'); break;
    case 'vase': if (o.broken && !o.flying) { R(-4, -1, 8, 1, '#3a6aa8'); break; } R(-3, -8, 6, 8, '#3a6aa8'); R(-4, -14, 2, 6, '#3a8a3a'); R(1, -15, 2, 7, '#c83a5a'); break;
    case 'sdesk': R(-16, -14, 32, 3, '#8a8478'); R(-15, -11, 30, 11, '#a8a090'); R(-6, -22, 10, 8, '#3a3a44'); R(6, -16, 8, 2, '#f4f4f0'); break;
    case 'chime': R(-6, -30, 12, 16, '#c8c8c0'); R(-4, -26, 3, 3, S.chime > 0 ? '#f83a3a' : '#8a2a2a'); R(1, -26, 3, 3, '#3a8a3a'); R(-1, -14, 2, 14, '#8a8478'); break;
    case 'pdesk': R(-22, -18, 44, 4, '#5a3418'); R(-21, -14, 42, 14, '#6a4020'); R(-10, -24, 6, 6, '#c8a040'); break;
    case 'trophy': if (o.broken) { R(-6, -2, 12, 2, '#c8a040'); break; } R(-14, -40, 28, 40, '#6a4020'); R(-10, -36, 6, 8, '#d8b040'); R(2, -34, 6, 6, '#d8b040'); R(-10, -22, 20, 2, '#3a2a1a'); break;
    case 'bed': R(-20, -12, 40, 6, '#f4f4f8'); R(-20, -6, 40, 6, '#9a9a94'); R(-20, -16, 8, 4, '#f8f8fc'); break;
    case 'scale': R(-6, -4, 12, 4, '#8a8a8a'); R(-1, -30, 2, 26, '#8a8a8a'); R(-4, -34, 8, 6, '#e8e8e0'); break;
    case 'rtable': R(-18, -14, 36, 3, '#a87a4a'); R(-16, -11, 2, 11, '#6a4a2a'); R(14, -11, 2, 11, '#6a4a2a'); break;
    case 'mtable': R(-28, -14, 56, 3, '#8a5a34'); R(-26, -11, 2, 11, '#5a3a20'); R(24, -11, 2, 11, '#5a3a20'); break;
    case 'piano': if (o.grand) { R(-30, -22, 60, 8, '#141418'); R(-30, -24, 40, 2, '#2a2a30'); R(-26, -14, 3, 14, '#141418'); R(22, -14, 3, 14, '#141418'); R(-30, -16, 20, 2, '#f4f4f4'); } else { R(-16, -30, 32, 30, '#2a1a14'); R(-16, -16, 32, 3, '#f4f4f4'); R(-14, -28, 28, 10, '#3a2a20'); } break;
    case 'pew': { const up = (o.slope || 0) * 1.2; R(-22, -12 - up, 44, 3, '#8a5a34'); R(-22, -22 - up, 3, 12, '#6a4020'); R(-20, -9 - up, 2, 9 + up, '#5a3418'); R(18, -9 - up, 2, 9 + up, '#5a3418'); break; }
  }
  ctx.restore();
}
// 学校の中の案内（上に描く）
function drawSchoolHints() {
  const p = st.p; if (!(p.fl > 0) || p.path) return;
  const lx = schLX(p), ox = schGX() - st.camX, fy = SCHOOL.F[p.fl];
  const blink = frame % 40 < 26; if (!blink) return;
  const hint = (s, x, y) => text(s, ox + x, y, 8, 'y');
  if (p.room) { const r = schRoom(p.room); for (const dx of r.doors) if (Math.abs(lx - dx) < 40) hint('↓ 廊下へ', dx, fy + 12); return; }
  const seg = schSeg(p);
  if (seg && (seg.id === 'f1' || seg.id === 'f2') && Math.abs(lx - SCHOOL.stair.x0) < 50) hint('↑ 階段を上る（ジャンプで手すりをすべる）', SCHOOL.stair.x0, fy - 74);
  if (seg && (seg.id === 'f2' || seg.id === 'f3') && Math.abs(lx - SCHOOL.stair.x0 - 16) < 50) hint('↓ 下りる', SCHOOL.stair.x0 + 16, fy + 12);
  if (seg && seg.id === 'f1' && Math.abs(lx - SCHOOL.spiral.x0) < 50) hint('↑ らせん階段', SCHOOL.spiral.x0, fy - 74);
  if (seg && seg.id === 'f1' && Math.abs(lx - SCHOOL.door) < 60) hint('↓ 外へ', SCHOOL.door, fy + 12);
  for (const r of SCH_ROOMS) if (r.fl === p.fl) for (const dx of r.doors) if (Math.abs(lx - dx) < 26) hint('↑ ' + r.name, dx, fy - 62);
}
// 宇宙人の陣取る場所（学校の座標）。親玉は屋上
function schoolSpot(boss) {
  if (boss) return { fl: 3, room: null, x: pick([900, 2700]) };
  const r = pick(SCH_ROOMS.filter((r) => r.kind === 'class' || r.kind === 'science' || r.kind === 'music'));
  return Math.random() < 0.25 ? { fl: pick([1, 2]), room: null, x: rand(700, 3000) } : { fl: r.fl, room: r.id, x: (r.x0 + r.x1) / 2 };
}
function schoolBounds(fl, room) {
  if (room) { const r = schRoom(room); return [schGX() + r.x0 + 10, schGX() + r.x1 - 10]; }
  const seg = SCH_SEGS.find((s) => s.fl === fl && s.id !== 'lib2');
  return [schGX() + seg.x0 + 8, schGX() + seg.x1 - 8];
}
