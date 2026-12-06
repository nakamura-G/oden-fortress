// おでん要塞（仮） 試作その2：お昼の営業 → 宇宙人襲来 → アクション
'use strict';

const VERSION = 'proto-2.0';
let W = 400; const H = 216;      // 横幅は画面の縦横比に合わせて変える
const GROUND_Y = 186;            // 地面の上端
const STAGE_LEN = 3900;          // ステージの長さ
const BOSS_X = 3450;             // ここを越えると中ボス戦

// ---------- ファミコン風パレット ----------
const P = {
  k: '#000000', w: '#fcfcfc', r: '#d82800', R: '#881400', y: '#fcb800', Y: '#f8d878',
  b: '#ac7c00', n: '#503000', m: '#7c4a10', g: '#00a800', G: '#b8f818', s: '#fcbcb0', S: '#e09070',
  B: '#0058f8', I: '#20308c', c: '#3cbcfc', C: '#a4e4fc', p: '#d800cc', e: '#7c7c7c', E: '#bcbcbc',
  d: '#383838', o: '#e45c10', N: '#000058', v: '#6844fc', V: '#9878f8', t: '#004058', T: '#008888',
  l: '#58d854', L: '#007800', a: '#f0d0b0',
};

// ---------- スプライト生成（ドット絵をコードで描く） ----------
function makeSprite(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const px = (x, y, col, ww = 1, hh = 1) => { g.fillStyle = P[col] || col; g.fillRect(x, y, ww, hh); };
  const disc = (cx, cy, r, col) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + r * 0.6) px(cx + xx, cy + yy, col); };
  draw(px, disc);
  const f = document.createElement('canvas');
  f.width = w; f.height = h;
  const fg = f.getContext('2d');
  fg.translate(w, 0); fg.scale(-1, 1); fg.drawImage(c, 0, 0);
  return { img: c, flip: f, w, h };
}

const SPR = {};
const CART_W = 72, CART_H = 52, OJI_W = 22, OJI_H = 32, OJI_GAP = 24; // おじさんは屋台の左で押す
const PLAYER_W = OJI_GAP + CART_W, PLAYER_H = CART_H;

