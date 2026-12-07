'use strict';
// =====================================================================
// 街じゅう（試作その14）
// 宇宙人に占拠された街を、自由に歩いて取り戻す。エリアは2段×4列の8か所。
// ・左右の端から隣のエリアへ、真ん中の交差点から奥（または手前）の通りへ移動できる
// ・宇宙人の群れはエリアのあちこちにいて、近づくと襲ってくる（画面が止まったり、勝手に進んだりしない）
// ・時間がたつと、別のエリアにUFOが降りてきて群れが増える。親玉は設計図を持っている
// ・商店街の屋台に戻ると拠点（合成・噂メモなど）
// =====================================================================
const AREA_W = 1040, CROSS_X = 520;
const CITY = [
  { id: 'jinja', name: '神社', col: 0, row: 0 }, { id: 'jutaku', name: '住宅街', col: 1, row: 0 }, { id: 'koen', name: '公園', col: 2, row: 0 }, { id: 'kasen', name: '河川敷', col: 3, row: 0 },
  { id: 'roji', name: '裏路地', col: 0, row: 1, money: 1.6 }, { id: 'shoten', name: '商店街', col: 1, row: 1 }, { id: 'eki', name: '駅前', col: 2, row: 1, extra: 2, drop: 1.6 }, { id: 'office', name: 'オフィス街', col: 3, row: 1, gun: true },
];
const areaInfo = (id) => CITY.find((a) => a.id === id);
const areaAt = (c, r) => CITY.find((a) => a.col === c && a.row === r);
const STALL_AREA = 'shoten', STALL_CITY_X = 30;
let bgArea = {};

// ---------- 街の状態（1回の旅の間ずっと続く） ----------
function initCity() {
  run.city = { areas: {}, nextUfo: elapsed() + 70000, bossArea: null };
  for (const a of CITY) run.city.areas[a.id] = { groups: [], freed: 0 };
  addGroup('shoten', 2);
  for (const id of shuffle(CITY.map((a) => a.id).filter((id) => id !== 'shoten')).slice(0, 4)) addGroup(id, 1 + (Math.random() < 0.4 ? 1 : 0));
}
function cityWave(id) {
  const A = areaInfo(id), s = run.stages;
  const n = s === 0 ? 3 : 3 + Math.min(4, Math.floor(diff() * 1.2)) + (A.extra || 0);
  const pool = ['g', 'g', 'g'];
  if (s >= 1) pool.push('bomb', 'shield');
  if (s >= 2 || A.gun) pool.push('gun');
  if (s >= 3) pool.push('rush');
  if (frac() > 0.25) pool.push('shield', 'gun', 'rush', 'bomb');
  return Array.from({ length: n }, () => pick(pool));
}
function addGroup(id, n, boss) {
  const G = run.city.areas[id].groups;
  for (let i = 0; i < n; i++) {
    let x = rand(240, AREA_W - 100);
    for (let k = 0; k < 6 && G.some((g) => Math.abs(g.x - x) < 200); k++) x = rand(240, AREA_W - 100);
    if (id === STALL_AREA) x = Math.max(x, 360);
    const types = cityWave(id);
    if (boss && i === 0) types.push('boss');
    G.push({ x, types, boss: !!(boss && i === 0), done: false, active: false });
  }
}
const groupsLeft = (id) => run.city.areas[id].groups.filter((g) => !g.done).length;
const hasBoss = (id) => run.city.areas[id].groups.some((g) => g.boss && !g.done);
// 時間がたつと、UFOが別のエリアに群れを降ろす。設計図を持った親玉もどこかに現れる
function cityTimers() {
  const C = run.city, now = elapsed();
  if (now >= C.nextUfo) {
    C.nextUfo = now + rand(60000, 95000);
    const cands = CITY.map((a) => a.id).filter((id) => groupsLeft(id) < 2 && id !== (st && st.area));
    if (cands.length) { const id = pick(cands); addGroup(id, 1); if (st && st.city) cityNews('UFOが' + areaInfo(id).name + 'に宇宙人を降ろした！'); }
  }
  const bossNeeded = run.bpKnown < BLUEPRINTS.length && now >= bpTime(run.bpKnown) - 30000;
  if (bossNeeded && !CITY.some((a) => hasBoss(a.id))) {
    const cands = CITY.map((a) => a.id).filter((id) => id !== (st && st.area) && id !== STALL_AREA);
    const id = pick(cands); addGroup(id, 1, true); C.bossArea = id;
    if (st && st.city) cityNews('設計図を持った親玉が' + areaInfo(id).name + 'に現れた！');
  }
}
function cityNews(msg) { showToast(msg, 2200); if (st) st.news = { text: msg, t: 200 }; }

