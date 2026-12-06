// おでん要塞（仮） 試作その1：操作テスト
'use strict';

const VERSION = 'proto-1.0';
let W = 256; const H = 144;           // 横幅は画面の縦横比に合わせて変える
const GROUND_Y = 124;           // 地面の上端
const STAGE_LEN = 2600;         // ステージの長さ（ボス部屋含む）
const BOSS_X = 2300;            // ここを越えるとボス戦

// ---------- ファミコン風パレット ----------
const P = {
  k: '#000000', w: '#fcfcfc', r: '#d82800', R: '#881400', y: '#fcb800', Y: '#f8d878',
  b: '#ac7c00', n: '#503000', g: '#00a800', G: '#b8f818', s: '#fcbcb0', B: '#0058f8',
  c: '#3cbcfc', p: '#d800cc', e: '#7c7c7c', E: '#bcbcbc', d: '#383838', o: '#e45c10',
  N: '#000058', v: '#6844fc', t: '#004058',
};

// ---------- スプライト生成（ドット絵をコードで描く） ----------
function makeSprite(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const px = (x, y, col, ww = 1, hh = 1) => { g.fillStyle = P[col] || col; g.fillRect(x, y, ww, hh); };
  draw(px);
  // 左右反転版
  const f = document.createElement('canvas');
  f.width = w; f.height = h;
  const fg = f.getContext('2d');
  fg.translate(w, 0); fg.scale(-1, 1); fg.drawImage(c, 0, 0);
  return { img: c, flip: f, w, h };
}

const SPR = {};
function buildSprites() {
  // 屋台（32x24、右向き）。frame: 車輪の回転
  for (let f = 0; f < 2; f++) {
    SPR['cart' + f] = makeSprite(32, 24, (px) => {
      px(0, 0, 'n', 32, 3); px(1, 3, 'b', 30, 1);                 // 屋根
      for (let i = 0; i < 5; i++) { px(3 + i * 5, 4, 'r', 4, 5); px(4 + i * 5, 6, 'w', 2, 1); } // のれん
      px(1, 4, 'n', 2, 13); px(29, 4, 'n', 2, 13);                // 柱
      // おじさん
      px(17, 10, 'w', 6, 1); px(17, 11, 's', 6, 4); px(21, 12, 'k'); px(18, 14, 'R', 2, 1);
      px(16, 15, 'w', 8, 2);
      // 鍋
      px(7, 13, 'e', 7, 3); px(6, 13, 'E', 9, 1); px(8, 11, 'w', 1, 1); px(11, 10, 'w', 1, 1);
      // 赤ちょうちん
      px(24, 9, 'k', 4, 1); px(24, 10, 'r', 4, 5); px(24, 12, 'R', 4, 1); px(24, 15, 'k', 4, 1);
      // 台
      px(0, 16, 'Y', 32, 1); px(0, 17, 'b', 32, 4); px(0, 20, 'n', 32, 1);
      px(3, 18, 'n', 1, 2); px(15, 18, 'n', 1, 2); px(28, 18, 'n', 1, 2);
      // 車輪
      for (const wx of [4, 23]) {
        px(wx, 20, 'k', 5, 4); px(wx + 1, 21, 'e', 3, 2);
        if (f === 0) px(wx + 2, 21, 'k', 1, 2); else px(wx + 1, 22, 'k', 3, 1);
      }
    });
  }
  // 宇宙人（歩く、12x16）
  for (let f = 0; f < 2; f++) {
    SPR['alien' + f] = makeSprite(12, 16, (px) => {
      px(2, 0, 'G', 8, 7); px(1, 2, 'G', 10, 3);
      px(3, 3, 'k', 2, 2); px(7, 3, 'k', 2, 2);
      px(4, 7, 'g', 4, 6); px(2, 8, 'g', 2, 1); px(8, 8, 'g', 2, 1);
      if (f === 0) { px(4, 13, 'g', 1, 3); px(7, 13, 'g', 1, 3); }
      else { px(3, 13, 'g', 1, 3); px(8, 13, 'g', 1, 3); }
    });
  }
  // UFO（20x10）
  SPR.ufo = makeSprite(20, 10, (px) => {
    px(7, 0, 'c', 6, 4); px(8, 1, 'w', 2, 1);
    px(0, 4, 'E', 20, 3); px(3, 7, 'e', 14, 2);
    for (let i = 0; i < 5; i++) px(2 + i * 4, 5, 'y', 2, 1);
  });
  // 砲台（12x10）
  SPR.turret = makeSprite(12, 10, (px) => {
    px(1, 4, 'd', 10, 6); px(2, 2, 'e', 8, 3); px(4, 5, 'p', 4, 2);
  });
  // ボスUFO（56x28）
  SPR.boss = makeSprite(56, 28, (px) => {
    px(18, 0, 'c', 20, 10); px(21, 2, 'w', 5, 2); px(16, 4, 'c', 24, 6);
    px(0, 10, 'E', 56, 7); px(4, 8, 'E', 48, 2);
    px(6, 17, 'e', 44, 5); px(14, 22, 'd', 28, 4);
    for (let i = 0; i < 9; i++) px(3 + i * 6, 12, i % 2 ? 'y' : 'r', 3, 2);
    px(24, 24, 'p', 8, 3);
  });
  // おでん弾
  SPR.chikuwa = makeSprite(10, 4, (px) => {
    px(0, 0, 'Y', 10, 4); px(1, 0, 'b', 2, 4); px(5, 0, 'b', 2, 4); px(0, 1, 'n', 1, 2); px(9, 1, 'n', 1, 2);
  });
  SPR.konnyaku = makeSprite(7, 7, (px) => {
    px(0, 0, 'e', 7, 7); px(1, 1, 'E', 1, 1); px(3, 3, 'k'); px(5, 1, 'k'); px(1, 5, 'k'); px(5, 5, 'k');
  });
  SPR.daikon = makeSprite(8, 8, (px) => {
    px(2, 0, 'Y', 4, 8); px(0, 2, 'Y', 8, 4); px(1, 1, 'Y', 6, 6); px(3, 2, 'w', 2, 4); px(2, 3, 'w', 4, 2);
  });
  SPR.ebullet = makeSprite(4, 4, (px) => { px(1, 0, 'p', 2, 4); px(0, 1, 'p', 4, 2); px(1, 1, 'w', 2, 2); });
  SPR.heart = makeSprite(7, 6, (px) => { px(1, 0, 'r', 2, 1); px(4, 0, 'r', 2, 1); px(0, 1, 'r', 7, 2); px(1, 3, 'r', 5, 1); px(2, 4, 'r', 3, 1); px(3, 5, 'r'); px(1, 1, 'w'); });
  SPR.heartEmpty = makeSprite(7, 6, (px) => { px(1, 0, 'd', 2, 1); px(4, 0, 'd', 2, 1); px(0, 1, 'd', 7, 2); px(1, 3, 'd', 5, 1); px(2, 4, 'd', 3, 1); px(3, 5, 'd'); });
  SPR.oden = makeSprite(10, 10, (px) => { // 回復アイテム（おでん皿）
    px(0, 7, 'E', 10, 2); px(1, 9, 'e', 8, 1);
    px(1, 3, 'Y', 3, 4); px(4, 1, 'e', 3, 6); px(7, 4, 'w', 3, 3); px(5, 0, 'b', 1, 7);
  });
}