function buildSprites() {
  // おじさん（22x32、右向き）。pose: push0/push1（歩き）/ stand（店番）/ throw（投げ）
  const oji = (pose) => makeSprite(OJI_W, OJI_H, (px) => {
    px(7, 1, 'k', 8, 3); px(8, 0, 'k', 6, 1);                    // 髪
    px(6, 3, 'w', 10, 2); px(3, 3, 'w', 3, 1); px(2, 4, 'w', 3, 1); // ねじりはちまき
    px(7, 5, 's', 9, 7); px(16, 7, 's', 1, 2);                   // 顔と鼻
    px(6, 6, 's', 1, 3); px(6, 7, 'S', 1, 1);                    // 耳
    px(12, 6, 'k', 2, 1); px(13, 7, 'k', 1, 2);                  // 眉と目
    px(11, 10, 'k', 5, 1); px(12, 11, 'k', 3, 1);                 // ひげ
    px(15, 9, 'S', 1, 1);                                         // ほっぺ
    px(9, 12, 's', 4, 1);                                         // 首
    px(6, 13, 'w', 10, 9); px(7, 15, 'I', 9, 11); px(6, 16, 'I', 1, 1); px(8, 17, 'w', 1, 1); // 白シャツと紺の前掛け
    if (pose === 'throw') { px(12, 9, 'w', 3, 4); px(13, 5, 's', 3, 4); }          // 腕を振り上げ
    else if (pose === 'stand') { px(13, 14, 'w', 5, 3); px(18, 15, 's', 3, 2); }   // カウンターに手
    else { px(13, 14, 'w', 6, 3); px(19, 15, 's', 3, 3); }                          // 屋台を押す
    if (pose === 'push1') {
      px(6, 26, 'd', 4, 4); px(5, 29, 'd', 3, 1); px(12, 26, 'd', 4, 5);
      px(3, 30, 'n', 5, 2); px(12, 31, 'n', 5, 1);
    } else {
      px(8, 26, 'd', 4, 5); px(13, 26, 'd', 4, 4); px(14, 29, 'd', 3, 1);
      px(7, 31, 'n', 5, 1); px(14, 30, 'n', 5, 2);
    }
  });
  SPR.ojiPush0 = oji('push0'); SPR.ojiPush1 = oji('push1'); SPR.ojiStand = oji('stand'); SPR.ojiThrow = oji('throw');

  // 屋台の奥（屋根・柱・のれん・内壁）
  SPR.cartBack = makeSprite(CART_W, CART_H, (px) => {
    px(3, 14, 'm', 66, 18);
    for (let i = 8; i < 66; i += 9) px(i, 14, 'n', 1, 18);
    px(0, 0, 'n', 72, 4); px(0, 4, 'b', 72, 2); px(2, 1, 'm', 68, 1);
    for (let i = 0; i < 6; i++) {
      px(4 + i * 11, 6, 'I', 10, 10);
      px(7 + i * 11, 9, 'w', 4, 1); px(8 + i * 11, 10, 'w', 2, 3); px(7 + i * 11, 13, 'w', 4, 1);
    }
    px(1, 6, 'n', 3, 30); px(68, 6, 'n', 3, 30);
  });
  // 屋台の手前（カウンター・鍋・ちょうちん・車輪）frame で車輪が回る
  for (let f = 0; f < 2; f++) {
    SPR['cartFront' + f] = makeSprite(CART_W, CART_H, (px, disc) => {
      px(58, 14, 'k', 9, 1); px(57, 15, 'r', 11, 10); px(57, 18, 'R', 11, 1); px(57, 22, 'R', 11, 1);
      px(59, 16, 'Y', 2, 1); px(58, 25, 'k', 9, 1); px(62, 26, 'k', 1, 2);
      px(6, 25, 'E', 28, 2); px(7, 27, 'e', 26, 5); px(6, 27, 'd', 1, 5); px(33, 27, 'd', 1, 5);
      px(9, 22, 'Y', 6, 3); px(10, 21, 'Y', 4, 1); px(11, 23, 'w', 2, 1);
      px(17, 22, 'e', 6, 3); px(18, 21, 'e', 4, 1); px(19, 20, 'e', 2, 1);
      px(25, 22, 'w', 5, 3); px(26, 21, 'w', 3, 1);
      px(21, 15, 'n', 1, 10); px(30, 17, 'n', 1, 8);
      px(12, 17, 'w', 2, 2); px(15, 13, 'w', 2, 2); px(27, 14, 'w', 2, 2);
      px(0, 32, 'Y', 72, 2); px(1, 34, 'b', 70, 11); px(1, 44, 'n', 70, 1);
      for (let i = 10; i < 70; i += 12) px(i, 35, 'n', 1, 9);
      px(3, 37, 'R', 14, 5); px(4, 38, 'w', 12, 3); px(6, 39, 'r', 8, 1);
      for (const cx of [14, 57]) {
        disc(cx, 44, 7, 'k'); disc(cx, 44, 5, 'b'); px(cx - 1, 43, 'n', 3, 3);
        if (f === 0) { px(cx, 39, 'n', 1, 4); px(cx, 46, 'n', 1, 4); px(cx - 5, 44, 'n', 4, 1); px(cx + 2, 44, 'n', 4, 1); }
        else { px(cx - 4, 40, 'n', 2, 2); px(cx + 3, 47, 'n', 2, 2); px(cx + 3, 40, 'n', 2, 2); px(cx - 4, 47, 'n', 2, 2); }
      }
    });
  }
  SPR.handle = makeSprite(OJI_GAP + 2, 4, (px) => { px(0, 0, 'n', OJI_GAP + 2, 2); px(0, 2, 'm', OJI_GAP + 2, 1); });

  // お客さん（18x30、左向き）
  const cust = (type, f) => makeSprite(18, 30, (px) => {
    const skin = 's';
    if (type === 'salary') { px(5, 0, 'k', 8, 3); px(4, 2, 'k', 2, 3); }
    else if (type === 'obachan') { px(3, 0, 'V', 12, 4); px(2, 2, 'V', 3, 4); px(13, 2, 'V', 2, 3); }
    else { px(4, 0, 'k', 10, 2); px(3, 2, 'k', 12, 1); px(3, 3, 'k', 3, 1); }
    px(5, 3, skin, 8, 7); px(4, 5, skin, 1, 2);
    px(6, 5, 'k', 1, 2); px(5, 8, 'R', 2, 1);
    if (type === 'salary') { px(4, 10, 'e', 10, 10); px(8, 10, 'w', 2, 3); px(8, 12, 'r', 2, 5); px(3, 12, 'e', 2, 7); px(3, 18, skin, 2, 2); }
    else if (type === 'obachan') { px(4, 10, 'r', 10, 11); px(5, 12, 'Y', 2, 2); px(10, 15, 'Y', 2, 2); px(2, 12, 'r', 3, 6); px(2, 17, skin, 2, 2); }
    else { px(4, 10, 'k', 10, 10); px(8, 11, 'y', 1, 1); px(8, 14, 'y', 1, 1); px(8, 17, 'y', 1, 1); px(3, 12, 'k', 2, 7); px(3, 18, skin, 2, 2); }
    const leg = type === 'obachan' ? 's' : (type === 'salary' ? 'd' : 'k');
    if (f === 0) { px(5, 20, leg, 3, 8); px(10, 20, leg, 3, 8); px(4, 28, 'n', 4, 2); px(10, 28, 'n', 4, 2); }
    else { px(4, 20, leg, 3, 7); px(11, 20, leg, 3, 8); px(2, 27, 'n', 4, 2); px(11, 28, 'n', 4, 2); }
  });
  for (const t of ['salary', 'obachan', 'student']) for (let f = 0; f < 2; f++) SPR['cust_' + t + f] = cust(t, f);

  // 宇宙人（18x24）
  for (let f = 0; f < 2; f++) {
    SPR['alien' + f] = makeSprite(18, 24, (px) => {
      px(3, 0, 'G', 12, 10); px(1, 3, 'G', 16, 5); px(2, 2, 'G', 14, 7);
      px(4, 4, 'k', 4, 3); px(10, 4, 'k', 4, 3); px(5, 4, 'w', 1, 1); px(11, 4, 'w', 1, 1);
      px(7, 8, 'L', 4, 1);
      px(6, 10, 'l', 6, 9); px(3, 12, 'l', 3, 2); px(12, 12, 'l', 3, 2); px(2, 13, 'l', 1, 3); px(15, 13, 'l', 1, 3);
      px(7, 13, 'G', 4, 1);
      if (f === 0) { px(6, 19, 'l', 2, 5); px(10, 19, 'l', 2, 5); }
      else { px(5, 19, 'l', 2, 5); px(11, 19, 'l', 2, 5); }
    });
  }
  SPR.ufo = makeSprite(30, 15, (px) => {
    px(10, 0, 'c', 10, 6); px(9, 2, 'c', 12, 4); px(12, 1, 'w', 3, 2);
    px(2, 6, 'E', 26, 2); px(0, 8, 'E', 30, 3); px(4, 11, 'e', 22, 2); px(9, 13, 'd', 12, 2);
    for (let i = 0; i < 6; i++) px(2 + i * 5, 9, i % 2 ? 'y' : 'r', 3, 1);
  });
  SPR.turret = makeSprite(18, 15, (px) => {
    px(1, 7, 'd', 16, 8); px(3, 3, 'e', 12, 5); px(5, 1, 'E', 8, 2); px(6, 8, 'p', 6, 3); px(7, 9, 'w', 2, 1);
  });
  SPR.boss = makeSprite(84, 42, (px) => {
    px(28, 0, 'c', 28, 15); px(24, 4, 'c', 36, 11); px(32, 3, 'w', 8, 3); px(30, 6, 'C', 4, 2);
    px(6, 15, 'E', 72, 3); px(0, 18, 'E', 84, 8); px(2, 17, 'E', 80, 1);
    px(8, 26, 'e', 68, 6); px(18, 32, 'd', 48, 5); px(30, 37, 'd', 24, 3);
    for (let i = 0; i < 10; i++) px(4 + i * 8, 21, i % 2 ? 'y' : 'r', 4, 2);
    px(37, 36, 'p', 10, 4); px(39, 37, 'w', 3, 2);
  });
  SPR.chikuwa = makeSprite(15, 6, (px) => {
    px(0, 0, 'Y', 15, 6); px(2, 0, 'b', 3, 6); px(7, 0, 'b', 3, 6); px(12, 0, 'b', 2, 6);
    px(0, 1, 'n', 1, 4); px(14, 1, 'n', 1, 4); px(0, 2, 'k', 1, 2);
  });
  SPR.konnyaku = makeSprite(10, 10, (px) => {
    px(0, 0, 'e', 10, 10); px(1, 1, 'E', 2, 1); px(3, 3, 'k'); px(7, 2, 'k'); px(2, 7, 'k'); px(6, 6, 'k'); px(8, 8, 'k');
  });
  SPR.daikon = makeSprite(12, 12, (px, disc) => {
    disc(6, 6, 5, 'Y'); disc(6, 6, 3, 'a'); px(5, 2, 'w', 2, 8); px(2, 5, 'w', 8, 2);
  });
  SPR.ebullet = makeSprite(6, 6, (px) => { px(1, 0, 'p', 4, 6); px(0, 1, 'p', 6, 4); px(2, 2, 'w', 2, 2); });
  SPR.heart = makeSprite(10, 9, (px) => {
    px(1, 0, 'r', 3, 1); px(6, 0, 'r', 3, 1); px(0, 1, 'r', 10, 3); px(1, 4, 'r', 8, 1); px(2, 5, 'r', 6, 1); px(3, 6, 'r', 4, 1); px(4, 7, 'r', 2, 1);
    px(1, 1, 'w', 2, 1); px(1, 2, 'w', 1, 1);
  });
  SPR.heartEmpty = makeSprite(10, 9, (px) => {
    px(1, 0, 'd', 3, 1); px(6, 0, 'd', 3, 1); px(0, 1, 'd', 10, 3); px(1, 4, 'd', 8, 1); px(2, 5, 'd', 6, 1); px(3, 6, 'd', 4, 1); px(4, 7, 'd', 2, 1);
  });
  SPR.oden = makeSprite(15, 15, (px, disc) => {
    px(0, 11, 'E', 15, 2); px(2, 13, 'e', 11, 2);
    disc(4, 7, 3, 'Y'); px(7, 2, 'e', 4, 8); px(11, 7, 'w', 4, 4); px(9, 0, 'b', 1, 11);
  });
  SPR.coin = makeSprite(8, 8, (px, disc) => { disc(4, 4, 3, 'y'); px(3, 2, 'Y', 1, 4); });
  SPR.bubble = makeSprite(34, 22, (px) => {
    px(2, 0, 'w', 30, 1); px(1, 1, 'w', 32, 1); px(0, 2, 'w', 34, 14); px(1, 16, 'w', 32, 1); px(2, 17, 'w', 30, 1);
    px(22, 18, 'w', 4, 2); px(23, 20, 'w', 2, 2);
  });
}