// ---------- 街へ出る ----------
function startCity(areaId, x) {
  setPhase('street'); closePanels(); resetInputs();
  if (!run.city) initCity();
  cityTimers();
  st = { city: true, p: newPlayer(), mod: SORTIES.city, fx: [], walls: [], enemies: [], shots: [], drops: [], camX: 0, zones: [], zone: 0, wave: 0, locked: false, camLock: 0, spawnQ: [], combo: 0, comboT: 0, goT: 0, cleared: false, finText: 0, kaiju: null, helpers: [], hazards: [], mats0: { ...run.mats }, bossType: pick(['brute'].concat(run.stages >= 2 ? ['guard'] : [], run.stages >= 3 ? ['gunner'] : [])), area: null, trans: null, banner: null };
  $('btnAttack').textContent = (isBuilt('tire') && isBuilt('wing')) ? '撃つ' : '投げる';
  enterArea(areaId || STALL_AREA, x ?? 200, 182);
  showToast('街じゅうが宇宙人に占拠されている！好きなところへ行って取り戻せ', 2600);
}
function enterArea(id, x, y) {
  // 拾い忘れた素材はそのまま持っていく
  for (const d of st.drops) addMat(d.id);
  st.drops = []; st.enemies = []; st.spawnQ = []; st.shots = []; st.hazards = []; st.fx = [];
  st.area = id; run.city.cur = id;
  for (const g of run.city.areas[id].groups) g.active = false;
  const p = st.p; p.x = x; p.y = y; p.z = 0; p.vz = 0; p.dashT = 0;
  st.camX = Math.max(0, Math.min(AREA_W - W, p.x - W / 2));
  const n = groupsLeft(id);
  st.banner = { text: areaInfo(id).name, sub: n ? '宇宙人の群れ ' + n + (hasBoss(id) ? '（親玉がいる！）' : '') : '取り戻した場所', t: 150 };
}
function goArea(id, x, y) { if (st.trans) return; st.trans = { id, x, y, t: 0 }; resetInputs(); SE.jump(); }