// ---------- ステージ ----------
const platforms = [ // 足場（x, y, w）高さは6固定
  [300, 98, 48], [380, 78, 40], [620, 96, 64], [760, 82, 40], [840, 66, 48],
  [1100, 98, 56], [1180, 76, 56], [1400, 92, 40], [1460, 72, 40], [1520, 52, 40],
  [1750, 96, 72], [1900, 80, 48], [2000, 64, 48], [2100, 96, 64],
];
const pits = [[1000, 1040], [1640, 1690]]; // 穴（落ちるとダメージ＆復帰）

// 敵の出現（プレイヤーのxがtrigを越えたら出現）
const spawnTable = [
  { trig: 80, type: 'alien', x: 330 }, { trig: 120, type: 'alien', x: 380 },
  { trig: 250, type: 'ufo', x: 520, y: 40 }, { trig: 400, type: 'turret', x: 395, y: 72 },
  { trig: 480, type: 'alien', x: 720 }, { trig: 500, type: 'alien', x: 760 }, { trig: 520, type: 'alien', x: 800 },
  { trig: 650, type: 'turret', x: 855, y: 60 }, { trig: 700, type: 'ufo', x: 950, y: 30 },
  { trig: 820, type: 'alien', x: 1080 }, { trig: 900, type: 'ufo', x: 1150, y: 45 },
  { trig: 980, type: 'alien', x: 1200 }, { trig: 1000, type: 'alien', x: 1230 }, { trig: 1050, type: 'turret', x: 1200, y: 70 },
  { trig: 1200, type: 'ufo', x: 1450, y: 30 }, { trig: 1250, type: 'ufo', x: 1500, y: 50 },
  { trig: 1300, type: 'turret', x: 1535, y: 46 }, { trig: 1380, type: 'alien', x: 1600 },
  { trig: 1500, type: 'alien', x: 1760 }, { trig: 1520, type: 'alien', x: 1790 }, { trig: 1560, type: 'ufo', x: 1820, y: 35 },
  { trig: 1700, type: 'turret', x: 1915, y: 74 }, { trig: 1750, type: 'turret', x: 2015, y: 58 },
  { trig: 1800, type: 'alien', x: 2050 }, { trig: 1820, type: 'alien', x: 2080 }, { trig: 1850, type: 'ufo', x: 2120, y: 40 },
];
const itemTable = [{ x: 860, y: 50 }, { x: 1540, y: 36 }, { x: 2200, y: 110 }];

// ---------- 具材（武器） ----------
const WEAPONS = [
  { id: 'chikuwa', name: 'ちくわ', cd: 9, desc: '貫通' },
  { id: 'konnyaku', name: 'こんにゃく', cd: 16, desc: '跳ねる' },
  { id: 'daikon', name: '大根', cd: 34, desc: '爆発' },
];