// ---------- ピクセル数字（3x5） ----------
const DIGITS = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
  '¥': '101010111010010',
};
function drawNum(text, x, y, col, scale = 2) {
  ctx.fillStyle = P[col] || col;
  for (const ch of String(text)) {
    const d = DIGITS[ch];
    if (d) for (let i = 0; i < 15; i++) if (d[i] === '1') ctx.fillRect(x + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
    x += 4 * scale;
  }
}

// ---------- ステージ ----------
const platforms = [
  [450, 146, 120], [620, 116, 110], [930, 146, 140], [1140, 124, 110], [1260, 98, 120],
  [1700, 146, 140], [1830, 116, 140], [2100, 144, 110], [2190, 110, 110], [2290, 78, 120],
  [2700, 146, 160], [2880, 120, 120], [3020, 94, 120], [3170, 144, 140],
];
const pits = [[1500, 1660], [2470, 2630]];

const spawnTable = [
  { trig: 120, type: 'alien', x: 520 }, { trig: 170, type: 'alien', x: 580 },
  { trig: 350, type: 'ufo', x: 800, y: 60 }, { trig: 480, type: 'turret', x: 660, y: 116 },
  { trig: 700, type: 'alien', x: 1050 }, { trig: 720, type: 'alien', x: 1110 }, { trig: 760, type: 'alien', x: 1170 },
  { trig: 950, type: 'turret', x: 1310, y: 98 }, { trig: 1000, type: 'ufo', x: 1400, y: 45 },
  { trig: 1200, type: 'alien', x: 1700 }, { trig: 1300, type: 'ufo', x: 1750, y: 70 },
  { trig: 1500, type: 'alien', x: 1900 }, { trig: 1530, type: 'alien', x: 1950 }, { trig: 1600, type: 'turret', x: 1890, y: 116 },
  { trig: 1750, type: 'ufo', x: 2150, y: 45 }, { trig: 1800, type: 'ufo', x: 2250, y: 75 },
  { trig: 1900, type: 'turret', x: 2340, y: 78 }, { trig: 2050, type: 'alien', x: 2400 },
  { trig: 2300, type: 'alien', x: 2720 }, { trig: 2330, type: 'alien', x: 2780 }, { trig: 2380, type: 'ufo', x: 2800, y: 50 },
  { trig: 2600, type: 'turret', x: 2930, y: 120 }, { trig: 2680, type: 'turret', x: 3070, y: 94 },
  { trig: 2750, type: 'alien', x: 3150 }, { trig: 2780, type: 'alien', x: 3200 }, { trig: 2830, type: 'ufo', x: 3250, y: 60 },
];
const itemTable = [{ x: 1300, y: 70 }, { x: 2330, y: 50 }, { x: 3300, y: 165 }];

// ---------- 具材 ----------
const WEAPONS = [
  { id: 'chikuwa', name: 'ちくわ', cd: 9, desc: '貫通' },
  { id: 'konnyaku', name: 'こんにゃく', cd: 16, desc: '跳ねる' },
  { id: 'daikon', name: '大根', cd: 34, desc: '爆発' },
];
const MENU = ['chikuwa', 'daikon', 'konnyaku'];

// ---------- 入力 ----------
const input = { left: false, right: false, up: false, down: false, jump: false, shoot: false, swapPressed: false, jumpPressed: false };
const keys = {};
function setupInput() {
  const stop = (e) => { if (e.cancelable) e.preventDefault(); };
  document.addEventListener('touchstart', (e) => { if (!e.target.closest('button')) stop(e); }, { passive: false });
  document.addEventListener('touchmove', stop, { passive: false });
  document.addEventListener('touchend', (e) => { if (!e.target.closest('button')) stop(e); }, { passive: false });
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('contextmenu', stop);
  document.addEventListener('dblclick', stop);

  const zone = $('stickZone'), base = $('stickBase'), knob = $('stickKnob');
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
    if (len > R) {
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

  const bindBtn = (id, onDown, onUp) => {
    const el = $(id);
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
  for (const id of MENU) bindBtn('serve_' + id, () => serve(id));

  window.addEventListener('keydown', (e) => {
    if (keys[e.code]) return; keys[e.code] = true;
    if (e.code === 'KeyZ' || e.code === 'Space') input.jumpPressed = true;
    if (e.code === 'KeyC') input.swapPressed = true;
    if (e.code === 'Escape' && state === 'play') pauseGame();
    if (phase === 'shop') { if (e.code === 'Digit1') serve('chikuwa'); if (e.code === 'Digit2') serve('daikon'); if (e.code === 'Digit3') serve('konnyaku'); }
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

// ---------- 効果音 ----------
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
  serve: () => { beep(784, 0.06); setTimeout(() => beep(1046, 0.1), 70); },
  coin: () => { beep(988, 0.05); setTimeout(() => beep(1318, 0.15), 60); },
  wrong: () => beep(150, 0.15, 'square', 0.05),
  siren: () => { for (let i = 0; i < 4; i++) setTimeout(() => beep(i % 2 ? 660 : 880, 0.28, 'square', 0.05), i * 300); },
};

// ---------- ゲーム状態 ----------
let state = 'title';   // title / play / pause / end
let phase = 'shop';    // shop（お昼の営業）/ invasion（宇宙人襲来の演出）/ action
let player, enemies, bullets, ebullets, particles, items, camX, spawnIdx, frame, boss, bossStarted, shake, score, money;
let shop, invasion;

function resetGame() {
  player = {
    x: 60, y: GROUND_Y - PLAYER_H, vx: 0, vy: 0, w: PLAYER_W, h: PLAYER_H, face: 1, onGround: true,
    hp: 5, maxHp: 5, inv: 0, cd: 0, weapon: 0, coyote: 0, jumpBuf: 0, wheel: 0, step: 0, throwT: 0, lastSafeX: 60,
  };
  enemies = []; bullets = []; ebullets = []; particles = []; camX = 0; spawnIdx = 0; frame = 0;
  boss = null; bossStarted = false; shake = 0; score = 0; money = 0;
  items = itemTable.map((i) => ({ x: i.x, y: i.y, taken: false }));
  shop = { customers: [], served: 0, lost: 0, timer: 0, nextIn: 40, messages: [], goal: 6 };
  invasion = null;
  setPhase('shop');
}

function setPhase(ph) { phase = ph; document.body.dataset.phase = ph; }

// ---------- お昼の営業 ----------
const CUST_TYPES = ['salary', 'obachan', 'student'];
const COUNTER_X = 60 + OJI_GAP + CART_W + 4;  // 客が立つ位置（屋台の右）
function shopUpdate() {
  shop.timer++;
  if (--shop.nextIn <= 0 && shop.customers.length < 3 && shop.served + shop.customers.length < shop.goal) {
    const n = 1 + (Math.random() < 0.4 ? 1 : 0) + (shop.served >= 3 && Math.random() < 0.4 ? 1 : 0);
    const order = []; for (let i = 0; i < n; i++) order.push(MENU[Math.floor(Math.random() * 3)]);
    shop.customers.push({ type: CUST_TYPES[Math.floor(Math.random() * 3)], x: W + 20, order, got: 0, patience: 1, state: 'walk', t: 0, mood: 0 });
    shop.nextIn = 150 + Math.floor(Math.random() * 120);
  }
  const waiting = shop.customers.filter((c) => c.state !== 'leave');
  for (const c of shop.customers) {
    c.t++;
    const slot = COUNTER_X + waiting.indexOf(c) * 26;
    if (c.state === 'walk') { c.x -= 1.2; if (c.x <= slot) { c.x = slot; c.state = 'wait'; } }
    else if (c.state === 'wait') {
      if (c.x > slot) c.x = Math.max(slot, c.x - 1.2);
      c.patience -= waiting[0] === c ? 1 / (60 * 14) : 1 / (60 * 30);
      if (c.mood > 0) c.mood--;
      if (c.patience <= 0) { c.state = 'leave'; c.angry = true; say('「遅い！もういいよ！」', c); }
    } else if (c.state === 'leave') c.x += c.angry ? 2 : 1.4;
  }
  shop.customers = shop.customers.filter((c) => c.x < W + 40);
  for (const m of shop.messages) { m.life--; m.y -= 0.2; }
  shop.messages = shop.messages.filter((m) => m.life > 0);
  updateParticles();

  // 予定の人数を迎えたら（または時間切れ）宇宙人襲来
  const done = shop.served + shop.lost >= shop.goal || shop.timer > 60 * 90;
  if (done && shop.customers.length === 0) startInvasion();
}

function frontCustomer() { return shop.customers.find((c) => c.state === 'wait'); }

function serve(id) {
  if (state !== 'play' || phase !== 'shop') return;
  player.throwT = 10;
  const c = frontCustomer();
  if (!c) return;
  if (c.order[c.got] === id) {
    c.got++; SE.serve();
    if (c.got >= c.order.length) {
      const pay = c.order.length * 120;
      money += pay; shop.served++; SE.coin();
      c.state = 'leave'; say('「うまい！」', c);
      for (let i = 0; i < 6; i++) particles.push({ x: c.x + 8, y: GROUND_Y - 40, vx: (Math.random() - 0.5) * 2, vy: -2 - Math.random() * 2, life: 30, coin: true });
    }
  } else {
    SE.wrong(); c.mood = 20; c.patience -= 0.15; say('「それじゃない！」', c);
  }
}

function say(text, c) {
  if (text.includes('遅い')) shop.lost++;
  shop.messages.push({ text, x: c.x + 9, y: GROUND_Y - 62, life: 80 });
}

// ---------- 宇宙人襲来の演出 ----------
function startInvasion() {
  setPhase('invasion');
  invasion = { t: 0, ufoY: -90, flee: [] };
  for (let i = 0; i < 4; i++) invasion.flee.push({ type: CUST_TYPES[i % 3], x: COUNTER_X + 10 + i * 40, f: 0 });
  SE.siren();
}
function invasionUpdate() {
  const v = invasion; v.t++;
  if (v.t < 140) v.ufoY += (20 - v.ufoY) * 0.03;
  if (v.t === 40) showToast('な、なんだあれは！？', 1500);
  if (v.t === 140) { showToast('宇宙人だー！！', 1500); shake = 30; noise(0.6, 0.12); }
  if (v.t > 140) for (const f of v.flee) { f.x += 3; f.f++; }
  if (v.t > 150 && v.t % 20 === 0 && v.t < 220) {
    for (let i = 0; i < 8; i++) particles.push({ x: W / 2 + (Math.random() - 0.5) * 60, y: v.ufoY + 80, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 3, life: 30, col: 'G' });
  }
  if (v.t === 230) showToast('店は俺が守る！', 1500);
  if (v.t > 320) { setPhase('action'); showToast('おでんで撃退だ！', 1400); invasion = null; particles = []; }
  updateParticles();
  if (shake > 0) shake--;
}

// ---------- 当たり判定 ----------
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const inPit = (x, w) => pits.some(([a, b]) => x + 6 > a && x + w - 6 < b);
function groundAt(x, w, yPrev, yNow) {
  let best = null;
  for (const [px0, py, pw] of platforms) {
    if (x + w - 6 > px0 && x + 6 < px0 + pw && yPrev <= py && yNow >= py) {
      if (best === null || py < best) best = py;
    }
  }
  if (!inPit(x, w) && yNow >= GROUND_Y && yPrev <= GROUND_Y + 3) best = best === null ? GROUND_Y : Math.min(best, GROUND_Y);
  return best;
}
const playerBox = () => ({ x: player.x + 6, y: player.y + 8, w: player.w - 12, h: player.h - 10 });

// ---------- アクションの更新 ----------
function actionUpdate() {
  const p = player;
  if (input.swapPressed) { p.weapon = (p.weapon + 1) % WEAPONS.length; SE.swap(); showToast(WEAPONS[p.weapon].name + '（' + WEAPONS[p.weapon].desc + '）', 700); }
  input.swapPressed = false;

  const accel = p.onGround ? 0.33 : 0.21, maxV = 2.55, fric = p.onGround ? 0.82 : 0.95;
  if (input.left && !input.right) { p.vx -= accel; p.face = -1; }
  else if (input.right && !input.left) { p.vx += accel; p.face = 1; }
  else p.vx *= fric;
  p.vx = Math.max(-maxV, Math.min(maxV, p.vx));
  if (Math.abs(p.vx) < 0.05) p.vx = 0;

  if (input.jumpPressed) p.jumpBuf = 7;
  input.jumpPressed = false;
  if (p.jumpBuf > 0) p.jumpBuf--;
  if (p.onGround) p.coyote = 6; else if (p.coyote > 0) p.coyote--;
  if (p.jumpBuf > 0 && p.coyote > 0) { p.vy = -6.9; p.onGround = false; p.coyote = 0; p.jumpBuf = 0; SE.jump(); }
  if (!input.jump && p.vy < -2.7) p.vy = -2.7;
  p.vy = Math.min(p.vy + 0.36, 7.5);

  const prevBottom = p.y + p.h;
  p.x += p.vx; p.y += p.vy;
  const leftLimit = bossStarted ? BOSS_X - 60 : camX;
  if (p.x < leftLimit) { p.x = leftLimit; p.vx = 0; }
  if (p.x > STAGE_LEN - p.w) { p.x = STAGE_LEN - p.w; p.vx = 0; }
  p.onGround = false;
  if (p.vy >= 0) {
    const gy = groundAt(p.x, p.w, prevBottom, p.y + p.h);
    if (gy !== null) { p.y = gy - p.h; p.vy = 0; p.onGround = true; if (gy === GROUND_Y) p.lastSafeX = p.x; }
  }
  if (Math.abs(p.vx) > 0.3) { p.step += Math.abs(p.vx); if (p.step > 9) { p.step = 0; p.wheel ^= 1; } }
  if (p.y > H + 20) { hurt(1, true); p.x = p.lastSafeX; p.y = GROUND_Y - p.h - 40; p.vx = 0; p.vy = 0; }

  if (p.cd > 0) p.cd--;
  if (p.throwT > 0) p.throwT--;
  if (input.shoot && p.cd === 0) fire();
  if (p.inv > 0) p.inv--;

  const target = p.x + p.w / 2 - W * 0.38 + p.face * 20;
  camX += (target - camX) * 0.12;
  if (bossStarted) camX += ((BOSS_X - 60) - camX) * 0.1;
  camX = Math.max(0, Math.min(STAGE_LEN - W, camX));

  while (spawnIdx < spawnTable.length && p.x > spawnTable[spawnIdx].trig) { spawnEnemy(spawnTable[spawnIdx]); spawnIdx++; }
  if (!bossStarted && p.x > BOSS_X) startBoss();

  updateBullets(); updateEnemies(); updateBoss(); updateParticles();

  for (const it of items) {
    if (!it.taken && overlap(playerBox(), { x: it.x, y: it.y, w: 15, h: 15 })) {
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
function muzzle() { // 弾が出る位置（鍋のあたり）
  const p = player, cartX = p.face > 0 ? p.x + OJI_GAP : p.x;
  return { x: cartX + CART_W / 2 + p.face * 10, y: p.y + 22 };
}

function fire() {
  const p = player, w = WEAPONS[p.weapon], a = aimDir(), m = muzzle();
  const mx = m.x + a.dx * 26, my = m.y + a.dy * 16;
  p.cd = w.cd; p.throwT = 8;
  if (w.id === 'chikuwa') {
    bullets.push({ kind: 'chikuwa', x: mx - 7, y: my - 3, w: 15, h: 6, vx: a.dx * 6.3 + p.vx * 0.3, vy: a.dy * 6.3, pierce: 2, dmg: 1, life: 70, hitSet: new Set() });
    SE.chikuwa();
  } else if (w.id === 'konnyaku') {
    bullets.push({ kind: 'konnyaku', x: mx - 5, y: my - 5, w: 10, h: 10, vx: a.dx * 4.2 + p.vx * 0.3, vy: a.dy * 4.2 - 1.8, bounce: 3, dmg: 2, life: 160, hitSet: new Set() });
    SE.konnyaku();
  } else {
    bullets.push({ kind: 'daikon', x: mx - 6, y: my - 6, w: 12, h: 12, vx: a.dx * 3.6 + p.vx * 0.4, vy: a.dy * 3.6 - 3.9, dmg: 5, life: 200, hitSet: new Set() });
    SE.daikon();
  }
}

function updateBullets() {
  for (const b of bullets) {
    b.life--;
    if (b.kind !== 'chikuwa') b.vy += b.kind === 'daikon' ? 0.24 : 0.27;
    b.x += b.vx; b.y += b.vy;
    const floor = groundAt(b.x, b.w, b.y + b.h - b.vy, b.y + b.h);
    if (floor !== null && b.vy > 0) {
      if (b.kind === 'konnyaku' && b.bounce > 0) { b.y = floor - b.h; b.vy = -Math.abs(b.vy) * 0.75; b.bounce--; SE.konnyaku(); }
      else if (b.kind === 'daikon') explode(b);
      else if (b.kind === 'konnyaku') b.life = 0;
    }
    if (b.x < camX - 30 || b.x > camX + W + 30 || b.y > H + 30 || b.y < -60) b.life = 0;
    for (const e of enemies.concat(boss && boss.hp > 0 ? [boss] : [])) {
      if (b.life <= 0 || e.hp <= 0 || b.hitSet.has(e)) continue;
      if (overlap(b, e)) {
        if (b.kind === 'daikon') { explode(b); break; }
        damage(e, b.dmg); b.hitSet.add(e);
        if (b.kind === 'chikuwa') { if (--b.pierce <= 0) b.life = 0; }
        else if (b.kind === 'konnyaku') { b.vx = -b.vx * 0.6; b.vy = -3; if (--b.bounce < 0) b.life = 0; }
      }
    }
  }
  bullets = bullets.filter((b) => b.life > 0);

  const pb = playerBox();
  for (const b of ebullets) {
    b.x += b.vx; b.y += b.vy; b.life--;
    if (player.inv === 0 && overlap(pb, b)) { hurt(1); b.life = 0; }
    if (b.y > GROUND_Y + 6) b.life = 0;
  }
  ebullets = ebullets.filter((b) => b.life > 0);
}

function explode(b) {
  b.life = 0; SE.boom(); shake = 6;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = 33;
  for (const e of enemies.concat(boss && boss.hp > 0 ? [boss] : [])) {
    const ex = Math.max(e.x, Math.min(cx, e.x + e.w)), ey = Math.max(e.y, Math.min(cy, e.y + e.h));
    if (Math.hypot(ex - cx, ey - cy) < r) damage(e, b.dmg);
  }
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2, s = 0.8 + Math.random() * 3.2;
    particles.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 18 + Math.random() * 12, col: ['y', 'o', 'w', 'r'][i % 4] });
  }
}

function damage(e, n) {
  e.hp -= n; e.flash = 4; SE.hit();
  if (e.hp <= 0 && e !== boss) {
    score += e.score || 10;
    for (let i = 0; i < 12; i++) particles.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.8) * 4, life: 20, col: i % 2 ? 'G' : 'w' });
    SE.boom();
  }
}

function hurt(n, force) {
  const p = player;
  if (p.inv > 0 && !force) return;
  p.hp -= n; p.inv = 70; shake = 8; SE.hurt();
  p.vx = -p.face * 2.2; if (p.onGround) p.vy = -3;
  if (p.hp <= 0) endGame(false);
}

function spawnEnemy(s) {
  if (s.type === 'alien') enemies.push({ type: 'alien', x: s.x, y: GROUND_Y - 24, w: 18, h: 24, vx: -0.8, vy: 0, hp: 3, score: 10, t: 0 });
  else if (s.type === 'ufo') enemies.push({ type: 'ufo', x: s.x, y: s.y, baseY: s.y, w: 30, h: 15, hp: 4, score: 20, t: Math.random() * 100, cd: 90 });
  else if (s.type === 'turret') enemies.push({ type: 'turret', x: s.x, y: s.y - 15, w: 18, h: 15, hp: 6, score: 30, cd: 60 });
}

function updateEnemies() {
  const p = player, pb = playerBox();
  for (const e of enemies) {
    if (e.flash) e.flash--;
    e.t = (e.t || 0) + 1;
    if (e.type === 'alien') {
      e.vx = (p.x + p.w / 2 < e.x + e.w / 2 ? -0.8 : 0.8);
      const prev = e.y + e.h;
      e.x += e.vx; e.vy = Math.min(e.vy + 0.36, 7.5); e.y += e.vy;
      const gy = groundAt(e.x, e.w, prev, e.y + e.h);
      if (gy !== null) { e.y = gy - e.h; e.vy = 0; if (Math.random() < 0.008) e.vy = -5.2; }
      if (e.y > H + 20) e.hp = 0;
    } else if (e.type === 'ufo') {
      e.x += Math.sin(e.t / 40) * 0.9 + (p.x + p.w / 2 > e.x ? 0.38 : -0.38);
      e.y = e.baseY + Math.sin(e.t / 25) * 12;
      if (--e.cd <= 0 && Math.abs(e.x - (p.x + p.w / 2)) < 200) { e.cd = 110; ebullets.push({ x: e.x + 12, y: e.y + 14, w: 6, h: 6, vx: 0, vy: 2.1, life: 200 }); }
    } else if (e.type === 'turret') {
      if (--e.cd <= 0 && Math.abs(e.x - p.x) < 260) {
        e.cd = 100;
        const dx = p.x + p.w / 2 - (e.x + 9), dy = p.y + 20 - (e.y + 3), l = Math.hypot(dx, dy) || 1;
        ebullets.push({ x: e.x + 6, y: e.y, w: 6, h: 6, vx: dx / l * 2.2, vy: dy / l * 2.2, life: 220 });
      }
    }
    if (e.hp > 0 && p.inv === 0 && overlap(pb, e)) hurt(1);
  }
  enemies = enemies.filter((e) => e.hp > 0 && e.x > camX - 160);
}

function startBoss() {
  bossStarted = true;
  boss = { type: 'boss', x: BOSS_X + 280, y: 30, w: 84, h: 42, hp: 70, maxHp: 70, t: 0, cd: 80, phase: 0, flash: 0 };
  showToast('中ボス出現！', 1200);
  beep(200, 0.3, 'square', 0.06, 200); setTimeout(() => beep(200, 0.3, 'square', 0.06, 200), 350);
}

function updateBoss() {
  if (!boss) return;
  const p = player, b = boss, pb = playerBox();
  if (b.flash) b.flash--;
  if (b.hp <= 0) {
    if (!b.dead) {
      b.dead = 1; shake = 30; score += 500;
      for (let i = 0; i < 70; i++) particles.push({ x: b.x + Math.random() * b.w, y: b.y + Math.random() * b.h, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.7) * 6, life: 40 + Math.random() * 30, col: ['y', 'o', 'w', 'r', 'c'][i % 5] });
      noise(0.8, 0.15);
      setTimeout(() => endGame(true), 1800);
    }
    return;
  }
  b.t++;
  const angry = b.hp < b.maxHp / 2;
  const cx = BOSS_X + 150 + Math.sin(b.t / (angry ? 50 : 80)) * 120;
  b.x += (cx - b.x) * 0.03;
  b.y = 26 + Math.sin(b.t / 30) * 9;
  if (--b.cd <= 0) {
    b.phase = (b.phase + 1) % 3;
    if (b.phase === 0) {
      for (let i = -2; i <= 2; i++) ebullets.push({ x: b.x + 39, y: b.y + 38, w: 6, h: 6, vx: i * 0.8, vy: 2.4, life: 200 });
      b.cd = angry ? 55 : 80;
    } else if (b.phase === 1) {
      for (let k = 0; k < 3; k++) setTimeout(() => {
        if (!boss || boss.hp <= 0 || state !== 'play') return;
        const dx = p.x + p.w / 2 - (b.x + 42), dy = p.y + 20 - (b.y + 38), l = Math.hypot(dx, dy) || 1;
        ebullets.push({ x: b.x + 39, y: b.y + 38, w: 6, h: 6, vx: dx / l * 3.1, vy: dy / l * 3.1, life: 200 });
      }, k * 180);
      b.cd = angry ? 60 : 90;
    } else {
      if (enemies.length < 4) enemies.push({ type: 'alien', x: b.x + 33, y: b.y + 36, w: 18, h: 24, vx: 0, vy: 0, hp: 3, score: 10, t: 0 });
      b.cd = angry ? 50 : 70;
    }
  }
  if (p.inv === 0 && overlap(pb, b)) hurt(1);
}

function updateParticles() {
  for (const q of particles) { q.x += q.vx; q.y += q.vy; q.vy += 0.12; q.life--; }
  particles = particles.filter((q) => q.life > 0);
}

// ---------- 描画 ----------
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

let bgFar, bgNear;
function buildBackground() { // お昼の商店街
  const BW = 640;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  bgFar = document.createElement('canvas'); bgFar.width = BW; bgFar.height = H;
  let g = bgFar.getContext('2d');
  g.fillStyle = P.C; g.fillRect(0, 0, BW, H);
  g.fillStyle = P.c; g.fillRect(0, 0, BW, 50); g.fillRect(0, 50, BW, 2); g.fillRect(0, 56, BW, 2);
  for (const [cx, cy] of [[60, 30], [250, 18], [430, 40], [560, 22]]) {
    g.fillStyle = P.w; g.fillRect(cx, cy, 40, 8); g.fillRect(cx + 8, cy - 6, 22, 8); g.fillRect(cx - 6, cy + 4, 54, 6);
  }
  let x = 0;
  while (x < BW) {
    const bw = 26 + Math.floor(rnd() * 34), bh = 50 + Math.floor(rnd() * 70);
    g.fillStyle = rnd() < 0.5 ? '#a8b8d8' : '#c0c8e0'; g.fillRect(x, GROUND_Y - bh, bw, bh);
    g.fillStyle = '#8898c0';
    for (let wy = GROUND_Y - bh + 6; wy < GROUND_Y - 8; wy += 9) for (let wx = x + 4; wx < x + bw - 4; wx += 7) g.fillRect(wx, wy, 3, 4);
    x += bw + 3;
  }
  bgNear = document.createElement('canvas'); bgNear.width = BW; bgNear.height = H;
  g = bgNear.getContext('2d');
  x = 0; seed = 99;
  const awnings = ['r', 'g', 'B', 'o', 'p'];
  while (x < BW) {
    const bw = 60 + Math.floor(rnd() * 30), bh = 56 + Math.floor(rnd() * 24);
    g.fillStyle = rnd() < 0.5 ? '#e8d0a0' : '#d8b890'; g.fillRect(x, GROUND_Y - bh, bw, bh);
    g.fillStyle = P.n; g.fillRect(x, GROUND_Y - bh, bw, 2);
    const col = P[awnings[Math.floor(rnd() * awnings.length)]];
    for (let i = 0; i < bw; i += 8) { g.fillStyle = (i / 8) % 2 ? col : P.w; g.fillRect(x + i, GROUND_Y - 36, 8, 8); }
    g.fillStyle = '#486078'; g.fillRect(x + 8, GROUND_Y - 26, bw - 16, 26);
    g.fillStyle = '#7890a8'; g.fillRect(x + 10, GROUND_Y - 24, 6, 20);
    g.fillStyle = P.w; g.fillRect(x + bw / 2 - 14, GROUND_Y - bh + 8, 28, 10);
    g.fillStyle = col; g.fillRect(x + bw / 2 - 12, GROUND_Y - bh + 10, 24, 6);
    x += bw;
    if (rnd() < 0.6) { g.fillStyle = P.n; g.fillRect(x - 4, GROUND_Y - 30, 4, 30); g.fillStyle = P.L; g.fillRect(x - 14, GROUND_Y - 50, 24, 22); g.fillStyle = P.g; g.fillRect(x - 10, GROUND_Y - 48, 14, 10); }
  }
}

function drawSprite(s, x, y, flip) { ctx.drawImage(flip ? s.flip : s.img, Math.round(x - camX), Math.round(y)); }

// 屋台とおじさん（pose: push / stand）
function drawStall(x, y, face, pose, wheel) {
  const p = player;
  const cartX = face > 0 ? x + OJI_GAP : x;
  if (pose === 'stand') {
    drawSprite(SPR.cartBack, cartX, y);
    drawSprite(p.throwT > 0 ? SPR.ojiThrow : SPR.ojiStand, cartX + 36, y + 10);
    drawSprite(SPR['cartFront' + wheel], cartX, y);
    return;
  }
  const ojiX = face > 0 ? x : x + CART_W + 2;
  const handleX = face > 0 ? x + 16 : x + CART_W - 4;
  drawSprite(SPR.cartBack, cartX, y, face < 0);
  drawSprite(SPR['cartFront' + wheel], cartX, y, face < 0);
  drawSprite(SPR.handle, handleX, y + 33, face < 0);
  const ojiSpr = p.throwT > 0 ? SPR.ojiThrow : (wheel ? SPR.ojiPush1 : SPR.ojiPush0);
  drawSprite(ojiSpr, ojiX, y + PLAYER_H - OJI_H, face < 0);
}

function drawGround() {
  for (let tx = Math.floor(camX / 16) * 16; tx < camX + W + 16; tx += 16) {
    const sx = Math.round(tx - camX);
    if (phase === 'action' && pits.some(([a, b]) => tx + 8 > a && tx + 8 < b)) {
      ctx.fillStyle = P.k; ctx.fillRect(sx, GROUND_Y, 16, H - GROUND_Y);
      continue;
    }
    ctx.fillStyle = '#c8c8c8'; ctx.fillRect(sx, GROUND_Y, 16, 6);
    ctx.fillStyle = P.E; ctx.fillRect(sx, GROUND_Y + 6, 16, 2);
    ctx.fillStyle = P.e; ctx.fillRect(sx + 15, GROUND_Y, 1, 8);
    ctx.fillStyle = '#505050'; ctx.fillRect(sx, GROUND_Y + 8, 16, H - GROUND_Y - 8);
    if ((tx / 16) % 3 === 0) { ctx.fillStyle = P.w; ctx.fillRect(sx + 2, GROUND_Y + 18, 12, 2); }
  }
}

function render() {
  ctx.save();
  if (shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * 5), Math.round((Math.random() - 0.5) * 4));
  const fx = -((camX * 0.2) % 640), nx = -((camX * 0.5) % 640);
  ctx.drawImage(bgFar, fx, 0); ctx.drawImage(bgFar, fx + 640, 0);
  ctx.drawImage(bgNear, nx, 0); ctx.drawImage(bgNear, nx + 640, 0);
  drawGround();
  if (phase === 'shop' || phase === 'invasion') renderShop();
  else renderAction();
  ctx.restore();
  if (phase === 'action') { // 進むほど夕方の色に（時間経過の目印・仮）
    const k = Math.min(1, player.x / STAGE_LEN) * 0.28;
    ctx.fillStyle = 'rgba(228,92,16,' + k.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
  }
  renderHUD();
}