// ---------- 毎フレーム（streetUpdate から呼ぶ） ----------
function cityUpdate() {
  const p = st.p, A = areaInfo(st.area);
  if (st.trans) { // 暗転して別のエリアへ
    const T = st.trans; T.t++;
    if (T.t === 14) enterArea(T.id, T.x, T.y);
    if (T.t >= 28) st.trans = null;
    return;
  }
  cityTimers();
  if (st.banner && st.banner.t > 0) st.banner.t--;
  if (st.news && st.news.t > 0) st.news.t--;
  // 近づいた群れが襲ってくる
  for (const g of run.city.areas[st.area].groups) {
    if (g.done) continue;
    if (!g.active && Math.abs(g.x - p.x) < W * 0.5) {
      g.active = true;
      const side0 = g.x >= p.x ? 1 : -1;
      g.types.forEach((t, k) => {
        const side = k % 3 === 2 ? -side0 : side0;
        let x = p.x + side * (W / 2 + 16 + Math.floor(k / 2) * 26);
        if (x < 16 || x > AREA_W - 16) x = p.x - side * (W / 2 + 16 + k * 20);
        st.spawnQ.push({ t, at: 10 + k * 30, x: Math.max(16, Math.min(AREA_W - 16, x)), g });
      });
      floaters.push({ text: g.boss ? '親玉だ！' : '宇宙人だ！', x: W / 2, y: 80, life: 60, col: 'r' });
    }
    if (g.active && !st.spawnQ.some((s) => s.g === g) && !st.enemies.some((e) => e.group === g && e.state !== 'dead')) {
      g.done = true;
      if (groupsLeft(st.area) === 0) areaFreed();
      else floaters.push({ text: '撃退！（この辺りの群れ あと' + groupsLeft(st.area) + '）', x: W / 2, y: 80, life: 80, col: 'y' });
    }
  }
  run.city.areas[st.area].groups = run.city.areas[st.area].groups.filter((g) => !g.done);
  // 出口：左右の端・真ん中の交差点
  const west = areaAt(A.col - 1, A.row), east = areaAt(A.col + 1, A.row);
  if (p.x <= 20 && input.left && west) goArea(west.id, AREA_W - 40, p.y);
  if (p.x >= AREA_W - 20 && input.right && east) goArea(east.id, 40, p.y);
  if (Math.abs(p.x - CROSS_X) < 26) {
    if (A.row === 1 && p.y <= LANE_TOP + 1 && input.up) goArea(areaAt(A.col, 0).id, CROSS_X, LANE_BOT - 6);
    if (A.row === 0 && p.y >= LANE_BOT - 1 && input.down) goArea(areaAt(A.col, 1).id, CROSS_X, LANE_TOP + 6);
  }
}
// 群れの呼び出し（spawnQ の中身に x と群れの印がある）
function citySpawn(s) {
  const e = spawnEnemy(s.t);
  if (!e) return;
  e.x = s.x; e.group = s.g; e.face = s.x > st.p.x ? -1 : 1;
  const A = areaInfo(st.area);
  if (A.money) e.moneyMul = A.money;
}
function areaFreed() {
  const A = areaInfo(st.area);
  run.stages++; run.city.areas[st.area].freed++;
  for (const d of st.drops) addMat(d.id);
  st.drops = [];
  const bonus = Math.round(120 * (A.money || 1) * (1 + run.stages * 0.1));
  gainMoney(bonus, W / 2, 120);
  if (A.drop) { addMat(pick(Object.keys(MATS))); addMat(pick(Object.keys(MATS))); }
  SE.success(); shake = 8;
  cityNews(A.name + 'を取り戻した！（お礼 ¥' + bonus + '）');
}
// 屋台に戻る（商店街の屋台のそば）
const nearStall = () => st && st.city && st.area === STALL_AREA && st.p.x < 200 && !st.trans;
function cityReturn() {
  if (!nearStall()) return;
  for (const d of st.drops) addMat(d.id);
  st.drops = []; st.cleared = true; resetInputs();
  $('fade').style.opacity = 1; setTimeout(() => { if (phase === 'street') enterBase(); $('fade').style.opacity = 0; }, 450);
}

// ---------- 描画 ----------
function drawCityOverlay() {
  const p = st.p, A = areaInfo(st.area), cam = st.camX;
  // 端の出口の矢印
  const west = areaAt(A.col - 1, A.row), east = areaAt(A.col + 1, A.row);
  const blink = frame % 40 < 26;
  if (west && p.x < 160 && blink) { text('← ' + west.name, 34, 132, 9, 'y'); }
  if (east && p.x > AREA_W - 160 && blink) { text(east.name + ' →', W - 40, 132, 9, 'y'); }
  if (Math.abs(p.x - CROSS_X) < 80 && blink) {
    const to = A.row === 1 ? areaAt(A.col, 0) : areaAt(A.col, 1);
    text((A.row === 1 ? '↑ ' : '↓ ') + to.name + '（上下で移動）', CROSS_X - cam, A.row === 1 ? 138 : 212, 9, 'y');
  }
  if (nearStall() && blink) text('屋台に戻れる', 60, 120, 9, 'w');
  // まだいる群れの位置（画面の外なら端に印）
  for (const g of run.city.areas[st.area].groups) {
    if (g.active || g.done) continue;
    const sx = g.x - cam;
    if (sx < 0) text('◀' + (g.boss ? '親玉' : '敵'), 22, 170, 8, 'r');
    else if (sx > W) text((g.boss ? '親玉' : '敵') + '▶', W - 22, 170, 8, 'r');
    else { ctx.fillStyle = 'rgba(255,40,40,.5)'; ctx.fillRect(Math.round(sx - 6), 150, 12, 2); }
  }
  // 暗転
  if (st.trans) { const a = st.trans.t < 14 ? st.trans.t / 14 : 1 - (st.trans.t - 14) / 14; ctx.fillStyle = 'rgba(0,0,0,' + a.toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
}
function drawCityHUD() {
  // 街の地図（右上）
  const cw = 15, ch = 9, x0 = W - 8 - cw * 4, y0 = 62;
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x0 - 2, y0 - 2, cw * 4 + 4, ch * 2 + 4);
  for (const a of CITY) {
    const x = x0 + a.col * cw, y = y0 + a.row * ch, n = groupsLeft(a.id);
    ctx.fillStyle = a.id === st.area ? '#f8d878' : n ? '#a83a3a' : '#3a7a4a';
    ctx.fillRect(x, y, cw - 1, ch - 1);
    if (hasBoss(a.id)) { ctx.fillStyle = frame % 30 < 15 ? '#fff' : '#f0f'; ctx.fillRect(x + cw - 5, y + 1, 3, 3); }
    if (a.id === STALL_AREA) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 1, y + ch - 3, 3, 1); }
  }
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x0 + 1.5 * cw, y0 + ch - 1, 1, 1);
  text(areaInfo(st.area).name, x0 + cw * 2, y0 + ch * 2 + 8, 8, 'w');
  if (st.banner && st.banner.t > 0) {
    const a = Math.min(1, st.banner.t / 30);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.55 * a).toFixed(2) + ')'; ctx.fillRect(W / 2 - 90, 74, 180, 34);
    text(st.banner.text, W / 2, 86, 14, 'w'); text(st.banner.sub, W / 2, 101, 8, 'y');
  }
}