// ---------- 入力 ----------
const input = { left: false, right: false, up: false, down: false, jump: false, shoot: false, swapPressed: false, jumpPressed: false };
const keys = {};
function setupInput() {
  // ブラウザ既定の動き（ダブルタップ拡大・長押し選択・ピンチ）を止める
  const stop = (e) => { if (e.cancelable) e.preventDefault(); };
  document.addEventListener('touchstart', (e) => { if (!e.target.closest('button')) stop(e); }, { passive: false });
  document.addEventListener('touchmove', stop, { passive: false });
  document.addEventListener('touchend', (e) => { if (!e.target.closest('button')) stop(e); }, { passive: false });
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('contextmenu', stop);
  document.addEventListener('dblclick', stop);

  // 仮想スティック（左側のどこを触っても、触った位置が中心になる）
  const zone = document.getElementById('stickZone');
  const base = document.getElementById('stickBase');
  const knob = document.getElementById('stickKnob');
  let stickId = null, ox = 0, oy = 0;
  const R = 44;
  zone.addEventListener('pointerdown', (e) => {
    if (stickId !== null) return;
    stickId = e.pointerId; ox = e.clientX; oy = e.clientY;
    zone.setPointerCapture(e.pointerId);
    base.style.display = knob.style.display = 'block';
    base.style.left = knob.style.left = ox + 'px';
    base.style.top = knob.style.top = oy + 'px';
    updateStick(0, 0);
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stickId) return;
    let dx = e.clientX - ox, dy = e.clientY - oy;
    const len = Math.hypot(dx, dy);
    if (len > R) { // 指が大きく離れたら中心がついてくる
      const k = (len - R) / len; ox += dx * k; oy += dy * k; dx = e.clientX - ox; dy = e.clientY - oy;
      base.style.left = ox + 'px'; base.style.top = oy + 'px';
    }
    knob.style.left = (ox + dx) + 'px'; knob.style.top = (oy + dy) + 'px';
    updateStick(dx, dy);
  });
  const endStick = (e) => {
    if (e.pointerId !== stickId) return;
    stickId = null; base.style.display = knob.style.display = 'none'; updateStick(0, 0);
  };
  zone.addEventListener('pointerup', endStick);
  zone.addEventListener('pointercancel', endStick);
  function updateStick(dx, dy) {
    input.left = dx < -14; input.right = dx > 14;
    input.up = dy < -20; input.down = dy > 20;
  }

  // ボタン
  const bindBtn = (id, onDown, onUp) => {
    const el = document.getElementById(id);
    const held = new Set();
    el.addEventListener('pointerdown', (e) => { held.add(e.pointerId); el.setPointerCapture(e.pointerId); el.classList.add('on'); onDown(); });
    const up = (e) => { if (!held.delete(e.pointerId)) return; if (held.size === 0) { el.classList.remove('on'); onUp && onUp(); } };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };
  bindBtn('btnJump', () => { input.jump = true; input.jumpPressed = true; }, () => { input.jump = false; });
  bindBtn('btnShoot', () => { input.shoot = true; }, () => { input.shoot = false; });
  bindBtn('btnSwap', () => { input.swapPressed = true; });
  bindBtn('btnPause', () => { if (state === 'play') pauseGame(); });

  // パソコン用キーボード（← → ↑ ↓、Zジャンプ、X撃つ、C切替、Escポーズ）
  window.addEventListener('keydown', (e) => {
    if (keys[e.code]) return; keys[e.code] = true;
    if (e.code === 'KeyZ' || e.code === 'Space') input.jumpPressed = true;
    if (e.code === 'KeyC') input.swapPressed = true;
    if (e.code === 'Escape' && state === 'play') pauseGame();
    syncKeys();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; syncKeys(); });
  function syncKeys() {
    if (keys.ArrowLeft !== undefined || keys.ArrowRight !== undefined) {
      input.left = !!keys.ArrowLeft; input.right = !!keys.ArrowRight;
      input.up = !!keys.ArrowUp; input.down = !!keys.ArrowDown;
    }
    input.jump = !!(keys.KeyZ || keys.Space);
    input.shoot = !!keys.KeyX;
  }
}