function renderShop() {
  const p = player;
  drawStall(p.x, p.y, 1, 'stand', 0);
  const list = phase === 'shop' ? shop.customers : invasion.flee.map((f) => ({ type: f.type, x: f.x, t: f.f * 3, state: 'leave' }));
  for (const c of list) {
    const f = (c.state !== 'wait') ? Math.floor(c.t / 8) % 2 : 0;
    drawSprite(SPR['cust_' + c.type + f], c.x, GROUND_Y - 30, c.state === 'leave');
  }
  if (phase === 'shop') {
    const c = frontCustomer();
    if (c) {
      // 吹き出し（注文の数で幅が変わる）
      const bw = 8 + c.order.length * 19, bh = 24;
      const bx = Math.round(c.x + 9 - bw / 2 - camX), by = GROUND_Y - 64;
      ctx.fillStyle = P.k; ctx.fillRect(bx - 1, by + 1, bw + 2, bh - 2); ctx.fillRect(bx + 1, by - 1, bw - 2, bh + 2);
      ctx.fillStyle = P.w; ctx.fillRect(bx, by + 1, bw, bh - 2); ctx.fillRect(bx + 1, by, bw - 2, bh);
      ctx.fillStyle = P.w; ctx.fillRect(bx + bw / 2 - 2, by + bh, 5, 3); ctx.fillRect(bx + bw / 2 - 1, by + bh + 3, 3, 2);
      c.order.forEach((id, i) => {
        const s = SPR[id];
        const cx = bx + 4 + i * 19 + 9, cy = by + 10;
        ctx.globalAlpha = i < c.got ? 0.2 : 1;
        ctx.drawImage(s.img, Math.round(cx - s.w / 2), Math.round(cy - s.h / 2));
        ctx.globalAlpha = 1;
        if (i < c.got) { ctx.fillStyle = P.g; ctx.fillRect(cx - 3, cy - 1, 6, 2); }
      });
      // 待ち時間ゲージ
      ctx.fillStyle = P.E; ctx.fillRect(bx + 3, by + bh - 5, bw - 6, 3);
      ctx.fillStyle = c.patience > 0.35 ? P.g : P.r; ctx.fillRect(bx + 3, by + bh - 5, Math.round((bw - 6) * Math.max(0, c.patience)), 3);
      if (c.mood > 0 && frame % 4 < 2) { ctx.fillStyle = P.r; ctx.fillRect(Math.round(c.x - camX + 14), GROUND_Y - 36, 3, 3); }
    }
    ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    for (const m of shop.messages) {
      ctx.fillStyle = P.k; ctx.fillText(m.text, Math.round(m.x - camX) + 1, Math.round(m.y) + 1);
      ctx.fillStyle = P.w; ctx.fillText(m.text, Math.round(m.x - camX), Math.round(m.y));
    }
  } else if (invasion) {
    const s = SPR.boss;
    ctx.drawImage(s.img, Math.round(W / 2 - 84), Math.round(invasion.ufoY), 168, 84);
    if (invasion.t > 140 && frame % 6 < 3) { ctx.fillStyle = 'rgba(184,248,24,.25)'; ctx.fillRect(W / 2 - 40, invasion.ufoY + 80, 80, GROUND_Y - invasion.ufoY - 80); }
  }
  for (const q of particles) {
    if (q.coin) drawSprite(SPR.coin, q.x, q.y);
    else { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x - camX), Math.round(q.y), 3, 3); }
  }
}