// ---------- エリアの背景 ----------
function buildCityBackgrounds() {
  for (const a of CITY) bgArea[a.id] = buildAreaBg(a);
}
function buildAreaBg(A) {
  const c = canvas(AREA_W, H), g = c.getContext('2d'), Wd = AREA_W;
  let seed = A.col * 97 + A.row * 31 + 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const T = (s, x, y, size, col) => { g.fillStyle = col; g.font = 'bold ' + size + 'px "Hiragino Sans","Noto Sans JP",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  // 空と遠くのビル
  R(0, 0, Wd, H, A.id === 'roji' ? '#3a3858' : '#a4e4fc'); R(0, 0, Wd, 26, A.id === 'roji' ? '#24223a' : '#3cbcfc');
  if (A.id !== 'roji') { for (let x = 0; x < Wd;) { const bw = 30 + rnd() * 30, bh = 40 + rnd() * 40; R(x, 110 - bh, bw, bh + 10, rnd() < 0.5 ? '#a8b8d8' : '#c0c8e0'); for (let wy = 110 - bh + 6; wy < 112; wy += 9) for (let wx = x + 4; wx < x + bw - 4; wx += 7) R(wx, wy, 3, 4, '#8898c0'); x += bw + 2; } }
  const ground = (top, kind) => {
    if (kind === 'grass') { R(0, top, Wd, 34, '#88b858'); for (let k = 0; k < Wd; k += 7) R(k + (k * 13) % 5, top + 3 + (k * 7) % 25, 2, 2, '#6a9a44'); }
    else if (kind === 'gravel') { R(0, top, Wd, 34, '#d8d0bc'); for (let k = 0; k < Wd; k += 5) R(k, top + (k * 11) % 31, 2, 1, '#b8b0a0'); }
    else if (kind === 'dirt') { R(0, top, Wd, 34, '#d0b88c'); for (let k = 0; k < Wd; k += 9) R(k, top + (k * 7) % 30, 3, 1, '#b8a070'); }
    else { R(0, top, Wd, 34, A.id === 'roji' ? '#8a8690' : '#d0d0d0'); for (let k = 0; k < Wd; k += 24) R(k, top, 1, 34, '#bcbcbc'); R(0, top + 16, Wd, 1, '#bcbcbc'); }
    R(0, LANE_TOP + 29, Wd, 3, '#909090'); R(0, LANE_TOP + 32, Wd, H - LANE_TOP - 32, A.id === 'roji' ? '#4a4850' : '#585858');
    for (let k = 0; k < Wd; k += 48) R(k + 8, 194, 26, 2, '#fcfcfc');
  };
  const FRONT = LANE_TOP - 4; // 建物の足もと
  const facade = (x, w, h, wall, roof) => { R(x, FRONT - h, w, h, wall); R(x, FRONT - h, w, 2, roof || '#503000'); R(x + w - 2, FRONT - h, 2, h, roof || '#503000'); };
  switch (A.id) {
    case 'shoten': { // 商店街（アーケードと色とりどりの店）
      for (let x = 0; x < Wd;) {
        const bw = 70 + Math.floor(rnd() * 30), aw = ['#d82800', '#00a800', '#0058f8', '#e45c10', '#d800cc'][Math.floor(rnd() * 5)];
        facade(x, bw, FRONT - 64, rnd() < 0.5 ? '#e8d0a0' : '#d8b890');
        for (let k = 0; k < bw; k += 8) R(x + k, 108, 8, 8, (k / 8) % 2 ? aw : '#fcfcfc');
        R(x + 6, 118, bw - 12, FRONT - 118, '#486078'); R(x + bw / 2 - 18, 74, 36, 14, '#fcfcfc'); R(x + bw / 2 - 15, 77, 30, 8, aw);
        x += bw;
      }
      for (const ax of [200, 820]) { R(ax - 70, 34, 140, 14, '#c8383a'); R(ax - 70, 34, 140, 2, '#f8d878'); T('おでん銀座商店街', ax, 41, 9, '#fcfcfc'); R(ax - 72, 34, 4, 112, '#8a8a8a'); R(ax + 68, 34, 4, 112, '#8a8a8a'); }
      ground(FRONT, 'tile'); break;
    }
    case 'eki': { // 駅前（駅ビル・時計・バス停）
      R(580, 28, 440, FRONT - 28, '#dcd4c4'); R(580, 28, 440, 4, '#8a8478');
      for (let y = 44; y < 120; y += 16) for (let x = 596; x < 1010; x += 22) R(x, y, 16, 10, '#7aa0c0');
      R(710, 34, 160, 22, '#2a4a8a'); T('東おでん駅', 790, 45, 13, '#fcfcfc');
      g.fillStyle = '#fcfcfc'; g.beginPath(); g.arc(790, 76, 10, 0, 7); g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 2; g.stroke(); R(789, 68, 2, 8, '#2a2a2a'); R(789, 75, 6, 2, '#2a2a2a');
      R(740, 118, 100, FRONT - 118, '#3a4a5a'); for (let x = 746; x < 836; x += 18) R(x, 122, 12, FRONT - 124, '#6a8aa8');
      for (let x = 0; x < 480; x += 60) facade(x, 56, 70 + (x % 120 ? 10 : 0), '#c8c0b0', '#6a6458');
      R(150, 100, 3, 46, '#6a6a6a'); R(140, 96, 24, 10, '#2a8a4a'); T('バス', 152, 101, 7, '#fff');
      R(640, 104, 3, 42, '#6a6a6a'); R(632, 98, 20, 10, '#f0c020'); T('タクシー', 642, 103, 5, '#222');
      ground(FRONT, 'tile');
      for (let k = 0; k < 8; k++) R(300 + k * 14, 184, 8, 24, '#e8e8e8'); // 横断歩道
      break;
    }
    case 'roji': { // 裏路地（赤ちょうちん・ネオン・室外機）
      for (let x = 0; x < Wd;) {
        const bw = 50 + Math.floor(rnd() * 40);
        facade(x, bw, FRONT - 40, rnd() < 0.5 ? '#5a4848' : '#4a4040', '#2a2020');
        R(x + 6, 104, bw - 12, FRONT - 104, '#2a2228'); R(x + 8, 108, bw - 16, 26, '#e8a040'); R(x + 8, 108, bw - 16, 2, '#f8d878');
        R(x + bw / 2 - 8, 92, 16, 8, '#f04878'); T('BAR', x + bw / 2, 96, 6, '#fff');
        if (rnd() < 0.6) { R(x + 10, 60, 18, 12, '#9a9a9a'); R(x + 12, 62, 6, 8, '#6a6a6a'); }
        R(x + bw - 14, 98, 9, 12, '#d82820'); R(x + bw - 14, 98, 9, 1, '#2a2a2a'); R(x + bw - 14, 109, 9, 1, '#2a2a2a');
        if (rnd() < 0.5) { R(x + 4, FRONT - 14, 14, 14, '#c8a020'); R(x + 4, FRONT - 9, 14, 1, '#8a6a10'); }
        x += bw;
      }
      R(0, 40, Wd, 1, '#1a1a1a'); R(0, 52, Wd, 1, '#1a1a1a');
      ground(FRONT, 'tile'); break;
    }
    case 'koen': { // 公園（木・ブランコ・すべり台・ベンチ）
      R(0, 96, Wd, FRONT - 96, '#a8d878');
      for (let x = 20; x < Wd; x += 70 + rnd() * 50) { R(x + 14, 90, 6, FRONT - 90, '#7a5030'); g.fillStyle = '#3a8a3a'; g.beginPath(); g.arc(x + 17, 80, 22, 0, 7); g.fill(); g.fillStyle = '#58a848'; g.beginPath(); g.arc(x + 11, 74, 10, 0, 7); g.fill(); }
      R(300, 96, 4, 50, '#c83030'); R(360, 96, 4, 50, '#c83030'); R(296, 94, 72, 5, '#c83030'); R(318, 99, 1, 34, '#888'); R(340, 99, 1, 34, '#888'); R(314, 133, 10, 3, '#7a5030'); R(336, 133, 10, 3, '#7a5030');
      R(680, 100, 6, 46, '#3a6ac8'); R(676, 96, 18, 6, '#3a6ac8'); g.fillStyle = '#f0c020'; g.beginPath(); g.moveTo(690, 100); g.lineTo(740, 146); g.lineTo(730, 146); g.lineTo(684, 106); g.fill();
      R(820, 128, 50, 4, '#9a6a3a'); R(820, 120, 50, 3, '#9a6a3a'); R(824, 132, 3, 14, '#555'); R(863, 132, 3, 14, '#555');
      ground(FRONT, 'dirt'); break;
    }
    case 'kasen': { // 河川敷（川・鉄橋・野球のネット）
      R(0, 86, Wd, 12, '#78a858'); R(0, 98, Wd, 26, '#3a7ab8'); for (let k = 0; k < Wd; k += 23) R(k, 104 + (k % 3) * 6, 12, 1, '#a8d0f0');
      R(0, 124, Wd, FRONT - 124, '#88b858');
      R(0, 56, Wd, 6, '#a83a2a'); for (let x = 0; x < Wd; x += 40) { g.strokeStyle = '#a83a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 62); g.lineTo(x + 20, 76); g.lineTo(x + 40, 62); g.stroke(); } R(0, 76, Wd, 3, '#a83a2a'); for (let x = 120; x < Wd; x += 300) R(x, 79, 12, 20, '#8a8a8a');
      R(780, 100, 2, 46, '#6a6a6a'); R(860, 100, 2, 46, '#6a6a6a'); for (let y = 100; y < 146; y += 4) R(780, y, 82, 1, 'rgba(60,60,60,.6)'); for (let x = 780; x < 862; x += 4) R(x, 100, 1, 46, 'rgba(60,60,60,.6)');
      ground(FRONT, 'grass'); break;
    }
    case 'jutaku': { // 住宅街（家・ブロック塀・電柱・自販機）
      for (let x = 0; x < Wd;) {
        const bw = 80 + Math.floor(rnd() * 30), roof = ['#5a6a8a', '#8a4a3a', '#4a6a5a'][Math.floor(rnd() * 3)];
        R(x + 8, 70, bw - 16, 60, rnd() < 0.5 ? '#ece0c8' : '#e0d8d0');
        g.fillStyle = roof; g.beginPath(); g.moveTo(x, 74); g.lineTo(x + bw / 2, 44); g.lineTo(x + bw, 74); g.fill();
        R(x + 20, 86, 16, 14, '#7aa0c0'); R(x + bw - 36, 86, 16, 14, '#7aa0c0'); R(x + 27, 86, 1, 14, '#ece0c8');
        x += bw + 6;
      }
      R(0, 118, Wd, FRONT - 118, '#b8b4a8'); for (let x = 0; x < Wd; x += 16) R(x, 118, 1, FRONT - 118, '#9a968a'); for (let y = 126; y < FRONT; y += 8) R(0, y, Wd, 1, '#9a968a');
      for (let x = 60; x < Wd; x += 220) { R(x, 30, 4, FRONT - 30, '#8a8478'); R(x - 10, 40, 24, 2, '#6a6458'); }
      R(0, 38, Wd, 1, '#2a2a2a'); R(0, 46, Wd, 1, '#2a2a2a');
      R(700, 108, 22, 38, '#e83a3a'); R(703, 112, 16, 12, '#c8e8f8'); R(703, 128, 16, 4, '#2a2a2a');
      ground(FRONT, 'tile'); break;
    }
    case 'jinja': { // 神社（鳥居・社殿・石灯籠・杉）
      for (let x = 0; x < Wd; x += 46) { R(x + 14, 40, 8, FRONT - 40, '#5a3a24'); g.fillStyle = '#2a5a3a'; g.beginPath(); g.moveTo(x + 18, 10); g.lineTo(x + 40, 90); g.lineTo(x - 4, 90); g.fill(); }
      R(640, 70, 220, 76, '#c8a070'); g.fillStyle = '#4a4a4a'; g.beginPath(); g.moveTo(620, 74); g.lineTo(750, 40); g.lineTo(880, 74); g.fill(); R(700, 96, 100, 50, '#7a3020'); R(740, 84, 20, 10, '#f8d878');
      for (const tx of [250]) { R(tx - 54, 56, 108, 8, '#d83a2a'); R(tx - 60, 50, 120, 6, '#2a2a2a'); R(tx - 46, 70, 92, 5, '#d83a2a'); R(tx - 40, 56, 9, FRONT - 56, '#d83a2a'); R(tx + 31, 56, 9, FRONT - 56, '#d83a2a'); R(tx - 6, 64, 12, 6, '#2a2a2a'); }
      for (const lx of [380, 600, 900]) { R(lx - 6, 108, 12, 6, '#a8a8a0'); R(lx - 4, 114, 8, 10, '#c8c8c0'); R(lx - 6, 124, 12, 4, '#a8a8a0'); R(lx - 2, 128, 4, 18, '#a8a8a0'); }
      ground(FRONT, 'gravel'); break;
    }
    case 'office': { // オフィス街（ガラスのビル・コンビニ）
      for (let x = 0; x < Wd;) {
        const bw = 90 + Math.floor(rnd() * 40), top = 8 + rnd() * 30;
        R(x, top, bw, FRONT - top, rnd() < 0.5 ? '#6a8aa8' : '#7a94b0');
        for (let y = top + 6; y < 118; y += 10) for (let wx = x + 6; wx < x + bw - 6; wx += 12) R(wx, y, 9, 6, '#a8c8e8');
        R(x, 118, bw, FRONT - 118, '#4a5a6a'); R(x + 10, 122, bw - 20, FRONT - 124, '#8ab0d0');
        x += bw + 4;
      }
      R(820, 104, 120, FRONT - 104, '#f4f4f4'); R(820, 104, 120, 8, '#2a8a4a'); R(820, 112, 120, 4, '#f0a020'); T('コンビニ', 880, 108, 7, '#fff'); R(830, 120, 100, FRONT - 122, '#9ac8e8');
      ground(FRONT, 'tile'); break;
    }
  }
  // 交差点（真ん中）：奥（手前）へ抜ける道と道しるべ
  const to = A.row === 1 ? areaAt(A.col, 0) : areaAt(A.col, 1);
  if (A.row === 1) {
    R(CROSS_X - 34, 40, 68, FRONT - 40, A.id === 'roji' ? '#2a2838' : '#9ac0d8');
    g.fillStyle = A.id === 'roji' ? '#5a5860' : '#b8b8b8'; g.beginPath(); g.moveTo(CROSS_X - 34, FRONT); g.lineTo(CROSS_X - 8, 60); g.lineTo(CROSS_X + 8, 60); g.lineTo(CROSS_X + 34, FRONT); g.fill();
    for (let y = 70; y < FRONT; y += 14) R(CROSS_X - 1, y, 2, 6, '#fcfcfc');
  } else {
    R(CROSS_X - 30, LANE_TOP + 32, 60, H, '#686868'); for (let y = 186; y < H; y += 6) R(CROSS_X - 26, y, 52, 3, '#e8e8e8');
  }
  R(CROSS_X + 40, 92, 3, FRONT - 92, '#6a6a6a'); R(CROSS_X + 18, 84, 48, 14, '#1a6a3a'); R(CROSS_X + 19, 85, 46, 12, '#2a8a4a'); T((A.row === 1 ? '↑' : '↓') + to.name, CROSS_X + 42, 91, 8, '#fcfcfc');
  // エリアの端（行き止まりは塀）
  if (!areaAt(A.col - 1, A.row)) { R(0, 90, 10, FRONT - 90 + 60, '#8a8478'); R(0, 90, 10, 2, '#5a5448'); }
  if (!areaAt(A.col + 1, A.row)) { R(Wd - 10, 90, 10, FRONT - 90 + 60, '#8a8478'); R(Wd - 10, 90, 10, 2, '#5a5448'); }
  return c;
}