// ---------- 効果音（ファミコン風に矩形波で鳴らす） ----------
let actx = null;
function unlockAudio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
  if (actx && actx.state === 'suspended') actx.resume();
}
function beep(freq, dur, type = 'square', vol = 0.06, slide = 0) {
  if (!actx) return;
  const t = actx.currentTime;
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, vol = 0.08) {
  if (!actx) return;
  const len = Math.floor(actx.sampleRate * dur);
  const buf = actx.createBuffer(1, len, actx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = actx.createBufferSource(), g = actx.createGain();
  s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(actx.destination); s.start();
}
const SE = {
  jump: () => beep(320, 0.12, 'square', 0.05, 380),
  chikuwa: () => beep(880, 0.05, 'square', 0.03, -300),
  konnyaku: () => beep(220, 0.08, 'triangle', 0.08, 120),
  daikon: () => beep(140, 0.15, 'square', 0.05, -60),
  hit: () => beep(600, 0.04, 'square', 0.03, -200),
  boom: () => noise(0.25, 0.1),
  hurt: () => beep(200, 0.25, 'sawtooth', 0.06, -150),
  item: () => { beep(660, 0.08); setTimeout(() => beep(990, 0.12), 80); },
  swap: () => beep(500, 0.05, 'square', 0.03),
};

// ---------- ゲーム状態 ----------
let state = 'title'; // title / play / pause / end
let player, enemies, bullets, ebullets, particles, items, camX, spawnIdx, frame, boss, bossStarted, shake, score;

function resetGame() {
  player = {
    x: 40, y: GROUND_Y - 24, vx: 0, vy: 0, w: 32, h: 24, face: 1, onGround: true,
    hp: 5, maxHp: 5, inv: 0, cd: 0, weapon: 0, coyote: 0, jumpBuf: 0, wheel: 0, lastSafeX: 40,
  };
  enemies = []; bullets = []; ebullets = []; particles = []; camX = 0; spawnIdx = 0; frame = 0;
  boss = null; bossStarted = false; shake = 0; score = 0;
  items = itemTable.map((i) => ({ x: i.x, y: i.y, taken: false }));
}

// ---------- 当たり判定ヘルパー ----------
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const inPit = (x, w) => pits.some(([a, b]) => x + 6 > a && x + w - 6 < b);
function groundAt(x, w, yPrev, yNow) {
  // 足場の上に乗るか判定（上から落ちてきたときだけ）
  let best = null;
  for (const [px0, py, pw] of platforms) {
    if (x + w - 4 > px0 && x + 4 < px0 + pw && yPrev <= py && yNow >= py) {
      if (best === null || py < best) best = py;
    }
  }
  if (!inPit(x, w) && yNow >= GROUND_Y && yPrev <= GROUND_Y + 2) best = best === null ? GROUND_Y : Math.min(best, GROUND_Y);
  return best;
}

// ---------- 更新 ----------
function update() {
  frame++;
  const p = player;

  // 具材の切り替え
  if (input.swapPressed) { p.weapon = (p.weapon + 1) % WEAPONS.length; SE.swap(); showToast(WEAPONS[p.weapon].name + '（' + WEAPONS[p.weapon].desc + '）', 700); }
  input.swapPressed = false;

  // 横移動（慣性あり）
  const accel = p.onGround ? 0.22 : 0.14, maxV = 1.7, fric = p.onGround ? 0.82 : 0.95;
  if (input.left && !input.right) { p.vx -= accel; p.face = -1; }
  else if (input.right && !input.left) { p.vx += accel; p.face = 1; }
  else p.vx *= fric;
  p.vx = Math.max(-maxV, Math.min(maxV, p.vx));
  if (Math.abs(p.vx) < 0.05) p.vx = 0;

  // ジャンプ（先行入力とコヨーテタイム、押す長さで高さが変わる）
  if (input.jumpPressed) p.jumpBuf = 7;
  input.jumpPressed = false;
  if (p.jumpBuf > 0) p.jumpBuf--;
  if (p.onGround) p.coyote = 6; else if (p.coyote > 0) p.coyote--;
  if (p.jumpBuf > 0 && p.coyote > 0) {
    p.vy = -4.6; p.onGround = false; p.coyote = 0; p.jumpBuf = 0; SE.jump();
  }
  if (!input.jump && p.vy < -1.8) p.vy = -1.8;
  p.vy = Math.min(p.vy + 0.24, 5);

  // 移動と着地
  const prevBottom = p.y + p.h;
  p.x += p.vx; p.y += p.vy;
  const leftLimit = bossStarted ? BOSS_X - 40 : camX;
  if (p.x < leftLimit) { p.x = leftLimit; p.vx = 0; }
  if (p.x > STAGE_LEN - p.w) { p.x = STAGE_LEN - p.w; p.vx = 0; }
  p.onGround = false;
  if (p.vy >= 0) {
    const gy = groundAt(p.x, p.w, prevBottom, p.y + p.h);
    if (gy !== null) { p.y = gy - p.h; p.vy = 0; p.onGround = true; if (!inPit(p.x, p.w) && gy === GROUND_Y) p.lastSafeX = p.x; }
  }
  if (p.onGround && Math.abs(p.vx) > 0.3 && frame % 6 === 0) p.wheel ^= 1;
  // 穴に落ちた
  if (p.y > H + 10) { hurt(1, true); p.x = p.lastSafeX; p.y = GROUND_Y - p.h - 30; p.vx = 0; p.vy = 0; }

  // 照準と射撃
  if (p.cd > 0) p.cd--;
  if (input.shoot && p.cd === 0) fire();
  if (p.inv > 0) p.inv--;

  // カメラ
  const target = p.x - 90 + p.face * 10;
  camX += (target - camX) * 0.12;
  if (bossStarted) camX += ((BOSS_X - 40) - camX) * 0.1;
  camX = Math.max(0, Math.min(STAGE_LEN - W, camX));

  // 敵の出現
  while (spawnIdx < spawnTable.length && p.x > spawnTable[spawnIdx].trig) {
    spawnEnemy(spawnTable[spawnIdx]); spawnIdx++;
  }
  if (!bossStarted && p.x > BOSS_X) startBoss();

  updateBullets(); updateEnemies(); updateBoss(); updateParticles();

  // 回復アイテム
  for (const it of items) {
    if (!it.taken && overlap(p, { x: it.x, y: it.y, w: 10, h: 10 })) {
      it.taken = true; p.hp = Math.min(p.maxHp, p.hp + 2); SE.item(); showToast('おでんで回復！', 700);
    }
  }
  if (shake > 0) shake--;
}

function aimDir() {
  const p = player;
  let dx = p.face, dy = 0;
  if (input.up) { dy = -1; dx = (input.left || input.right) ? p.face : 0; }
  else if (input.down && !p.onGround) { dy = 1; dx = (input.left || input.right) ? p.face : 0; }
  const len = Math.hypot(dx, dy) || 1;
  return { dx: dx / len, dy: dy / len };
}

function fire() {
  const p = player, w = WEAPONS[p.weapon], a = aimDir();
  const mx = p.x + p.w / 2 + a.dx * 16, my = p.y + 11 + a.dy * 12;
  p.cd = w.cd;
  if (w.id === 'chikuwa') {
    bullets.push({ kind: 'chikuwa', x: mx - 5, y: my - 2, w: 10, h: 4, vx: a.dx * 4.2 + p.vx * 0.3, vy: a.dy * 4.2, pierce: 2, dmg: 1, life: 70, hitSet: new Set() });
    SE.chikuwa();
  } else if (w.id === 'konnyaku') {
    bullets.push({ kind: 'konnyaku', x: mx - 3, y: my - 3, w: 7, h: 7, vx: a.dx * 2.8 + p.vx * 0.3, vy: a.dy * 2.8 - 1.2, bounce: 3, dmg: 2, life: 160, hitSet: new Set() });
    SE.konnyaku();
  } else {
    bullets.push({ kind: 'daikon', x: mx - 4, y: my - 4, w: 8, h: 8, vx: a.dx * 2.4 + p.vx * 0.4, vy: a.dy * 2.4 - 2.6, dmg: 5, life: 200, hitSet: new Set() });
    SE.daikon();
  }
}

function updateBullets() {
  for (const b of bullets) {
    b.life--;
    if (b.kind !== 'chikuwa') b.vy += b.kind === 'daikon' ? 0.16 : 0.18;
    b.x += b.vx; b.y += b.vy;
    // 地面
    const floor = groundAt(b.x, b.w, b.y + b.h - b.vy, b.y + b.h);
    if (floor !== null && b.vy > 0) {
      if (b.kind === 'konnyaku' && b.bounce > 0) { b.y = floor - b.h; b.vy = -Math.abs(b.vy) * 0.75; b.bounce--; SE.konnyaku(); }
      else if (b.kind === 'daikon') explode(b);
      else if (b.kind === 'konnyaku') b.life = 0;
    }
    if (b.x < camX - 20 || b.x > camX + W + 20 || b.y > H + 20 || b.y < -40) b.life = 0;
    // 命中
    for (const e of enemies.concat(boss && boss.hp > 0 ? [boss] : [])) {
      if (b.life <= 0 || e.hp <= 0 || b.hitSet.has(e)) continue;
      if (overlap(b, e)) {
        if (b.kind === 'daikon') { explode(b); break; }
        damage(e, b.dmg); b.hitSet.add(e);
        if (b.kind === 'chikuwa') { if (--b.pierce <= 0) b.life = 0; }
        else if (b.kind === 'konnyaku') { b.vx = -b.vx * 0.6; b.vy = -2; if (--b.bounce < 0) b.life = 0; }
      }
    }
  }
  bullets = bullets.filter((b) => b.life > 0);

  for (const b of ebullets) {
    b.x += b.vx; b.y += b.vy; b.life--;
    if (player.inv === 0 && overlap({ x: player.x + 3, y: player.y + 4, w: player.w - 6, h: player.h - 6 }, b)) { hurt(1); b.life = 0; }
    if (b.y > GROUND_Y + 4) b.life = 0;
  }
  ebullets = ebullets.filter((b) => b.life > 0);
}

function explode(b) {
  b.life = 0; SE.boom(); shake = 6;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = 22;
  for (const e of enemies.concat(boss && boss.hp > 0 ? [boss] : [])) {
    const ex = Math.max(e.x, Math.min(cx, e.x + e.w)), ey = Math.max(e.y, Math.min(cy, e.y + e.h));
    if (Math.hypot(ex - cx, ey - cy) < r) damage(e, b.dmg);
  }
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * Math.PI * 2, s = 0.5 + Math.random() * 2.2;
    particles.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 18 + Math.random() * 12, col: ['y', 'o', 'w', 'r'][i % 4] });
  }
}