function renderAction() {
  for (const [px0, py, pw] of platforms) {
    if (px0 + pw < camX || px0 > camX + W) continue;
    const sx = Math.round(px0 - camX);
    ctx.fillStyle = P.b; ctx.fillRect(sx, py, pw, 8);
    ctx.fillStyle = P.Y; ctx.fillRect(sx, py, pw, 2);
    ctx.fillStyle = P.n; for (let i = 8; i < pw; i += 12) ctx.fillRect(sx + i, py + 2, 1, 6);
    ctx.fillRect(sx, py + 7, pw, 1);
  }
  if (bossStarted) { ctx.fillStyle = P.p; ctx.fillRect(Math.round(BOSS_X - 60 - camX), 0, 3, GROUND_Y); }
  for (const it of items) if (!it.taken) drawSprite(SPR.oden, it.x, it.y + Math.sin(frame / 15) * 3);
  for (const e of enemies) {
    if (e.flash && frame % 2) continue;
    if (e.type === 'alien') drawSprite(SPR['alien' + (Math.floor(e.t / 10) % 2)], e.x, e.y, e.vx > 0);
    else if (e.type === 'ufo') drawSprite(SPR.ufo, e.x, e.y);
    else drawSprite(SPR.turret, e.x, e.y);
  }
  if (boss && !(boss.flash && frame % 2) && !(boss.dead && frame % 4 < 2)) drawSprite(SPR.boss, boss.x, boss.y);

  const p = player;
  if (!(p.inv > 0 && frame % 4 < 2)) {
    drawStall(p.x, p.y, p.face, 'push', p.wheel);
    const a = aimDir(), m = muzzle();
    ctx.fillStyle = P.r;
    ctx.fillRect(Math.round(m.x + a.dx * 34 - camX) - 1, Math.round(m.y + a.dy * 26) - 1, 3, 3);
  }
  for (const b of bullets) {
    if (b.kind === 'chikuwa' && Math.abs(b.vy) > Math.abs(b.vx)) {
      ctx.save(); ctx.translate(Math.round(b.x + 7 - camX), Math.round(b.y + 3)); ctx.rotate(Math.PI / 2);
      ctx.drawImage(SPR.chikuwa.img, -7, -3); ctx.restore();
    } else drawSprite(SPR[b.kind], b.x, b.y, b.vx < 0);
  }
  for (const b of ebullets) drawSprite(SPR.ebullet, b.x, b.y);
  for (const q of particles) { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x - camX), Math.round(q.y), 3, 3); }
}

function renderHUD() {
  const p = player;
  if (phase === 'action') for (let i = 0; i < p.maxHp; i++) ctx.drawImage(i < p.hp ? SPR.heart.img : SPR.heartEmpty.img, 44 + i * 13, 9);
  const mx = phase === 'action' ? 118 : 44;
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(mx - 3, 7, 60, 14);
  drawNum('¥' + money, mx, 9, 'y');
  if (phase === 'shop') {
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(W / 2 - 34, 7, 68, 14);
    for (let i = 0; i < shop.goal; i++) { ctx.fillStyle = i < shop.served ? P.y : (i < shop.served + shop.lost ? P.R : P.d); ctx.fillRect(W / 2 - 30 + i * 11, 11, 8, 6); }
  }
  if (phase === 'action') {
    const wsp = SPR[WEAPONS[p.weapon].id];
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W - 44, 6, 32, 20);
    ctx.drawImage(wsp.img, W - 28 - Math.floor(wsp.w / 2), 16 - Math.floor(wsp.h / 2));
    const bx = Math.round(W / 2 - 50);
    ctx.fillStyle = P.d; ctx.fillRect(bx, 11, 100, 4);
    ctx.fillStyle = P.y; ctx.fillRect(bx, 11, Math.round(100 * Math.min(1, p.x / BOSS_X)), 4);
    if (boss && boss.hp > 0) {
      ctx.fillStyle = P.d; ctx.fillRect(90, 204, W - 180, 5);
      ctx.fillStyle = P.p; ctx.fillRect(90, 204, Math.round((W - 180) * boss.hp / boss.maxHp), 5);
    }
  }
}