function damage(e, n) {
  e.hp -= n; e.flash = 4; SE.hit();
  if (e.hp <= 0 && e !== boss) {
    score += e.score || 10;
    for (let i = 0; i < 10; i++) particles.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.8) * 3, life: 20, col: i % 2 ? 'G' : 'w' });
    SE.boom();
  }
}

function hurt(n, force) {
  const p = player;
  if (p.inv > 0 && !force) return;
  p.hp -= n; p.inv = 70; shake = 8; SE.hurt();
  p.vx = -p.face * 1.5; if (p.onGround) p.vy = -2;
  if (p.hp <= 0) endGame(false);
}

function spawnEnemy(s) {
  if (s.type === 'alien') enemies.push({ type: 'alien', x: s.x, y: GROUND_Y - 16, w: 12, h: 16, vx: -0.55, vy: 0, hp: 3, score: 10, t: 0 });
  else if (s.type === 'ufo') enemies.push({ type: 'ufo', x: s.x, y: s.y, baseY: s.y, w: 20, h: 10, hp: 4, score: 20, t: Math.random() * 100, cd: 90 });
  else if (s.type === 'turret') enemies.push({ type: 'turret', x: s.x, y: s.y - 10 + 0, w: 12, h: 10, hp: 6, score: 30, cd: 60 });
}