// ---------- 画面とループ ----------
function $(id) { return document.getElementById(id); }
let toastTimer = 0;
function showToast(text, ms) {
  const t = $('toast'); t.textContent = text; t.style.opacity = 1;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.style.opacity = 0), ms);
}
function showScreen(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('show', s.id === id); }
function startGame() { unlockAudio(); resetGame(); state = 'play'; showScreen(null); showToast('いらっしゃい！お昼の営業開始', 1600); }
function pauseGame() { state = 'pause'; showScreen('pauseScreen'); resetInputs(); }
function resumeGame() { unlockAudio(); state = 'play'; showScreen(null); last = performance.now(); acc = 0; }
function endGame(win) {
  if (state !== 'play') return;
  state = 'end'; resetInputs();
  $('endTitle').textContent = win ? '撃退成功！' : '閉店…';
  $('endText').textContent = win ? 'スコア ' + score + '　売上 ¥' + money : 'もう一度いってみよう（スコア ' + score + '）';
  setTimeout(() => showScreen('endScreen'), win ? 0 : 400);
}
function resetInputs() { for (const k in input) input[k] = false; for (const b of document.querySelectorAll('.btn')) b.classList.remove('on'); }

function update() {
  frame++;
  if (phase === 'shop') shopUpdate();
  else if (phase === 'invasion') invasionUpdate();
  else actionUpdate();
}

let debugOn = false;
function renderDebug() {
  if (!debugOn) return;
  $('inputDebug').textContent =
    (input.left ? '←' : '・') + (input.up ? '↑' : '・') + (input.down ? '↓' : '・') + (input.right ? '→' : '・') +
    '  ジャンプ:' + (input.jump ? '●' : '○') + '  撃つ:' + (input.shoot ? '●' : '○') + '  ' + fps + 'fps';
}

let last = performance.now(), acc = 0, fps = 60, fpsCount = 0, fpsTime = 0;
function loop(now) {
  const dt = Math.min(100, now - last); last = now;
  if (state === 'play') {
    acc += dt;
    while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; if (state !== 'play') break; }
    render();
  } else {
    if (!player) resetGame();
    render();
  }
  fpsCount++; fpsTime += dt;
  if (fpsTime >= 1000) { fps = fpsCount; fpsCount = 0; fpsTime = 0; }
  renderDebug();
  requestAnimationFrame(loop);
}

function fit() {
  const sw = window.innerWidth, sh = window.innerHeight;
  const newW = Math.max(330, Math.min(480, Math.round(H * sw / sh)));
  if (newW !== W) { W = newW; cv.width = W; cv.height = H; ctx.imageSmoothingEnabled = false; }
  const scale = Math.min(sw / W, sh / H);
  cv.style.width = Math.floor(W * scale) + 'px';
  cv.style.height = Math.floor(H * scale) + 'px';
}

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
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();