function updateEnemies() {
  const p = player;
  for (const e of enemies) {
    if (e.flash) e.flash--;
    e.t = (e.t || 0) + 1;
    if (e.type === 'alien') {
      e.vx = (p.x + p.w / 2 < e.x + e.w / 2 ? -0.55 : 0.55);
      const prev = e.y + e.h;
      e.x += e.vx; e.vy = Math.min(e.vy + 0.24, 5); e.y += e.vy;
      const gy = groundAt(e.x, e.w, prev, e.y + e.h);
      if (gy !== null) { e.y = gy - e.h; e.vy = 0; if (Math.random() < 0.008) e.vy = -3.5; }
      if (e.y > H + 20) e.hp = 0;
    } else if (e.type === 'ufo') {
      e.x += Math.sin(e.t / 40) * 0.6 + (p.x > e.x ? 0.25 : -0.25);
      e.y = e.baseY + Math.sin(e.t / 25) * 8;
      if (--e.cd <= 0 && Math.abs(e.x - p.x) < 140) { e.cd = 110; ebullets.push({ x: e.x + 8, y: e.y + 9, w: 4, h: 4, vx: 0, vy: 1.4, life: 200 }); }
    } else if (e.type === 'turret') {
      if (--e.cd <= 0 && Math.abs(e.x - p.x) < 170) {
        e.cd = 100;
        const dx = p.x + p.w / 2 - (e.x + 6), dy = p.y + 10 - (e.y + 2), l = Math.hypot(dx, dy) || 1;
        ebullets.push({ x: e.x + 4, y: e.y, w: 4, h: 4, vx: dx / l * 1.5, vy: dy / l * 1.5, life: 220 });
      }
    }
    // 体当たり
    if (e.hp > 0 && p.inv === 0 && overlap({ x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 6 }, e)) hurt(1);
  }
  enemies = enemies.filter((e) => e.hp > 0 && e.x > camX - 120);
}

function startBoss() {
  bossStarted = true;
  boss = { type: 'boss', x: BOSS_X + 180, y: 20, w: 56, h: 28, hp: 60, maxHp: 60, t: 0, cd: 80, phase: 0, flash: 0 };
  showToast('中ボス出現！', 1200);
  beep(200, 0.3, 'square', 0.06, 200); setTimeout(() => beep(200, 0.3, 'square', 0.06, 200), 350);
}

function updateBoss() {
  if (!boss) return;
  const p = player, b = boss;
  if (b.flash) b.flash--;
  if (b.hp <= 0) {
    if (!b.dead) {
      b.dead = 1; shake = 30; score += 500;
      for (let i = 0; i < 60; i++) particles.push({ x: b.x + Math.random() * b.w, y: b.y + Math.random() * b.h, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.7) * 4, life: 40 + Math.random() * 30, col: ['y', 'o', 'w', 'r', 'c'][i % 5] });
      noise(0.8, 0.15);
      setTimeout(() => endGame(true), 1800);
    }
    return;
  }
  b.t++;
  const angry = b.hp < b.maxHp / 2;
  // 左右に揺れながら移動
  const cx = BOSS_X + 100 + Math.sin(b.t / (angry ? 50 : 80)) * 80;
  b.x += (cx - b.x) * 0.03;
  b.y = 18 + Math.sin(b.t / 30) * 6;
  if (--b.cd <= 0) {
    b.phase = (b.phase + 1) % 3;
    if (b.phase === 0) { // 扇状に撃つ
      for (let i = -2; i <= 2; i++) ebullets.push({ x: b.x + 26, y: b.y + 26, w: 4, h: 4, vx: i * 0.55, vy: 1.6, life: 200 });
      b.cd = angry ? 55 : 80;
    } else if (b.phase === 1) { // 自機狙い3連
      for (let k = 0; k < 3; k++) setTimeout(() => {
        if (!boss || boss.hp <= 0 || state !== 'play') return;
        const dx = p.x + 16 - (b.x + 28), dy = p.y + 10 - (b.y + 26), l = Math.hypot(dx, dy) || 1;
        ebullets.push({ x: b.x + 26, y: b.y + 26, w: 4, h: 4, vx: dx / l * 2.1, vy: dy / l * 2.1, life: 200 });
      }, k * 180);
      b.cd = angry ? 60 : 90;
    } else { // 宇宙人を投下
      if (enemies.length < 4) enemies.push({ type: 'alien', x: b.x + 22, y: b.y + 24, w: 12, h: 16, vx: 0, vy: 0, hp: 3, score: 10, t: 0 });
      b.cd = angry ? 50 : 70;
    }
  }
  if (p.inv === 0 && overlap({ x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 6 }, b)) hurt(1);
}

function updateParticles() {
  for (const q of particles) { q.x += q.vx; q.y += q.vy; q.vy += 0.08; q.life--; }
  particles = particles.filter((q) => q.life > 0);
}

// ---------- 描画 ----------
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

// 背景（夜の街）をあらかじめ生成
let bgFar, bgNear;
function buildBackground() {
  bgFar = document.createElement('canvas'); bgFar.width = 512; bgFar.height = H;
  let g = bgFar.getContext('2d');
  g.fillStyle = P.N; g.fillRect(0, 0, 512, H);
  g.fillStyle = '#00003c'; g.fillRect(0, 0, 512, 40);
  for (let i = 0; i < 60; i++) { g.fillStyle = i % 5 ? P.E : P.w; g.fillRect((i * 97) % 512, (i * 53) % 70, 1, 1); }
  g.fillStyle = P.Y; g.fillRect(400, 14, 10, 10); g.fillStyle = P.N; g.fillRect(404, 12, 9, 9); // 月
  // 遠くのビル
  let x = 0, seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  while (x < 512) {
    const bw = 18 + Math.floor(rnd() * 26), bh = 30 + Math.floor(rnd() * 50);
    g.fillStyle = P.t; g.fillRect(x, GROUND_Y - bh, bw, bh);
    for (let wy = GROUND_Y - bh + 4; wy < GROUND_Y - 6; wy += 6) for (let wx = x + 3; wx < x + bw - 3; wx += 5) if (rnd() < 0.35) { g.fillStyle = P.y; g.fillRect(wx, wy, 2, 2); }
    x += bw + 2;
  }
  bgNear = document.createElement('canvas'); bgNear.width = 512; bgNear.height = H;
  g = bgNear.getContext('2d');
  x = 0; seed = 99;
  while (x < 512) {
    const bw = 30 + Math.floor(rnd() * 30), bh = 20 + Math.floor(rnd() * 30);
    g.fillStyle = '#001820'; g.fillRect(x, GROUND_Y - bh, bw, bh);
    if (rnd() < 0.5) { g.fillStyle = P.r; g.fillRect(x + 4, GROUND_Y - bh + 4, bw - 8, 3); }
    x += bw + 10 + Math.floor(rnd() * 20);
  }
}

function drawSprite(s, x, y, flip) {
  ctx.drawImage(flip ? s.flip : s.img, Math.round(x - camX), Math.round(y));
}

function render() {
  ctx.save();
  if (shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * 4), Math.round((Math.random() - 0.5) * 3));
  // 背景（視差スクロール）
  const fx = -((camX * 0.2) % 512), nx = -((camX * 0.5) % 512);
  ctx.drawImage(bgFar, fx, 0); ctx.drawImage(bgFar, fx + 512, 0);
  ctx.drawImage(bgNear, nx, 0); ctx.drawImage(bgNear, nx + 512, 0);

  // 地面
  for (let tx = Math.floor(camX / 8) * 8; tx < camX + W + 8; tx += 8) {
    if (inPit(tx, 8) || pits.some(([a, b]) => tx + 4 > a && tx + 4 < b)) continue;
    const sx = Math.round(tx - camX);
    ctx.fillStyle = P.e; ctx.fillRect(sx, GROUND_Y, 8, 2);
    ctx.fillStyle = P.d; ctx.fillRect(sx, GROUND_Y + 2, 8, H - GROUND_Y);
    ctx.fillStyle = P.k; ctx.fillRect(sx + 7, GROUND_Y + 2, 1, H - GROUND_Y);
    if ((tx / 8) % 4 === 0) { ctx.fillStyle = P.y; ctx.fillRect(sx + 2, GROUND_Y + 9, 4, 1); }
  }
  // 足場
  for (const [px0, py, pw] of platforms) {
    if (px0 + pw < camX || px0 > camX + W) continue;
    const sx = Math.round(px0 - camX);
    ctx.fillStyle = P.b; ctx.fillRect(sx, py, pw, 6);
    ctx.fillStyle = P.Y; ctx.fillRect(sx, py, pw, 1);
    ctx.fillStyle = P.n; for (let i = 6; i < pw; i += 8) ctx.fillRect(sx + i, py + 1, 1, 5);
  }
  // ボス部屋の境目
  if (bossStarted) { ctx.fillStyle = P.p; ctx.fillRect(Math.round(BOSS_X - 40 - camX), 0, 2, GROUND_Y); }

  // アイテム
  for (const it of items) if (!it.taken) drawSprite(SPR.oden, it.x, it.y + Math.sin(frame / 15) * 2);

  // 敵
  for (const e of enemies) {
    if (e.flash && frame % 2) continue;
    if (e.type === 'alien') drawSprite(SPR['alien' + (Math.floor(e.t / 10) % 2)], e.x, e.y, e.vx > 0);
    else if (e.type === 'ufo') drawSprite(SPR.ufo, e.x, e.y);
    else drawSprite(SPR.turret, e.x, e.y);
  }
  if (boss && !(boss.flash && frame % 2) && !(boss.dead && frame % 4 < 2)) drawSprite(SPR.boss, boss.x, boss.y);

  // プレイヤー
  const p = player;
  if (!(p.inv > 0 && frame % 4 < 2)) {
    drawSprite(SPR['cart' + p.wheel], p.x, p.y, p.face < 0);
    // 照準の目印
    const a = aimDir();
    ctx.fillStyle = P.y;
    ctx.fillRect(Math.round(p.x + p.w / 2 + a.dx * 20 - camX), Math.round(p.y + 11 + a.dy * 16), 2, 2);
  }

  // 弾
  for (const b of bullets) {
    if (b.kind === 'chikuwa' && Math.abs(b.vy) > Math.abs(b.vx)) { // 縦向きちくわ
      ctx.save(); ctx.translate(Math.round(b.x + 5 - camX), Math.round(b.y + 2)); ctx.rotate(Math.PI / 2);
      ctx.drawImage(SPR.chikuwa.img, -5, -2); ctx.restore();
    } else drawSprite(SPR[b.kind], b.x, b.y, b.vx < 0);
  }
  for (const b of ebullets) drawSprite(SPR.ebullet, b.x, b.y);
  for (const q of particles) { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x - camX), Math.round(q.y), 2, 2); }
  ctx.restore();

  // HUD
  for (let i = 0; i < p.maxHp; i++) ctx.drawImage(i < p.hp ? SPR.heart.img : SPR.heartEmpty.img, 30 + i * 9, 6);
  const wsp = SPR[WEAPONS[p.weapon].id];
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W - 30, 4, 22, 14);
  ctx.drawImage(wsp.img, W - 19 - Math.floor(wsp.w / 2), 11 - Math.floor(wsp.h / 2));
  // 進み具合バー
  const bx = Math.round(W / 2 - 40);
  ctx.fillStyle = P.d; ctx.fillRect(bx, 7, 80, 3);
  ctx.fillStyle = P.y; ctx.fillRect(bx, 7, Math.round(80 * Math.min(1, p.x / BOSS_X)), 3);
  if (boss && boss.hp > 0) {
    ctx.fillStyle = P.d; ctx.fillRect(60, 134, W - 120, 4);
    ctx.fillStyle = P.p; ctx.fillRect(60, 134, Math.round((W - 120) * boss.hp / boss.maxHp), 4);
  }
}

// ---------- 画面とループ ----------
const $ = (id) => document.getElementById(id);
let toastTimer = 0;
function showToast(text, ms) {
  const t = $('toast'); t.textContent = text; t.style.opacity = 1;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.style.opacity = 0), ms);
}
function showScreen(id) {
  for (const s of document.querySelectorAll('.screen')) s.classList.toggle('show', s.id === id);
}
function startGame() { unlockAudio(); resetGame(); state = 'play'; showScreen(null); showToast('開店！…と思ったら宇宙人だ！', 1600); }
function pauseGame() { state = 'pause'; showScreen('pauseScreen'); resetInputs(); }
function resumeGame() { unlockAudio(); state = 'play'; showScreen(null); last = performance.now(); acc = 0; }
function endGame(win) {
  if (state !== 'play') return;
  state = 'end'; resetInputs();
  $('endTitle').textContent = win ? '撃退成功！' : '閉店…';
  $('endText').textContent = win ? 'スコア ' + score + '　操作の感想を教えてください' : 'もう一度いってみよう（スコア ' + score + '）';
  setTimeout(() => showScreen('endScreen'), win ? 0 : 400);
}
function resetInputs() { for (const k in input) input[k] = false; for (const b of document.querySelectorAll('.btn')) b.classList.remove('on'); }

let debugOn = false;
function renderDebug() {
  if (!debugOn) return;
  $('inputDebug').textContent =
    (input.left ? '←' : '・') + (input.up ? '↑' : '・') + (input.down ? '↓' : '・') + (input.right ? '→' : '・') +
    '  ジャンプ:' + (input.jump ? '●' : '○') + '  撃つ:' + (input.shoot ? '●' : '○') +
    '  ' + fps + 'fps';
}

let last = performance.now(), acc = 0, fps = 60, fpsCount = 0, fpsTime = 0;
function loop(now) {
  const dt = Math.min(100, now - last); last = now;
  if (state === 'play') {
    acc += dt;
    while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; if (state !== 'play') break; }
    render();
  } else if (state === 'pause' || state === 'end') {
    if (player) render();
  } else {
    // タイトル画面の背景
    if (!player) resetGame();
    camX = (now / 30) % (STAGE_LEN - W);
    render();
  }
  fpsCount++; fpsTime += dt;
  if (fpsTime >= 1000) { fps = fpsCount; fpsCount = 0; fpsTime = 0; }
  renderDebug();
  requestAnimationFrame(loop);
}

// 画面サイズに合わせて拡大（整数倍に近いサイズでくっきり表示）
function fit() {
  const sw = window.innerWidth, sh = window.innerHeight;
  const newW = Math.max(220, Math.min(320, Math.round(H * sw / sh)));
  if (newW !== W) { W = newW; cv.width = W; cv.height = H; ctx.imageSmoothingEnabled = false; }
  const scale = Math.min(sw / W, sh / H);
  cv.style.width = Math.floor(W * scale) + 'px';
  cv.style.height = Math.floor(H * scale) + 'px';
}

// アプリを閉じたら自動で一時停止
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pauseGame(); });

window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 200));

function init() {
  buildSprites(); buildBackground(); setupInput(); fit();
  $('versionLabel').textContent = 'バージョン ' + VERSION;
  $('startBtn').onclick = startGame;
  $('resumeBtn').onclick = resumeGame;
  $('restartBtn').onclick = startGame;
  $('againBtn').onclick = startGame;
  $('debugBtn').onclick = () => {
    debugOn = !debugOn;
    $('debugBtn').textContent = '入力表示：' + (debugOn ? 'オン' : 'オフ');
    $('inputDebug').style.display = debugOn ? 'block' : 'none';
  };
  requestAnimationFrame(loop);

  // オフライン対応（Service Worker）
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
init();
