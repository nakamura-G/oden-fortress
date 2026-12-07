// おでん要塞（仮） 試作その16
// お昼：迷惑客をおでんで追い払いながら営業（さりげない人助け）→ 宇宙人襲来 → 生身のおじさんがベルトスクロールで戦う
'use strict';

const VERSION = 'proto-18';
let W = 400; const H = 216;

// ---------- パレット ----------
const P = {
  k: '#000000', w: '#fcfcfc', r: '#d82800', R: '#881400', y: '#fcb800', Y: '#f8d878',
  b: '#ac7c00', n: '#503000', m: '#7c4a10', g: '#00a800', G: '#b8f818', s: '#fcc8a8', S: '#d8906c',
  B: '#0058f8', I: '#20308c', c: '#3cbcfc', C: '#a4e4fc', p: '#d800cc', e: '#7c7c7c', E: '#bcbcbc',
  d: '#383838', o: '#e45c10', v: '#6844fc', V: '#9878f8', l: '#58d854', L: '#007800', a: '#f0d8b8',
  h: '#5c3418', z: '#f8b0b0', q: '#2c2c48', x: '#9c5c2c',
};

// ---------- スプライト生成 ----------
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function makeSprite(w, h, draw) {
  const c = canvas(w, h), g = c.getContext('2d');
  // px(x, y, 色, 幅, 高さ) と px(x, y, 幅, 高さ, 色) のどちらの順番でも描ける
  const px = (x, y, a, b, c) => {
    let col, ww, hh;
    if (typeof a === 'number') { ww = a; hh = b; col = c; } else { col = a; ww = b ?? 1; hh = c ?? 1; }
    g.fillStyle = P[col] || col; g.fillRect(x, y, ww, hh);
  };
  const disc = (cx, cy, r, col) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + r * 0.6) px(cx + xx, cy + yy, col); };
  const oval = (cx, cy, rx, ry, col) => { for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) if ((xx * xx) / (rx * rx) + (yy * yy) / (ry * ry) <= 1.05) px(cx + xx, cy + yy, col); };
  draw(px, disc, oval, g);
  const f = canvas(w, h), fg = f.getContext('2d');
  fg.translate(w, 0); fg.scale(-1, 1); fg.drawImage(c, 0, 0);
  return { img: c, flip: f, w, h };
}
const SPR = {};
// 屋台（大きさ s 倍で描く。設計上の大きさは 300x192）
function stallArt(s) {
  const Wd = Math.ceil(300 * s), Hd = Math.ceil(192 * s);
  const mk = (draw) => makeSprite(Wd, Hd, (px, disc, oval, g) => {
    const R = (x, y, w, h, col) => px(Math.round(x * s), Math.round(y * s), col, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)));
    const D = (x, y, r, col) => disc(Math.round(x * s), Math.round(y * s), Math.max(1, Math.round(r * s)), col);
    const T = (text, x, y, size, col) => { g.fillStyle = P[col]; g.font = 'bold ' + Math.max(5, Math.round(size * s)) + 'px "Hiragino Sans","Noto Sans JP",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, Math.round(x * s), Math.round(y * s)); };
    draw(R, D, T);
  });
  const back = mk((R, D, T) => {
    R(13, 49, 274, 99, 'm');
    for (let i = 22; i < 287; i += 18) R(i, 49, 1, 99, 'h');
    R(13, 112, 274, 3, 'h'); // 棚（奥の壁）
    // お品書き
    const menu = ['大根', 'ちくわ', 'たまご', 'こんにゃく', 'もち巾着'];
    menu.forEach((t, i) => { R(148 + i * 27, 54, 23, 30, 'a'); R(148 + i * 27, 54, 23, 2, 'x'); T(t.length > 3 ? t.slice(0, 3) : t, 159.5 + i * 27, 67, 7, 'k'); T('¥' + (100 + i * 20), 159.5 + i * 27, 77, 6, 'R'); });
    R(10, 0, 280, 6, 'm'); R(0, 6, 300, 9, 'n'); R(4, 15, 292, 4, 'b');
    for (let i = 6; i < 300; i += 12) R(i, 6, 1, 9, 'h');
    for (let i = 0; i < 7; i++) {
      R(8 + i * 41, 19, 38, 30, 'I'); R(8 + i * 41, 19, 38, 2, 'q'); R(8 + i * 41, 47, 38, 2, 'q');
    }
    ['お', 'で', 'ん'].forEach((t, i) => T(t, 8 + (i + 2) * 41 + 19, 34, 19, 'w'));
    R(4, 19, 9, 150, 'n'); R(287, 19, 9, 150, 'n'); R(6, 19, 2, 150, 'h');
  });
  const front = mk((R, D, T) => {
    // ちょうちん
    R(254, 49, 2, 6, 'k'); R(244, 55, 22, 3, 'k');
    R(241, 58, 28, 38, 'r'); R(243, 56, 24, 42, 'r'); R(241, 64, 28, 1, 'R'); R(241, 74, 28, 1, 'R'); R(241, 84, 28, 1, 'R');
    R(244, 60, 4, 30, 'z'); T('お', 255, 70, 13, 'k'); T('でん', 255, 86, 9, 'k');
    R(244, 96, 22, 3, 'k'); R(254, 99, 2, 5, 'k');
    // カウンター（座った人のひじの高さ）
    R(0, 148, 300, 6, 'Y'); R(0, 153, 300, 1, 'b');
    R(4, 154, 292, 22, 'b');
    for (let i = 28; i < 296; i += 24) R(i, 154, 1, 20, 'x');
    R(4, 174, 292, 2, 'n');
    R(14, 156, 66, 17, 'a'); R(14, 156, 66, 2, 'x'); T('おでん', 47, 165, 11, 'R');
    R(130, 156, 76, 18, 'h'); R(132, 158, 72, 14, 'k');  // 火の窓
    // 車輪
    for (const cx of [40, 262]) {
      D(cx, 180, 12, 'k'); D(cx, 180, 9, 'x'); D(cx, 180, 3, 'n');
      R(cx - 1, 171, 2, 18, 'n'); R(cx - 9, 179, 18, 2, 'n');
    }
  });
  return { back, front, w: Wd, h: Hd };
}

// 人物の名前（絵は chara.js）
const PEOPLE = {
  salary:  { name: 'サラリーマン', hair: 'short', hairC: 'k', top: 'e', top2: 'd', bottom: 'e', shoes: 'k', detail: 'tie' },
  drunk:   { name: '酔ったサラリーマン', hair: 'short', hairC: 'k', top: 'e', top2: 'd', bottom: 'e', shoes: 'k', detail: 'looseTie', flush: true },
  obachan: { name: 'おばちゃん', hair: 'perm', hairC: 'V', top: 'o', top2: 'R', bottom: 'I', skirt: true, shoes: 'n', detail: 'cardigan' },
  student: { name: '学生', hair: 'cap', hairC: 'k', top: 'k', top2: 'd', bottom: 'k', shoes: 'k', detail: 'buttons' },
  jk:      { name: '女子高生', hair: 'long', hairC: 'h', top: 'w', top2: 'E', bottom: 'I', skirt: true, socks: true, shoes: 'n', detail: 'sailor' },
  jiisan:  { name: '金持ちじいさん', hair: 'bald', hairC: 'E', top: 'x', top2: 'h', bottom: 'e', shoes: 'n', detail: 'vest', glasses: true, beard: true },
  // 迷惑客
  donari:   { name: '怒鳴る客', hair: 'short', hairC: 'k', top: 'R', top2: 'n', bottom: 'd', shoes: 'k', detail: 'tie', flush: true },
  warikomi: { name: '割り込み客', hair: 'cap', hairC: 'k', top: 'g', top2: 'L', bottom: 'I', shoes: 'w' },
  satsuei:  { name: '撮影客', hair: 'long', hairC: 'n', top: 'p', top2: 'v', bottom: 'k', shoes: 'w' },
  isuwari:  { name: '居座り客', hair: 'bald', hairC: 'd', top: 'h', top2: 'n', bottom: 'e', shoes: 'k' },
  thief:    { name: 'ひったくり', hair: 'cap', hairC: 'd', top: 'd', top2: 'k', bottom: 'k', shoes: 'k', glasses: true },
  nanpa:    { name: 'しつこい男', hair: 'short', hairC: 'Y', top: 'w', top2: 'E', bottom: 'B', shoes: 'w' },
  kurema:   { name: '大クレーマー', hair: 'perm', hairC: 'p', top: 'o', top2: 'R', bottom: 'I', skirt: true, shoes: 'n', detail: 'cardigan', glasses: true },
};
// 宇宙人（30x50、左向き）。種類ごとに色と大きさが違う
const ALIEN_KINDS = {
  g: { sc: 1, body: 'l', head: 'G', dark: 'L' },        // ふつう（殴る）
  shield: { sc: 1, body: 'c', head: 'C', dark: 'B' },   // 盾持ち（正面の投げ物を防ぐ）
  gun: { sc: 1, body: 'y', head: 'Y', dark: 'b' },      // 光線銃（離れて撃つ）
  rush: { sc: 1.1, body: 'r', head: 'z', dark: 'R' },   // 突進
  bomb: { sc: 0.8, body: 'p', head: 'V', dark: 'v' },   // 自爆
  boss: { sc: 1.5, body: 'v', head: 'V', dark: 'q', belt: true },
};
function alien(pose, kind) {
  const K = ALIEN_KINDS[kind], sc = K.sc;
  const w = Math.round(30 * sc), h = Math.round(50 * sc);
  const body = K.body, head = K.head, dark = K.dark;
  if (pose === 'down') {
    return makeSprite(h, Math.round(18 * sc), (px, disc, oval) => {
      const S = (x, y, ww, hh, c) => px(Math.round(x * sc), Math.round(y * sc), c, Math.max(1, Math.round(ww * sc)), Math.max(1, Math.round(hh * sc)));
      S(0, 2, 18, 14, head); S(3, 5, 4, 3, 'k'); S(3, 10, 4, 3, 'k'); S(18, 6, 22, 8, body); S(40, 5, 10, 4, body); S(40, 10, 10, 4, body);
    });
  }
  return makeSprite(w, h, (px, disc, oval) => {
    const S = (x, y, ww, hh, c) => px(Math.round(x * sc), Math.round(y * sc), c, Math.max(1, Math.round(ww * sc)), Math.max(1, Math.round(hh * sc)));
    const f = pose === 'walk1';
    S(f ? 9 : 10, 36, 4, 14, body); S(f ? 18 : 16, 36, 4, 14, body); S(f ? 7 : 8, 48, 6, 2, dark); S(f ? 18 : 16, 48, 6, 2, dark);
    S(9, 20, 13, 17, body); S(18, 20, 4, 17, dark);
    if (K.belt) { S(8, 21, 15, 8, 'E'); S(10, 23, 4, 2, 'r'); }
    S(4, 0, 22, 19, head); S(2, 4, 26, 10, head); S(6, 18, 18, 2, head);
    S(5, 7, 7, 6, 'k'); S(15, 7, 7, 6, 'k'); S(6, 8, 2, 2, 'w'); S(16, 8, 2, 2, 'w');
    if (kind === 'rush') { S(4, 5, 8, 2, 'k'); S(15, 5, 8, 2, 'k'); } // 怒り眉
    S(11, 15, 6, 1, dark);
    S(13, -1, 2, 1, dark);
    if (pose === 'windup') { S(18, 18, 10, 5, body); S(26, 15, 4, 5, dark); }
    else if (pose === 'punch') { S(-2, 23, 14, 5, body); S(-4, 22, 4, 7, dark); }
    else if (pose === 'hurt') { S(4, 16, 6, 4, body); S(22, 16, 6, 4, body); }
    else { S(6, 22, 4, 13, body); S(20, 22, 4, 13, body); }
  });
}

// おでんの具（鍋用）。stage: 0=生 1=食べごろ 2=煮すぎ
const INGR = ['chikuwa', 'daikon', 'konnyaku', 'tamago'];
const INGR_NAME = { chikuwa: 'ちくわ', daikon: '大根', konnyaku: 'こんにゃく', tamago: 'たまご' };
function ingredient(type, stage) {
  const col = [
    { a: 'a', b: 'Y', c: 'E' }, { a: 'Y', b: 'b', c: 'x' }, { a: 'b', b: 'm', c: 'h' },
  ][stage];
  if (type === 'chikuwa') return makeSprite(22, 10, (px) => {
    px(0, 1, col.a, 22, 8); px(0, 0, col.a, 22, 1);
    for (let i = 2; i < 20; i += 5) px(i, 0, stage === 0 ? 'Y' : col.b, 3, 9);
    px(0, 2, col.c, 2, 5); px(20, 2, col.c, 2, 5); px(0, 3, 'h', 1, 3);
    if (stage === 2) { px(10, 0, 'h', 2, 10); }
  });
  if (type === 'daikon') return makeSprite(20, 14, (px, disc, oval) => {
    oval(10, 7, 9, 6, stage === 0 ? 'w' : col.a); px(1, 6, col.c, 18, 2);
    oval(10, 6, 7, 4, stage === 0 ? 'a' : col.b);
    if (stage === 2) { px(9, 1, 'h', 2, 12); }
  });
  if (type === 'konnyaku') return makeSprite(18, 15, (px) => {
    const c1 = ['E', 'e', 'd'][stage], c2 = ['e', 'd', 'k'][stage];
    for (let y = 0; y < 15; y++) px(9 - Math.floor(y * 0.6), y, c1, 1 + Math.floor(y * 1.2), 1);
    px(8, 6, c2); px(6, 10, c2); px(11, 9, c2); px(9, 12, c2); px(4, 13, c2); px(13, 13, c2);
  });
  return makeSprite(13, 16, (px, disc, oval) => { // たまご
    oval(6, 8, 6, 7, stage === 0 ? 'w' : col.a); oval(5, 6, 3, 3, stage === 0 ? 'w' : 'Y');
    if (stage === 0) px(3, 4, 'E', 2, 1);
    if (stage === 2) { px(4, 7, 'w', 5, 1); px(6, 6, 'w', 1, 3); }
  });
}

function buildSprites() {
  SPR.stallBig = stallArt(1);
  SPR.stallSmall = stallArt(0.5);
  SPR.stallMid = stallArt(STALL_SC);
  // 人物（chara.js で骨組みから描く）
  SPR.ch = buildCharacters(SEAT_UP);
  for (const p of ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'throw1', 'throw2', 'fin', 'hurt', 'jump', 'cheer']) SPR['oji_' + p] = SPR.ch['oji:' + p];
  for (const [p, q] of [['idle', 'cook0'], ['idle2', 'cook1'], ['serve', 'serve'], ['happy', 'happy'], ['worry', 'worry']]) SPR['ojiShop_' + p] = SPR.ch['oji:big_' + q];
  for (const p of ['walk0', 'walk1', 'windup', 'punch', 'hurt', 'down']) for (const k in ALIEN_KINDS) SPR['al_' + k + '_' + p] = alien(p, k);
  for (const t of INGR) for (let s = 0; s < 3; s++) SPR['ing_' + t + s] = ingredient(t, s);
  SPR.chikuwa = makeSprite(15, 6, (px) => { px(0, 0, 'Y', 15, 6); px(2, 0, 'b', 3, 6); px(7, 0, 'b', 3, 6); px(12, 0, 'b', 2, 6); px(0, 1, 'h', 1, 4); px(14, 1, 'h', 1, 4); px(0, 2, 'k', 1, 2); });
  SPR.bigChikuwa = makeSprite(40, 16, (px) => { px(0, 1, 'Y', 40, 14); px(1, 0, 'Y', 38, 16); for (let i = 3; i < 38; i += 7) px(i, 0, 'b', 4, 16); px(0, 4, 'h', 2, 8); px(38, 4, 'h', 2, 8); px(0, 6, 'k', 1, 4); });
  SPR.heart = makeSprite(10, 9, (px) => { px(1, 0, 'r', 3, 1); px(6, 0, 'r', 3, 1); px(0, 1, 'r', 10, 3); px(1, 4, 'r', 8, 1); px(2, 5, 'r', 6, 1); px(3, 6, 'r', 4, 1); px(4, 7, 'r', 2, 1); px(1, 1, 'w', 2, 1); });
  SPR.heartEmpty = makeSprite(10, 9, (px) => { px(1, 0, 'd', 3, 1); px(6, 0, 'd', 3, 1); px(0, 1, 'd', 10, 3); px(1, 4, 'd', 8, 1); px(2, 5, 'd', 6, 1); px(3, 6, 'd', 4, 1); px(4, 7, 'd', 2, 1); });
  SPR.coin = makeSprite(8, 8, (px, disc) => { disc(4, 4, 3, 'y'); px(3, 2, 'Y', 1, 4); });
  // 屋台の丸いす（木の座面・3本脚・足かけ）。16x19、上が座面
  SPR.stool = makeSprite(16, 19, (px) => {
    px(1, 0, '#c8925a', 14, 1); px(0, 1, '#b07a44', 16, 2); px(0, 3, '#7a5030', 16, 1); px(1, 0, '#e0b07a', 5, 1);
    px(2, 4, '#6a4428', 2, 15); px(12, 4, '#6a4428', 2, 15); px(7, 4, '#4e3220', 2, 14);
    px(2, 11, '#8a5a34', 12, 1); px(2, 12, '#4e3220', 12, 1);
    px(1, 18, '#3a2818', 4, 1); px(11, 18, '#3a2818', 4, 1);
  });
  // カウンターの上の小物（お皿のおでん・ビール瓶・湯のみ）
  SPR.dish = makeSprite(12, 6, (px) => { px(1, 4, '#e8e4da', 10, 1); px(0, 3, '#f4f2ec', 12, 1); px(2, 5, '#a8a49a', 8, 1); px(2, 0, '#e8c070', 3, 3); px(2, 0, '#b88a40', 3, 1); px(6, 1, '#f4f4ea', 3, 2); px(9, 0, '#8a6a4a', 2, 3); px(5, -0, '#c08a50', 1, 3); });
  SPR.beer = makeSprite(4, 12, (px) => { px(1, 0, '#6a3a18', 2, 3); px(0, 3, '#7a4418', 4, 9); px(0, 6, '#f0e8d0', 4, 3); px(1, 6, '#c82828', 2, 1); px(0, 3, '#a05a20', 1, 9); });
  SPR.cup = makeSprite(5, 5, (px) => { px(0, 0, '#d8ccb0', 5, 5); px(0, 0, '#f0e8d4', 5, 1); px(1, 2, '#3a6a4a', 3, 1); });
  // 素材アイコン（12x12）
  SPR.mat_metal = makeSprite(12, 12, (px) => { px(1, 2, 'E', 10, 8); px(1, 2, 'w', 10, 1); px(2, 4, 'e', 1, 5); px(9, 3, 'w', 1, 1); px(1, 9, 'e', 10, 1); });
  SPR.mat_gear = makeSprite(12, 12, (px, disc) => { disc(6, 6, 5, 'e'); for (const [x, y] of [[5, 0], [5, 10], [0, 5], [10, 5]]) px(x, y, 'e', 2, 2); disc(6, 6, 2, 'd'); px(5, 5, 'E', 2, 2); });
  SPR.mat_core = makeSprite(12, 12, (px, disc, oval) => { oval(6, 7, 5, 4, 'z'); oval(5, 6, 2, 2, 'w'); px(3, 10, 'p', 6, 1); });
  SPR.mat_goo = makeSprite(12, 12, (px, disc, oval) => { oval(6, 8, 5, 3, 'l'); px(5, 2, 'l', 2, 4); px(6, 1, 'G', 1, 2); px(4, 7, 'G', 2, 1); });
  SPR.mat_antenna = makeSprite(12, 12, (px, disc) => { px(5, 4, 'L', 2, 8); disc(6, 3, 2, 'G'); px(5, 2, 'w', 1, 1); });
  SPR.ufo = makeSprite(30, 15, (px) => {
    px(10, 0, 'c', 10, 6); px(9, 2, 'c', 12, 4); px(12, 1, 'w', 3, 2);
    px(2, 6, 'E', 26, 2); px(0, 8, 'E', 30, 3); px(4, 11, 'e', 22, 2); px(9, 13, 'd', 12, 2);
    for (let i = 0; i < 6; i++) px(2 + i * 5, 9, i % 2 ? 'y' : 'r', 3, 1);
  });
  SPR.ufoRed = makeSprite(30, 15, (px) => {
    px(10, 0, 'z', 10, 6); px(9, 2, 'z', 12, 4); px(12, 1, 'w', 3, 2);
    px(2, 6, 'r', 26, 2); px(0, 8, 'r', 30, 3); px(4, 11, 'R', 22, 2); px(9, 13, 'd', 12, 2);
    for (let i = 0; i < 6; i++) px(2 + i * 5, 9, i % 2 ? 'y' : 'w', 3, 1);
  });
  SPR.ufoBig = makeSprite(84, 42, (px) => {
    px(28, 0, 'c', 28, 15); px(24, 4, 'c', 36, 11); px(32, 3, 'w', 8, 3);
    px(6, 15, 'E', 72, 3); px(0, 18, 'E', 84, 8); px(8, 26, 'e', 68, 6); px(18, 32, 'd', 48, 5); px(30, 37, 'd', 24, 3);
    for (let i = 0; i < 10; i++) px(4 + i * 8, 21, i % 2 ? 'y' : 'r', 4, 2);
    px(37, 36, 'p', 10, 4);
  });
}

// ---------- ピクセル数字・文字 ----------
const DIGITS = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '¥': '101010111010010',
};
function drawNum(str, x, y, col, scale = 2) {
  ctx.fillStyle = P[col] || col;
  for (const ch of String(str)) {
    const d = DIGITS[ch];
    if (d) for (let i = 0; i < 15; i++) if (d[i] === '1') ctx.fillRect(x + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
    x += 4 * scale;
  }
}
function text(str, x, y, size, col, align = 'center', outline = true) {
  ctx.font = 'bold ' + size + 'px "Hiragino Sans","Noto Sans JP",sans-serif';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (outline) { ctx.fillStyle = '#000'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.fillText(str, x + dx, y + dy); }
  ctx.fillStyle = P[col] || col; ctx.fillText(str, x, y);
}
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- 入力 ----------
const input = { left: false, right: false, up: false, down: false, jump: false, jumpPressed: false, attackPressed: false, swapPressed: false };
const keys = {};
function $(id) { return document.getElementById(id); }
function setupInput() {
  const stop = (e) => { if (e.cancelable) e.preventDefault(); };
  const free = (e) => e.target.closest('button, input, .scroll');
  document.addEventListener('touchstart', (e) => { if (!free(e)) stop(e); }, { passive: false });
  document.addEventListener('touchmove', (e) => { if (!e.target.closest('.scroll')) stop(e); }, { passive: false });
  document.addEventListener('touchend', (e) => { if (!free(e)) stop(e); }, { passive: false });
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('contextmenu', stop);
  document.addEventListener('dblclick', stop);

  // 左スティック：最初に触った場所が中心（指を動かしても中心はずれない）
  const zone = $('stickZone'), base = $('stickBase'), knob = $('stickKnob');
  let stickId = null, ox = 0, oy = 0, sdx = 0, sdy = 0;
  const R = 44;
  const showStick = (on) => { base.style.display = knob.style.display = on ? 'block' : 'none'; };
  const endStickNow = () => {
    if (stickId !== null) { try { zone.releasePointerCapture(stickId); } catch (_) {} }
    stickId = null; sdx = sdy = 0; showStick(false); updateStick(0, 0);
  };
  zone.addEventListener('pointerdown', (e) => {
    // 前の指の「離した」が届かなかったときも、新しく触った指で必ず操作できるようにする
    if (stickId !== null && stickId !== e.pointerId) endStickNow();
    stickId = e.pointerId; ox = e.clientX; oy = e.clientY;
    try { zone.setPointerCapture(e.pointerId); } catch (_) {}
    showStick(true);
    base.style.left = knob.style.left = ox + 'px'; base.style.top = knob.style.top = oy + 'px';
    sdx = sdy = 0; updateStick(0, 0);
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stickId) return;
    sdx = e.clientX - ox; sdy = e.clientY - oy;
    const len = Math.hypot(sdx, sdy), k = len > R ? R / len : 1; // つまみは円の中に収める（中心は動かさない）
    knob.style.left = (ox + sdx * k) + 'px'; knob.style.top = (oy + sdy * k) + 'px';
    updateStick(sdx, sdy);
  });
  const endStick = (e) => { if (e.pointerId === stickId) endStickNow(); };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, endStick);
  window.addEventListener('blur', endStickNow);
  document.addEventListener('visibilitychange', () => { if (document.hidden) endStickNow(); });
  function updateStick(dx, dy) { input.left = dx < -14; input.right = dx > 14; input.up = dy < -14; input.down = dy > 14; }
  // 場面が切り替わって入力を消したあとも、指を置いたままならスティックの向きを戻す
  window.reapplyStick = () => { if (stickId !== null) updateStick(sdx, sdy); };

  // ボタン：押している指を覚える。指を離した知らせが届かなかったとき（メニューを開いた・アプリを切り替えた等）に
  // 古い指が残ると「押しっぱなし」扱いになり、攻撃が溜めのままになって反応が悪くなる。だから必ず消せるようにする
  const btnHeld = [];
  const bindBtn = (id, onDown, onUp) => {
    const el = $(id), held = new Set();
    btnHeld.push({ el, held, onUp });
    el.addEventListener('pointerdown', (e) => { held.clear(); held.add(e.pointerId); try { el.setPointerCapture(e.pointerId); } catch (_) {} el.classList.add('on'); onDown(); });
    const up = (e) => { if (!held.delete(e.pointerId)) return; if (held.size === 0) { el.classList.remove('on'); onUp && onUp(); } };
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, up);
  };
  window.releaseButtons = () => { for (const b of btnHeld) { if (b.held.size) { b.held.clear(); b.el.classList.remove('on'); b.onUp && b.onUp(); } } };
  window.addEventListener('blur', () => window.releaseButtons());
  document.addEventListener('visibilitychange', () => { if (document.hidden) window.releaseButtons(); });
  bindBtn('btnJump', () => { input.jump = true; input.jumpPressed = true; }, () => { input.jump = false; });
  bindBtn('btnAttack', () => { input.attackPressed = true; input.attack = true; }, () => { input.attack = false; });
  bindBtn('btnSwap', () => { input.swapPressed = true; });
  bindBtn('btnExit', () => shopExit());
  bindBtn('btnPause', () => { if (state === 'play') pauseGame(); });
  $('dialog').addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) dialogNext(); });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (keys[e.code]) return; keys[e.code] = true;
    if (e.code === 'KeyZ' || e.code === 'Space') input.jumpPressed = true;
    if (e.code === 'KeyX') input.attackPressed = true;
    if (e.code === 'KeyC') input.swapPressed = true;
    if (e.code === 'KeyE') shopExit();
    if (e.code === 'Escape' && state === 'play') pauseGame();
    syncKeys();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; syncKeys(); });
  function syncKeys() {
    if ('ArrowLeft' in keys || 'ArrowRight' in keys || 'ArrowUp' in keys || 'ArrowDown' in keys) {
      input.left = !!keys.ArrowLeft; input.right = !!keys.ArrowRight; input.up = !!keys.ArrowUp; input.down = !!keys.ArrowDown;
    }
    input.jump = !!(keys.KeyZ || keys.Space);
    input.attack = !!keys.KeyX;
  }
}

// ---------- 効果音 ----------
let actx = null;
function unlockAudio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
  if (actx && actx.state === 'suspended') actx.resume();
}
let sfxDim = 1; // 自動連射のときだけ音を小さく
function beep(freq, dur, type = 'square', vol = 0.06, slide = 0) {
  if (!actx) return;
  vol *= sfxDim;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, vol = 0.08) {
  if (!actx) return;
  const len = Math.floor(actx.sampleRate * dur), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = actx.createBufferSource(), g = actx.createGain();
  s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(actx.destination); s.start();
}
const SE = {
  plop: () => beep(300, 0.1, 'triangle', 0.1, -150),
  serve: () => { beep(784, 0.06); setTimeout(() => beep(1046, 0.1), 70); },
  coin: () => { beep(988, 0.05); setTimeout(() => beep(1318, 0.15), 60); },
  wrong: () => beep(150, 0.15, 'square', 0.05),
  fire: () => noise(0.12, 0.05),
  talk: () => beep(520 + Math.random() * 80, 0.03, 'square', 0.025),
  siren: () => { for (let i = 0; i < 6; i++) setTimeout(() => beep(i % 2 ? 660 : 880, 0.28, 'square', 0.05), i * 300); },
  throw1: () => beep(900, 0.05, 'square', 0.035, -300),
  throw3: () => beep(200, 0.25, 'sawtooth', 0.06, 400),
  hit: () => beep(500, 0.05, 'square', 0.05, -250),
  bigHit: () => { noise(0.2, 0.12); beep(120, 0.2, 'square', 0.06, -60); },
  hurt: () => beep(200, 0.25, 'sawtooth', 0.06, -150),
  jump: () => beep(320, 0.12, 'square', 0.04, 380),
  daikon: () => beep(140, 0.15, 'square', 0.05, -60),
  konnyaku: () => beep(220, 0.08, 'triangle', 0.08, 120),
  pickup: () => { beep(1200, 0.04, 'square', 0.03); setTimeout(() => beep(1600, 0.06, 'square', 0.03), 40); },
  success: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.15), i * 110)); },
  fail: () => { beep(300, 0.2, 'triangle', 0.08, -200); setTimeout(() => beep(150, 0.3, 'triangle', 0.08, -80), 200); },
  roar: () => { noise(0.9, 0.14); beep(80, 0.9, 'sawtooth', 0.07, -30); },
  clank: () => { beep(1500, 0.04, 'square', 0.04); beep(1900, 0.06, 'triangle', 0.04, -400); },
  laser: () => beep(1200, 0.18, 'sawtooth', 0.035, -900),
  dash: () => noise(0.25, 0.08),
  tick: () => beep(1800, 0.02, 'square', 0.03),
};

// =====================================================================
// 1回の移動（ラン）全体の状態
// =====================================================================
let state = 'title';     // title / play / pause / end
let phase = 'title';     // shop / invasion / base / street / emergency
let frame = 0, shake = 0, particles = [], floaters = [];
let run = null;
function setPhase(ph) { phase = ph; document.body.dataset.phase = ph; document.body.dataset.shop = ''; const ba = document.getElementById('btnAttack'); if (ba) ba.classList.remove('ready'); }
const now = () => Date.now();
const elapsed = () => (run ? now() - run.start + run.skew : 0);
const frac = () => (run ? Math.min(1, elapsed() / run.T) : 0);

// 素材
const MATS = {
  metal: { name: '銀色の板', alien: true }, gear: { name: '歯車', alien: true }, core: { name: 'ぶよぶよの核', alien: true },
  goo: { name: '緑の粘液', alien: true }, antenna: { name: '触角', alien: true },
  chikuwa: { name: 'ちくわ', oden: true }, daikon: { name: '大根', oden: true }, konnyaku: { name: 'こんにゃく', oden: true }, tamago: { name: 'たまご', oden: true },
};
const PROPS = ['熱い', '硬い', '長い', '跳ねる', '光る'];
const PROP_PHRASES = {
  '熱い': ['触ったら、やけどしそうなくらい熱かった', '置いといたら、湯気が出てたよ'],
  '硬い': ['かじったら歯が欠けたよ', 'ハンマーで叩いてもびくともしない'],
  '長い': ['引っぱったら、びよーんと伸びた', '巻き尺みたいにどこまでも伸びるの'],
  '跳ねる': ['落としたら、ぽんぽん跳ねてった', 'ゴムまりみたいに弾むんだよ'],
  '光る': ['夜になったら、ぼんやり光ってた', '暗いところで青白く光るんだ'],
};
// 設計図（屋台の進化）。必要な性質の組み合わせは固定、素材と性質の対応が毎回変わる
const BLUEPRINTS = [
  { id: 'tire', name: 'タイヤ', need: ['硬い', '跳ねる'], desc: '屋台が走れるようになる（屋台に乗って戦える）' },
  { id: 'engine', name: 'エンジン', need: ['熱い', '光る'], desc: '速く走れる。ジャンプがダッシュ体当たりに' },
  { id: 'wing', name: 'プロペラ', need: ['跳ねる', '光る'], desc: '空を飛べる。大空で宇宙人の空中母艦と戦えるようになる' },
  { id: 'missile', name: 'おでんミサイル', need: ['長い', '熱い'], desc: '3連撃の最後が追尾ミサイルに' },
  { id: 'armor', name: '装甲', need: ['硬い', '長い'], desc: '体力が増え、ダメージを防ぐことがある' },
];
const FAIL_ITEMS = ['ふにゃふにゃのはんぺん砲', 'ぬるい湯たんぽ', '伸びきったゴム', 'ただの重り', '謎のオブジェ', 'おでんくさい鉄くず'];

function newRun(Tmin) {
  const T = Math.max(3, Tmin) * 60000;
  const shopEnd = Math.min(15 * 60000, Math.max(60000, T * 0.15));
  // 怪獣は T の 1/3 以降のどこかで現れる
  const kMin = T / 3, kMax = Math.max(kMin, Math.min(kMin + T * 0.25, T - Math.max(90000, T * 0.2)));
  const kaijuAt = rand(kMin, kMax);
  // 素材の性質をシャッフル（宇宙人素材は5つの性質に1つずつ）
  const props = {};
  const alienIds = Object.keys(MATS).filter((k) => MATS[k].alien);
  shuffle(PROPS.slice()).forEach((p, i) => (props[alienIds[i]] = p));
  for (const k of Object.keys(MATS)) if (MATS[k].oden) props[k] = pick(PROPS);
  // 噂の出どころの信用度（誰か1人がウソつき）
  const sources = ['salary', 'obachan', 'student'];
  const liar = pick(sources);
  const expectedStages = Math.max(1, Math.round((kaijuAt - shopEnd) / 80000));
  return {
    T, start: now(), skew: 0, shopEnd, helpAt: Math.min(shopEnd * 0.4, 12000), /* デバッグ用：人助けは早めに */ kaijuAt, kaijuStarted: false, kaijuDead: false,
    props, liar, known: {}, mats: {}, built: [], fails: 0, dmgBonus: 0, rumors: [],
    money: 0, lv: 1, exp: 0, stock: [], partOffer: null, helped: [], helpFailed: [], joined: [], stages: 0, expectedStages,
    bpKnown: 1, partLv: {}, kaiju: null, sortieOpts: [],
  };
}
function isBuilt(id) { return run.built.includes(id); }
// 設計図は最初の1枚（タイヤ）だけ持っている。残りは宇宙人の親玉が持ってくる（飛行時間に合わせて少しずつ）
function knownBlueprints() { return BLUEPRINTS.slice(0, run.bpKnown); }
function nextBlueprint() { return knownBlueprints().find((b) => !isBuilt(b.id)); }
function bpTime(i) { return run.shopEnd + (run.kaijuAt - run.shopEnd) * i / 5; }
function tryBlueprintDrop(x, y) {
  if (run.bpKnown >= BLUEPRINTS.length || elapsed() < bpTime(run.bpKnown)) return;
  const bp = BLUEPRINTS[run.bpKnown]; run.bpKnown++;
  SE.success();
  floaters.push({ text: '設計図 GET!', x, y: y - 40, life: 90, col: 'y' });
}
function buildPart(id) { if (!isBuilt(id)) run.built.push(id); run.partLv[id] = run.partLv[id] || 1; }
function partLv(id) { return isBuilt(id) ? (run.partLv[id] || 1) : 0; }
function partExtra() { return run.built.reduce((a, id) => a + partLv(id) - 1, 0); }
// 攻撃力の倍率：レベル・失敗作・部品の強化で少しずつ上がる
function power() { return (1 + 0.07 * (run.lv - 1)) * (1 + 0.1 * run.dmgBonus) * (1 + 0.05 * partExtra()) * chargeMul * (st && st.buffAtk > 0 ? 1.5 : 1); }
let chargeMul = 1; // 溜め攻撃の間だけ上がる
function addMat(id, n = 1) { run.mats[id] = (run.mats[id] || 0) + n; }

// 噂をひとつ作る
const SOURCE_NAME = { salary: 'サラリーマン', obachan: 'おばちゃん', student: '学生', drunk: '酔ったサラリーマン', jk: '女子高生', jiisan: 'じいさん' };
function makeRumor(source) {
  const bp = nextBlueprint();
  let pool = Object.keys(MATS);
  if (bp && Math.random() < 0.6) { const want = Object.keys(MATS).filter((m) => bp.need.includes(run.props[m])); if (want.length) pool = want; }
  const m = pick(pool);
  let prop = run.props[m];
  if (source === run.liar && Math.random() < 0.6) prop = pick(PROPS.filter((p) => p !== prop));
  const line = MATS[m].name + 'は、' + pick(PROP_PHRASES[prop]);
  const r = { source, line, truth: prop === run.props[m], mat: m };
  run.rumors.unshift(r);
  return r;
}

// =====================================================================
// お昼の営業（バカゲー）：おじさんは屋台の中から、迷惑客におでんを投げて追い返す
// 屋台の席にはふつうのお客さん。遠くの迷惑客は、屋台から出て追いかける
// =====================================================================
const GROUND = 204;
const STALL_X = 10, STALL_Y = GROUND - 192;
const POT = { x: 118, y: 120, w: 130, slots: 4 };
const HEAT_NAMES = ['消', '弱', '中', '強'], HEAT_TARGET = [12, 55, 78, 100];
let shop; // 拠点やタイトルの背景用（鍋の見た目だけ）
function resetShop() {
  shop = { slots: ['daikon', 'tamago', 'chikuwa', 'konnyaku'].map((t) => ({ type: t, done: 75 })), temp: 75, heat: 2, seats: [], ojiPose: 'idle', poseT: 0, event: null, dialog: null };
}
const stageOf = (d) => (d < 60 ? 0 : d <= 100 ? 1 : 2);
function say(c, msg, col) {
  if (c) { c.talkT = 80; c.mood = col === 'r' ? 'lookAngry' : col === 'y' ? 'lookHappy' : 'look'; }
  const x = c ? c.x - (st ? st.camX : 0) : W / 2, y = c ? c.y - 66 : 86;
  // 5文字までの短いひとことだけ文字で。それより長いせりふは、顔の上のマークで気持ちだけ伝える
  if ([...msg].length <= 5) floaters.push({ text: msg, x, y, life: 70, col: col || 'w' });
  else floaters.push({ icon: col === 'r' ? 'anger' : col === 'y' ? 'heart' : 'dots', x, y: y + 6, life: 60 });
}
// 文字の代わりのマーク（小さなドット絵）
const EMOTE = {
  heart: ['.RR.RR.', 'RWRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'],
  dots: ['.WWWWWWW.', 'WWWWWWWWW', 'WKWWKWWKW', 'WWWWWWWWW', '.WWWWWWW.', '..WW.....'],
  sweat: ['..B..', '.BB..', 'BBWB.', 'BBBB.', '.BB..'],
  bang: ['.RRRRR.', 'RRRWRRR', 'RRRWRRR', 'RRRWRRR', 'RRRRRRR', 'RRRWRRR', '.RRRRR.', '...R...'],
  plus: ['..G..', '..G..', 'GGGGG', '..G..', '..G..'],
  coin: ['.YYYY.', 'YYWYYY', 'YWYYOY', 'YYYYOY', 'YYYOOY', '.YYYY.'],
};
const EMOTE_COL = { R: '#e8303a', W: '#ffffff', K: '#3a3a3a', B: '#5ab0f0', G: '#58e070', Y: '#f8d040', O: '#c88a20' };
function drawEmote(k, x, y, sc) {
  sc = sc || 1;
  if (k === 'anger') { const x0 = Math.round(x - 4 * sc), y0 = Math.round(y - 4 * sc); ctx.fillStyle = '#e8303a'; for (const [dx, dy] of [[0, 0], [5, 0], [0, 5], [5, 5]]) { ctx.fillRect(x0 + dx * sc, y0 + (dy ? dy * sc : sc), 3 * sc, sc); ctx.fillRect(x0 + (dx ? dx * sc + sc : sc), y0 + dy * sc, sc, 3 * sc); } return; }
  const m = EMOTE[k]; if (!m) return;
  const w = m[0].length * sc, h = m.length * sc, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  for (let j = 0; j < m.length; j++) for (let i = 0; i < m[j].length; i++) { const c = m[j][i]; if (c === '.') continue; ctx.fillStyle = EMOTE_COL[c]; ctx.fillRect(x0 + i * sc, y0 + j * sc, sc, sc); }
}
function drawFloater(f, x, y) { if (f.mat) { const sp = SPR['mat_' + f.mat]; if (sp) { const k = Math.min(1, (50 - f.life) / 8); ctx.globalAlpha = Math.min(1, f.life / 15); ctx.drawImage(sp.img, Math.round(x - sp.w), Math.round(y - sp.h), sp.w * 2 * k + 0.01, sp.h * 2 * k + 0.01); ctx.globalAlpha = 1; } return; } if (f.icon) drawEmote(f.icon, x, y + (f.life > 52 ? (f.life - 52) * 0.6 : 0), f.sc || 2); else text(f.text, x, y, 10, f.col); }

// 屋台まわりの配置
const STALL_SC = 0.62, STALL_L = 2, STALL_W = Math.ceil(300 * STALL_SC), STALL_FRONT = STALL_L + STALL_W;
const STALL_BASE = 158, STALL_TOP = STALL_BASE - Math.ceil(192 * STALL_SC);
const IN_X = 36;                  // 屋台の中のおじさんの位置（屋台の左側）
const SEATS = [96, 128, 160];     // カウンターの前の丸椅子
const SEAT_Y = 163;
const SEAT_UP = 19;               // 丸いすの座面の高さ（人物の座り絵の下から座面まで）
const THROW_RANGE = 200;          // 屋台の中から投げて届く距離
const KASU = {
  donari:   { name: '怒鳴る客', hp: 3, spd: 0.9, lines: ['おい！', '店長呼べ！', 'ゴルァ！', '客だぞ！'] },
  warikomi: { name: '割り込み客', hp: 2, spd: 1.7, lines: ['どけぇ！', 'タダにしろ！', '常連だぞ！'] },
  satsuei:  { name: '迷惑配信者', hp: 2, spd: 1.1, lines: ['凸です〜', '高評価〜', '炎上〜♪'] },
  isuwari:  { name: '居座り客', hp: 4, spd: 0.6, lines: ['水おかわり', '閉店？', 'ここ住む'] },
  drunk:    { name: '酔っぱらい', hp: 3, spd: 0.8, lines: ['うぃ〜っく', 'かんぱ〜い', 'ひっく'] },
  thief:    { name: 'ひったくり', hp: 2, spd: 1.0, lines: ['へへっ', 'いただき！'] },
  nanpa:    { name: 'しつこい男', hp: 3, spd: 1.0, lines: ['ねえねえ〜', 'LINE教えて', 'あ〜んして'] },
  kurema:   { name: '大クレーマー', hp: 26, spd: 0.7, lines: ['責任者！', '星1よ！', 'キーッ！', '丸いのよ！'], boss: true },
};
const OJI_QUIPS = ['おととい来やがれ！', 'へいお待ち！', 'まいど！', '帰んな！'];
function startShopStage() {
  setPhase('street'); closePanels(); resetInputs();
  const L = run.shopEnd;
  st = { shopMode: true, shopStart: elapsed(), p: newPlayer(), mod: SORTIES.shoten, fx: [], walls: [], enemies: [], shots: [], drops: [], camX: 0, zones: [], zone: 0, wave: 0, locked: true, camLock: 0, spawnQ: [], combo: 0, comboT: 0, goT: 0, cleared: false, finText: 0, kaiju: null, helpers: [], hazards: [], mats0: {},
    cust: [], awayT: 0, rep: 3, sales: 0, served: 0, lostC: 0, nextCust: 30, nextKasu: 60 * 12, serveCd: 0, bossAt: L * 0.72, bossDone: false, inv: null, downT: 0,
    helps: shuffle(['jk', 'jiisan', 'drunk']).slice(0, 2).map((id, i) => ({ id, at: L * (0.18 + i * 0.27) + rand(0, L * 0.08), state: 'wait' })) };
  st.p.inStall = true; st.p.x = IN_X; st.p.y = 178; st.p.face = 1;
  for (let i = 0; i < 2; i++) { const c = newShopCustomer(); if (c) { c.x = c.seat; c.y = SEAT_Y; c.state = 'wait'; } }
  $('btnAttack').textContent = '投げる';
  showToast('営業開始！', 1200);
}
const shopFrac = () => Math.min(1, elapsed() / run.shopEnd);
const repMul = () => 0.6 + st.rep * 0.2;
function addRep(d, x, y) {
  st.rep = Math.max(0, Math.min(5, st.rep + d));
  if (Math.abs(d) >= 0.3) floaters.push({ text: (d > 0 ? '評判↑' : '評判↓'), x: x - st.camX, y: y - 76, life: 60, col: d > 0 ? 'y' : 'r' });
}
// 屋台に出入りする（屋台の中では左右に動けず、上下で投げる列を選ぶ）
// 屋台の出入り：左の出口から出る（ボタン）。外からは出口まで歩いて戻るか、ボタンで自動で戻る
const STALL_DOOR_X = 14, STALL_DOOR_Y = 184;
function shopExit() {
  if (st && st.city) { cityReturn(); return; }
  const p = st && st.p; if (!st || !st.shopMode || st.inv || !p) return;
  if (p.inStall) {
    p.inStall = false; p.x = STALL_DOOR_X; p.y = STALL_DOOR_Y; p.face = 1; p.autoReturn = false; SE.jump(); st.norenT = 30;
    floaters.push({ text: pick(['待てコラー！', 'すぐ戻る！']), x: p.x + 30, y: p.y - 70, life: 50, col: 'w' });
  } else p.autoReturn = true;
}
function shopMove(p, mx, my) {
  if (p.inStall) { p.x = IN_X; if (p.atkT === 0) p.face = 1; input.jumpPressed = false; return; }
  if (mx || my) p.autoReturn = false;
  if (p.autoReturn) { // 出口まで自動で歩いて戻る
    const dx = STALL_DOOR_X - p.x, dy = STALL_DOOR_Y - p.y, sp = p.ps.speed * 1.2;
    p.x += Math.sign(dx) * Math.min(Math.abs(dx), sp); p.y += Math.sign(dy) * Math.min(Math.abs(dy), sp * 0.7); p.face = dx < 0 ? -1 : 1;
  }
  if (p.x <= STALL_DOOR_X + 6 && (mx < 0 || p.autoReturn)) enterStall(p);
}
function enterStall(p) {
  p.inStall = true; p.autoReturn = false; p.x = IN_X; p.face = 1; SE.plop(); st.norenT = 30;
  // 長く空けていたら、お客さんにつつかれる
  if (st.awayT > 60 * 8) { const c = st.cust.find((c) => seated(c)); if (c) { say(c, pick(['大将、どこ行ってたんだい！', '遅いよ大将〜', 'おでん冷めちゃったよ']), 'r'); addRep(-0.1, c.x, c.y); } }
  st.awayT = 0;
}
// 屋台を空けている間：お客さんがつついてきて、だんだん不満がたまる
function updateAway() {
  const p = st.p;
  if (p.inStall) { st.awayT = 0; return; }
  st.awayT++;
  const seatedC = st.cust.filter((c) => seated(c));
  const pick1 = () => seatedC[Math.floor(Math.random() * seatedC.length)];
  if (st.awayT === 60 * 4 && seatedC.length) say(pick1(), pick(['大将、どこ行くんだい？', 'あれ、大将？', '大将〜、お会計〜']), 'w');
  if (st.awayT === 60 * 8 && seatedC.length) { say(pick1(), pick(['大将〜？おでん冷めちゃうよ〜', 'ちょっと大将〜！', '店ほったらかしかい！']), 'r'); SE.wrong(); }
  // 12秒を過ぎると、待っている客から一人ずつ不満をこぼして早めに帰る
  if (st.awayT > 60 * 12 && st.awayT % (60 * 5) === 0) { const c = st.cust.find((c) => c.state === 'wait'); if (c) custLeave(c, true, pick(['もういいや、帰る', '大将いないし…', 'また今度にするよ'])); }
}
// ---------- お客さん ----------
function freeSeat() { return SEATS.find((sx) => !st.cust.some((c) => c.seat === sx && c.state !== 'leave' && c.state !== 'fly') && !st.enemies.some((e) => e.seat === sx && !e.gone)); }
function newShopCustomer(who) {
  const seat = freeSeat(); if (seat === undefined) return null;
  const id = who || pick(['salary', 'obachan', 'student', 'salary', 'obachan']);
  const c = { id, x: W + 20, y: LANE_TOP + 1, seat, state: 'walk', t: 0, patience: 1, eatT: 0, pay: pick([200, 240, 300, 360]), hitCd: 0, z: 0 }; // お客さんは歩道の奥側を歩いてくる
  st.cust.push(c); return c;
}
const seated = (c) => c.state === 'wait' || c.state === 'eat';
function custLeave(c, angry, msg) {
  if (c.state === 'leave' || c.state === 'fly') return;
  c.state = 'leave'; c.angry = angry;
  if (msg) say(c, msg, angry ? 'r' : 'y');
  if (angry) { st.lostC++; addRep(-0.25, c.x, c.y); }
}
// 突き飛ばされて宙を舞うお客さん（バカゲー）
function custFly(c, msg) {
  if (c.state === 'fly') return;
  custLeave(c, true, msg); c.state = 'fly'; c.vz = 5; c.vx = 2.6; SE.hurt();
}
function updateCustomers() {
  const p = st.p;
  const yelling = st.enemies.some((e) => !e.gone && (e.kasu === 'donari' && e.state === 'yell' || e.kasu === 'kurema'));
  for (const c of st.cust) {
    c.t++; if (c.hitCd > 0) c.hitCd--;
    if (c.state === 'walk') {
      const dx = c.seat - c.x, dy = (Math.abs(dx) < 4 ? SEAT_Y : LANE_TOP + 1) - c.y;
      c.x += Math.sign(dx) * Math.min(Math.abs(dx), 1.5); c.y += Math.sign(dy) * Math.min(Math.abs(dy), 0.9);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) { c.state = 'wait'; c.t = 0; }
    } else if (c.state === 'wait') {
      c.patience -= (yelling ? 2.5 : 1) * (st.awayT > 60 * 8 ? 2.5 : 1) / (60 * 32);
      if (c.patience <= 0) custLeave(c, true, yelling ? 'うるさくて味がしない！' : 'もういいよ！');
    } else if (c.state === 'eat') {
      if (c.t % 50 === 0 && Math.random() < 0.4) say(c, pick(['ほふっ、ほふっ', 'あちちっ', 'うまっ！']), 'w');
      if (--c.eatT <= 0) {
        const cold = st.awayT > 60 * 8; // 屋台を空けている間に食べ終わると、冷めていて払いが渋い
        const pay = Math.round(c.pay * repMul() * (cold ? 0.6 : 1) / 10) * 10;
        if (cold) say(c, 'ちょっと冷めてたなあ…', 'w');
        run.money += pay; st.sales += pay; st.served++; SE.coin(); addRep(0.1, c.x, c.y);
        floaters.push({ text: '+¥' + pay, x: c.x - st.camX, y: c.y - 60, life: 50, col: 'y' });
        if (Math.random() < 0.45 && ['salary', 'obachan', 'student'].includes(c.id)) { makeRumor(c.id); say(c, 'そういえばさ…（噂話）', 'w'); }
        else if (!cold) say(c, pick(['ごちそうさん！', 'また来るよ', 'たまご、世界一！']), 'y');
        c.state = 'leave';
      }
    } else if (c.state === 'leave') { c.x += c.angry ? 2.4 : 1.5; c.y += (LANE_TOP + 1 - c.y) * 0.08; }
    else if (c.state === 'fly') { c.x += c.vx; c.z += c.vz; c.vz -= 0.25; if (c.z <= 0 && c.vz < 0) { c.z = 0; c.state = 'leave'; c.angry = true; } }
  }
  st.cust = st.cust.filter((c) => c.x < W + 60);
  // 屋台の中にいれば、席で待っているお客さんに順番に出す
  if (st.serveCd > 0) st.serveCd--;
  else if (p.inStall && st.downT === 0) {
    const c = st.cust.find((c) => c.state === 'wait' && !st.enemies.some((e) => !e.gone && e.harass === c && e.state === 'act'));
    if (c) { c.state = 'eat'; c.t = 0; c.eatT = Math.round(rand(240, 420)); st.serveCd = 30; SE.serve(); floaters.push({ text: 'へいお待ち！', x: IN_X + 20, y: 76, life: 40, col: 'w' }); }
  }
}
// 投げた物が、立っている普通のお客さんに当たったら（席に座っている人には当たらない）
function hitCustomer(c) {
  if (c.hitCd > 0 || c.state === 'leave' || c.state === 'fly' || seated(c)) return;
  c.hitCd = 30; SE.wrong(); shake = 4;
  custLeave(c, true, pick(['痛っ！何すんだ！', 'ちくわ投げる店なんて初めて！', 'もう来ないよ！']));
  addRep(-0.2, c.x, c.y);
}
function custHitBy(s) {
  for (const c of st.cust) {
    if (c.state !== 'walk' || c.hitCd > 0) continue;
    if (s.kind === 'konnyaku' && s.z > 26) continue;
    if (Math.abs(c.y - s.y) < (s.lane || 9) && Math.abs(c.x - s.x) < 12) { hitCustomer(c); return true; }
  }
  return false;
}
// ---------- 迷惑客 ----------
function spawnKasu(type, opts) {
  const K = KASU[type];
  const hp = Math.round(K.hp * (K.boss ? 1 + shopFrac() * 0.5 : 1));
  const e = Object.assign({ kasu: type, x: W + 24, y: rand(LANE_TOP + 12, LANE_BOT - 6), z: 0, vx: 0, hp, maxHp: hp, state: 'walk', t: 0, cd: 60, face: -1, flash: 0, gone: false, sayT: 0, film: 0, big: !!K.boss }, opts || {});
  if (type === 'warikomi') { const c = st.cust.find((c) => seated(c) && !c.vip); e.seat = c ? c.seat : (freeSeat() ?? SEATS[2]); }
  if (type === 'isuwari') e.seat = freeSeat() ?? pick(SEATS);
  if (type === 'satsuei') e.post = { x: Math.max(STALL_FRONT + THROW_RANGE + 14, W - rand(30, 80)), y: rand(LANE_TOP + 10, LANE_BOT - 6) };
  st.enemies.push(e);
  if (K.boss) { showToast('大クレーマー襲来！', 1400); SE.siren(); }
  return e;
}
function kasuSay(e, txt) { e.line = txt || pick(KASU[e.kasu].lines); e.sayT = 100; }
function kasuFlee(e, beaten) {
  if (e.gone) return;
  e.gone = true; e.t = 0; e.flash = 0;
  if (beaten) {
    // 吹っ飛んで空のかなたへ（キラーン）
    e.state = 'launch'; e.vz = 5.5; e.vx = 2.6; e.rot = 0;
    SE.success(); addRep(e.big ? 1.2 : 0.2, e.x, e.y); gainMoney(e.big ? 400 : 40, e.x - st.camX, e.y); addExp(e.big ? 60 : 8);
    kasuSay(e, e.big ? 'お、お、覚えてなさいよ〜〜！！' : pick(['お、覚えてろ〜！', 'ぎゃふん！', 'ママ〜！', 'すいませんでした〜！']));
    if (Math.random() < 0.5 || e.big) floaters.push({ text: pick(OJI_QUIPS), x: IN_X + 30, y: 70, life: 70, col: 'y' });
    if (e.big) st.bossDone = true;
    if (e.helpId) { const h = st.helps.find((h) => h.id === e.helpId); if (h && h.state === 'active') helpDone(h, true); }
  } else e.state = 'flee';
}
const heavyHit = (s) => s.kind === 'big' || s.charged;
function kasuHit(e, s) {
  if (e.gone) return;
  if (e.kasu === 'isuwari' && !heavyHit(s)) { e.flash = 4; SE.clank(); if (!e.toldHeavy) { e.toldHeavy = true; floaters.push({ text: 'カキン', x: e.x - st.camX, y: e.y - 70, life: 70, col: 'c' }); } return; }
  e.hp -= s.dmg / power() * (s.charged ? 1.5 : 1) * (s.kind === 'lob' && !s.charged ? 0.5 : 1); e.flash = 6; SE.hit(); hitstop = Math.max(hitstop, 2); // 体に当てるより、口に入れるほうがずっと効く
  for (let i = 0; i < 5; i++) particles.push({ x: e.x, y: e.y - 30, vx: rand(-2, 2), vy: rand(-2.5, 0), life: 16, col: 'w', world: true });
  if (e.hp <= 0) { kasuFlee(e, true); return; }
  if (e.big) { if (heavyHit(s)) { e.state = 'stun'; e.t = 0; } return; }
  if (e.state === 'sit') e.seat = null; // 椅子から転げ落ちる
  e.state = 'stun'; e.t = 0; e.vx = (s.face || 1) * 1.5;
  if (Math.random() < 0.5) kasuSay(e, pick(['あちっ！おでん熱っ！', 'な、なんだよ！', 'ちくわが刺さった！']));
}
function updateKasu(e) {
  const p = st.p, K = KASU[e.kasu];
  e.t++; if (e.flash) e.flash--; if (e.sayT > 0) e.sayT--;
  if (e.state === 'launch') { e.x += e.vx; e.z += e.vz; e.vz = Math.max(2.2, e.vz - 0.06); e.rot += 0.4; if (e.z > 150) { floaters.push({ text: 'キラーン☆', x: Math.min(W - 40, e.x - st.camX), y: 24, life: 60, col: 'y' }); SE.tick(); e.x = W + 999; } return; }
  if (e.state === 'flee') { e.x += 2.6; e.face = 1; return; }
  if (e.state === 'stun') { e.x += e.vx; e.vx *= 0.85; if (e.t > (e.big ? 40 : 30)) { e.state = 'walk'; e.t = 0; } return; }
  const moveTo = (tx, ty, sp) => { const dx = tx - e.x, dy = ty - e.y; e.x += Math.sign(dx) * Math.min(Math.abs(dx), sp); e.y += Math.sign(dy) * Math.min(Math.abs(dy), sp * 0.7); e.face = dx < -0.5 ? -1 : dx > 0.5 ? 1 : e.face; return Math.abs(dx) < 2 && Math.abs(dy) < 2; };
  const spd = K.spd;
  if (e.state === 'walk' && e.t % 170 === 90 && e.kasu !== 'thief') kasuSay(e); // 歩きながらも文句を言う（口が開く）
  switch (e.kasu) {
    case 'donari': // 席の近くで怒鳴る。お客さんが落ち着いて食べられない
      if (e.state === 'walk') { if (moveTo(SEATS[2] + 48, LANE_TOP + 24, spd)) { e.state = 'yell'; e.t = 0; kasuSay(e); } }
      else if (e.state === 'yell') {
        e.face = -1; if (e.t % 260 === 0) kasuSay(e);
        if (!p.inStall && Math.abs(p.x - e.x) < 32 && Math.abs(p.y - e.y) < 10 && --e.cd <= 0) { e.cd = 90; hurtPlayer(e.x, 1); kasuSay(e, 'どけっ！'); }
      }
      break;
    case 'warikomi': case 'isuwari': // 席のお客さんを突き飛ばして、座りこむ
      if (e.state === 'walk') {
        if (e.seat == null) e.seat = freeSeat() ?? pick(SEATS);
        if (moveTo(e.seat, SEAT_Y, spd)) {
          e.state = 'sit'; e.t = 0; kasuSay(e);
          const v = st.cust.find((c) => c.seat === e.seat && (seated(c) || c.state === 'walk'));
          if (v) custFly(v, pick(['ひえ〜〜っ！', 'わたしのたまご〜！', 'なんでぇ〜！']));
        }
      } else if (e.state === 'sit' && e.t % 360 === 0) kasuSay(e);
      break;
    case 'satsuei': // 遠くから配信。撮り終わると炎上（屋台からは届かないので、出て追う）
      if (e.state === 'walk') { if (moveTo(e.post.x, e.post.y, spd)) { e.state = 'film'; e.t = 0; kasuSay(e); } }
      else if (e.state === 'film') {
        e.face = -1; e.film += 1 / (60 * 8);
        if (e.t % 280 === 0) kasuSay(e);
        if (!p.inStall && Math.abs(p.x - e.x) < 90 && e.t % 50 === 0 && Math.random() < 0.5) { e.post = { x: Math.min(W - 24, e.x + rand(20, 50)), y: e.y < (LANE_TOP + LANE_BOT) / 2 ? e.y + 26 : e.y - 26 }; e.state = 'walk'; kasuSay(e, '逃げろ〜！これは撮れ高！'); }
        if (e.film >= 1) { addRep(-1.2, e.x, e.y); showToast('炎上！', 1200); SE.fail(); kasuSay(e, 'バズったわ〜'); e.gone = true; e.state = 'flee'; }
      }
      break;
    case 'drunk': // ふらふら歩いて、通りのお客さんにからむ。屋台に缶を投げてくる
      e.y += Math.sin(e.t / 25) * 0.9; e.x += Math.sin(e.t / 60) * 0.6 - 0.2; e.face = -1;
      if (e.x < STALL_FRONT + 60) e.x = STALL_FRONT + 60;
      for (const c of st.cust) if (c.state === 'walk' && Math.abs(c.x - e.x) < 14 && Math.abs(c.y - e.y) < 8) custLeave(c, true, '酒くさっ！帰る！');
      if (--e.cd <= 0 && e.x < W - 20) { e.cd = Math.round(rand(150, 220)); st.hazards.push({ kind: 'can', x: e.x - 10, y: p.inStall ? p.y : e.y, vx: -2.6, life: 200, dmg: 1 }); e.tossT = 24; kasuSay(e, 'うぃっ！カンパ〜イ！'); }
      if (e.t % 220 === 0) kasuSay(e);
      break;
    case 'thief': case 'nanpa': updateHelpKasu(e, moveTo); break;
    case 'kurema': // 大クレーマー：大声の衝撃波で屋台を揺らし、割り込み客を呼ぶ
      if (e.state === 'walk') { if (moveTo(STALL_FRONT + 130, p.y, spd)) { e.state = 'idle'; e.t = 0; } }
      else if (e.state === 'idle') {
        e.y += Math.sign(p.y - e.y) * Math.min(Math.abs(p.y - e.y), 0.4); e.face = p.x < e.x ? -1 : 1;
        if (e.t % 140 === 0) kasuSay(e);
        if (e.t > 60 && Math.random() < 0.018) { e.state = 'shout'; e.t = 0; e.aimY = e.y; }
        if (e.t % 480 === 240) spawnKasu('warikomi');
        if (!p.inStall && Math.abs(p.x - e.x) < 34 && Math.abs(p.y - e.y) < 12 && --e.cd <= 0) { e.cd = 70; hurtPlayer(e.x, 2); kasuSay(e, 'どきなさい！'); }
      } else if (e.state === 'shout') {
        if (e.t === 40) { st.hazards.push({ kind: 'shout', x: e.x - 20, y: e.aimY, vx: -3.4, life: 140, dmg: 1 }); SE.roar(); shake = 10; kasuSay(e, 'キーーーーッ！！'); }
        if (e.t > 60) { e.state = 'idle'; e.t = 0; }
      }
      break;
  }
  e.y = Math.max(LANE_TOP, Math.min(LANE_BOT, e.y));
}
// ---------- さりげない人助け（営業中に起きる小さな事件） ----------
function startHelp(h) {
  const c = newShopCustomer(h.id);
  if (!c) { h.at += 600; return; }
  h.state = 'active'; h.c = c; c.vip = true;
  SE.siren && SE.siren(); allyFx.ping[h.id] = 90; // 右上の顔の枠が赤く点滅
  if (h.id === 'jk') spawnKasu('nanpa', { helpId: 'jk', harass: c });
  else if (h.id === 'jiisan') spawnKasu('thief', { helpId: 'jiisan', harass: c });
  else { c.sleepy = true; spawnKasu('thief', { helpId: 'drunk', harass: c, sneaky: true }); }
}
function updateHelpKasu(e, moveTo) {
  const c = e.harass, K = KASU[e.kasu];
  if ((!c || !seated(c)) && e.state !== 'run' && e.state !== 'walk') e.state = 'run';
  if (e.state === 'walk') { if (c && seated(c) && moveTo(c.x + 18, SEAT_Y + 4, e.sneaky ? 0.6 : K.spd)) { e.state = 'act'; e.t = 0; kasuSay(e); } }
  else if (e.state === 'act') {
    if (c && c.state === 'eat') c.eatT++; // 絡まれていると食べ進まない
    if (e.kasu === 'nanpa') { if (e.t % 120 === 0) kasuSay(e); if (e.t > 60 * 7) { helpDone(st.helps.find((h) => h.id === e.helpId), false); e.state = 'run'; } }
    else if (e.t > 60 * 2.2) {
      e.state = 'run'; e.t = 0; kasuSay(e, 'いただき〜！');
      if (c) say(c, e.helpId === 'jiisan' ? 'わしの財布がぁ！' : '……むにゃ？', 'r');
      SE.wrong();
    }
  } else if (e.state === 'run') {
    e.x += e.kasu === 'thief' ? 2.2 : 1.6; e.face = 1;
    if (e.x > W + 30) { e.gone = true; const h = st.helps.find((h) => h.id === e.helpId); if (h && h.state === 'active') helpDone(h, false); }
  }
}
function helpDone(h, ok) {
  if (!h || h.state === 'done') return;
  h.state = 'done';
  const c = h.c;
  if (ok) {
    run.helped.push(h.id);
    // ハートがあふれて、その人の顔が右上の枠へ飛んでいく（＝仲間になった）
    if (c) { for (let i = 0; i < 10; i++) floaters.push({ icon: 'heart', x: c.x - st.camX + rand(-14, 14), y: c.y - 60 - rand(0, 20), life: 40 + i * 3, sc: 1 + (i % 2) }); allyFx.fly.push({ id: h.id, x: c.x - st.camX, y: c.y - 60, t: 0 }); }
    SE.success();
    const msg = { jk: 'あ、ありがとうございます…！', jiisan: 'わしの財布！……ふん、やるな小僧', drunk: '……ん？大将、なんかあった？' }[h.id];
    if (c) { if (c.state === 'wait') { c.state = 'eat'; c.eatT = 200; } }
    if (h.id === 'jiisan') { run.money += 50; floaters.push({ text: '+¥50', x: (c ? c.x : W / 2) - st.camX, y: 90, life: 80, col: 'y' }); }
  } else { run.helpFailed.push(h.id); allyFx.ping[h.id] = 0; }
  if (!ok && c) custLeave(c, false, { jk: '…（怖くて帰っちゃった）', jiisan: 'ぐぬぬ…', drunk: '……財布がない…' }[h.id]);
}
// ---------- 山なりの投げ：迷惑客に自動で狙いが付き、間のお客さんを飛び越える ----------
// 怒鳴ったり、しゃべったりして口が開いている瞬間に入ると「もがっ！」で一発撃退
function kasuMouth(e) {
  if (e.gone || e.state === 'stun' || e.kasu === 'thief') return false; // ひったくりはマスクで口が見えない
  if (e.state === 'yell') return e.t % 90 < 34;
  if (e.state === 'film') return e.t % 120 < 40;
  if (e.state === 'shout') return e.t < 44;
  if (e.kasu === 'drunk' && e.tossT > 0) return true;
  return e.sayT > 58;
}
function throwRangeX() { return st.p.inStall ? STALL_FRONT + THROW_RANGE : st.p.x + st.p.face * 230; }
// 狙う迷惑客：上下で選んだ列にいちばん近い、届く範囲の迷惑客
function shopLockTarget() {
  const p = st.p, maxX = throwRangeX();
  let best = null, bs = 1e9;
  for (const e of st.enemies) {
    if (!e.kasu || e.gone || e.state === 'launch') continue;
    if (p.inStall ? e.x > maxX : (e.x - p.x) * p.face < -10 || Math.abs(e.x - p.x) > 230) continue;
    const sc = Math.abs(e.y - p.y) * 3 + Math.abs(e.x - p.x) * 0.25 - (kasuMouth(e) ? 30 : 0);
    if (sc < bs) { bs = sc; best = e; }
  }
  return best;
}
function shopThrow(step, chargeLv) {
  const p = st.p, f = p.face, bonus = power(), wid = WEAPON_IDS[p.weapon || 0];
  const tgt = shopLockTarget();
  const heavy = step === 3 || chargeLv > 0;
  p.atkT = heavy ? 22 : 10; heavy ? SE.throw3() : SE.throw1();
  if (heavy) { if (chargeLv) st.chargeText = { text: chargeLv === 2 ? '超特大ちくわ、山なり投げ！' : '特大ちくわ、山なり投げ！', t: 70 }; }
  p.atkMax = p.atkT; p.heavyThrow = heavy;
  const n = 1;
  // おじさんの手から投げる（屋台の中なら、カウンターの上の手の高さから）
  const hx = p.inStall ? IN_X + 12 : p.x + f * 10, hz = p.inStall ? p.y - (COUNTER_Y - 36) : 56;
  for (let i = 0; i < n; i++) {
    const s = { kind: 'lob', ing: heavy ? 'big' : wid, x: hx, y: p.y, z: hz, x0: hx, y0: p.y, z0: hz, t: 0, delay: heavy ? 6 : 4, tgt, dmg: (heavy ? 3 * (chargeLv === 2 ? 2.4 : chargeLv ? 1.5 : 1) : 1) * bonus, charged: chargeLv || (heavy ? 1 : 0), big: heavy, scale: chargeLv === 2 ? 2 : heavy ? 1.4 : 1, life: 999, hit: new Set(), face: f, rot: 0 };
    if (!tgt) { s.tx = p.inStall ? Math.min(throwRangeX(), p.x + 160) : p.x + f * 160; s.ty = p.y; }
    st.shots.push(s);
  }
}
function updateLob(s) {
  const e = s.tgt && !s.tgt.gone ? s.tgt : null;
  if (e) { s.tx = e.x; s.ty = e.y + 0.1; s.tz = 46; } else { s.tz = s.tz ?? 0; }
  if (s.T === undefined) { const d = Math.abs(s.tx - s.x0); s.T = Math.round(Math.max(20, Math.min(46, d / 4.5))); s.H = 30 + d * 0.12; }
  s.t++;
  const u = Math.min(1, s.t / s.T);
  s.x = s.x0 + (s.tx - s.x0) * u; s.y = s.y0 + (s.ty - s.y0) * u; s.z = s.z0 + ((s.tz || 0) - s.z0) * u + 4 * s.H * u * (1 - u); s.rot += 0.35;
  if (u < 1) return;
  s.life = 0;
  if (!e) { for (let i = 0; i < 6; i++) particles.push({ x: s.x, y: s.y - 2, vx: rand(-1.5, 1.5), vy: rand(-2, -0.5), life: 14, col: 'Y', world: true }); SE.plop(); return; }
  if (kasuMouth(e)) { // 口に入った！
    e.flash = 8; hitstop = Math.max(hitstop, 6); shake = 10; SE.success();
    floaters.push({ text: 'もがっ！！', x: e.x - st.camX, y: e.y - 74, life: 70, col: 'o' });
    for (let i = 0; i < 14; i++) particles.push({ x: e.x, y: e.y - 50, vx: rand(-2.5, 2.5), vy: rand(-3, 0), life: 22, col: pick(['w', 'y', 'o']), world: true });
    if (e.big) { e.hp -= s.dmg / power() * 3; if (e.hp <= 0) kasuFlee(e, true); else { e.state = 'stun'; e.t = 0; kasuSay(e, pick(['あっつ！あっつい！！', 'んぐっ…！おいしい…じゃなくて！'])); } }
    else { kasuFlee(e, true); kasuSay(e, pick(['もがもがっ！？', 'あふっ、あっふい！', '…うまい。帰ります', 'はふっ…！'])); }
    st.mouthKO = (st.mouthKO || 0) + 1;
    return;
  }
  kasuHit(e, s);
}
function shopTick() {
  const f = shopFrac();
  st.lockT = st.inv ? null : shopLockTarget();
  if (st.inv) { invasionTick(); return; }
  if (st.downT > 0) st.downT--;
  updateAway();
  if (--st.nextCust <= 0) { newShopCustomer(); st.nextCust = Math.round(rand(200, 320) / repMul()); }
  updateCustomers();
  if (--st.nextKasu <= 0 && !st.enemies.some((e) => e.big && !e.gone)) {
    const pool = ['donari', 'warikomi', 'donari'];
    if (f > 0.15) pool.push('satsuei');
    if (f > 0.3) pool.push('drunk');
    if (f > 0.42) pool.push('isuwari');
    if (st.enemies.filter((e) => !e.gone).length < 2 + Math.floor(f * 4)) spawnKasu(pick(pool));
    st.nextKasu = Math.round(rand(6, 10) * 60 * (1 - f * 0.5));
  }
  for (const h of st.helps) if (h.state === 'wait' && elapsed() >= h.at) startHelp(h);
  if (!st.bossDone && !st.enemies.some((e) => e.big) && elapsed() >= st.bossAt) spawnKasu('kurema');
  st.enemies = st.enemies.filter((e) => !(e.gone && (e.x > W + 40 || e.x < -40)));
  if (elapsed() >= run.shopEnd) startInvasionInShop();
}
function shopPlayerDown() {
  const p = st.p;
  p.hp = p.maxHp; p.inv = 120; st.downT = 150; p.hurtT = 150; addRep(-0.5, p.x, p.y);
}
function startInvasionInShop() {
  st.inv = { t: 0, ufoY: -110 };
  SE.siren(); resetInputs();
  for (const c of st.cust) { c.state = 'leave'; c.angry = false; }
  for (const e of st.enemies) if (!e.gone) { e.gone = true; e.state = 'flee'; kasuSay(e, pick(['ひぃっ！', 'な、なんだ！？', 'これは撮れ高！…いや逃げる！'])); }
  const r = Math.round(st.rep);
  showToast('本日の売上 ¥' + st.sales + '　評判 ' + '★'.repeat(r) + '☆'.repeat(5 - r), 2600);
}
function invasionTick() {
  const v = st.inv; v.t++;
  if (v.t < 170) v.ufoY += (2 - v.ufoY) * 0.03;
  if (v.t === 80) showToast('な、なんだあれは！？', 1500);
  if (v.t === 170) { showToast('宇宙人だー！！', 1500); shake = 30; noise(0.6, 0.12); }
  if (v.t > 170 && v.t % 12 === 0 && v.t < 260) for (let i = 0; i < 8; i++) particles.push({ x: W / 2 + rand(-40, 40), y: v.ufoY + 120, vx: rand(-1.5, 1.5), vy: Math.random() * 3, life: 30, col: 'G', world: true });
  if (v.t === 270) showToast('うちのおでんは渡さねえ！', 1600);
  if (v.t === 340) $('fade').style.opacity = 1;
  if (v.t === 380) { startStage(); $('fade').style.opacity = 0; }
}
// ---------- 営業の描画 ----------
// おじさん（頭のてっぺんの位置で置く。絵は上に5ドットの余白がある）
function drawOji(pose, cx, top, flip) { const s = SPR['oji_' + pose] || SPR.oji_stand; drawImg(s, cx - s.w / 2, top - 5, flip); }
const COUNTER_Y = STALL_TOP + Math.round(148 * STALL_SC);   // カウンターの天板
const STALL_FRONT_BOTTOM = STALL_TOP + Math.round(176 * STALL_SC);
function drawShopStall() {
  const sp = SPR.stallMid, p = st.p, cam = st.camX;
  drawImg(sp.back, STALL_L - cam, STALL_TOP);
  // 屋台の中のおじさん：ふだんは正面を向いて鍋の番。投げるときだけ横を向く
  if (p.inStall && !(p.inv > 0 && frame % 4 < 2)) {
    const side = p.hurtT > 0 || p.atkT > 0 || p.pose === 'fin';
    const headTop = COUNTER_Y - 31 - (p.atkT > 0 ? 2 : 0);
    ctx.save(); ctx.beginPath(); ctx.rect(STALL_L - cam, 0, STALL_W, STALL_FRONT_BOTTOM); ctx.clip();
    if (side) {
      drawOji(p.hurtT > 0 ? 'hurt' : p.pose.startsWith('throw') || p.pose === 'fin' ? p.pose : 'throw1', IN_X - cam, headTop);
      if (p.pose === 'throw1') drawIngShot(WEAPON_IDS[p.weapon || 0], IN_X - 7 - cam, headTop + 2, 1, -0.4); // 振りかぶった手に、おでんの具
    }
    else {
      const worry = st.awayT > 0 || st.enemies.some((e) => !e.gone && (e.state === 'sit' || e.state === 'yell' || e.state === 'film'));
      const serving = st.serveCd > 10;
      const key = serving ? 'serve' : worry && frame % 120 < 60 ? 'worry' : 'cook' + (Math.floor(frame / 24) % 2);
      const b = SPR.ch['oji:front_' + key];
      drawImg(b, IN_X - b.w / 2 - cam, headTop - 1);
    }
    ctx.restore();
    if (p.pose === 'fin') ctx.drawImage(SPR.bigChikuwa.img, Math.round(IN_X - 20 - cam), Math.round(headTop - 18));
  }
  drawShopPot(cam);
  drawImg(sp.front, STALL_L - cam, STALL_TOP);
  // カウンターの上：座っているお客さんのお皿と飲み物
  for (const c of st.cust) if (seated(c)) {
    if (c.state === 'eat') drawImg(SPR.dish, c.x + 5 - cam, COUNTER_Y - 4);
    if (c.id === 'salary' || c.id === 'drunk') drawImg(SPR.beer, c.x - 13 - cam, COUNTER_Y - 10);
    else if (c.state === 'eat' || c.t > 60) drawImg(SPR.cup, c.x - 11 - cam, COUNTER_Y - 4);
  }
  for (const x of SEATS) drawImg(SPR.stool, x - 8 - cam, SEAT_Y + 2 - SEAT_UP);
  // 左の出入り口ののれん（出入りするとき、ぱさっと揺れる）
  const nx = STALL_L + 1 - cam, ny = COUNTER_Y - 8, nt = st.norenT || 0;
  if (nt > 0) st.norenT--;
  for (let i = 0; i < 3; i++) {
    const sw = nt > 0 ? Math.round(Math.sin((30 - nt) / 3 + i) * (nt / 30) * 7) : 0;
    ctx.fillStyle = '#20308c'; ctx.beginPath(); ctx.moveTo(nx + i * 5, ny); ctx.lineTo(nx + i * 5 + 5, ny); ctx.lineTo(nx + i * 5 + 5 - sw, ny + 34); ctx.lineTo(nx + i * 5 - sw, ny + 34); ctx.fill();
    ctx.fillStyle = '#fcfcfc'; ctx.fillRect(Math.round(nx + i * 5 + 1 - sw / 2), ny + 14, 3, 3);
  }
  ctx.fillStyle = '#503000'; ctx.fillRect(nx - 1, ny - 2, 17, 2);
  if (nt > 10) text('ぱさっ', nx + 14, ny - 4 - (30 - nt) / 2, 9, 'w');
}
// おでんの角鍋（カウンターの奥。具が顔を出して、湯気が立つ）
function drawShopPot(cam) {
  const x = Math.round(54 - cam), y = COUNTER_Y - 7;
  ctx.fillStyle = '#e8c070'; ctx.fillRect(x + 3, y - 3, 4, 3); ctx.fillStyle = '#f4f2e8'; ctx.fillRect(x + 9, y - 2, 4, 2);
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(x + 15, y - 4, 3, 4); ctx.fillStyle = '#c89a5a'; ctx.fillRect(x + 21, y - 6, 1, 6); ctx.fillStyle = '#e8d8a0'; ctx.fillRect(x + 19, y - 3, 5, 3);
  ctx.fillStyle = '#d8dcdc'; ctx.fillRect(x, y, 30, 1); ctx.fillStyle = '#a8acae'; ctx.fillRect(x, y + 1, 30, 6); ctx.fillStyle = '#7a7e82'; ctx.fillRect(x, y + 6, 30, 1); ctx.fillRect(x + 10, y + 1, 1, 5); ctx.fillRect(x + 20, y + 1, 1, 5);
  for (let i = 0; i < 3; i++) { const t = (frame + i * 23) % 60; ctx.fillStyle = 'rgba(255,255,255,' + (0.45 * (1 - t / 60)).toFixed(2) + ')'; ctx.fillRect(x + 5 + i * 9 + Math.round(Math.sin((frame + i * 20) / 9) * 2), y - 4 - Math.round(t / 3), 2, 3); }
}
// 座っているお客さん（後ろ姿）のポーズ
function seatPose(c) {
  if (c.talkT > 0) return c.mood || 'look';
  if (c.sleepy) return 'sleep';
  if (c.state === 'eat') { const k = (c.t + c.seat) % 96; return k < 22 ? 'eat' : k > 70 && (c.id === 'salary' || c.id === 'drunk') ? 'drink' : 'rest'; }
  if (c.state === 'wait') { if (c.patience < 0.35) return (c.t % 90 < 45) ? 'lookAngry' : 'rest'; return (c.t + c.seat * 3) % 300 < 40 ? 'look' : 'rest'; }
  return 'rest';
}
function chSpr(id, pose) { return SPR.ch[id + ':' + pose] || SPR.ch[id + ':stand']; }
function drawCustomer(c) {
  if (c.talkT > 0) c.talkT--;
  if (c.hitCd > 0 && frame % 4 < 2) return;
  if (seated(c)) {
    const spr = chSpr(c.id, 'seat_' + seatPose(c));
    const x = c.x - spr.w / 2 - st.camX, y = SEAT_Y + 2 - spr.h;
    drawImg(spr, x, y);
    const top = y + spr.h - SEAT_UP - 34;
    if (c.vip) drawSOS(c, c.x - st.camX, top - 16);
    if (c.state === 'wait') { ctx.fillStyle = P.d; ctx.fillRect(Math.round(c.x - 9 - st.camX), Math.round(top - 6), 18, 3); ctx.fillStyle = c.patience > 0.35 ? P.g : P.r; ctx.fillRect(Math.round(c.x - 9 - st.camX), Math.round(top - 6), Math.round(18 * Math.max(0, c.patience)), 3); }
    else if (c.sleepy && frame % 60 < 40) text('Zz', c.x + 10 - st.camX, top + 2, 8, 'w');
    return;
  }
  const moving = c.state === 'walk' || c.state === 'leave';
  const spr = c.state === 'fly' ? chSpr(c.id, 'fly') : chSpr(c.id, moving ? 'walk' + (Math.floor(c.t / (c.angry ? 5 : 7)) % 4) : 'stand');
  const x = c.x - spr.w / 2 - st.camX, y = c.y - spr.h + 1 - (c.z || 0);
  if (c.vip) drawSOS(c, c.x - st.camX, y - 14);
  if (c.state === 'fly') { ctx.save(); ctx.translate(Math.round(x + spr.w / 2), Math.round(y + spr.h / 2)); ctx.rotate(c.t * 0.3); ctx.drawImage(spr.img, -spr.w / 2, -spr.h / 2); ctx.restore(); return; }
  drawImg(spr, x, y, c.state !== 'leave');
}
// 迷惑客のポーズ
function kasuPose(e) {
  const id = e.kasu, t = e.t, wf = (r) => 'walk' + (Math.floor(t / r) % 4), rf = (r) => 'run' + (Math.floor(t / r) % 4);
  switch (e.state) {
    case 'launch': return [id, 'fly'];
    case 'stun': return [id, 'stun'];
    case 'yell': return [id, 'yell' + (Math.floor(t / 14) % 2)];
    case 'film': return [id, 'film' + (Math.floor(t / 40) % 2)];
    case 'act': return [id, id === 'nanpa' ? 'lean' : 'reach'];
    case 'idle': return [id, 'point'];
    case 'shout': return [id, 'shout'];
    case 'run': return id === 'thief' ? ['thief_bag', rf(4)] : [id, rf(5)];
    case 'flee': return SPR.ch[id + ':run0'] ? [id, rf(5)] : [id, wf(5)];
    default:
      if (id === 'drunk') return [id, e.tossT > 0 ? 'toss' : 'drunk' + (Math.floor(t / 30) % 2)];
      if (id === 'thief' && e.sneaky) return [id, 'sneak' + (Math.floor(t / 12) % 2)];
      return [id, wf(id === 'isuwari' || id === 'kurema' ? 10 : 7)];
  }
}
function drawKasu(e) {
  if (e.flash && frame % 2) return;
  if (e.tossT > 0) e.tossT--;
  const id = e.kasu;
  if (e.state === 'sit') {
    const spr = chSpr(id, 'seat_' + (e.sayT > 0 ? 'lookAngry' : 'rest'));
    const x = e.x - spr.w / 2 - st.camX, y = SEAT_Y + 2 - spr.h;
    drawImg(spr, x, y); drawKasuOver(e, e.x - st.camX, y + spr.h - SEAT_UP - 36); return;
  }
  const [cid, pose] = kasuPose(e), spr = chSpr(cid, pose);
  const x = e.x - spr.w / 2 - st.camX, y = e.y - spr.h + 1 - (e.z || 0), head = y + spr.h - (e.big ? 88 : 62);
  if (e.helpId && e.state !== 'launch') { const h = st.helps && st.helps.find((h) => h.id === e.helpId); if (h && h.state === 'active') { const r = 14 + Math.sin(frame / 4) * 2; ctx.strokeStyle = frame % 16 < 8 ? '#ff3030' : '#ffd040'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(e.x - st.camX, e.y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke(); } }
  if (e.state === 'launch') { ctx.save(); ctx.translate(Math.round(x + spr.w / 2), Math.round(y + spr.h / 2)); ctx.rotate(e.rot); ctx.drawImage(spr.img, -spr.w / 2, -spr.h / 2); ctx.restore(); if (e.sayT > 0) drawKasuOver(e, e.x - st.camX, head); return; }
  drawImg(spr, x, y, e.face < 0);
  drawKasuOver(e, e.x - st.camX, head);
}
function drawKasuOver(e, fx0, y) {
  const fx = Math.round(fx0);
  // 狙い（屋台から自動で狙いが付く）。口が開いた瞬間は「今！」
  if (st.shopMode && !e.gone && st.lockT === e) {
    const open = kasuMouth(e), r = open ? 9 + Math.sin(frame / 3) * 2 : 8, cy = Math.round(y + 8);
    ctx.strokeStyle = open ? P.y : 'rgba(255,80,80,.9)'; ctx.lineWidth = open ? 2 : 1;
    ctx.beginPath(); ctx.arc(fx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle; ctx.fillRect(fx - r - 3, cy, 4, 1); ctx.fillRect(fx + r, cy, 4, 1); ctx.fillRect(fx, cy - r - 3, 1, 4); ctx.fillRect(fx, cy + r, 1, 4);
    if (open && frame % 16 < 11) text('今！口に！', fx, cy - r - 9, 8, 'y');
  } else if (st.shopMode && !e.gone && kasuMouth(e) && frame % 20 < 10) text('あー', fx + 10, Math.round(y + 2), 7, 'w');
  if (!e.gone) { // 迷惑客の印（頭の上で揺れる怒りマーク）
    const ax = fx + 2, ay = Math.round(y - 8 + Math.sin(frame / 8) * 1.5);
    ctx.fillStyle = P.w; ctx.fillRect(ax - 1, ay - 1, 11, 11);
    ctx.fillStyle = P.r; ctx.fillRect(ax + 1, ay + 1, 3, 3); ctx.fillRect(ax + 5, ay + 1, 3, 3); ctx.fillRect(ax + 1, ay + 5, 3, 3); ctx.fillRect(ax + 5, ay + 5, 3, 3);
  }
  if (e.kasu === 'satsuei' && !e.gone) {
    if (e.state === 'film') { ctx.fillStyle = P.d; ctx.fillRect(fx - 14, Math.round(y - 16), 28, 4); ctx.fillStyle = P.r; ctx.fillRect(fx - 14, Math.round(y - 16), Math.round(28 * e.film), 4); text('● LIVE', fx, Math.round(y - 22), 7, 'r'); }
  }
  if (e.big && !e.gone) { ctx.fillStyle = P.d; ctx.fillRect(fx - 20, Math.round(y - 10), 40, 4); ctx.fillStyle = P.p; ctx.fillRect(fx - 20, Math.round(y - 10), Math.round(40 * Math.max(0, e.hp) / e.maxHp), 4); }
  if (e.state === 'shout' && e.t < 40 && frame % 6 < 3) { ctx.fillStyle = 'rgba(255,60,60,.5)'; ctx.fillRect(0, Math.round(e.aimY - 34), fx, 3); }
  if (e.sayT > 0 && e.line) {
    ctx.font = 'bold 9px "Hiragino Sans","Noto Sans JP",sans-serif';
    const tw = ctx.measureText(e.line).width + 8, bx = Math.max(2, Math.min(W - tw - 2, fx - tw / 2)), by = Math.max(2, Math.round(y - (e.big ? 30 : 24)));
    ctx.fillStyle = P.w; ctx.fillRect(Math.round(bx), by, Math.round(tw), 13); ctx.fillStyle = P.k; ctx.fillRect(Math.round(bx), by + 12, Math.round(tw), 1);
    text(e.line, bx + tw / 2, by + 6, 9, e.gone ? 'k' : 'R', 'center', false);
  }
}

// ---------- 人助けイベント ----------
const HELP_EVENTS = [
  { id: 'jk', who: 'jk',
    lines: ['あ、あの…すみません。', '財布、家に忘れちゃって…。', 'でも部活帰りでお腹ペコペコで…。ツケって、だめですか？'],
    choices: [
      { label: 'いいよ、食べていきな', help: true, cost: 'item', after: ['ほ、ほんとですか！？', '……おいしい！あったまる〜。', 'ありがとうございます。これ、お礼です！'], reward: '手作りのお守りをもらった', money: 0 },
      { label: 'ごめんね、うちは現金だけなんだ', help: false, after: ['…そうですよね。失礼しました。'] },
    ],
    assist: { name: '魔法少女', lines: ['おじさん！しっかりして！', 'あのとき助けてくれたお礼です！', '――変身！！'], power: 'beam' } },
  { id: 'drunk', who: 'drunk',
    lines: ['うぃ〜…大将ぉ…もう一杯…。', '…あれ、終電ってどっちだっけ…。', '（カウンターに突っ伏して寝てしまった）'],
    choices: [
      { label: '駅まで送ってやるか', help: true, cost: 'away', after: ['（おじさんは屋台を空けて、駅まで肩を貸した）', 'すまないねえ大将…これ、名刺…。'], reward: 'くしゃくしゃの名刺をもらった', money: 10 },
      { label: 'お客さん、起きて起きて！', help: false, after: ['…ん？ああ…帰る帰る…。', '（ふらふらと帰っていった）'] },
    ],
    assist: { name: 'あのサラリーマン', lines: ['大将ぉ！あのときは世話になった！', '実は俺、防衛省の者でね…。', '名刺手裏剣、くらえっ！'], power: 'cards' } },
  { id: 'jiisan', who: 'jiisan',
    lines: ['ふん、ここが噂の屋台か。', '……むっ！この大根、硬いのう！', '作り直せ。わしは柔らかいのしか食わん。'],
    choices: [
      { label: 'すみません、作り直します', help: true, cost: 'item2', after: ['……ふむ。まあ、悪くない。', '小僧、これは駄賃じゃ。'], reward: 'ポチ袋をもらった（中身は50円）', money: 50 },
      { label: 'うちはこれが自慢なんで', help: false, after: ['ふん！二度と来んわい！'] },
    ],
    assist: { name: '金持ちじいさん', lines: ['小僧！まだくたばるでないぞ！', 'わしの私設ヘリ部隊じゃ！', '撃てぇーい！！'], power: 'heli' } },
];
// 会話ウィンドウ（どの場面でも使う）
let dialog = null;
function openDialog(name, lines, choices, onEnd) {
  dialog = { lines, i: 0, choices, onEnd };
  if (shop) shop.dialog = dialog;
  $('dialog').classList.add('show'); $('dlgName').textContent = name; showLine();
}
function showLine() {
  const d = dialog, lastLine = d.i === d.lines.length - 1;
  $('dlgText').textContent = d.lines[d.i]; SE.talk();
  const box = $('dlgChoices'); box.innerHTML = '';
  $('dlgNext').style.display = lastLine && d.choices ? 'none' : 'block';
  if (lastLine && d.choices) d.choices.forEach((ch, k) => {
    const b = document.createElement('button'); b.textContent = ch.label; if (k) b.className = 'alt';
    b.onclick = (ev) => { ev.stopPropagation(); closeDialog(); ch.onPick && ch.onPick(); };
    box.appendChild(b);
  });
}
function dialogNext() {
  const d = dialog; if (!d) return;
  if (d.i < d.lines.length - 1) { d.i++; showLine(); return; }
  if (d.choices) return;
  const end = d.onEnd; closeDialog(); end && end();
}
function closeDialog() { dialog = null; if (shop) shop.dialog = null; $('dialog').classList.remove('show'); }

// =====================================================================
// 屋台（拠点）：合成と進化
// =====================================================================
let synthSel = [];
let debugAnswers = false; // デバッグ：合成の答えを表示
function enterBase() {
  setPhase('base'); closePanels(); resetInputs();
  shop.ojiPose = 'idle'; shop.seats = []; shop.event = null;
  // 避難していた常連から噂を聞く
  rollMerchant(); rollSortie();
  if (run.stages > 0) { const src = pick(['salary', 'obachan', 'student']); makeRumor(src); } // 噂は噂メモにだけ残す（画面には出さない）
  openBaseMenu();
}
function closePanels() { for (const id of ['basePanel', 'synthPanel', 'rumorPanel', 'merchantPanel', 'sortiePanel']) $(id).classList.remove('show'); }
function bpHtml(bp) {
  if (!bp && run.bpKnown < BLUEPRINTS.length) {
    const left = Math.max(0, bpTime(run.bpKnown) - elapsed());
    return '<div class="bp">次の設計図はまだない。<br>宇宙人の親玉が持っているらしい' + (left > 0 ? '（あと約' + Math.ceil(left / 60000) + '分で持ってきそう）' : '（今なら倒せば手に入る！）') + '<br><small>それまでは、作った部品を同じ組み合わせで強化できる（最大Lv3）</small></div>';
  }
  if (!bp) return '<div class="bp">設計図はすべて完成！<br><small>作った部品を同じ組み合わせで強化できる（最大Lv3）</small></div>';
  return '<div class="bp">次の設計図：<b>' + bp.name + '</b><br>必要な性質：<b>' + bp.need.join('</b> ＋ <b>') + '</b><br><small>' + bp.desc + '</small></div>';
}
function openBaseMenu() {
  closePanels(); $('basePanel').classList.add('show');
  const lv = run.built.length;
  $('baseInfo').innerHTML = '屋台の進化：' + (lv ? run.built.map((id) => BLUEPRINTS.find((b) => b.id === id).name + 'Lv' + partLv(id)).join('・') : 'まだただの屋台') + (run.kaiju && !run.kaijuDead ? '<br><b style="color:#f87878">怪獣が暴れている！（残り体力 ' + Math.ceil(100 * run.kaiju.hp / run.kaiju.maxHp) + '%）</b>' : '') + '<br>所持金 ¥' + run.money + '　Lv' + run.lv + '（次まで経験値 ' + (needExp(run.lv) - run.exp) + '）　体力は全回復した';
  $('baseBp').innerHTML = bpHtml(nextBlueprint()) + (debugAnswers && nextBlueprint() ? '<div class="bp" style="border-color:#3cbcfc">【答え】' + nextBlueprint().need.map((p) => p + '＝' + Object.keys(MATS).filter((k) => run.props[k] === p).map((k) => MATS[k].name).join('・')).join('　') + '</div>' : '');
  const mats = Object.keys(run.mats).filter((k) => run.mats[k] > 0).map((k) => MATS[k].name + '×' + run.mats[k]);
  $('baseMats').textContent = '素材：' + (mats.length ? mats.join('、') : 'なし（宇宙人を倒すと手に入る）');
}
function openSynth() {
  closePanels(); $('synthPanel').classList.add('show'); synthSel = [];
  $('synthBp').innerHTML = bpHtml(nextBlueprint()) + (debugAnswers && nextBlueprint() ? '<div class="bp" style="border-color:#3cbcfc">【答え】青い枠の素材どうし</div>' : '');
  renderMatList();
}
function renderMatList() {
  const box = $('matList'); box.innerHTML = '';
  for (const k of Object.keys(MATS)) {
    const have = MATS[k].oden ? Infinity : (run.mats[k] || 0);
    if (!MATS[k].oden && have <= 0) continue;
    const b = document.createElement('button');
    const cnt = synthSel.filter((x) => x === k).length;
    b.className = 'mat' + (cnt === 1 ? ' sel1' : cnt === 2 ? ' sel2' : '');
    const bpN = nextBlueprint();
    const prop = (run.known[k] || debugAnswers) ? '性質：' + run.props[k] + (debugAnswers && !run.known[k] ? '（答え）' : '') : '性質：？';
    if (debugAnswers && bpN && bpN.need.includes(run.props[k])) b.style.outline = '3px solid #3cbcfc';
    b.innerHTML = MATS[k].name + (MATS[k].oden ? '（¥100）' : '×' + have) + '<br><small>' + prop + '</small>';
    b.onclick = () => {
      const c = synthSel.filter((x) => x === k).length;
      if (synthSel.length < 2 && c < Math.min(2, have)) synthSel.push(k);
      else if (c > 0) synthSel.splice(synthSel.indexOf(k), 1);
      else { synthSel.shift(); synthSel.push(k); }
      renderMatList();
    };
    box.appendChild(b);
  }
  const cost = synthSel.filter((k) => MATS[k].oden).length * 100;
  $('synthSel').textContent = '選択：' + (synthSel.length ? synthSel.map((k) => MATS[k].name).join(' ＋ ') : 'なし') + (cost ? '（¥' + cost + '）' : '');
  $('doSynth').disabled = synthSel.length !== 2 || cost > run.money;
}
const UPGRADE_BASE = [0, 3, 5]; // Lv1→2 は各3個、Lv2→3 は各5個（長い移動ほど多く必要）
const upgradeNeed = (lv) => UPGRADE_BASE[lv] * Math.max(1, Math.min(5, Math.round(run.expectedStages / 15)));
function doSynth() {
  if (synthSel.length !== 2) return;
  const [a, b] = synthSel;
  const pa = run.props[a], pb = run.props[b];
  const match = (bp) => (bp.need[0] === pa && bp.need[1] === pb) || (bp.need[0] === pb && bp.need[1] === pa);
  // 作った部品と同じ組み合わせなら強化
  const up = BLUEPRINTS.find((bp) => isBuilt(bp.id) && match(bp));
  if (up) {
    const lv = partLv(up.id);
    if (lv >= 3) { closePanels(); openDialog('おじさん', ['「' + up.name + '」はもう最大まで強化してある。'], null, openSynth); return; }
    const n = upgradeNeed(lv), need = {};
    for (const k of synthSel) need[k] = (need[k] || 0) + n;
    const short = Object.keys(need).filter((k) => !MATS[k].oden && (run.mats[k] || 0) < need[k]);
    const yen = Object.keys(need).filter((k) => MATS[k].oden).reduce((t, k) => t + need[k] * 100, 0);
    if (short.length || yen > run.money) {
      closePanels();
      openDialog('おじさん', ['この組み合わせは「' + up.name + '」の強化に使えそうだ。', 'でも強化には、' + Object.keys(need).map((k) => MATS[k].name + 'が' + need[k] + '個').join('、') + '必要だ。'], null, openSynth);
      return;
    }
    for (const k in need) { if (MATS[k].oden) run.money -= need[k] * 100; else run.mats[k] -= need[k]; }
    run.partLv[up.id] = lv + 1; synthSel = []; SE.success(); shake = 14;
    closePanels();
    openDialog('おじさん', ['よし、「' + up.name + '」が Lv' + (lv + 1) + ' になった！', '屋台がまた少し強くなったぞ。'], null, openBaseMenu);
    return;
  }
  for (const k of synthSel) { if (MATS[k].oden) run.money -= 100; else run.mats[k]--; }
  const hit = knownBlueprints().find((bp) => !isBuilt(bp.id) && match(bp));
  synthSel = [];
  if (hit) {
    buildPart(hit.id); run.known[a] = true; run.known[b] = true; SE.success(); shake = 20;
    for (let i = 0; i < 40; i++) particles.push({ x: STALL_X + 150 + rand(-120, 120), y: rand(40, 180), vx: rand(-2, 2), vy: rand(-3, 0), life: 50, col: pick(['y', 'w', 'o']) });
    closePanels();
    openDialog('おじさん', ['よし……できた！「' + hit.name + '」だ！', hit.desc + '。', '屋台が強くなったぞ！'], null, openBaseMenu);
  } else {
    run.fails++; SE.fail();
    const name = pick(FAIL_ITEMS);
    let msg = '……「' + name + '」ができた。使い道はなさそうだ。';
    if (Math.random() < 0.2 && run.dmgBonus < 2) { run.dmgBonus++; msg = '……「' + name + '」ができた。なぜか投げる力が強くなった気がする！'; }
    closePanels();
    openDialog('おじさん', ['うーん、失敗だ。', msg], null, openSynth);
  }
}
function openRumors() {
  closePanels(); $('rumorPanel').classList.add('show');
  $('rumorList').innerHTML = run.rumors.length ? run.rumors.map((r) => '<div class="rumor"><b>' + SOURCE_NAME[r.source] + '</b>「' + r.line + '」' + (debugAnswers ? (r.truth ? ' <span style="color:#58d854">○本当</span>' : ' <span style="color:#f87878">×ウソ（' + MATS[r.mat].name + 'は' + run.props[r.mat] + '）</span>') : '') + '</div>').join('') : '<div class="rumor">まだ何も聞いていない。お客さんや街の人の話をよく聞こう。</div>';
}

// =====================================================================
// 街での戦い（奥行きのある横スクロール）
// =====================================================================
const LANE_TOP = 150, LANE_BOT = 208;
let st = null;
// 世界の危なさ：時間とともに上がり、おじさんのレベルにも少しついてくる（強くなっても楽になりすぎない）
const diff = () => (1 + frac() * 1.3) * (1 + 0.04 * ((run ? run.lv : 1) - 1));
const dmgUp = () => Math.floor(run.lv / 9); // 敵の攻撃もレベル9ごとに1ずつ痛くなる

function playerStats() {
  const cart = isBuilt('tire');
  return {
    cart, maxHp: (cart ? 8 : 6) + 2 * Math.max(0, partLv('tire') - 1) + (isBuilt('armor') ? 3 + partLv('armor') : 0) + Math.floor((run.lv - 1) / 2),
    speed: (cart ? 1.7 : 1.9) * (isBuilt('engine') ? 1.3 + 0.1 * partLv('engine') : 1), armor: isBuilt('armor') ? 0.25 + 0.1 * partLv('armor') : 0,
    dash: isBuilt('engine'), hover: isBuilt('wing'), missile: isBuilt('missile'),
  };
}
function newPlayer() {
  const ps = playerStats();
  return { x: 140, y: 182, z: 0, vz: 0, face: 1, hp: ps.maxHp, maxHp: ps.maxHp, inv: 0, atkT: 0, step: 0, window: 0, buffered: false, pose: 'stand', walkT: 0, hurtT: 0, dashT: 0, ps, weapon: (st && st.p && st.p.weapon) || 0 };
}
// 出撃先（拠点に戻るたびに2〜3か所から選ぶ）
const SORTIES = {
  shoten: { name: '商店街', desc: 'ふつうの戦い' },
  eki: { name: '駅前ロータリー', desc: '敵が多いが、素材がよく落ちる', extra: 2, dropMul: 1.7, tint: 'rgba(255,120,30,.16)' },
  roji: { name: '裏路地', desc: '親玉が強いが、お金と経験値が多い', bossMul: 1.5, moneyMul: 2, expMul: 1.3, tint: 'rgba(20,0,70,.38)' },
  space: { name: '大空', desc: '雲の上で空中母艦を叩く。経験値が多い', space: true, expMul: 1.3 },
  city: { name: '街へ出る', desc: '街じゅうを自由に歩いて、宇宙人に占拠された場所を取り戻す' },
};
function rollSortie() {
  run.sortieOpts = ['city'].concat(isBuilt('wing') ? ['space'] : []);
}
function openSortie() {
  closePanels(); $('sortiePanel').classList.add('show');
  const box = $('sortieList'); box.innerHTML = '';
  const add = (label, sub, fn, danger) => { const b = document.createElement('button'); b.className = 'mat' + (danger ? ' danger' : ''); b.innerHTML = label + '<br><small>' + sub + '</small>'; b.onclick = fn; box.appendChild(b); };
  if (run.kaiju && !run.kaijuDead) add('怪獣に挑む', '残り体力 ' + Math.ceil(100 * run.kaiju.hp / run.kaiju.maxHp) + '%。着陸までに倒せ！', () => goSortie(null, true), true);
  for (const id of run.sortieOpts) add(SORTIES[id].name, SORTIES[id].desc, () => goSortie(id, false));
}
function goSortie(id, kaiju) { closePanels(); $('fade').style.opacity = 1; setTimeout(() => { startStage(kaiju, id); $('fade').style.opacity = 0; }, 400); }
function curMod() { return (st && st.mod) || SORTIES.shoten; }
const BOSS_NAMES = { brute: '宇宙人の親玉', guard: '盾の親玉', gunner: '光線銃の親玉' };
function startStage(kaiju, modId) {
  if (kaiju && isBuilt('wing')) { startKaijuAir(); return; } // 空を飛べるなら空中戦
  const mod = SORTIES[modId || 'shoten'];
  if (!kaiju && mod.space) { startSpace(mod); return; }
  if (!kaiju) { startCity(); return; } // 地上は街じゅうを自由に歩く
  setPhase('street'); closePanels(); resetInputs();
  const bossPool = ['brute'].concat(run.stages >= 2 ? ['guard'] : [], run.stages >= 3 ? ['gunner'] : []);
  st = { p: newPlayer(), mod, fx: [], walls: [], enemies: [], shots: [], drops: [], camX: 0, zones: [], zone: 0, wave: -1, locked: true, camLock: 0, spawnQ: [], combo: 0, comboT: 0, goT: 0, cleared: false, finText: 0, kaiju: null, helpers: [], hazards: [], mats0: { ...run.mats }, bossType: pick(bossPool) };
  st.zones = kaiju ? [{ x: 0, waves: [] }] : [{ x: 0, waves: [waveFor(0)] }, { x: 520, waves: [waveFor(1), ['boss', 'g']] }];
  $('btnAttack').textContent = (isBuilt('tire') && isBuilt('wing')) ? '撃つ' : '投げる';
  if (kaiju) startKaiju();
  else { startZone(0); showToast(mod.name + '：' + (playerStats().cart ? (playerStats().hover ? '空飛ぶ屋台、出撃！' : '屋台で出撃だ！') : 'おでんの具で追い払え！'), 1500); }
}
// 敵の組み合わせは毎回ランダム。進むほど種類が増える
function waveFor(i) {
  const n = run.stages === 0 ? 3 - i : 3 + Math.min(4, Math.floor(diff() * 1.2 + i * 0.7)) + (curMod().extra || 0); // 最初の出撃は少なめ
  const s = run.stages, pool = ['g', 'g', 'g'];
  if (s >= 1) pool.push('bomb', 'shield');
  if (s >= 2) pool.push('gun');
  if (s >= 3) pool.push('rush');
  if (frac() > 0.25) pool.push('shield', 'gun', 'rush', 'bomb');
  return Array.from({ length: n }, () => pick(pool));
}
function startZone(i) { st.zone = i; st.wave = -1; st.locked = true; st.camLock = st.zones[i].x; nextWave(); }
function nextWave() {
  if (st.kaiju) return;
  st.wave++;
  const z = st.zones[st.zone];
  if (st.wave >= z.waves.length) {
    st.locked = false;
    if (st.zone === st.zones.length - 1) stageClear();
    else st.goT = 180;
    return;
  }
  st.spawnQ = z.waves[st.wave].map((t, k) => ({ t, at: 30 + k * 45 }));
}
function stageClear() {
  if (st.cleared) return;
  st.cleared = true; run.stages++;
  // 落ちている素材は全部回収
  for (const d of st.drops) { addMat(d.id); }
  st.drops = [];
  showToast('撃退！', 1200);
  setTimeout(() => { if (phase === 'street' && st && st.cleared && !st.kaiju) { $('fade').style.opacity = 1; setTimeout(() => { if (phase === 'street') enterBase(); $('fade').style.opacity = 0; }, 500); } }, 1800);
}
const EN = { g: { hp: 4, exp: 10, money: 30 }, shield: { hp: 5, exp: 14, money: 40 }, gun: { hp: 3, exp: 12, money: 40 }, rush: { hp: 5, exp: 14, money: 40 }, bomb: { hp: 2, exp: 6, money: 20 } };
function spawnEnemy(type) {
  const fromLeft = Math.random() < 0.3 && (st.zone > 0 || st.kaiju);
  const x = fromLeft ? st.camX - 30 : st.camX + W + 30;
  const y = LANE_TOP + 8 + Math.random() * (LANE_BOT - LANE_TOP - 16);
  const big = type === 'boss';
  const firstBoss = big && run.stages === 0;
  const hp = Math.round((big ? (firstBoss ? 18 : 26 * (curMod().bossMul || 1)) : EN[type].hp) * diff());
  const e = { type, big, btype: big ? st.bossType : null, x, y, z: 0, vx: 0, hp, maxHp: hp, state: 'walk', t: 0, cd: 40, face: -1, armor: 0, flash: 0, dmg: big ? (firstBoss ? 1 : 2) : 1 };
  if (type === 'shield' || e.btype === 'guard') e.guard = true;
  st.enemies.push(e);
  if (big) showToast('中ボス：' + BOSS_NAMES[e.btype] + 'だ！', 1400);
  return e;
}

function streetUpdate() {
  if (st.space) { spaceUpdate(); return; }
  const p = st.p, ps = p.ps;
  if (st.city && st.trans) { cityUpdate(); updateParticles(); return; }
  for (const s of st.spawnQ) if (--s.at === 0) { if (s.g) citySpawn(s); else spawnEnemy(s.t); }
  st.spawnQ = st.spawnQ.filter((s) => s.at > 0);

  const busy = p.atkT > 0 || p.hurtT > 0;
  let mx = 0, my = 0;
  if (input.left) mx -= 1; if (input.right) mx += 1; if (input.up) my -= 1; if (input.down) my += 1;
  if (p.hurtT > 0) { mx = 0; my = 0; }
  const sp = ps.speed * (busy ? 0.4 : 1) * (p.charge > 0 ? 0.55 : 1);
  if (p.dashT > 0) { p.dashT--; p.x += p.face * 6; }
  else { p.x += mx * sp; p.y += my * sp * 0.6; }
  if (mx && p.atkT === 0 && p.dashT === 0) p.face = mx;
  if (!st.city) p.y = Math.max(LANE_TOP, Math.min(LANE_BOT, p.y));
  const half = ps.cart ? 50 : 14;
  const minX = st.city ? half : (st.locked ? st.camLock : st.camX) + half, maxX = st.city ? rowW(st.row) - half : (st.locked ? st.camLock : st.camX) + W - half;
  p.x = Math.max(minX, Math.min(maxX, p.x));
  if (st.shopMode) shopMove(p, mx, my);
  if (st.city) cityMove(p, mx, my, sp);
  // ジャンプ（エンジンがあればダッシュ、プロペラがあれば長く浮く）
  if (input.jumpPressed && p.hurtT === 0) {
    if (ps.dash && p.z === 0 && p.dashT === 0) { p.dashT = 14; p.inv = Math.max(p.inv, 16); SE.jump(); }
    else if (p.z === 0) { p.vz = ps.cart ? 4.0 : 4.6; SE.jump(); }
  }
  input.jumpPressed = false;
  if (p.z > 0 || p.vz > 0) { p.z += p.vz; p.vz -= (ps.hover && input.jump && p.vz < 0) ? 0.06 : 0.3; if (p.z <= 0) { p.z = 0; p.vz = 0; } }
  // ダッシュ体当たり
  if (p.dashT > 0) for (const e of st.enemies) if (e.state !== 'down' && e.state !== 'dead' && Math.abs(e.y - p.y) < 14 && Math.abs(e.x - p.x) < half + 10 && !e.dashHit) { e.dashHit = true; hitEnemy(e, { dmg: (1 + partLv('engine')) * power(), face: p.face, kind: 'big', knock: true }); }
  if (p.dashT === 0) for (const e of st.enemies) e.dashHit = false;

  // 溜め：攻撃ボタンを押しっぱなしにすると溜まり、離すと強い技が出る
  updateCharge(p, chargedAttack);
  // 3連撃
  if (input.attackPressed && p.hurtT === 0) {
    if (p.atkT === 0) { p.step = (p.window > 0 && p.step < 3) ? p.step + 1 : 1; doAttack(p.step); }
    else if (p.step < 3) p.buffered = true;
  }
  input.attackPressed = false;
  if (p.atkT > 0) {
    p.atkT--;
    if (p.atkT === 0) {
      if (p.buffered && p.step < 3) { p.buffered = false; p.step++; doAttack(p.step); }
      else { p.window = p.step >= 3 ? 0 : 22; if (p.step >= 3) p.step = 0; }
    }
  } else if (p.window > 0 && --p.window === 0) p.step = 0;
  if (p.inv > 0) p.inv--;
  if (p.hurtT > 0) p.hurtT--;

  if (p.hurtT > 0) p.pose = 'hurt';
  else if (p.atkT > 0 && ps.cart && ps.hover) p.pose = 'stand';
  else if (p.atkT > 0 && st.shopMode) p.pose = p.atkT > (p.atkMax || 10) - (p.heavyThrow ? 6 : 4) ? (p.heavyThrow ? 'fin' : 'throw1') : 'throw2';
  else if (p.atkT > 0) p.pose = p.step === 3 ? (p.atkT > 22 ? 'fin' : 'throw1') : (p.step === 2 ? 'throw2' : 'throw1');
  else if (p.z > 0) p.pose = 'jump';
  else if (mx || my) { p.walkT++; p.pose = 'walk' + (Math.floor(p.walkT / 7) % 4); }
  else p.pose = 'stand';

  if (input.swapPressed) swapWeapon();
  input.swapPressed = false;
  updateShots(); updateWeaponFx(); updateEnemies(); updateDrops(); updateHazards();
  if (st.kaiju) updateKaiju();
  updateHelpers();
  if (st.shopMode) shopTick();
  if (st.city) cityUpdate();

  if (st.city) st.camX += (Math.max(0, Math.min(rowW(st.row) - W, p.x - W / 2)) - st.camX) * 0.15;
  else if (st.locked) st.camX += (st.camLock - st.camX) * 0.1;
  else if (!st.cleared) {
    st.camX += (Math.max(st.camX, p.x - W * 0.45) - st.camX) * 0.1;
    const nz = st.zone + 1;
    if (nz < st.zones.length && p.x > st.zones[nz].x + W * 0.55) startZone(nz);
  }
  if (st.goT > 0) st.goT--;
  if (st.comboT > 0 && --st.comboT === 0) st.combo = 0;
  if (st.finText > 0) st.finText--;
  updateParticles();
  if (shake > 0) shake--;
}

function doAttack(step) {
  const p = st.p, f = p.face, ps = p.ps;
  const fly = ps.cart && ps.hover;
  const mz = fly ? 40 : ps.cart ? 44 : 30, ox = fly ? 72 : ps.cart ? 40 : 14;
  if (fly) { p.muzzle = 8; SE.fire(); }
  const base = { x: p.x + f * ox, y: p.y, z: p.z + mz, face: f, ox };
  const bonus = power();
  const wid = WEAPON_IDS[p.weapon || 0];
  if (st.shopMode) { shopThrow(1, 0); p.step = 0; p.window = 0; return; } // 営業：連撃なし。1回押すごとに具を1つ山なりに投げる
  if (wid !== 'chikuwa') { doAttackOther(step, wid, base, f, bonus); return; }
  if (step === 1) {
    p.atkT = 12; SE.throw1();
    st.shots.push({ ...base, kind: 'chikuwa', vx: f * 6.5, dmg: 1 * bonus, life: 50, hit: new Set(), lane: ps.cart ? 12 : 9 });
  } else if (step === 2) {
    p.atkT = 14; SE.throw1(); setTimeout(() => SE.throw1(), 60);
    st.shots.push({ ...base, y: p.y - 7, kind: 'chikuwa', vx: f * 6.5, dmg: 1 * bonus, life: 50, hit: new Set(), lane: 10 });
    st.shots.push({ ...base, y: p.y + 7, kind: 'chikuwa', vx: f * 6.5, dmg: 1 * bonus, life: 50, hit: new Set(), lane: 10, delay: 4 });
  } else if (ps.missile) {
    p.atkT = 30; SE.throw3(); shake = 6; st.finText = 70;
    for (let k = 0; k < 2 + partLv('missile'); k++) st.shots.push({ ...base, kind: 'missile', vx: f * 2, vz: 3 - k, dmg: 3 * bonus, life: 120, hit: new Set(), lane: 14, delay: 6 + k * 6, homing: true, vy: 0 });
  } else {
    p.atkT = 34; SE.throw3(); shake = 8; st.finText = 70;
    st.shots.push({ ...base, kind: 'big', vx: f * 4.6, dmg: 3 * bonus, life: 70, hit: new Set(), lane: 16, pierce: true, knock: true, delay: 10, rot: 0 });
  }
}
function targets() {
  const room = st.city ? st.p.room || null : null;
  const list = st.enemies.filter((e) => e.state !== 'down' && e.state !== 'dead' && !e.dead && !e.gone && (!st.city || (e.room || null) === room));
  if (st.kaiju && st.kaiju.hp > 0) list.push(st.kaiju);
  return list;
}
function updateShots() {
  for (const s of st.shots) {
    // 屋台の中から投げた物は、届く距離に限りがある
    if (s.fromStall === undefined) { s.fromStall = !!(st.shopMode && st.p.inStall); if (s.fromStall) s.maxX = STALL_FRONT + THROW_RANGE * (s.charged ? 1.4 : 1); }
    if (s.fromStall && s.x > s.maxX && s.kind !== 'meteor') { s.life = 0; particles.push({ x: s.x, y: s.y - 4, vx: 0, vy: -1, life: 14, col: 'E', world: true }); continue; }
    if (s.delay > 0) { s.delay--; if (s.ox !== undefined) s.x = st.p.x + s.face * s.ox; if (s.kind === 'big') s.y = st.p.y; continue; }
    if (s.kind === 'lob') { updateLob(s); continue; }
    if (s.kind === 'egg' || s.kind === 'meteor') {
      s.x += s.vx; s.z += s.vz; s.vz -= s.kind === 'egg' ? 0.22 : 0; s.life--;
      if (s.z <= 0) { s.life = 0; explodeAt(s.x, s.y, s.r, s.dmg, s.face); }
      continue;
    }
    if (s.kind === 'konnyaku') { s.z += s.vz; s.vz -= 0.3; if (s.z <= 4 && s.vz < 0) { s.z = 4; s.vz = 3; if (--s.bounce < 0) s.life = 0; else SE.konnyaku(); s.hit = new Set(); } }
    if (s.kind === 'daikon') s.rot += 0.3 * Math.sign(s.vx);
    if (s.homing) {
      const t = targets().sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
      if (t) { const dx = t.x - s.x, dy = t.y - s.y; s.vx += Math.sign(dx) * 0.35; s.vy += Math.sign(dy) * 0.15; s.vx = Math.max(-6, Math.min(6, s.vx)); s.vy = Math.max(-2, Math.min(2, s.vy)); s.y += s.vy; }
      s.z += (s.vz || 0); s.vz = (s.vz || 0) * 0.9;
      if (frame % 3 === 0) particles.push({ x: s.x, y: s.y - s.z, vx: 0, vy: 0, life: 12, col: 'E', world: true });
    }
    s.x += s.vx; s.life--; if (s.rot !== undefined) s.rot += 0.35;
    for (const e of targets()) {
      if (s.life <= 0 || s.hit.has(e)) continue;
      const ew = e.isKaiju ? 60 : 14;
      const lane = s.lane + (e.isKaiju ? 40 : 0);
      const ex = e.isKaiju && e.cur && e.cur.headX && Math.abs(e.cur.headX - s.x) < Math.abs(e.x - s.x) ? e.cur.headX : e.x; // 怪獣は足と、下りてきた頭に当たる
      if (Math.abs(e.y - s.y) < lane && Math.abs(ex - s.x) < ew + (s.kind === 'big' ? 18 : 6)) {
        if (s.kind === 'konnyaku' && s.z > 26) continue;
        s.hit.add(e);
        if (shieldBlocks(e, s)) { s.life = 0; continue; }
        hitEnemy(e, s);
        if (!s.pierce || (s.maxHits && s.hit.size >= s.maxHits)) s.life = 0;
      }
    }
    if (st.shopMode && s.life > 0 && s.kind !== 'egg' && s.kind !== 'meteor' && custHitBy(s) && !s.pierce) s.life = 0;
    if (st.city && s.life > 0 && schoolShotHit(s) && !s.pierce) s.life = 0; // 学校の机やピアノに当たる
    if (s.x < st.camX - 60 || s.x > st.camX + W + 60) s.life = 0;
  }
  st.shots = st.shots.filter((s) => s.life > 0);
}
// 盾持ち：正面から飛んでくる、ちくわ・大根は防ぐ（大ちくわは盾を壊す）。上から来る物（たまご・こんにゃく・ミサイル）は防げない
function shieldBlocks(e, s) {
  if (!e.guard || e.shieldBroken || e.state === 'down' || !(s.kind === 'chikuwa' || s.kind === 'daikon' || s.kind === 'big')) return false;
  if (Math.sign(s.vx) !== -e.face) return false;
  if (s.kind === 'big' || s.charged) { e.shieldBroken = true; floaters.push({ text: 'バキッ', x: e.x - st.camX, y: e.y - 60, life: 60, col: 'y' }); SE.clank(); return false; }
  SE.clank(); hitstop = Math.max(hitstop, 2);
  for (let i = 0; i < 6; i++) particles.push({ x: e.x + e.face * 12, y: e.y - 26, vx: rand(-1.5, 1.5) - Math.sign(s.vx), vy: rand(-2, 0), life: 14, col: 'E', world: true });
  if (!e.blockMsg) { e.blockMsg = true; floaters.push({ text: 'カキン', x: e.x - st.camX, y: e.y - 60, life: 60, col: 'c' }); }
  return true;
}
let hitstop = 0;
function hitEnemy(e, s) {
  if (e.kasu) { kasuHit(e, s); return; }
  if (e.isKaiju && e.weak) { s = { ...s, dmg: s.dmg * (e.cur && e.cur.id === 'bite' ? 2 : 1.6) }; if (e.weak && frame % 6 === 0) floaters.push({ text: '弱点！', x: e.x - 80 - st.camX, y: e.y - 150, life: 30, col: 'y' }); }
  e.hp -= s.dmg; e.flash = 6;
  st.combo++; st.comboT = 100;
  const big = s.kind === 'big' || s.kind === 'missile';
  big ? SE.bigHit() : SE.hit();
  hitstop = Math.min(6, Math.max(hitstop, big ? 4 : 2) + (e.hp <= 0 ? 1 : 0));
  for (let i = 0; i < (big ? 14 : 6); i++) particles.push({ x: e.x, y: e.y - 30, vx: rand(-2, 2), vy: rand(-2.7, 0.3), life: 18, col: big ? 'y' : 'w', world: true });
  if (e.isKaiju) { if (e.hp <= 0) kaijuDefeated(); else checkRage(e); return; }
  if (e.state === 'dead' || e.dead) return;
  if (e.hp <= 0) {
    e.state = 'down'; e.t = 0; e.vx = s.face * 3.5; e.dead = true; dropMaterial(e);
    const en = e.big ? { exp: 60, money: 300 } : EN[e.type];
    gainMoney(en.money, e.x - st.camX, e.y - 20); addExp(en.exp);
    if (e.big) { dropMaterial(e); tryBlueprintDrop(e.x - st.camX, e.y); }
    if (e.type === 'bomb') bombExplode(e, false);
    return;
  }
  if (e.state === 'charge') return; // 突進中は止まらない
  if (e.big) { if (big || ++e.armor >= 4) { e.armor = 0; e.state = 'hurt'; e.t = 0; e.vx = s.face * 1; } return; }
  if (e.state === 'fuse') return;  // 導火線に火がついた自爆宇宙人はひるまない
  if (big || s.knock) { e.state = 'down'; e.t = 0; e.vx = s.face * 3.5; return; }
  e.state = 'hurt'; e.t = 0; e.vx = s.face * 1.6;
}
function bombExplode(e, toPlayer) {
  if (e.exploded) return; e.exploded = true;
  e.hp = 0; e.dead = true; e.state = 'dead'; e.t = 0;
  const r = 40;
  for (let i = 0; i < 30; i++) { const a = Math.random() * 6.3, sp = rand(1, 4.5); particles.push({ x: e.x, y: e.y - 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: rand(16, 30), col: pick(['y', 'o', 'r', 'w']), world: true }); }
  SE.bigHit(); shake = Math.max(shake, 12); hitstop = Math.max(hitstop, 4);
  const p = st.p;
  if (toPlayer && p.z < 20 && Math.hypot(p.x - e.x, (p.y - e.y) * 2) < r + (p.ps.cart ? 34 : 0)) hurtPlayer(e.x, 2);
  for (const o of targets()) if (o !== e && Math.hypot((o.isKaiju ? Math.max(o.x - 40, Math.min(e.x, o.x + 40)) : o.x) - e.x, (o.y - e.y) * 2) < r + (o.isKaiju ? 20 : 0)) hitEnemy(o, { dmg: 3 * power(), face: o.x > e.x ? 1 : -1, kind: 'big', knock: true });
}
function dropMaterial(e) {
  const ids = Object.keys(MATS).filter((k) => MATS[k].alien), m = curMod().dropMul || 1;
  if (Math.random() < 0.7 * m) st.drops.push({ id: pick(ids), x: e.x, y: e.y, t: 0 });
  if (Math.random() < 0.15 * m) st.drops.push({ id: pick(ids), x: e.x + 10, y: e.y + 4, t: 0 });
}
function updateDrops() {
  const p = st.p, half = p.ps.cart ? 50 : 18;
  for (const d of st.drops) {
    d.t++;
    if (Math.abs(d.x - p.x) < half && Math.abs(d.y - p.y) < 14) { d.got = true; addMat(d.id); SE.pickup(); floaters.push({ mat: d.id, x: d.x - st.camX, y: d.y - 40, life: 50 }); }
  }
  st.drops = st.drops.filter((d) => !d.got);
}
function updateEnemies() {
  const p = st.p, half = p.ps.cart ? 46 : 0;
  const spdMul = Math.min(1.4, 0.8 + frac() * 0.6);
  for (const e of st.enemies) {
    e.t++; if (e.flash) e.flash--;
    let spd = (e.big ? 0.6 : e.type === 'bomb' ? 1.35 : e.type === 'shield' ? 0.8 : 0.95) * spdMul;
    if (e.slow > 0) { e.slow--; spd *= 0.4; }
    if (e.kasu) { updateKasu(e); continue; }
    if (e.state === 'dead') continue;
    if (st.city && (e.room || null) !== (st.p.room || null)) continue; // 別の部屋にいる宇宙人は、その部屋に入るまで待っている
    if (e.state === 'hurt') { e.x += e.vx; e.vx *= 0.8; if (e.t > 14) { e.state = 'walk'; e.cd = Math.max(e.cd, 20); } continue; }
    if (e.state === 'down') { e.x += e.vx; e.vx *= 0.9; if (e.t > (e.dead ? 30 : 50)) { if (e.dead) { e.state = 'dead'; e.t = 0; } else { e.state = 'walk'; e.cd = 40; } } continue; }
    if (e.type === 'gun' || e.btype === 'gunner') updateGunner(e, spd);
    else if (e.type === 'rush') updateRusher(e, spd);
    else if (e.type === 'bomb') updateBomber(e, spd);
    else updateBrawler(e, spd, half);
    if (e.state === 'walk') for (const o of st.enemies) if (o !== e && o.state !== 'dead' && Math.abs(o.x - e.x) < 14 && Math.abs(o.y - e.y) < 6) e.y += e.y < o.y ? -0.6 : 0.6;
    if (e.band) { e.y = Math.max(e.band[0], Math.min(e.band[1], e.y)); e.x = Math.max(e.bx[0], Math.min(e.bx[1], e.x)); }
    else e.y = Math.max(LANE_TOP, Math.min(LANE_BOT, e.y));
  }
  st.enemies = st.enemies.filter((e) => !(e.state === 'dead' && e.t > 30));
  if (st.locked && !st.kaiju && !st.shopMode && st.spawnQ.length === 0 && st.enemies.length === 0) nextWave();
}
// 殴ってくる（ふつう・盾持ち・親玉）
function updateBrawler(e, spd, half) {
  const p = st.p, reach = (e.big ? 44 : 30) + half;
  if (e.state === 'walk') {
    // 画面の外からは殴らない（はみ出す側にしか立てないなら、反対側に回りこむ）
    let side = e.x > p.x ? 1 : -1;
    const inView = (x) => x > st.camX + 14 && x < st.camX + W - 14;
    if (!inView(p.x + side * reach) && inView(p.x - side * reach)) side = -side;
    const dx = p.x + side * reach - e.x, dy = p.y - e.y;
    e.x += Math.sign(dx) * Math.min(Math.abs(dx), spd);
    e.y += Math.sign(dy) * Math.min(Math.abs(dy), spd * 0.7);
    e.face = p.x < e.x ? -1 : 1;
    if (e.cd > 0) e.cd--;
    if (Math.abs(dx) < 6 && Math.abs(dy) < 5 && e.cd === 0) { e.state = 'windup'; e.t = 0; }
  } else if (e.state === 'windup') { if (e.t > (e.big ? 28 : 20)) { e.state = 'punch'; e.t = 0; } }
  else if (e.state === 'punch') {
    if (e.t === 2 && !wallBlocks(e) && p.z < 12 && Math.abs(p.y - e.y) < (p.ps.cart ? 14 : 9) + (e.big ? 4 : 0) && Math.abs(p.x - e.x) < reach + 8 && Math.sign(p.x - e.x) === e.face) hurtPlayer(e.x, e.dmg);
    if (e.t > 10) { e.state = 'walk'; e.t = 0; e.cd = 60 + Math.floor(Math.random() * 40); }
  }
}
// 光線銃：距離をとって、同じ列にビームを撃つ（近づかれると弱い）
function updateGunner(e, spd) {
  const p = st.p, big = e.big;
  if (e.state === 'walk') {
    const side = e.x > p.x ? 1 : -1;
    const tx = Math.max(st.camX + 24, Math.min(st.camX + W - 24, p.x + side * (big ? 150 : 125)));
    const dx = tx - e.x, dy = p.y - e.y;
    e.x += Math.sign(dx) * Math.min(Math.abs(dx), spd);
    e.y += Math.sign(dy) * Math.min(Math.abs(dy), spd * 0.5);
    e.face = p.x < e.x ? -1 : 1;
    if (e.cd > 0) e.cd--;
    if (e.cd === 0 && Math.abs(dy) < 8 && Math.abs(p.x - e.x) > 50) { e.state = 'aim'; e.t = 0; e.aimY = e.y; }
  } else if (e.state === 'aim') {
    if (e.t >= (big ? 50 : 42)) {
      for (const dy of big ? [-16, 0, 16] : [0]) st.hazards.push({ kind: 'beam', x: e.x + e.face * 16, y: e.aimY + dy, vx: e.face * 4.2, life: 140, dmg: 1 });
      SE.laser(); e.state = 'walk'; e.t = 0; e.cd = Math.round((big ? 80 : 120) + Math.random() * 60);
    }
  }
}
// 突進：構えてから一直線に走ってくる（跳ぶか列をずらしてよける。こんにゃくの盾で止まる）
function updateRusher(e, spd) {
  const p = st.p;
  if (e.state === 'walk') {
    const side = e.x > p.x ? 1 : -1;
    const tx = Math.max(st.camX + 20, Math.min(st.camX + W - 20, p.x + side * 120));
    const dx = tx - e.x, dy = p.y - e.y;
    e.x += Math.sign(dx) * Math.min(Math.abs(dx), spd);
    e.y += Math.sign(dy) * Math.min(Math.abs(dy), spd * 0.8);
    e.face = p.x < e.x ? -1 : 1;
    if (e.cd > 0) e.cd--;
    if (e.cd === 0 && Math.abs(dy) < 6 && Math.abs(dx) < 50) { e.state = 'crouch'; e.t = 0; }
  } else if (e.state === 'crouch') { if (e.t > 36) { e.state = 'charge'; e.t = 0; e.hitP = false; SE.dash(); } }
  else if (e.state === 'charge') {
    e.x += e.face * 5.2;
    if (frame % 3 === 0) particles.push({ x: e.x - e.face * 10, y: e.y - 4, vx: -e.face, vy: -0.5, life: 14, col: 'E', world: true });
    if (!e.hitP && p.z < 12 && Math.abs(p.y - e.y) < (p.ps.cart ? 14 : 10) && Math.abs(p.x - e.x) < (p.ps.cart ? 50 : 16)) { e.hitP = true; hurtPlayer(e.x, e.dmg); }
    if (wallBlocks(e)) { e.state = 'tired'; e.t = 0; e.flash = 8; SE.clank(); floaters.push({ text: 'ぷるん！', x: e.x - st.camX, y: e.y - 60, life: 40, col: 'w' }); }
    else if (e.t > 50 || e.x < st.camX + 10 || e.x > st.camX + W - 10) { e.state = 'tired'; e.t = 0; }
  } else if (e.state === 'tired') { if (e.t > 60) { e.state = 'walk'; e.t = 0; e.cd = 50 + Math.floor(Math.random() * 40); } }
}
// 自爆：近づいて導火線に火をつける。先に倒すと、その場で爆発して周りの宇宙人を巻きこむ
function updateBomber(e, spd) {
  const p = st.p;
  if (e.state === 'walk') {
    const dx = p.x - e.x, dy = p.y - e.y;
    e.x += Math.sign(dx) * Math.min(Math.abs(dx), spd);
    e.y += Math.sign(dy) * Math.min(Math.abs(dy), spd * 0.8);
    e.face = dx < 0 ? -1 : 1;
    if (Math.abs(dx) < (p.ps.cart ? 54 : 28) && Math.abs(dy) < 10) { e.state = 'fuse'; e.t = 0; }
  } else if (e.state === 'fuse') { if (e.t % 10 === 0) SE.tick(); if (e.t > 52) bombExplode(e, true); }
}
function updateHazards() {
  const p = st.p;
  for (const h of st.hazards) {
    if (h.kind === 'debris') { // 上から落ちてくるがれき（影の場所から離れる）
      h.t++;
      if (h.t === 50) { SE.bigHit(); shake = Math.max(shake, 6); if (p.z < 14 && Math.hypot(p.x - h.x, (p.y - h.y) * 2) < 20 + (p.ps.cart ? 26 : 0)) hurtPlayer(h.x + 1, h.dmg); for (let i = 0; i < 8; i++) particles.push({ x: h.x, y: h.y - 6, vx: rand(-2, 2), vy: rand(-3, 0), life: 20, col: pick(['m', 'h', 'E']), world: true }); }
      if (h.t > 62) h.life = 0;
      continue;
    }
    h.x += h.vx; h.life--;
    if (h.kind === 'wave') { if (p.z < 8 && Math.abs(h.y - p.y) < 40 && Math.abs(h.x - p.x) < (p.ps.cart ? 44 : 10)) { hurtPlayer(h.x + 1, h.dmg); h.life = 0; } continue; }
    if (p.z < 14 && Math.abs(h.y - p.y) < 9 && Math.abs(h.x - p.x) < (p.ps.cart ? 44 : 12)) { hurtPlayer(h.x + 1, h.dmg || 1); h.life = 0; }
  }
  st.hazards = st.hazards.filter((h) => h.life > 0 && h.x > st.camX - 40 && h.x < st.camX + W + 40);
}
function hurtPlayer(fromX, dmg) {
  const p = st.p;
  if (p.inv > 0 || p.dashT > 0 || st.cleared || p.hp <= 0) return;
  if (barrierBlock()) return;
  if (p.ps.armor && Math.random() < p.ps.armor) { p.inv = 30; floaters.push({ text: 'カキン', x: p.x - st.camX, y: p.y - 70, life: 50, col: 'c' }); SE.hit(); return; }
  p.hp -= dmg + (st.kaiju ? Math.floor(dmgUp() / 2) : dmgUp()); p.inv = 70; // 怪獣戦は攻撃そのものが重いので上乗せは半分 p.hurtT = 18; shake = 8; SE.hurt();
  p.x += (p.x < fromX ? -1 : 1) * 10; p.atkT = 0; p.step = 0; p.buffered = false;
  if (p.hp <= 0) { if (st.shopMode) { shopPlayerDown(); p.hurtT = 150; } else playerDown(); }
}
// やられたら、その出撃で拾った素材の半分を落とす
function loseSortieMats() {
  let lost = 0;
  for (const k of Object.keys(run.mats)) { const got = run.mats[k] - ((st.mats0 && st.mats0[k]) || 0); if (got > 0) { const n = Math.ceil(got / 2); run.mats[k] -= n; lost += n; } }
  return lost;
}
function playerDown() {
  const p = st.p;
  if (!st.kaiju) {
    // 通常の戦い：屋台に逃げ帰る（素材は半分落とす）
    p.hp = 0;
    const lost = loseSortieMats();
    showToast('やられた…', 1400);
    st.cleared = true;
    setTimeout(() => { if (phase === 'street') { $('fade').style.opacity = 1; setTimeout(() => { enterBase(); $('fade').style.opacity = 0; }, 500); } }, 1500);
    return;
  }
  // 怪獣戦：助けた人が駆けつける（1回だけ）。いなければ自力で再挑戦
  // 怪獣戦でやられたとき、助けた人がまだ来ていなければ駆けつける（来た人は、そこから先ずっと一緒に戦う）
  const newcomers = [];
  if (newcomers.length) {
    state = 'play';
    const ev = HELP_EVENTS.find((e) => e.id === newcomers[0]);
    st.kaiju.paused = true;
    openDialog(ev.assist.name, ev.assist.lines, null, () => {
      for (const id of newcomers) supportArrive(id);
      showToast('助けた人が仲間になった！ここからずっと一緒に戦う', 2200);
      p.hp = p.maxHp; p.inv = 120; st.kaiju.paused = false;
      showToast('助けた人が駆けつけた！', 1600);
    });
  } else {
    // 屋台に逃げ帰って立て直す（怪獣の体力は少しだけ回復する）
    const k = st.kaiju, rk = run.kaiju;
    rk.hp = Math.min(rk.maxHp, k.hp + rk.maxHp * 0.12); rk.rage = k.rage;
    p.hp = 0; st.cleared = true; k.paused = true;
    showToast('やられた…', 1400);
    setTimeout(() => { if (phase === 'street') { $('fade').style.opacity = 1; setTimeout(() => { if (phase === 'street') enterBase(); $('fade').style.opacity = 0; }, 500); } }, 1800);
  }
}

// =====================================================================
// 空フェーズ（プロペラで空を飛べるようになってから）
// =====================================================================
let stars = [];
function startSpace(mod) {
  setPhase('street'); closePanels(); resetInputs();
  const p = newPlayer(); p.x = 110; p.y = 160;
  st = { space: true, mod: mod || SORTIES.space, mats0: { ...run.mats }, p, enemies: [], shots: [], ebul: [], drops: [], t: 0, motherAt: 60 * 40, mother: null, cleared: false, combo: 0, comboT: 0, finText: 0, camX: 0, helpers: [], hazards: [], kaiju: null,
    waves: [], waveN: 0, nextWave: 40, items: [], rings: [], finCd: 0, warnT: 0 };
  if (!stars.length) for (let i = 0; i < 14; i++) stars.push({ x: Math.random() * 520, y: rand(20, 190), z: 0.4 + Math.random() * 1.6, w: Math.round(rand(26, 70)) });
  $('btnAttack').textContent = '撃つ';
  showToast('大空へ！', 1200);
}
// 怪獣との空中戦では屋台を小さく描く（怪獣の大きさが引き立つように）
const stallScale = () => (st && st.kaijuAir ? 0.62 : 0.72);
const spaceBox = (p) => { const s = stallScale(); return { x: p.x - 56 * s, y: p.y - 62 * s, w: 112 * s, h: 66 * s }; };
const spaceCenter = (p) => { const b = spaceBox(p); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
// 当たり判定は屋台全体ではなく、おじさんのまわりだけ（屋台に弾がかすっても平気。かすると得をする）
const spaceCore = (p, pad = 0) => { const c = spaceCenter(p); return { x: c.x - 9 - pad, y: c.y - 12 - pad, w: 18 + pad * 2, h: 24 + pad * 2 }; };
function spawnSpace(kind) {
  const y = rand(56, 200), d = diff();
  if (kind === 'ufo') st.enemies.push({ kind, x: W + 30, y, by: y, w: 30, h: 15, hp: Math.round(3 * d), vx: -1.3 - Math.random() * 0.6, t: rand(0, 100), cd: rand(60, 140), money: 40, exp: 12 });
  else if (kind === 'rock') st.enemies.push({ kind, x: W + 30, y, w: 22, h: 20, hp: Math.round(2 * d), vx: -2.2 - Math.random(), vy: rand(-0.4, 0.4), t: 0, money: 20, exp: 6 });
  else if (kind === 'sniper') { const sx = W - 40 - rand(0, 70); st.enemies.push({ kind, x: W + 30, y, by: y, sx, w: 30, h: 15, hp: Math.round(4 * d), vx: -1.6, t: 0, cd: 80, money: 60, exp: 16 }); }
  else if (kind === 'mine') st.enemies.push({ kind, x: W + 20, y, w: 18, h: 18, hp: Math.round(2 * d), vx: -0.9, vy: rand(-0.2, 0.2), t: 0, money: 20, exp: 8 });
  else { const hp = Math.round(200 * d); st.mother = { kind: 'mother', x: W + 90, y: 110, w: 84, h: 42, hp, maxHp: hp, t: 0, cd: 90, money: 500, exp: 80, open: 0 }; st.enemies.push(st.mother); st.warnT = 110; SE.roar(); }
}
// 編隊：ぜんぶ落とすと、お金がはじけて、たまにパワーアップの具が出る
function spawnWave() {
  const d = diff(), id = ++st.waveN, list = st.waveN <= 2 ? ['snake', 'vee'] : ['snake', 'vee', 'swoop', 'wall', 'snipers', 'snake', 'swoop'];
  const k = pick(list), wv = { id, n: 0, killed: 0, broken: false, kind: k };
  st.waves.push(wv);
  const add = (o) => { wv.n++; st.enemies.push(Object.assign({ wave: id, t: 0, flash: 0, cd: 9999 }, o)); };
  const top = st.kaijuAir ? 100 : 60;
  if (k === 'snake') { const y = rand(top + 30, 170); for (let i = 0; i < 6; i++) add({ kind: 'ufo', x: W + 30 + i * 24, y, by: y, w: 30, h: 15, hp: Math.max(1, Math.round(1.5 * d)), vx: -1.7, ph: -i * 0.5, amp: 34, cd: i === 0 ? 70 : 9999, money: 30, exp: 8 }); }
  else if (k === 'vee') { const y = rand(top + 30, 160); for (let i = 0; i < 5; i++) add({ kind: 'rock', x: W + 30 + Math.abs(i - 2) * 24, y: y + (i - 2) * 20, w: 22, h: 20, hp: Math.max(1, Math.round(1.5 * d)), vx: -2.5, vy: 0, money: 20, exp: 6 }); }
  else if (k === 'swoop') { const fromTop = Math.random() < 0.5; for (let i = 0; i < 4; i++) add({ kind: 'ufo', swoop: true, x: W + 20 + i * 34, y: fromTop ? top - 10 : H + 10, by: 0, w: 30, h: 15, hp: Math.max(1, Math.round(2 * d)), vx: -2.3, cd: 50 + i * 12, money: 30, exp: 8 }); }
  else if (k === 'wall') { const gap = Math.floor(rand(0, 5)); for (let i = 0; i < 6; i++) if (i !== gap && i !== gap + 1) add({ kind: 'mine', wall: true, x: W + 20, y: top + 14 + i * 24, w: 18, h: 18, hp: Math.max(1, Math.round(1 * d)), vx: -1.2, vy: 0, money: 15, exp: 5 }); }
  else { for (const y of [top + 20, 175]) add({ kind: 'sniper', x: W + 30, y, by: y, sx: W - 50 - rand(0, 30), w: 30, h: 15, hp: Math.round(4 * d), vx: -1.6, cd: 70, money: 60, exp: 16 }); }
}
function waveBonus(e, wv) {
  SE.success(); gainMoney(80, e.x, e.y);
  st.rings.push({ x: e.x, y: e.y, t: 0 });
  for (let i = 0; i < 24; i++) { const a = Math.random() * 6.3, sp = rand(1.5, 4); particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 30, col: i % 3 ? 'y' : 'w', world: true }); }
  if (Math.random() < 0.65) st.items.push({ id: pick(WEAPON_IDS), x: e.x, y: Math.max(70, Math.min(190, e.y)), t: 0 });
}
// パワーアップ中の追加の弾（段階ごとに増える）
function spacePowShots(p) {
  const x = p.x + 80 * stallScale(), y = p.y - 34 * stallScale(), bonus = power();
  const ang = p.pow >= 2 ? [-1.6, -0.7, 0.7, 1.6] : [-0.8, 0.8];
  for (const vy of ang) st.shots.push({ kind: 'chikuwa', x, y, vx: 6.5, vy, dmg: 0.5 * bonus, life: 70, hit: new Set() });
  if (p.pow >= 3 && p.alt === 1) st.shots.push({ kind: 'missile', x, y, vx: 2, vy: 0, dmg: 1.5 * bonus, life: 120, hit: new Set(), homing: true });
}
function spaceUpdate() {
  const p = st.p, ps = p.ps;
  st.t++;
  let mx = 0, my = 0;
  if (input.left) mx -= 1; if (input.right) mx += 1; if (input.up) my -= 1; if (input.down) my += 1;
  const sp = ps.speed * 1.25;
  if (p.dashT > 0) { p.dashT--; const dv = p.dashV || { x: 1, y: 0 }; p.x += dv.x * 5.5; p.y += dv.y * 5.5; } else { p.x += mx * sp; p.y += my * sp; }
  p.tilt = (p.tilt || 0) + ((my * 0.1 - mx * 0.04) - (p.tilt || 0)) * 0.15;
  if (st.kaijuAir) { p.x = Math.max(40, Math.min(W - 150, p.x)); p.y = Math.max(98, Math.min(H - 4, p.y)); } // 上はHUDにかからないように
  else { p.x = Math.max(70, Math.min(W - 70, p.x)); p.y = Math.max(100, Math.min(H - 6, p.y)); }
  if (input.jumpPressed && p.dashT === 0) { const l = Math.hypot(mx, my); p.dashV = l ? { x: mx / l, y: my / l } : { x: 1, y: 0 }; p.dashT = 14; p.inv = Math.max(p.inv, 16); SE.jump(); }
  input.jumpPressed = false;
  updateCharge(p, (lv) => { chargeMul = lv === 2 ? 2.4 : 1.5; spaceAttack(3); chargeMul = 1; p.step = 0; p.window = 0; st.chargeText = { text: (lv === 2 ? '超・' : '溜め・') + COMBO_NAMES[WEAPON_IDS[p.weapon || 0]][2], t: 70 }; st.finText = 0; for (const s of st.shots) if (s.life > 0 && !s.charged && (s.big || s.kind === 'big' || s.kind === 'missile' || s.kind === 'egg' || s.kind === 'daikon')) { s.charged = lv; if (lv === 2) s.scale = 1.6; } shake = 10; });
  // 撃つのは自動（指は移動とよけることに集中）。撃つボタンを短く押すと必殺の一撃。光っている間だけ使える
  if (st.finCd > 0) st.finCd--;
  if (input.attackPressed && (st.finCd || 0) === 0) { spaceAttack(3); st.finCd = 150; p.atkT = 18; shake = Math.max(shake, 6); }
  input.attackPressed = false;
  if (p.atkT > 0) p.atkT--;
  else if (!(p.holdT > 14) && !st.cleared && !(st.kaiju && st.kaiju.intro)) { p.alt = p.alt === 1 ? 2 : 1; sfxDim = 0.3; spaceAttack(p.alt); if (p.pow) spacePowShots(p); sfxDim = 1; p.atkT += 4; }
  if (p.pow > 0 && --p.powT <= 0) { p.pow--; p.powT = 600; }
  $('btnAttack').classList.toggle('ready', (st.finCd || 0) === 0);
  if (p.inv > 0) p.inv--;
  if (p.muzzle > 0) p.muzzle--;
  if (input.swapPressed) swapWeapon();
  input.swapPressed = false;

  // 敵の出現
  if (st.kaijuAir) { updateKaijuAir(); updateSupport(); }
  else if (!st.mother && st.t < st.motherAt - 120 && st.t >= st.nextWave) { spawnWave(); st.nextWave = st.t + Math.round(rand(140, 190) / Math.min(1.4, diff())); }
  else if (!st.mother && st.t < st.motherAt && st.t % 90 === 45 && Math.random() < 0.5) spawnSpace('rock');
  if (!st.mother && st.t === st.motherAt) spawnSpace('mother');
  // 敵の動き
  const pb = spaceCore(p, 6), pc = spaceCenter(p);
  for (const e of st.enemies) {
    e.t++; if (e.flash) e.flash--;
    if (e.kind === 'ufo') {
      e.x += e.vx;
      if (e.swoop) { const c = spaceCenter(p); if (e.x > c.x + 40) e.y += (c.y - e.y) * 0.035; else e.y += (e.y < c.y ? -1 : 1) * 1.6; }
      else e.y = e.by + Math.sin(e.t / 22 + (e.ph || 0)) * (e.amp || 18);
      if (--e.cd <= 0 && e.x < W - 20) { e.cd = rand(100, 160) / Math.min(1.6, diff()); const dx = p.x - e.x, dy = p.y - 30 - e.y, l = Math.hypot(dx, dy) || 1; st.ebul.push({ x: e.x, y: e.y, vx: dx / l * 2.4, vy: dy / l * 2.4 }); }
    } else if (e.kind === 'rock') { e.x += e.vx; e.y += e.vy; }
    else if (e.kind === 'sniper') {
      // 画面の右に陣取って、3方向に撃ってくる
      e.x += (e.sx - e.x) * 0.03; e.y = e.by + Math.sin(e.t / 40) * 30;
      if (--e.cd <= 0) { e.cd = Math.round(rand(110, 150) / Math.min(1.5, diff())); const dx = p.x - e.x, dy = p.y - 30 - e.y, a = Math.atan2(dy, dx); for (const da of [-0.25, 0, 0.25]) st.ebul.push({ x: e.x, y: e.y, vx: Math.cos(a + da) * 2.2, vy: Math.sin(a + da) * 2.2 }); }
    } else if (e.kind === 'mine') {
      // 機雷：近づくと破裂して弾をばらまく（遠くから撃ち落とせ）
      e.x += e.vx; e.y += e.vy;
      if (!e.wall && Math.hypot(e.x - (p.x + 20), e.y - (p.y - 30)) < 60) { e.hp = 0; mineBurst(e); }
    }
    else if (e.kind === 'mother') motherUpdate(e, p);
    if (e.hp > 0 && p.inv === 0 && p.dashT === 0 && overlapBox(pb, { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h })) spaceHurt();
  }
  for (const e of st.enemies) if (e.hp > 0 && e.x <= -60 && e.wave) { const wv = st.waves.find((w) => w.id === e.wave); if (wv) wv.broken = true; }
  st.enemies = st.enemies.filter((e) => e.hp > 0 && e.x > -60);
  const core = spaceCore(p);
  for (const b of st.ebul) {
    b.x += b.vx; b.y += b.vy;
    if (p.inv === 0 && p.dashT === 0 && b.x > core.x && b.x < core.x + core.w && b.y > core.y && b.y < core.y + core.h) { b.dead = true; spaceHurt(); continue; }
    if (!b.grazed && Math.hypot(b.x - pc.x, b.y - pc.y) < 30) { b.grazed = true; st.finCd = Math.max(0, (st.finCd || 0) - 14); for (let i = 0; i < 4; i++) particles.push({ x: b.x, y: b.y, vx: rand(-1.5, 1.5), vy: rand(-1.5, 1.5), life: 10, col: 'w', world: true }); beep(1800, 0.03, 'square', 0.02); }
  }
  st.ebul = st.ebul.filter((b) => !b.dead && b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20);
  // 自分の弾
  for (const s of st.shots) {
    if (s.delay > 0) { s.delay--; s.x = p.x + 80 * stallScale(); s.y = p.y - 34 * stallScale(); continue; }
    if (s.homing) {
      const t = st.enemies.slice().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
      if (t) { s.vx += Math.sign(t.x - s.x) * 0.3; s.vy += Math.sign(t.y - s.y) * 0.3; s.vx = Math.max(-6, Math.min(6, s.vx)); s.vy = Math.max(-4, Math.min(4, s.vy)); }
      if (frame % 3 === 0) particles.push({ x: s.x, y: s.y, vx: 0, vy: 0, life: 12, col: 'E', world: true });
    }
    s.x += s.vx; s.y += s.vy || 0; s.life--; if (s.rot !== undefined) s.rot += 0.35;
    if (s.bounceEdges && (s.y < 50 || s.y > 206)) s.vy = -s.vy;
    if (st.kaijuAir) kaShotHit(s);
    for (const e of st.enemies) {
      if (s.life <= 0 || e.hp <= 0 || s.hit.has(e)) continue;
      const r = s.kind === 'big' || s.big ? 16 : 6;
      if (Math.abs(e.x - s.x) < e.w / 2 + r && Math.abs(e.y - s.y) < e.h / 2 + r) {
        if (s.boom) {
          s.life = 0; SE.bigHit(); shake = s.big ? 16 : 6;
          for (let i = 0; i < 24; i++) { const a = Math.random() * 6.3, sp = rand(1, 4); particles.push({ x: s.x, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 24, col: pick(['y', 'w', 'o']), world: true }); }
          for (const e2 of st.enemies) if (e2.hp > 0 && Math.hypot(e2.x - s.x, e2.y - s.y) < s.boom + e2.w / 2) { e2.hp -= s.dmg; e2.flash = 6; if (e2.hp <= 0) spaceKill(e2); }
          break;
        }
        s.hit.add(e); e.hp -= s.dmg * (e.kind === 'mother' && e.open > 0 ? 2 : 1); e.flash = 5; st.combo++; st.comboT = 100;
        s.kind === 'chikuwa' ? SE.hit() : SE.bigHit();
        if (e.hp <= 0) spaceKill(e);
        if (!s.pierce) s.life = 0;
      }
    }
    if (s.x > W + 40 || s.x < -40) s.life = 0;
  }
  st.shots = st.shots.filter((s) => s.life > 0);
  // 素材は近くに来ると吸い寄せられる
  for (const d of st.drops) {
    d.x -= 0.6; const dx = p.x - d.x, dy = p.y - 30 - d.y, l = Math.hypot(dx, dy);
    if (l < 90) { d.x += dx / l * 3; d.y += dy / l * 3; }
    if (l < 30) { d.got = true; addMat(d.id); SE.pickup(); floaters.push({ mat: d.id, x: d.x, y: d.y - 20, life: 50 }); }
  }
  st.drops = st.drops.filter((d) => !d.got && d.x > -20);
  for (const it of st.items) {
    it.t++; it.x -= 0.8; const dx = pc.x - it.x, dy = pc.y - it.y, l = Math.hypot(dx, dy) || 1;
    if (l < 70) { it.x += dx / l * 2.5; it.y += dy / l * 2.5; }
    if (l < 22) { it.got = true; p.pow = Math.min(3, (p.pow || 0) + 1); p.powT = 600; SE.success(); st.rings.push({ x: pc.x, y: pc.y, t: 0, col: '#f8a040' }); }
  }
  st.items = st.items.filter((it) => !it.got && it.x > -20);
  for (const r of st.rings) r.t++; st.rings = st.rings.filter((r) => r.t < 24);
  if (st.warnT > 0) st.warnT--;
  for (const s of stars) { s.x -= s.z * 1.4; if (s.x < -s.w * 2) { s.x = W + s.w; s.y = rand(20, 190); } }
  if (st.comboT > 0 && --st.comboT === 0) st.combo = 0;
  if (st.finText > 0) st.finText--;
  updateParticles();
  if (shake > 0) shake--;
}
function motherUpdate(e, p) {
  const pc = spaceCenter(p), d = Math.min(1.5, diff());
  e.x += (W - 80 - e.x) * 0.02;
  if (!e.atk) e.y += (110 + Math.sin(e.t / 60) * 45 - e.y) * 0.05;
  if (e.open > 0) e.open--;
  if (!e.atk && e.x < W - 40 && --e.cd <= 0) { const half = e.hp < e.maxHp / 2; e.atk = { id: pick(half ? ['fan', 'spiral', 'laser', 'laser', 'spawn'] : ['fan', 'spiral', 'laser', 'spawn']), t: 0, y: pc.y }; e.warn = 30; }
  if (e.warn > 0) e.warn--;
  const a = e.atk; if (!a) return;
  a.t++;
  const ox = e.x - 30, oy = e.y + 8;
  if (a.id === 'fan' && a.t > 30 && a.t <= 78 && a.t % 16 === 0) { const ang = Math.atan2(pc.y - oy, pc.x - ox); for (let i = -3; i <= 3; i++) st.ebul.push({ x: ox, y: oy, vx: Math.cos(ang + i * 0.16) * 2.4 * d, vy: Math.sin(ang + i * 0.16) * 2.4 * d }); SE.throw1(); }
  if (a.id === 'spiral' && a.t > 30 && a.t < 140 && a.t % 5 === 0) { for (let k = 0; k < 3; k++) { const ang = a.t * 0.11 + k * Math.PI * 2 / 3; st.ebul.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 1.7 * d - 0.4, vy: Math.sin(ang) * 1.7 * d }); } }
  if (a.id === 'laser') {
    if (a.t < 45) a.y += (pc.y - a.y) * 0.08;               // 狙いを合わせる（細い赤い線）
    if (a.t === 70) { SE.roar(); shake = 10; }
    if (a.t >= 70 && a.t < 110 && p.inv === 0 && p.dashT === 0 && Math.abs(pc.y - a.y) < 11 && pc.x < e.x) spaceHurt(1);
  }
  if (a.id === 'spawn' && a.t === 30) { const y0 = e.y; spawnWave(); const wv = st.waves[st.waves.length - 1]; for (const q of st.enemies) if (q.wave === wv.id) { q.x = e.x - 20 + (q.x - W - 30); if (q.by !== undefined) q.by = q.y = y0 + (q.y - (q.by || q.y)); } }
  const len = { fan: 100, spiral: 160, laser: 120, spawn: 60 }[a.id];
  if (a.t >= len) { e.atk = null; e.open = 90; e.cd = Math.round(40 / d); }
}
const overlapBox = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function spaceAttack(step) {
  const p = st.p, bonus = power(), x = p.x + 80 * stallScale(), y = p.y - 34 * stallScale();
  p.muzzle = 8;
  const wid = WEAPON_IDS[p.weapon || 0];
  if (wid === 'daikon') {
    if (step < 3) { p.atkT = 14; SE.daikon(); for (const vy of step === 1 ? [0] : [-1, 1]) st.shots.push({ kind: 'daikon', x, y, vx: 4.5, vy, dmg: 2 * bonus, life: 110, hit: new Set(), pierce: true, rot: 0 }); }
    else { p.atkT = 30; SE.throw3(); st.finText = 70; st.shots.push({ kind: 'daikon', big: true, x, y, vx: 3.5, vy: 0, dmg: 4 * bonus, life: 160, hit: new Set(), pierce: true, rot: 0 }); }
    return;
  }
  if (wid === 'konnyaku') {
    if (step < 3) { p.atkT = 12; SE.konnyaku(); for (const vy of step === 1 ? [-2] : [-2.5, 0, 2.5]) st.shots.push({ kind: 'konnyaku', x, y, vx: 5, vy, bounceEdges: true, dmg: 1 * bonus, life: 150, hit: new Set(), pierce: true }); }
    else { p.atkT = 30; SE.roar(); st.finText = 70; shake = 22; st.ebul = []; for (const e of st.enemies) { e.hp -= 2 * bonus; e.flash = 8; if (e.hp <= 0) spaceKill(e); } if (st.kaijuAir && st.kaiju && !st.kaiju.intro) { const R = kaRegions(st.kaiju); kaijuAirDamage(3 * bonus, R.body.x + 30, R.body.y + 40, 'body'); } }
    return;
  }
  if (wid === 'tamago') {
    if (step < 3) { p.atkT = 14; SE.throw1(); for (const vy of step === 1 ? [0] : [-0.8, 0.8]) st.shots.push({ kind: 'egg', x, y, vx: 5, vy, dmg: 2 * bonus, life: 120, hit: new Set(), boom: 30 }); }
    else { p.atkT = 30; SE.throw3(); st.finText = 70; st.shots.push({ kind: 'egg', big: true, x, y, vx: 3, vy: 0, dmg: 5 * bonus, life: 160, hit: new Set(), boom: 75 }); }
    return;
  }
  if (step === 1) { p.atkT = 10; SE.throw1(); st.shots.push({ kind: 'chikuwa', x, y, vx: 7, vy: 0, dmg: 1 * bonus, life: 80, hit: new Set() }); }
  else if (step === 2) { p.atkT = 12; SE.throw1(); for (const vy of [-1.2, 1.2]) st.shots.push({ kind: 'chikuwa', x, y, vx: 7, vy, dmg: 1 * bonus, life: 80, hit: new Set() }); }
  else if (p.ps.missile) { p.atkT = 28; SE.throw3(); st.finText = 70; for (let k = 0; k < 2 + partLv('missile'); k++) st.shots.push({ kind: 'missile', x, y, vx: 2, vy: (k - 1) * 2, dmg: 3 * bonus, life: 140, hit: new Set(), homing: true, delay: 4 + k * 5 }); }
  else { p.atkT = 30; SE.throw3(); st.finText = 70; shake = 6; st.shots.push({ kind: 'big', x, y, vx: 5, vy: 0, dmg: 3 * bonus, life: 90, hit: new Set(), pierce: true, rot: 0 }); }
}
function mineBurst(e) {
  if (e.burst) return; e.burst = true;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; st.ebul.push({ x: e.x, y: e.y, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2 }); }
  for (let i = 0; i < 16; i++) particles.push({ x: e.x, y: e.y, vx: rand(-3, 3), vy: rand(-3, 3), life: 20, col: pick(['p', 'w', 'E']), world: true });
  SE.bigHit();
}
function spaceKill(e) {
  if (e.kind === 'mine') mineBurst(e);
  if (e.wave) { const wv = st.waves.find((w) => w.id === e.wave); if (wv && ++wv.killed === wv.n && !wv.broken) waveBonus(e, wv); }
  gainMoney(e.money, e.x, e.y); addExp(e.exp);
  for (let i = 0; i < (e.kind === 'mother' ? 60 : 12); i++) particles.push({ x: e.x + rand(-e.w / 2, e.w / 2), y: e.y + rand(-e.h / 2, e.h / 2), vx: rand(-3, 3), vy: rand(-3, 3), life: rand(20, 40), col: pick(['y', 'o', 'w']), world: true });
  noise(0.25, 0.1);
  const ids = Object.keys(MATS).filter((k) => MATS[k].alien);
  if (e.kind === 'mother') {
    for (let i = 0; i < 4; i++) st.drops.push({ id: pick(ids), x: e.x + rand(-30, 30), y: e.y + rand(-20, 20), t: 0 });
    st.cleared = true; run.stages++; shake = 30;
    showToast('母艦撃沈！', 1400); tryBlueprintDrop(e.x, e.y);
    setTimeout(() => { if (phase === 'street' && st && st.space) { for (const dr of st.drops) addMat(dr.id); $('fade').style.opacity = 1; setTimeout(() => { if (phase === 'street') enterBase(); $('fade').style.opacity = 0; }, 500); } }, 2200);
  } else if (Math.random() < 0.4 * (curMod().dropMul || 1)) st.drops.push({ id: pick(ids), x: e.x, y: e.y, t: 0 });
}
function spaceHurt(dmg = 1) {
  const p = st.p;
  if (p.inv > 0 || p.dashT > 0 || st.cleared || p.hp <= 0) return;
  if (barrierBlock()) return;
  if (p.ps.armor && Math.random() < p.ps.armor) { p.inv = 30; floaters.push({ text: 'カキン', x: p.x, y: p.y - 50, life: 50, col: 'c' }); return; }
  p.hp -= dmg + (st.kaiju ? Math.floor(dmgUp() / 2) : dmgUp()); p.inv = 80; shake = 8; SE.hurt();
  if (p.hp <= 0 && st.kaiju) { playerDown(); return; }
  if (p.hp <= 0) {
    p.hp = 0; const lost = loseSortieMats(); showToast('やられた…', 1400);
    st.cleared = true;
    setTimeout(() => { if (phase === 'street') { $('fade').style.opacity = 1; setTimeout(() => { enterBase(); $('fade').style.opacity = 0; }, 500); } }, 1500);
  }
}
function renderSpace() {
  if (st.kaijuAir) { renderKaijuAir(); renderSpaceBody(); return; }
  // 青空（上ほど濃い）・太陽・遠くの雲海・眼下の街
  const bands = ['#2c7cf0', '#3c8cf4', '#4c9cf8', '#60acfa', '#78bcfc', '#90ccfc', '#a8dcfc'];
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, Math.round(i * H / bands.length), W, Math.ceil(H / bands.length)); });
  ctx.fillStyle = 'rgba(255,250,200,.9)'; ctx.beginPath(); ctx.arc(W - 70, 36, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,200,.3)'; ctx.beginPath(); ctx.arc(W - 70, 36, 22, 0, Math.PI * 2); ctx.fill();
  const off = (frame * 0.3) % 120;
  ctx.fillStyle = '#e8f4fc'; for (let x = -off; x < W + 120; x += 120) { ctx.beginPath(); ctx.ellipse(Math.round(x), H - 34, 70, 16, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#5868a0'; const off2 = (frame * 0.5) % 60;
  for (let x = -off2, i = 0; x < W + 60; x += 30, i++) { const h = 10 + ((i * 37) % 22); ctx.fillRect(Math.round(x), H - h, 26, h); }
  ctx.fillStyle = '#fcfcfc'; for (const c of stars) { const a = c.z > 1.2 ? 0.95 : 0.6; ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(Math.round(c.x), Math.round(c.y), c.w, c.w * 0.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(Math.round(c.x - c.w * 0.3), Math.round(c.y - c.w * 0.18), c.w * 0.45, c.w * 0.3, 0, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
  renderSpaceBody();
}
function renderSpaceBody() {
  const p = st.p;
  // 速さを感じる白い筋
  if (!st.kaijuAir) for (let i = 0; i < 10; i++) { const y = (i * 53 + 17) % (H - 40) + 30, x = W - ((frame * (6 + (i % 3) * 3) + i * 97) % (W + 60)); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(Math.round(x), y, 18 + (i % 3) * 10, 1); }
  if (st.warnT > 0 && frame % 16 < 9) { ctx.fillStyle = 'rgba(255,30,30,.55)'; ctx.fillRect(0, 0, W, 5); ctx.fillRect(0, H - 5, W, 5); ctx.fillRect(0, 0, 5, H); ctx.fillRect(W - 5, 0, 5, H); if (frame % 16 === 0) beep(660, 0.12, 'square', 0.04); }
  for (const d of st.drops) drawImg(SPR['mat_' + d.id], d.x - 6, d.y - 6);
  for (const e of st.enemies) {
    if (e.flash && frame % 2) continue;
    if (e.kind === 'ufo') drawImg(SPR.ufo, e.x - 15, e.y - 8);
    else if (e.kind === 'sniper') drawImg(SPR.ufoRed, e.x - 15, e.y - 8);
    else if (e.kind === 'mine') { // 風船爆弾
      ctx.fillStyle = frame % 20 < 10 ? P.r : P.z; ctx.beginPath(); ctx.ellipse(Math.round(e.x), Math.round(e.y - 6), 8, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.w; ctx.fillRect(Math.round(e.x - 4), Math.round(e.y - 12), 2, 3); ctx.fillStyle = P.k; ctx.fillRect(Math.round(e.x), Math.round(e.y + 4), 1, 6); ctx.fillStyle = P.d; ctx.fillRect(Math.round(e.x - 4), Math.round(e.y + 9), 9, 6); ctx.fillStyle = P.y; ctx.fillRect(Math.round(e.x - 1), Math.round(e.y + 8), 2, 2);
    }
    else if (e.kind === 'rock') { // 宇宙人のドローン
      ctx.fillStyle = P.e; ctx.fillRect(Math.round(e.x - 8), Math.round(e.y - 4), 16, 8); ctx.fillStyle = P.G; ctx.fillRect(Math.round(e.x - 4), Math.round(e.y - 2), 4, 4);
      ctx.fillStyle = P.d; ctx.fillRect(Math.round(e.x - 12), Math.round(e.y - 7), 2, 4); ctx.fillRect(Math.round(e.x + 10), Math.round(e.y - 7), 2, 4);
      ctx.fillStyle = frame % 4 < 2 ? P.E : P.w; ctx.fillRect(Math.round(e.x - 16), Math.round(e.y - 8), 10, 1); ctx.fillRect(Math.round(e.x + 6), Math.round(e.y - 8), 10, 1);
    }
    else drawImg(SPR.ufoBig, e.x - 42, e.y - 21);
  }
  // 母艦：予告の「！」、狙いの赤い線と熱線、技のあとに光るハッチ（弱点）
  const M = st.mother;
  if (M && M.hp > 0) {
    const a = M.atk;
    if (M.open > 0) { const r = 7 + Math.sin(frame / 3) * 2; ctx.fillStyle = 'rgba(255,230,120,.9)'; ctx.beginPath(); ctx.ellipse(Math.round(M.x), Math.round(M.y + 16), r + 4, r * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(M.x - 2), Math.round(M.y + 14), 4, 3); }
    if (M.warn > 0 && frame % 8 < 5) drawEmote('bang', M.x, M.y - 34, 3);
    if (a && a.id === 'laser') {
      if (a.t < 70) { if (frame % 6 < 4) { ctx.fillStyle = a.t > 45 ? 'rgba(255,40,40,.95)' : 'rgba(255,60,60,.5)'; ctx.fillRect(0, Math.round(a.y) - (a.t > 45 ? 1 : 0), Math.round(M.x - 30), a.t > 45 ? 3 : 1); } ctx.fillStyle = 'rgba(255,240,200,' + (a.t / 70).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(Math.round(M.x - 32), Math.round(a.y), 3 + a.t / 14, 0, Math.PI * 2); ctx.fill(); }
      else if (a.t < 110) { const w = 10 + Math.sin(frame) * 2; ctx.fillStyle = 'rgba(255,80,160,.75)'; ctx.fillRect(0, Math.round(a.y - w), Math.round(M.x - 30), Math.round(w * 2)); ctx.fillStyle = '#fff'; ctx.fillRect(0, Math.round(a.y - w / 3), Math.round(M.x - 30), Math.round(w * 2 / 3)); }
    }
  }
  // パワーアップの具（泡に入って光る）
  for (const it of st.items) { const y = it.y + Math.sin(it.t / 8) * 3; ctx.fillStyle = 'rgba(255,220,120,' + (0.35 + 0.2 * Math.sin(it.t / 4)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(Math.round(it.x), Math.round(y), 11, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); drawIngShot(it.id === 'tamago' ? 'tamago' : it.id, it.x, y, 1.1, Math.sin(it.t / 10) * 0.3); }
  for (const r of st.rings) { ctx.strokeStyle = r.col || 'rgba(255,240,160,' + (1 - r.t / 24).toFixed(2) + ')'; ctx.globalAlpha = 1 - r.t / 24; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(Math.round(r.x), Math.round(r.y), 6 + r.t * 2.2, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  for (const b of st.ebul) { ctx.fillStyle = P.p; ctx.fillRect(Math.round(b.x - 3), Math.round(b.y - 3), 6, 6); ctx.fillStyle = P.w; ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 2, 2); }
  for (const s of st.shots) {
    if (s.delay > 0) continue;
    if (s.kind === 'big') { const sc = s.scale || 1; ctx.save(); ctx.translate(Math.round(s.x), Math.round(s.y)); ctx.rotate(s.rot); ctx.drawImage(SPR.bigChikuwa.img, -20 * sc, -8 * sc, 40 * sc, 16 * sc); ctx.restore(); }
    else if (s.kind === 'missile') { ctx.fillStyle = P.E; ctx.fillRect(Math.round(s.x - 8), Math.round(s.y - 3), 16, 6); ctx.fillStyle = P.r; ctx.fillRect(Math.round(s.x + 6), Math.round(s.y - 3), 4, 6); }
    else if (s.kind === 'daikon') drawIngShot('daikon', s.x, s.y, s.big ? 2.4 : 1.2, s.rot);
    else if (s.kind === 'konnyaku') drawIngShot('konnyaku', s.x, s.y, 1.1, frame * 0.2);
    else if (s.kind === 'egg') drawIngShot('tamago', s.x, s.y, s.big ? 2.6 : 1.2, frame * 0.15);
    else drawImg(SPR.chikuwa, s.x - 7, s.y - 3);
  }
  // 空飛ぶ屋台
  if (!(p.inv > 0 && frame % 4 < 2 && p.dashT === 0)) {
    const SS = stallScale(); ctx.save(); ctx.translate(p.x, p.y - 30 * SS); ctx.rotate(p.tilt || 0); ctx.scale(SS, SS); ctx.translate(-p.x, -p.y + 30);
    const sm = SPR.stallSmall, sx = p.x - 75, sy = p.y - sm.h + 10 + Math.round(Math.sin(frame / 10) * 2);
    // 屋根の上の竹とんぼ（回る）
    { const cx = sx + 75, cy = sy - 2, bw = Math.round(Math.abs(Math.cos(frame * 0.7)) * 46) + 4; ctx.fillStyle = '#8a6a3a'; ctx.fillRect(cx - 2, cy - 14, 4, 16); ctx.fillStyle = frame % 4 < 2 ? '#e8c070' : '#c89a50'; ctx.fillRect(cx - bw, cy - 17, bw * 2, 4); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(cx - 48, cy - 16, 96, 1); }
    if (p.pow > 0) { ctx.strokeStyle = frame % 6 < 3 ? '#f8a040' : '#f8e060'; ctx.lineWidth = 2 + p.pow; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(sx + 75, sy + 44, 84, 52, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? P.y : P.o; ctx.fillRect(Math.round(sx - 10 - i * 6 - (frame % 3) * 2), Math.round(sy + 70 + i), 8, 6); } // 噴射
    drawImg(sm.back, sx, sy);
    drawOji('stand', sx + 76, sy + 22);
    drawImg(sm.front, sx, sy);
    drawStallMods(sx, sy, 0.5, false);
    const bx = sx + 150;
    ctx.fillStyle = P.d; ctx.fillRect(Math.round(bx), Math.round(sy + 50), 14, 8);
    if (p.muzzle > 0) { ctx.fillStyle = P.y; ctx.fillRect(Math.round(bx + 14), Math.round(sy + 48), 8, 12); }
    if (p.dashT > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(Math.round(sx - 30), Math.round(sy + 20 + i * 14), 24, 3); }
    ctx.restore();
  }
  // 当たる場所（おじさんの胸）に小さな光る点
  { const c = spaceCenter(p); ctx.fillStyle = frame % 20 < 10 ? '#ffffff' : '#ff6080'; ctx.fillRect(Math.round(c.x - 2), Math.round(c.y - 2), 4, 4); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(c.x - 9) + 0.5, Math.round(c.y - 12) + 0.5, 18, 24); }
  for (const q of particles) { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x), Math.round(q.y), 3, 3); }
  if (st.kaijuAir) { renderKaijuAirFront(); drawSupport(); }
  for (const f of floaters) drawFloater(f, Math.round(Math.min(W - 40, Math.max(40, f.x))), Math.round(f.y));
  if (st.kaijuAir) { const k = st.kaiju; if (k && k.hp > 0) { text(k.name, W / 2, 26, 10, 'r'); ctx.fillStyle = P.d; ctx.fillRect(W / 2 - 90, 33, 180, 5); ctx.fillStyle = P.p; ctx.fillRect(W / 2 - 90, 33, Math.round(180 * Math.max(0, k.hp) / k.maxHp), 5); } }
  else if (st.mother && st.mother.hp > 0) { ctx.fillStyle = P.d; ctx.fillRect(W / 2 - 90, 33, 180, 5); ctx.fillStyle = P.p; ctx.fillRect(W / 2 - 90, 33, Math.round(180 * st.mother.hp / st.mother.maxHp), 5); }
  else { const left = Math.max(0, st.motherAt - st.t); ctx.fillStyle = P.d; ctx.fillRect(W / 2 - 50, 26, 100, 3); ctx.fillStyle = P.y; ctx.fillRect(W / 2 - 50, 26, Math.round(100 * (1 - left / st.motherAt)), 3); }
}

// ---------- お金と経験値 ----------
function gainMoney(base, x, y) {
  const m = Math.round(base * diff() * (curMod().moneyMul || 1) / 10) * 10;
  run.money += m;
  floaters.push({ icon: 'coin', x: x, y: y - 26, life: 40, sc: 1 + (m >= 100 ? 1 : 0) });
}
function needExp(lv) { return Math.round(40 * Math.pow(lv, 1.5)); }
function addExp(n) {
  run.exp += Math.round(n * (curMod().expMul || 1));
  while (run.exp >= needExp(run.lv)) {
    run.exp -= needExp(run.lv); run.lv++;
    const hpUp = run.lv % 2 === 1;
    SE.success(); showToast('レベルアップ！', 1200);
    if (st && st.p) { if (hpUp) st.p.maxHp++; st.p.hp = Math.min(st.p.maxHp, st.p.hp + 2); }
  }
}

// ---------- 宇宙人の闇商人 ----------
function rollMerchant() {
  const ids = Object.keys(MATS).filter((k) => MATS[k].alien);
  run.stock = shuffle(ids.slice()).slice(0, 3).map((id) => ({ id, price: Math.round(rand(250, 450) / 10) * 10, sold: false }));
  const bp = nextBlueprint();
  run.partOffer = bp ? { id: bp.id, price: 2500 + run.built.length * 1000, sold: false } : null;
}
function openMerchant() {
  closePanels(); $('merchantPanel').classList.add('show');
  const box = $('merchList'); box.innerHTML = '';
  const add = (label, price, sold, onBuy) => {
    const b = document.createElement('button'); b.className = 'mat';
    b.innerHTML = label + '<br><small>' + (sold ? '売り切れ' : '¥' + price) + '</small>';
    b.disabled = sold || run.money < price;
    b.onclick = () => { if (run.money < price) return; run.money -= price; onBuy(); SE.coin(); openMerchant(); };
    box.appendChild(b);
  };
  for (const it of run.stock) add(MATS[it.id].name + (debugAnswers ? '（' + run.props[it.id] + '）' : ''), it.price, it.sold, () => { it.sold = true; addMat(it.id); });
  if (run.partOffer && !isBuilt(run.partOffer.id)) {
    const bp = BLUEPRINTS.find((b) => b.id === run.partOffer.id);
    add('完成品「' + bp.name + '」の部品（合成なしで進化）', run.partOffer.price, run.partOffer.sold, () => {
      run.partOffer.sold = true; buildPart(bp.id); closePanels();
      openDialog('おじさん', ['高かったが…「' + bp.name + '」を手に入れた！', bp.desc + '。'], null, openMerchant);
    });
  }
  $('merchMoney').textContent = '所持金 ¥' + run.money;
}

// =====================================================================
// おでんの具ごとの攻撃（3連撃）
// =====================================================================
const WEAPON_IDS = ['chikuwa', 'daikon', 'konnyaku', 'tamago'];
const CHARGE_NAMES = {
  chikuwa: ['極太ちくわ砲', 'ちくわバズーカ'],
  daikon: ['大根大回転', '大根大竜巻'],
  konnyaku: ['こんにゃく大波', 'こんにゃく津波'],
  tamago: ['特大たまご', 'たまご絨毯爆撃'],
};
// 溜めの共通処理（押しっぱなしで溜まる。0.9秒で1段目、1.8秒で2段目）
function updateCharge(p, fire) {
  if (input.attack && p.hurtT === 0 && !(st.inv)) {
    p.holdT = (p.holdT || 0) + 1;
    if (p.holdT > 14 && p.atkT === 0) {
      const before = p.charge || 0;
      p.charge = Math.min(100, before + 1);
      if (before < 40 && p.charge >= 40) SE.tick();
      if (before < 95 && p.charge >= 95) { SE.clank(); SE.tick(); }
      if (frame % 3 === 0) particles.push({ x: p.x + rand(-14, 14), y: p.y - 10 - rand(0, 40) - p.z, vx: 0, vy: -0.6, life: 16, col: p.charge >= 95 ? (frame % 6 < 3 ? 'y' : 'w') : p.charge >= 40 ? 'c' : 'E', world: !st.space });
    }
  } else {
    if ((p.charge || 0) >= 40 && p.hurtT === 0) { const lv = p.charge >= 95 ? 2 : 1; p.charge = 0; p.holdT = 0; fire(lv); return; }
    p.charge = 0; p.holdT = 0;
  }
}
// 地上の溜め攻撃（具ごとに違う）
function chargedAttack(lv) {
  const p = st.p, f = p.face, ps = p.ps;
  const fly = ps.cart && ps.hover;
  const mz = fly ? 40 : ps.cart ? 44 : 30, ox = fly ? 72 : ps.cart ? 40 : 14;
  const base = { x: p.x + f * ox, y: p.y, z: p.z + mz, face: f };
  const wid = WEAPON_IDS[p.weapon || 0];
  const pw = power() * (lv === 2 ? 2.4 : 1.5);
  p.atkT = 28; p.step = 3; p.window = 0; p.buffered = false; hitstop = Math.max(hitstop, 4); shake = lv === 2 ? 16 : 9; SE.throw3();
  if (st.shopMode) { shopThrow(3, lv); return; }
  st.chargeText = { text: CHARGE_NAMES[wid][lv - 1] + '！', t: 70 };
  if (wid === 'chikuwa') {
    st.shots.push({ ...base, kind: 'big', vx: f * (lv === 2 ? 7.5 : 6), dmg: 3 * pw, life: 90, hit: new Set(), lane: lv === 2 ? 24 : 16, pierce: true, knock: true, rot: 0, charged: lv, scale: lv === 2 ? 2.2 : 1.4 });
  } else if (wid === 'daikon') {
    // その場で大根を振り回して、まわりを全部なぎ払う
    const r = lv === 2 ? 90 : 58;
    for (const e of targets()) { const ex = e.isKaiju ? Math.max(e.x - 60, Math.min(p.x, e.x + 60)) : e.x; if (Math.hypot(ex - p.x, (e.y - p.y) * 2) < r + (e.isKaiju ? 30 : 0)) hitEnemy(e, { dmg: 2.5 * pw, face: e.x > p.x ? 1 : -1, kind: 'big', knock: true, charged: lv }); }
    st.fx.push({ kind: 'spin', x: p.x, y: p.y, r, t: 26 });
  } else if (wid === 'konnyaku') {
    // 地面を伝わる大波。当たった敵はしばらく動けない
    st.fx.push({ kind: 'wave', x: p.x, y: p.y, r: 0, maxR: lv === 2 ? W : 170, dmg: 1.6 * pw, hit: new Set(), t: 999, lv });
  } else {
    const xs = lv === 2 ? [70, 130, 190, 250, 310] : [120];
    xs.forEach((dx, k) => st.shots.push({ kind: 'meteor', x: p.x + f * dx, y: lv === 2 ? LANE_TOP + 8 + ((k * 23) % (LANE_BOT - LANE_TOP - 10)) : p.y, z: 200 + k * 30, vz: -5, vx: 0, dmg: (lv === 2 ? 3 : 4.5) * pw, life: 200, hit: new Set(), lane: 0, r: lv === 2 ? 44 : 60, face: f, charged: lv }));
  }
}
const COMBO_NAMES = {
  chikuwa: ['ちくわ投げ', 'ちくわ二本投げ', 'ちくわ大車輪'],
  daikon: ['大根転がし', '大根二枚がけ', '大根おろし雨'],
  konnyaku: ['跳ねこんにゃく', 'ぷるぷる盾', 'こんにゃく大地震'],
  tamago: ['たまご爆弾', 'たまご二連', 'ゆで卵メテオ'],
};
function swapWeapon() {
  const p = st.p;
  p.weapon = ((p.weapon || 0) + 1) % WEAPON_IDS.length; p.step = 0; p.window = 0;
  const id = WEAPON_IDS[p.weapon];
  SE.plop();
}
function explodeAt(x, y, r, dmg, face) {
  if (st.shopMode) for (const c of st.cust) if (Math.hypot(c.x - x, (c.y - y) * 2) < r) hitCustomer(c);
  for (const e of targets()) {
    const ex = e.isKaiju ? Math.max(e.x - 40, Math.min(x, e.x + 40)) : e.x;
    if (Math.hypot(ex - x, (e.y - y) * 2) < r + (e.isKaiju ? 20 : 0)) hitEnemy(e, { dmg, face: face || (e.x > x ? 1 : -1), kind: 'big', knock: true });
  }
  for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, sp = rand(1, 4); particles.push({ x: x + Math.cos(a) * 4, y: y - 10 + Math.sin(a) * 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: rand(16, 30), col: pick(['y', 'w', 'Y', 'o']), world: true }); }
  SE.bigHit(); shake = Math.max(shake, r > 40 ? 18 : 8);
}
// 地上での3連撃（ちくわ以外）
function doAttackOther(step, wid, base, f, bonus) {
  const p = st.p;
  if (wid === 'daikon') {
    if (step < 3) {
      p.atkT = 16; SE.daikon();
      const lanes = step === 1 ? [0] : [-8, 8];
      lanes.forEach((dy, k) => st.shots.push({ ...base, y: p.y + dy, z: 6, kind: 'daikon', vx: f * 4.2, dmg: 2 * bonus, life: 70, hit: new Set(), lane: 11, pierce: true, maxHits: 3, knock: true, rot: 0, delay: k * 4 }));
    } else {
      p.atkT = 36; SE.throw3(); st.finText = 70;
      st.fx.push({ kind: 'oroshi', x: p.x + f * 95, w: 140, t: 100, dmg: 1 * bonus });
    }
  } else if (wid === 'konnyaku') {
    if (step === 1) { p.atkT = 12; SE.konnyaku(); st.shots.push({ ...base, kind: 'konnyaku', vx: f * 5, vz: 2.4, dmg: 1 * bonus, life: 90, hit: new Set(), lane: 10, pierce: true, bounce: 3 }); }
    else if (step === 2) { p.atkT = 14; SE.konnyaku(); st.walls.push({ x: p.x + f * (p.ps.cart ? 70 : 34), y: p.y, face: f, t: 220 }); showToast('ぷるぷる盾！（敵の攻撃を防ぐ）', 900); }
    else {
      p.atkT = 34; SE.roar(); st.finText = 70; shake = 24;
      for (const e of targets()) { if (Math.abs(e.x - st.camX - W / 2) < W / 2 + 20) { hitEnemy(e, { dmg: 2 * bonus, face: e.x > p.x ? 1 : -1, kind: 'chikuwa' }); if (!e.isKaiju && !e.dead && e.state !== 'down' && e.state !== 'dead') { e.state = 'hurt'; e.t = -70; e.vx = 0; } } }
    }
  } else if (wid === 'tamago') {
    if (step < 3) {
      p.atkT = 14; SE.throw1();
      const vs = step === 1 ? [3.2] : [2.4, 4.0];
      vs.forEach((v, k) => st.shots.push({ ...base, kind: 'egg', vx: f * v, vz: 3.4, dmg: 2 * bonus, life: 140, hit: new Set(), lane: 12, r: 26, delay: k * 5 }));
    } else {
      p.atkT = 34; SE.throw3(); st.finText = 70;
      st.shots.push({ kind: 'meteor', x: p.x + f * 110, y: p.y, z: 230, vz: -5.5, vx: 0, dmg: 5 * bonus, life: 200, hit: new Set(), lane: 0, r: 50, face: f });
    }
  }
}
function updateWeaponFx() {
  // 大根おろしの雨
  for (const z of st.fx) {
    z.t--;
    if (z.kind === 'spin') continue;
    if (z.kind === 'wave') {
      z.r += 5;
      for (const e of targets()) if (!z.hit.has(e) && Math.abs(Math.abs((e.isKaiju ? Math.max(e.x - 60, Math.min(z.x, e.x + 60)) : e.x) - z.x) - z.r) < 8 && Math.abs(e.y - z.y) < 60) { z.hit.add(e); hitEnemy(e, { dmg: z.dmg, face: e.x > z.x ? 1 : -1, kind: 'big', charged: z.lv }); if (!e.isKaiju && !e.kasu && !e.dead && e.state !== 'down' && e.state !== 'dead') { e.state = 'hurt'; e.t = -60; e.vx = 0; } }
      if (frame % 2 === 0) for (const sgn of [-1, 1]) particles.push({ x: z.x + sgn * z.r, y: LANE_TOP + rand(0, LANE_BOT - LANE_TOP), vx: 0, vy: -1.5, life: 14, col: pick(['E', 'e', 'w']), world: true });
      if (z.r >= z.maxR) z.t = 0;
      continue;
    }
    if (z.t % 12 === 0) for (const e of targets()) if (Math.abs(e.x - z.x) < z.w / 2 + (e.isKaiju ? 30 : 0)) { hitEnemy(e, { dmg: z.dmg, face: 1, kind: 'chikuwa' }); e.slow = 60; }
    for (let i = 0; i < 3; i++) particles.push({ x: z.x + rand(-z.w / 2, z.w / 2), y: LANE_TOP - 60 + rand(-10, 10), vx: rand(-0.3, 0.3), vy: rand(2, 3.5), life: 26, col: 'w', world: true });
  }
  st.fx = st.fx.filter((z) => z.t > 0);
  // ぷるぷる盾
  for (const w of st.walls) {
    w.t--;
    for (const e of st.enemies) if (e.state !== 'dead' && Math.abs(e.y - w.y) < 20 && (e.x - w.x) * w.face > 0 && Math.abs(e.x - w.x) < 16) e.x = w.x + w.face * 16;
    if (st.hazards) for (const h of st.hazards) if (Math.abs(h.y - w.y) < 20 && Math.abs(h.x - w.x) < 12) h.life = 0;
  }
  st.walls = st.walls.filter((w) => w.t > 0);
}
function wallBlocks(e) { return st.walls && st.walls.some((w) => Math.abs(e.y - w.y) < 20 && (e.x - w.x) * w.face > 0 && Math.abs(e.x - w.x) < 40); }
function drawWeaponFx() {
  const cam = st.camX;
  for (const w of st.walls) {
    const x = w.x - cam, wob = Math.sin(frame / 4) * 1.5;
    ctx.fillStyle = 'rgba(124,124,124,.85)'; ctx.fillRect(Math.round(x - 6 - wob), Math.round(w.y - 44), Math.round(12 + wob * 2), 44);
    ctx.fillStyle = 'rgba(188,188,188,.6)'; ctx.fillRect(Math.round(x - 4), Math.round(w.y - 42), 2, 38);
    ctx.fillStyle = 'rgba(20,20,20,.5)'; for (let i = 0; i < 6; i++) ctx.fillRect(Math.round(x - 3 + (i % 2) * 4), Math.round(w.y - 40 + i * 7), 1.5, 1.5);
  }
  for (const z of st.fx) {
    if (z.kind === 'spin') { ctx.strokeStyle = 'rgba(255,255,255,' + (z.t / 26).toFixed(2) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(Math.round(z.x - cam), Math.round(z.y - 20), z.r, z.r / 2.2, 0, 0, Math.PI * 2); ctx.stroke(); const a = frame / 2; drawIngShot('daikon', z.x - cam + Math.cos(a) * z.r * 0.8, z.y - 20 + Math.sin(a) * z.r * 0.35, 2, a * 3); continue; }
    if (z.kind === 'wave') { ctx.fillStyle = 'rgba(124,124,124,.7)'; for (const sgn of [-1, 1]) { const wx = Math.round(z.x + sgn * z.r - cam); ctx.fillRect(wx - 4, LANE_TOP - 6, 8, LANE_BOT - LANE_TOP + 10); ctx.fillStyle = 'rgba(188,188,188,.8)'; ctx.fillRect(wx - 2, LANE_TOP - 12, 4, 8); ctx.fillStyle = 'rgba(124,124,124,.7)'; } continue; }
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(Math.round(z.x - z.w / 2 - cam), LANE_TOP - 70, z.w, H - LANE_TOP + 70);
  }
}
function drawIngShot(type, x, y, sc, rot) {
  const s = SPR['ing_' + type + '1']; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot); ctx.drawImage(s.img, -s.w / 2 * sc, -s.h / 2 * sc, s.w * sc, s.h * sc); ctx.restore();
}

// ---------- 怪獣（二足歩行の巨大怪獣。画面には足もとしか入らないほど大きい） ----------
const KAIJU_COLS = [['L', 'l', 'w'], ['q', 'e', 'c'], ['n', 'x', 'Y'], ['R', 'r', 'y'], ['v', 'V', 'C']];
const KAIJU_NAME = [['ガ', 'ゴ', 'ド', 'ザ', 'ボ', 'ギ', 'ジャ', 'ベ'], ['ル', 'ラ', 'ム', 'ガ', 'バ', 'ゾ', 'ノ'], ['ドン', 'ゴス', 'ガロ', 'ザウル', 'ギラ', 'モス', 'ドラス']];
const KW = 200, KH = 200;   // 元の絵の大きさ
const KSC = 2.4;            // 戦うときの拡大率（全身は約480ドット＝画面の高さの2倍以上）
const KFOOT = 87;           // 元の絵で、前足の中心のx
let kaijuSpr = null, kaijuGlow = null, kaijuBody = null, kaijuBodyGlow = null, kaijuHead = null, kaijuHeadGlow = null, kaijuBodyNA = null, kaijuHeadOpen = null, kaijuArm = null;
// 部分ごとに描く（頭を動かせるように、胴体と頭を別の絵にする）
function drawKaijuPart(px, oval, d, glow, part) {
  const [c1, c2, pc] = KAIJU_COLS[d.col];
  const plate = glow ? 'c' : pc, plate2 = glow ? 'w' : 'E';
  if (part !== 'head') {
    for (let i = 0; i < 70; i++) { const t = i / 70; px(118 + i, 150 + Math.round(t * t * 34) - Math.round(Math.sin(t * 3) * 4), c1, 4, Math.max(4, Math.round(22 * (1 - t)))); }
    for (let i = 0; i < 9; i++) {
      const bx = 92 + i * 8 + (i > 5 ? (i - 5) * 4 : 0), by = 30 + i * 13, h = (d.plates === 'big' ? 22 : 15) - Math.abs(i - 3) * 1.5;
      for (let k = 0; k < h; k++) px(bx + Math.round(k * 0.55), by - k + 6, k < h * 0.3 ? plate2 : plate, Math.max(1, Math.round((h - k) * 0.6)), 1);
    }
    oval(108, 118, 44, 58, c1); oval(92, 126, 24, 44, c2);
    for (let y = 92; y < 168; y += 7) px(76, y, c1, 30, 1);
    px(74, 160, c1, 26, 30); px(116, 156, c1, 28, 34); oval(86, 162, 16, 12, c1); oval(130, 160, 17, 12, c1);
    px(66, 188, c1, 36, 10); px(110, 188, c1, 38, 10);
    for (const x of [66, 76, 86, 110, 121, 132]) px(x, 196, 'w', 5, 4);
    if (part !== 'bodyNA') { px(60, 104, c1, 22, 9); px(54, 108, c1, 8, 8); px(50, 112, 'w', 3, 4); px(55, 115, 'w', 3, 4); }
    oval(82, 64, 22, 26, c1);
  }
  if (part !== 'body' && part !== 'bodyNA') {
    oval(56, 42, 30, 20, c1); px(22, 44, c1, 40, 16); px(18, 50, c1, 12, 10);
    if (part === 'headOpen') { // 口を大きく開けた頭（下あごが下がる）
      px(18, 54, '#5a1018', 40, 12); px(22, 56, '#8a2030', 30, 6);
      for (let i = 0; i < 6; i++) { px(22 + i * 6, 54, 'w', 3, 3); px(24 + i * 6, 63, 'w', 3, 3); }
      px(18, 66, c1, 40, 6); px(20, 70, c2, 34, 3);
    } else {
      px(20, 58, c2, 40, 4);
      for (let i = 0; i < 6; i++) px(22 + i * 6, 56, 'w', 3, 3);
    }
    px(18, 46, 'k', 3, 3);
    px(50, 32, 'y', 10, 6); px(54, 33, 'k', 4, 4); px(55, 33, 'w', 1, 1); px(48, 30, 'k', 13, 2);
    if (d.horn === 'one') { for (let i = 0; i < 12; i++) px(66 + i, 26 - i, 'w', 4, 3); }
    else if (d.horn === 'two') { for (let i = 0; i < 10; i++) { px(62 + i, 26 - i * 1.2, 'E', 3, 3); px(74 + i, 30 - i * 1.2, 'E', 3, 3); } }
    else { for (let i = 0; i < 5; i++) px(58 + i * 6, 22 - (i % 2) * 4, plate, 4, 6); }
    if (glow) { oval(36, 52, 10, 5, 'c'); px(14, 50, 'w', 10, 4); }
  }
}
const KHEAD = { x: 8, y: 6, w: 92, h: 60 }; // 元の絵の中の、頭の範囲
function buildKaijuSprites(d) {
  const mk = (glow, part) => makeSprite(KW, KH, (px, disc, oval) => drawKaijuPart(px, oval, d, glow, part));
  kaijuSpr = mk(false, 'all'); kaijuGlow = mk(true, 'all');
  kaijuBody = mk(false, 'body'); kaijuBodyGlow = mk(true, 'body');
  const head = (glow) => makeSprite(KHEAD.w, KHEAD.h, (px, disc, oval) => drawKaijuPart((x, y, a, b, c) => px(x - KHEAD.x, y - KHEAD.y, a, b, c), (cx, cy, rx, ry, col) => oval(cx - KHEAD.x, cy - KHEAD.y, rx, ry, col), d, glow, 'head'));
  kaijuHead = head(false); kaijuHeadGlow = head(true);
  // 空中戦の体の部品（腕を別に動かす・口を開ける）
  kaijuBodyNA = mk(false, 'bodyNA');
  const headOpen = () => makeSprite(KHEAD.w, KHEAD.h + 16, (px, disc, oval) => drawKaijuPart((x, y, a, b, c) => px(x - KHEAD.x, y - KHEAD.y, a, b, c), (cx, cy, rx, ry, col) => oval(cx - KHEAD.x, cy - KHEAD.y, rx, ry, col), d, false, 'headOpen'));
  kaijuHeadOpen = headOpen();
  kaijuArm = makeKaijuArm(d);
}
// 怪獣の腕（肩を原点に、下へ伸びる。爪は前＝左を向く）。KARM.ox, oy が肩
const KARM = { w: 70, h: 132, ox: 40, oy: 10 };
function makeKaijuArm(d) {
  const [c1, c2] = KAIJU_COLS[d.col];
  return makeSprite(KARM.w, KARM.h, (px, disc, oval) => {
    const O = KARM.ox, Y = KARM.oy;
    oval(O, Y + 4, 13, 12, c1);                                  // 肩
    for (let i = 0; i < 52; i++) { const w = 22 - i * 0.12; px(Math.round(O - w / 2 - i * 0.12), Y + i, c1, Math.round(w), 1); } // 上腕
    oval(O - 6, Y + 54, 11, 10, c1);                              // ひじ
    for (let i = 0; i < 46; i++) { const w = 17 - i * 0.1; px(Math.round(O - 8 - w / 2 - i * 0.28), Y + 54 + i, c1, Math.round(w), 1); } // 前腕
    for (let i = 0; i < 40; i++) px(O - 2 - i * 0.15, Y + 56 + i, c2, 3, 1);   // 腕の内側
    oval(O - 22, Y + 102, 12, 9, c1);                             // 手
    for (const [cx, cy] of [[-34, 100], [-36, 108], [-30, 114]]) { for (let i = 0; i < 9; i++) px(O + cx - i, Y + cy + Math.round(i * 0.5), 'w', Math.max(1, 4 - Math.floor(i / 3)), 2); }
  });
}
function makeKaijuDesign() {
  const name = '大怪獣' + pick(KAIJU_NAME[0]) + pick(KAIJU_NAME[1]) + pick(KAIJU_NAME[2]);
  return { name, col: Math.floor(Math.random() * KAIJU_COLS.length), horn: pick(['one', 'two', 'crest']), plates: pick(['big', 'small']), meters: Math.round(rand(90, 160)) };
}
function ensureKaiju() {
  if (!run.kaiju) {
    const d = makeKaijuDesign();
    // 空中戦は頭（弱点）を狙い続けられるので、そのぶん体力を多めにする
    const hp = Math.round(320 * power() * (1 + 0.1 * run.built.length) * (1 + Math.min(0.5, run.T / 60000 / 480)) * (isBuilt('wing') ? 2.2 : 1));
    run.kaiju = { d, name: d.name, hp, maxHp: hp, rage: false };
  }
  if (!kaijuSpr) buildKaijuSprites(run.kaiju.d);
}
// 怪獣の街：奥に並ぶ壊せるビル（引きのカットでも足りるよう広めに作る）
function makeBuildings() {
  const list = []; let x = -40;
  while (x < W / 0.28 + 400) { const w = Math.round(rand(34, 60)), h = Math.round(rand(70, 135)); list.push({ x, w, h, fall: 0, col: pick(['#8894b0', '#9aa4bc', '#7c86a4', '#a8a0b0']), win: pick(['y', 'Y', 'C']) }); x += w + Math.round(rand(2, 10)); }
  return list;
}
function smashBuildings(x0, x1, why) {
  for (const b of st.bldgs) if (b.fall === 0 && b.x + b.w > x0 && b.x < x1) {
    b.fall = 1; shake = Math.max(shake, 10); noise(0.5, 0.1);
    for (let i = 0; i < 14; i++) particles.push({ x: b.x + rand(0, b.w), y: LANE_TOP - 4 - rand(0, b.h), vx: rand(-1.5, 1.5), vy: rand(-2, 1), life: rand(30, 60), col: pick(['E', 'e', 'w', 'o']), world: true });
    if (why !== 'intro' && Math.random() < 0.6 && b.x > st.camX && b.x < st.camX + W) st.hazards.push({ kind: 'debris', x: b.x + b.w / 2, y: LANE_TOP + rand(6, LANE_BOT - LANE_TOP - 6), vx: 0, life: 70, dmg: 1, t: 0 });
  }
}
// 画面上での怪獣の各部の位置
const kBodyX = (k) => k.x - KFOOT * KSC, kBodyY = (k) => k.y + 4 - KH * KSC;
function kHeadHome(k) { return { x: kBodyX(k) + KHEAD.x * KSC, y: kBodyY(k) + KHEAD.y * KSC }; }
function kMouth(k) { const h = k.head; return { x: h.x + (20 - KHEAD.x) * KSC, y: h.y + (58 - KHEAD.y) * KSC }; }
function startKaiju() {
  ensureKaiju();
  const rk = run.kaiju, first = rk.hp >= rk.maxHp;
  st.bldgs = makeBuildings(); st.support = newSupport();
  st.kaiju = { isKaiju: true, name: rk.name, x: st.camX + W + (first ? 420 : 140), y: 190, hp: rk.hp, maxHp: rk.maxHp, atks: ['breath', 'tail', 'stomp', 'bite'], rage: rk.rage, cd: 160, cur: null, t: 0, flash: 0, minionT: 700, paused: false, intro: first ? 1 : 0, head: null };
  st.kaiju.head = kHeadHome(st.kaiju);
  st.zoom = first ? 0.3 : 1;
  st.locked = true; st.camLock = 0;
  showToast(first ? rk.name + '出現！' : '再戦！', 1600);
  SE.roar();
}
function checkRage(k) {
  if (k.rage || k.hp > k.maxHp / 2) return;
  k.rage = true; run.kaiju.rage = true; k.cur = null; k.cd = 60; k.weak = false;
  SE.roar(); shake = 30;
}
// 頭を目標の位置へ動かす（u=0で元の位置、1で目標）
function moveHead(k, tx, ty, u) { const h0 = kHeadHome(k), e = u * u * (3 - 2 * u); k.head = { x: h0.x + (tx - h0.x) * e, y: h0.y + (ty - h0.y) * e }; }
function updateKaiju() {
  const k = st.kaiju, p = st.p;
  if (k.hp <= 0 || k.paused || dialog) return;
  k.t++; if (k.flash) k.flash--;
  // 登場：引きの画面で歩いてきて、ビル街を熱線でなぎ払う → 寄りの画面に戻る
  if (k.intro) {
    k.head = kHeadHome(k);
    if (k.intro === 1) { if (k.x > st.camX + W - 100) { k.x -= 2.2; if (k.t % 34 === 0) { shake = 10; SE.bigHit(); } } else { k.intro = 2; k.cur = { id: 'breath', t: 0, ty: LANE_TOP - 90, high: true }; } return; }
  }
  if (st.zoom < 1 && !k.intro) st.zoom = Math.min(1, st.zoom + 0.012);
  const wantX = st.camX + W - 72;
  if (!k.cur) {
    k.x += Math.sign(wantX - k.x) * Math.min(Math.abs(wantX - k.x), 0.6);
    k.head = kHeadHome(k);
    if (k.t % 60 === 0) { shake = Math.max(shake, 5); SE.bigHit(); } // 地響き
    if (--k.cd <= 0) {
      const pool = k.atks.slice(); if (k.rage) pool.push('rubble', 'breath');
      const id = pick(pool);
      k.cur = { id, t: 0, ty: p.y, tx: Math.min(p.x, k.x - 110) };
      k.warnT = 40; // 「！」マークで予告
    }
  } else {
    const a = k.cur; a.t++;
    if (a.id === 'breath') {
      // 頭が上から降りてきて、背びれが光る → 口から熱線。着弾点が手前から奥へ走り、ビルも切り裂く
      const DOWN = 30, CH = a.high ? 40 : (k.rage ? 60 : 80), SW = 64, UP = 30;
      const hx = a.high ? kHeadHome(k).x : k.x - 300, hy = a.high ? kHeadHome(k).y : -34;
      if (a.t <= DOWN) moveHead(k, hx, hy, a.t / DOWN);
      else if (a.t > CH + SW) moveHead(k, hx, hy, Math.max(0, 1 - (a.t - CH - SW) / UP));
      k.weak = !a.high && a.t > DOWN && a.t < CH; // 溜めている間は口が弱点
      if (a.t === CH) { SE.roar(); shake = 22; }
      if (a.t >= CH && a.t < CH + SW) {
        const u = (a.t - CH) / SW;
        if (a.high) { a.bx = st.camX + W / st.zoom - u * (W / st.zoom + 60); smashBuildings(a.bx - 14, a.bx + 14, 'intro'); }
        else {
          const x0 = k.x - 70; a.bx = x0 - u * (x0 - (st.camX - 40));
          smashBuildings(a.bx - 6, a.bx + 6);
          if (frame % 2 === 0) particles.push({ x: a.bx, y: a.ty - 6, vx: rand(-2, 2), vy: rand(-4, -1), life: 24, col: pick(['y', 'w', 'o', 'c']), world: true });
          if (p.z < 30 && Math.abs(p.y - a.ty) < 13 && p.x > a.bx - 12 && p.x < x0 + 10) hurtPlayer(a.bx, 3);
        }
      }
      if (a.t > CH + SW + UP) { k.weak = false; if (a.high) k.intro = 0; endAtk(k, a.high ? 40 : 90); }
    } else if (a.id === 'bite') {
      // 巨大な頭で地面ごとかみつく。かんだ後はしばらく頭が下りたまま（顔を殴るチャンス）
      const hx = a.tx - 30 * KSC, hy = a.ty - 56 * KSC + 6;
      if (a.t <= 46) moveHead(k, hx, hy, a.t / 46);
      if (a.t === 46) { SE.bigHit(); shake = 18; if (p.z < 20 && Math.abs(p.x - a.tx) < 46 && Math.abs(p.y - a.ty) < 22) hurtPlayer(a.tx + 1, 2); a.headX = a.tx + 10; for (let i = 0; i < 20; i++) particles.push({ x: a.tx + rand(-40, 40), y: a.ty - rand(0, 10), vx: rand(-2, 2), vy: rand(-3, 0), life: 24, col: pick(['E', 'e', 'h']), world: true }); }
      k.weak = a.t > 46 && a.t < 150;
      if (a.t > 150) moveHead(k, hx, hy, Math.max(0, 1 - (a.t - 150) / 30));
      if (a.t > 180) { k.weak = false; a.headX = null; endAtk(k, 70); }
    } else if (a.id === 'tail') {
      // 画面の外から巨大な尻尾が道をなぎ払う（跳んでかわす）。通り道のビルも壊れる
      if (a.t >= 40 && a.t < 66) {
        const u = (a.t - 40) / 26; a.sx = st.camX + W + 40 - u * (W + 140);
        smashBuildings(a.sx - 12, a.sx + 12);
        if (p.z < 16 && Math.abs(p.x - a.sx) < 26) hurtPlayer(a.sx + 30, 2);
      }
      if (a.t > 76) endAtk(k, 70);
    } else if (a.id === 'stomp') {
      // もう片方の巨大な足が、空から降ってくる。衝撃波が左右に走る（跳んでかわす）
      if (a.t === 56) {
        SE.bigHit(); SE.roar(); shake = 26;
        if (Math.abs(p.x - a.tx) < 44 && p.z < 30) hurtPlayer(a.tx + 1, 2);
        st.hazards.push({ kind: 'wave', x: a.tx - 46, y: (LANE_TOP + LANE_BOT) / 2, vx: -3, life: 90, dmg: 1 }, { kind: 'wave', x: a.tx + 46, y: (LANE_TOP + LANE_BOT) / 2, vx: 3, life: 90, dmg: 1 });
        for (let i = 0; i < 30; i++) particles.push({ x: a.tx + rand(-50, 50), y: LANE_BOT - rand(0, 50), vx: rand(-3, 3), vy: rand(-3, 0), life: 30, col: pick(['E', 'e', 'w']), world: true });
      }
      if (a.t > 100) endAtk(k, 60);
    } else if (a.id === 'rubble') {
      if (a.t === 20) {
        const near = st.bldgs.filter((b) => b.fall === 0 && b.x > st.camX && b.x < st.camX + W).sort((b1, b2) => Math.abs(b1.x - p.x) - Math.abs(b2.x - p.x))[0];
        if (near) smashBuildings(near.x, near.x + near.w);
        for (let i = 0; i < 4; i++) st.hazards.push({ kind: 'debris', x: Math.max(st.camX + 20, Math.min(st.camX + W - 140, p.x + (i - 1.5) * 44 + rand(-10, 10))), y: LANE_TOP + rand(6, LANE_BOT - LANE_TOP - 6), vx: 0, life: 70, dmg: 1, t: 0 });
        st.hazards.push({ kind: 'debris', x: p.x, y: p.y, vx: 0, life: 70, dmg: 1, t: 0 });
      }
      if (a.t > 40) endAtk(k, 40);
    }
  }
  if (--k.minionT <= 0) { k.minionT = k.hp < k.maxHp / 4 ? 420 : 700; for (let i = 0; i < 2; i++) spawnEnemy(pick(['g', 'bomb', 'shield', 'rush'])); }
  // 足もとに近づきすぎると踏まれる
  if (Math.abs(p.x - k.x) < 30 + (p.ps.cart ? 40 : 0) && p.z < 20 && k.t % 30 === 0) hurtPlayer(k.x, 1);
}
function endAtk(k, cd) { k.cur = null; k.cd = Math.max(34, Math.round(cd * (k.rage ? 0.65 : 1) / Math.min(1.6, diff()))); }
function kaijuDefeated() {
  const k = st.kaiju; if (k.dead) return;
  k.dead = true; run.kaijuDead = true; run.kaiju.hp = 0; shake = 60; SE.roar();
  const cx = k.air ? k.ax + 150 : k.x, cy = k.air ? k.ay + 250 : k.y;
  for (let i = 0; i < 160; i++) particles.push({ x: cx + rand(-80, 200), y: cy - rand(0, 220), vx: rand(-3, 3), vy: rand(-4, 1), life: rand(40, 90), col: pick(['y', 'o', 'w', 'r']), world: true });
  st.zoomOutEnd = true;
  setTimeout(() => endGame(true), 3200);
}
// ---------- 怪獣と街の描画 ----------
function drawCityBack() {
  const cam = st.camX, z = st.zoom || 1, right = cam + W / z + 40;
  ctx.fillStyle = 'rgba(60,20,40,.35)'; ctx.fillRect(-W, -H * 3, W / z + W * 2, LANE_TOP - 4 + H * 3);
  for (const b of st.bldgs) {
    const x = Math.round(b.x - cam); if (b.x > right || x + b.w < -W) continue;
    if (b.fall > 0 && b.fall < 60) b.fall++;
    const sink = b.fall > 0 ? Math.min(b.h - 14, b.fall * b.h / 50) : 0, h = b.h - sink, y = LANE_TOP - 4 - h;
    ctx.fillStyle = b.col; ctx.fillRect(x, y, b.w, h);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x + b.w - 5, y, 5, h);
    if (b.fall === 0) { ctx.fillStyle = P[b.win]; for (let wy = y + 6; wy < LANE_TOP - 12; wy += 10) for (let wx = x + 5; wx < x + b.w - 8; wx += 9) if ((wx * 7 + wy * 3) % 5) ctx.fillRect(wx, wy, 4, 5); }
    else {
      ctx.fillStyle = P.d; for (let i = 0; i < b.w; i += 6) ctx.fillRect(x + i, y - ((i * 13) % 9), 6, 9);
      if (b.fall < 60 && frame % 3 === 0) particles.push({ x: b.x + rand(0, b.w), y: y - rand(0, 10), vx: rand(-0.4, 0.4), vy: -0.8, life: 40, col: 'E', world: true });
    }
  }
}
function drawKaiju(k) {
  if (k.flash > 2) ctx.globalAlpha = 0.75;
  const cam = st.camX, a = k.cur;
  const charging = a && a.id === 'breath' && a.t < (a.high ? 40 : k.rage ? 60 : 80) && frame % 8 < 5;
  const bx = kBodyX(k) - cam, by = kBodyY(k);
  ctx.drawImage((charging ? kaijuBodyGlow : kaijuBody).img, Math.round(bx), Math.round(by), Math.round(KW * KSC), Math.round(KH * KSC));
  // 首（体から頭までを太い帯でつなぐ）
  const h = k.head, home = kHeadHome(k), [c1] = KAIJU_COLS[run.kaiju.d.col];
  if (Math.hypot(h.x - home.x, h.y - home.y) > 2) {
    const nx = bx + 72 * KSC, ny = by + 56 * KSC, hx = h.x - cam + 70 * KSC, hy = h.y + 30 * KSC;
    ctx.strokeStyle = P[c1]; ctx.lineWidth = 32 * KSC; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.quadraticCurveTo((nx + hx) / 2 + 40, Math.min(ny, hy) - 30, hx, hy); ctx.stroke(); ctx.lineCap = 'butt';
  }
  ctx.drawImage((charging ? kaijuHeadGlow : kaijuHead).img, Math.round(h.x - cam), Math.round(h.y), Math.round(KHEAD.w * KSC), Math.round(KHEAD.h * KSC));
  // 熱線
  if (a && a.id === 'breath' && a.bx !== undefined) {
    const CH = a.high ? 40 : (k.rage ? 60 : 80);
    if (a.t >= CH && a.t < CH + 64) {
      const m = kMouth(k), gy = a.high ? a.ty : a.ty - 6;
      for (const [w, col] of [[18, 'rgba(120,220,255,.5)'], [8, 'rgba(255,255,255,.95)']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(Math.round(m.x - cam), Math.round(m.y)); ctx.lineTo(Math.round(a.bx - cam), Math.round(gy)); ctx.stroke(); }
      ctx.fillStyle = frame % 4 < 2 ? P.w : P.y; ctx.beginPath(); ctx.arc(Math.round(a.bx - cam), Math.round(gy), 14, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  if (k.weak && frame % 12 < 7) { const m = kMouth(k); text(a && a.id === 'bite' ? 'チャンス！顔を殴れ！' : '弱点！', Math.round(Math.max(60, Math.min(W - 60, m.x - cam + 40))), Math.round(Math.max(20, Math.min(H - 30, m.y - 10))), 11, 'y'); }
}
// 画面の手前に描くもの（巨大な足・尻尾）
function drawKaijuFront(k) {
  const a = k.cur, cam = st.camX; if (!a) return;
  if (a.id === 'stomp') {
    // 足の裏（前足の部分を切り出して、上から降らせる）
    const fy = a.t < 56 ? -260 + Math.min(1, a.t / 56) ** 2 * (LANE_BOT + 10 - (-260) - 48 * KSC) : a.t < 80 ? LANE_BOT + 10 - 48 * KSC : LANE_BOT + 10 - 48 * KSC - (a.t - 80) * 14;
    // 足だけでなく、空から伸びるすねも描く（巨大な足が降ってくると分かるように）
    const [c1, c2] = KAIJU_COLS[run.kaiju.d.col], fx = Math.round(a.tx - 22 * KSC - cam);
    ctx.fillStyle = P[c1]; ctx.fillRect(fx + 14, -20, Math.round(44 * KSC) - 34, Math.round(fy) + 30);
    ctx.fillStyle = P[c2]; ctx.fillRect(fx + 22, -20, 10, Math.round(fy) + 30);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(fx + Math.round(44 * KSC) - 30, -20, 10, Math.round(fy) + 30);
    if (a.t < 56 && a.t > 30) { ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 5; i++) ctx.fillRect(fx + 10 + i * 20, Math.round(fy) - 30 - (frame * 7 + i * 13) % 40, 2, 18); }
    ctx.drawImage(kaijuBody.img, 62, 152, 44, 48, fx, Math.round(fy), Math.round(44 * KSC), Math.round(48 * KSC));
  }
  if (a.id === 'tail') drawKaTail(kgTail(k));
}
// 地上戦の尻尾：怪獣の後ろで振りかぶり（高く持ち上げてしならせる）→ 道を手前から奥へなぎ払う
function kgTail(k) {
  const a = k.cur, t = a.t, cam = st.camX, A = { x: k.x + 70 - cam, y: LANE_TOP - 70 };
  const hi = { x: k.x - 90 - cam, y: LANE_TOP - 170 };
  let tip, C;
  if (t < 40) { const u = easeIO(t / 26), q = t > 24 ? Math.sin(t / 2.5) * 4 : 0; tip = { x: lerp(A.x + 60, hi.x, u) + q, y: lerp(A.y + 20, hi.y, u) - q }; C = { x: A.x + 90, y: lerp(A.y, A.y - 120, u) }; }
  else if (t < 66) { const u = (t - 40) / 26; tip = { x: (a.sx || A.x) - cam, y: lerp(hi.y, 186, Math.min(1, u * 3)) }; C = { x: lerp(A.x + 90, (A.x + tip.x) / 2, u), y: lerp(A.y - 120, 206, Math.min(1, u * 2)) }; }
  else { const u = easeIO((t - 66) / 10); tip = { x: lerp(-120, A.x + 60, u), y: lerp(186, A.y + 20, u) }; C = { x: lerp(W / 2, A.x + 90, u), y: 206 }; }
  const pts = [];
  for (let i = 0; i <= 32; i++) { const u = i / 32, v = 1 - u; pts.push({ x: v * v * A.x + 2 * v * u * C.x + u * u * tip.x, y: v * v * A.y + 2 * v * u * C.y + u * u * tip.y, r: lerp(36, 7, u) }); }
  return pts;
}
function drawKaijuWarn(k) {
  const a = k.cur, cam = st.camX; if (!a) return;
  ctx.fillStyle = frame % 6 < 3 ? 'rgba(255,0,0,.35)' : 'rgba(255,255,0,.25)';
  if (a.id === 'breath' && !a.high && a.t < (k.rage ? 60 : 80)) ctx.fillRect(0, Math.round(a.ty - 13), Math.round(k.x - 70 - cam), 26);
  if (a.id === 'tail' && a.t < 40) { ctx.fillRect(0, LANE_TOP - 4, W, LANE_BOT - LANE_TOP + 8); for (let i = 0; i < 4; i++) text('◀', W - 60 - ((frame * 3 + i * 80) % (W - 60)), LANE_TOP + 20, 14, 'r'); }
  if (a.id === 'stomp' && a.t < 56) { const r = 30 + a.t * 0.5; ctx.beginPath(); ctx.ellipse(Math.round(a.tx - cam), Math.round((LANE_TOP + LANE_BOT) / 2), r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
  if (a.id === 'bite' && a.t < 46) { ctx.beginPath(); ctx.ellipse(Math.round(a.tx - cam), Math.round(a.ty), 46, 18, 0, 0, Math.PI * 2); ctx.fill(); }
}
// 全身図の小窓（自分がどこにいるか＝どれだけ大きいか）
function drawKaijuMap(k) {
  if (!kaijuSpr || (st.zoom || 1) < 1) return;
  const x = 4, y = 56, s = 0.24, w = Math.round(KW * s), h = Math.round(KH * s);
  ctx.fillStyle = 'rgba(0,0,20,.55)'; ctx.fillRect(x, y, w + 10, h + 16);
  ctx.drawImage(kaijuSpr.img, x + 5, y + 4, w, h);
  ctx.fillStyle = frame % 20 < 12 ? P.r : P.w; ctx.fillRect(x + 5 + Math.round(KFOOT * s) - 14, y + 4 + h - 2, 2, 2);
  text('全長' + run.kaiju.d.meters + 'm', x + 5 + w / 2, y + h + 10, 7, 'w');
}
function updateHelpers() { updateSupport(); }

// =====================================================================
// 怪獣戦（空中戦）：プロペラで飛べるなら、空を飛びながら怪獣の上半身と戦う
// 怪獣は画面の右に立ち、頭（弱点）と胴体を狙う。飛べないときは地上戦（足もと）になる
// =====================================================================
const KA = 1.45; // 空中戦での怪獣の拡大率（上半身だけで画面の高さを超える）
function startKaijuAir() {
  setPhase('street'); closePanels(); resetInputs(); ensureKaiju();
  const p = newPlayer(); p.x = 100; p.y = 150;
  const rk = run.kaiju, first = rk.hp >= rk.maxHp;
  st = { space: true, kaijuAir: true, waves: [], waveN: 0, nextWave: 1e9, items: [], rings: [], finCd: 0, warnT: 0, mod: SORTIES.space, mats0: { ...run.mats }, p, enemies: [], shots: [], ebul: [], drops: [], t: 0, motherAt: 1e9, mother: null, cleared: false, combo: 0, comboT: 0, finText: 0, camX: 0, helpers: [], hazards: [], support: newSupport(), city: makeAirCity(), burns: [] };
  st.kaiju = { isKaiju: true, air: true, name: rk.name, hp: rk.hp, maxHp: rk.maxHp, rage: rk.rage, ax: W - 222, ay: first ? 250 : 16, cd: 120, cur: null, t: 0, flash: 0, intro: first ? 1 : 0, paused: false };
  $('btnAttack').textContent = '撃つ';
  showToast(first ? rk.name + '出現！' : '再戦！', 1600);
  SE.roar();
}
function makeAirCity() { const a = []; for (let x = -10; x < W + 40; x += Math.round(rand(16, 30))) a.push({ x, w: Math.round(rand(14, 26)), h: Math.round(rand(14, 46)), burn: 0 }); return a; }
// 元の絵の座標 → 画面の座標
const kaPt = (k, x, y) => ({ x: k.ax + x * KA, y: k.ay + y * KA });
// ---- 空中戦の怪獣の骨組み：体・頭・腕・尻尾を別々に動かして、技ごとに予備動作から見せる ----
const KA_HIP = [110, 190], KA_NECK = [80, 64], KA_SHOULDER = [74, 100], KA_MOUTH = [18, 60], KA_CLAW = [-44, 108];
const mMul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const mT = (x, y) => [1, 0, 0, 1, x, y], mR = (r) => [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0], mS = (v) => [v, 0, 0, v, 0, 0];
const mAp = (M, x, y) => ({ x: M[0] * x + M[2] * y + M[4], y: M[1] * x + M[3] * y + M[5] });
const easeIO = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const BREATH_CH = (k) => (k.rage ? 60 : 80);
// 技ごとの姿勢（lean：上体の反り＋/前のめり−、head：頭の上向き＋、arm：腕の振り上げ＋）
function kaPose(k) {
  const a = k.cur, t = a ? a.t : 0, br = Math.sin(k.t / 28);
  const P = { lean: br * 0.012, head: br * 0.025, hx: 0, hy: br * 1.2, open: false, arm: 0.28 + br * 0.05, glow: null, shakeX: 0 };
  if (!a || k.intro) return P;
  if (a.id === 'breath') {
    const CH = BREATH_CH(k);
    if (t < CH) { const u = easeIO(t / 30); P.head = 0.32 * u; P.hx = 8 * u; P.hy = -10 * u; P.lean = 0.06 * u; P.open = t > 18; P.glow = t / CH; P.arm = 0.28 - 0.25 * u; P.shakeX = t > CH - 16 ? Math.sin(t * 2) * 1 : 0; }
    else if (t < CH + 50) { P.head = -0.1 + Math.sin(t * 1.7) * 0.012; P.hx = -8; P.hy = 4; P.open = true; P.lean = -0.06; P.glow = 1; P.shakeX = Math.sin(t * 2) * 1.5; }
    else { const u = easeIO((t - CH - 50) / 12); P.head = lerp(-0.1, 0, u); P.hx = lerp(-8, 0, u); P.hy = lerp(4, 0, u); P.open = u < 0.5; P.lean = lerp(-0.06, 0, u); }
  } else if (a.id === 'spines') {
    const u = easeIO(t / 22) * (1 - easeIO((t - 104) / 10)); P.lean = -0.08 * u; P.head = -0.14 * u; P.hy = 4 * u; P.glow = (t % 36) / 36; P.spines = true;
  } else if (a.id === 'claw') {
    if (t < 36) { const u = easeIO(t / 32); P.arm = lerp(0.28, 2.7, u); P.lean = 0.06 * u; P.head = 0.08 * u; }
    else if (t < 46) { const u = easeIO((t - 36) / 9); P.arm = lerp(2.7, -0.2, u); P.lean = lerp(0.06, -0.12, u); P.head = -0.1; P.open = true; P.swing = true; }
    else { const u = easeIO((t - 46) / 24); P.arm = lerp(-0.2, 0.28, u); P.lean = lerp(-0.12, 0, u); }
  } else if (a.id === 'tail') {
    const u = easeIO(t / 30) * (1 - easeIO((t - 76) / 14)); P.lean = 0.05 * u; P.head = 0.1 * u; P.hx = -4 * u; P.arm = 0.6 * u + 0.28;
  } else if (a.id === 'roar') {
    const u = easeIO(t / 16) * (1 - easeIO((t - 54) / 16)); P.head = 0.45 * u; P.hx = 6 * u; P.hy = -12 * u; P.open = u > 0.3; P.lean = 0.08 * u; P.arm = 0.28 + 0.9 * u; P.shakeX = u > 0.8 ? Math.sin(t * 3) * 2.5 : 0;
  }
  return P;
}
function kaXf(k, P) {
  P = P || kaPose(k);
  const base = mMul(mT(k.ax + P.shakeX, k.ay), mS(KA));
  const body = mMul(base, mMul(mT(KA_HIP[0], KA_HIP[1]), mMul(mR(P.lean), mT(-KA_HIP[0], -KA_HIP[1]))));
  const head = mMul(body, mMul(mT(KA_NECK[0] + P.hx, KA_NECK[1] + P.hy), mMul(mR(P.head), mT(-KA_NECK[0], -KA_NECK[1]))));
  const arm = mMul(body, mMul(mT(KA_SHOULDER[0], KA_SHOULDER[1]), mR(P.arm)));
  return { body, head, arm, P };
}
const kaMouth = (k) => mAp(kaXf(k).head, KA_MOUTH[0], KA_MOUTH[1]);
// 背びれ（i=0 が頭側）の位置
const kaPlate = (i) => [92 + i * 8 + (i > 5 ? (i - 5) * 4 : 0) + 3, 30 + i * 13 - 2];
// 尻尾（画面の右下から出てきて、下半分をなぎ払う）。点の列 {x, y, r}
function kaTail(k) {
  const a = k.cur; if (!a || a.id !== 'tail') return null;
  const t = a.t, A = { x: W + 40, y: H + 60 };
  let tip, C;
  if (t < 50) { const u = easeIO(t / 28), q = Math.sin(t / 3) * (t > 28 ? 3 : 0); tip = { x: lerp(W + 80, W - 70, u) + q, y: lerp(H + 90, 92, u) - q }; C = { x: W + 30, y: lerp(H + 60, 170, u) }; }
  else if (t < 76) { const u = easeIO((t - 50) / 26); tip = { x: lerp(W - 70, -110, u), y: lerp(92, 192, Math.min(1, u * 2.5)) }; C = { x: lerp(W + 10, W * 0.45, u), y: lerp(170, 214, u) }; }
  else { const u = easeIO((t - 76) / 16); tip = { x: lerp(-110, W + 80, u), y: lerp(192, H + 90, u) }; C = { x: lerp(W * 0.45, W + 30, u), y: 214 }; }
  const pts = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30, v = 1 - u; pts.push({ x: v * v * A.x + 2 * v * u * C.x + u * u * tip.x, y: v * v * A.y + 2 * v * u * C.y + u * u * tip.y, r: lerp(30, 5, u) }); }
  return pts;
}
function kaRegions(k) {
  const X = kaXf(k), bb = (M, x0, y0, x1, y1) => { const c = [mAp(M, x0, y0), mAp(M, x1, y0), mAp(M, x0, y1), mAp(M, x1, y1)]; const xs = c.map((q) => q.x), ys = c.map((q) => q.y); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; };
  return { head: bb(X.head, 14, 22, 88, 66), body: bb(X.body, 70, 66, 150, 200) };
}
const clawBox = (k) => ({ x: k.ax - 90, y: k.ay + 100, w: 180, h: 130 });
function endAtkAir(k, cd) { k.cur = null; k.weak = false; k.cd = Math.max(30, Math.round(cd * (k.rage ? 0.6 : 1) / Math.min(1.6, diff()))); }
function updateKaijuAir() {
  const k = st.kaiju, p = st.p;
  if (!k || k.hp <= 0 || k.paused || dialog) return;
  k.t++; if (k.flash) k.flash--;
  // 登場：画面の下から、ゆっくりせり上がってくる
  if (k.intro) {
    k.ay += (16 - k.ay) * 0.022;
    if (k.t % 28 === 0) { shake = 12; SE.bigHit(); }
    if (k.ay < 22) { k.intro = 0; k.cur = { id: 'roar', t: 0 }; }
    return;
  }
  k.ax = W - 222 + Math.sin(k.t / 70) * 5; // 画面の右端に寄せて、おじさんが飛び回れる範囲を広くとる
  if (!k.cur) {
    if (--k.cd <= 0) {
      const pool = ['breath', 'spines', 'claw', 'tail', 'breath', 'spines', 'claw'];
      if (k.t > 600) pool.push('roar');
      if (k.rage) pool.push('breath', 'spines', 'tail');
      const id = pick(pool);
      k.cur = { id, t: 0 };
      k.warnT = 40;
    }
  } else {
    const a = k.cur; a.t++;
    if (a.id === 'breath') {
      // 口に光が集まる（この間、頭は弱点） → 狙った線に沿って熱線。怒ると線が追いかけてくる
      const CH = BREATH_CH(k), FIRE = 50, m = kaMouth(k);
      if (a.t < CH && a.t % 3 === 0) { const an = Math.random() * 6.3, r = rand(40, 70); particles.push({ x: m.x + Math.cos(an) * r, y: m.y + Math.sin(an) * r, vx: -Math.cos(an) * r / 14, vy: -Math.sin(an) * r / 14, life: 14, col: pick(['C', 'w', 'c']), world: true }); }
      k.weak = a.t < CH;
      const pc = spaceCenter(p), want = Math.atan2(pc.y - m.y, pc.x - m.x);
      if (a.t < CH - 14 || a.aim === undefined) a.aim = want;
      if (a.t === CH) { SE.roar(); shake = 18; }
      if (a.t >= CH && a.t < CH + FIRE) {
        if (k.rage) a.aim += Math.max(-0.008, Math.min(0.008, want - a.aim));
        const dx = Math.cos(a.aim), dy = Math.sin(a.aim), px = pc.x - m.x, py = pc.y - m.y;
        if (px * dx + py * dy > 0 && Math.abs(px * dy - py * dx) < 20) spaceHurt(3);
        // 線の先の街が燃える
        const t = (H - 10 - m.y) / (dy || 0.001); if (t > 0) { const gx = m.x + dx * t; for (const b of st.city) if (!b.burn && Math.abs(b.x + b.w / 2 - gx) < 14) b.burn = 1; }
      }
      if (a.t > CH + FIRE + 8) endAtkAir(k, 80);
    } else if (a.id === 'spines') {
      // 背びれが光って、光の弾をばらまく
      if (a.t >= 36 && a.t < 104 && a.t % (k.rage ? 10 : 14) === 0) {
        // 自分のほうへ扇形に飛んでくる（すき間を抜ける）
        const pl = kaPlate(Math.floor(rand(1, 8))), o = mAp(kaXf(k).body, pl[0], pl[1]), pc = spaceCenter(p), base = Math.atan2(pc.y - o.y, pc.x - o.x) + rand(-0.12, 0.12);
        for (let j = 0; j < 8; j++) particles.push({ x: o.x, y: o.y, vx: rand(-2, 2), vy: rand(-2, 2), life: 10, col: 'C', world: true });
        const n = k.rage ? 7 : 5;
        for (let i = 0; i < n; i++) { const ang = base + (i - (n - 1) / 2) * 0.2; st.ebul.push({ x: o.x, y: o.y, vx: Math.cos(ang) * 2.4, vy: Math.sin(ang) * 2.4 }); }
        SE.tick();
      }
      if (a.t > 112) endAtkAir(k, 60);
    } else if (a.id === 'claw') {
      // 巨大な腕のなぎ払い（近くにいると当たる）
      // 振り上げて（予備動作）→ 弧を描いて振り下ろす。爪と腕の通り道に当たり判定
      if (a.t === 36) { SE.bigHit(); shake = 10; }
      if (a.t >= 36 && a.t < 46 && !a.hit) {
        const X = kaXf(k), pc = spaceCenter(p);
        for (const [lx, ly, r] of [[KA_CLAW[0], KA_CLAW[1], 26], [-26, 80, 22], [-10, 50, 20]]) { const q = mAp(X.arm, lx, ly); if (Math.hypot(q.x - pc.x, q.y - pc.y) < r) { a.hit = true; spaceHurt(2); break; } }
      }
      if (a.t > 70) endAtkAir(k, 50);
    } else if (a.id === 'tail') {
      // 画面の下半分を、尻尾が右から左へなぎ払う
      if (a.t === 50) { SE.roar(); shake = 14; }
      if (a.t >= 50 && a.t < 76) {
        const pts = kaTail(k), pc = spaceCenter(p);
        if (!a.hit && pts.some((q) => Math.hypot(q.x - pc.x, q.y - pc.y) < q.r + 10)) { a.hit = true; spaceHurt(2); }
        const tip = pts[pts.length - 1]; for (const b of st.city) if (!b.burn && Math.abs(b.x - tip.x) < 24) { b.burn = 1; shake = Math.max(shake, 4); }
      }
      if (a.t > 92) endAtkAir(k, 60);
    } else if (a.id === 'roar') {
      // 咆哮：衝撃で押し戻され、手下のUFOが来る
      if (a.t === 20) { SE.roar(); shake = 26; p.x = Math.max(70, p.x - 40); spawnSpace('ufo'); spawnSpace('ufo'); if (k.rage) spawnSpace('sniper'); }
      if (a.t > 70) endAtkAir(k, 50);
    }
  }
  // 体に触れると痛い
  const pb = spaceCore(p, 8), R = kaRegions(k);
  if (p.inv === 0 && p.dashT === 0 && (overlapBox(pb, R.head) || overlapBox(pb, R.body))) { spaceHurt(1); p.x -= 24; }
}
// 自分の弾が怪獣に当たったか（頭は弱点）
function kaShotHit(s) {
  const k = st.kaiju; if (!k || k.hp <= 0 || k.intro || s.life <= 0 || s.hit.has(k)) return false;
  const R = kaRegions(k), r = s.kind === 'big' || s.big ? 14 : 5;
  const inBox = (b) => s.x > b.x - r && s.x < b.x + b.w + r && s.y > b.y - r && s.y < b.y + b.h + r;
  const part = inBox(R.head) ? 'head' : inBox(R.body) ? 'body' : null;
  if (!part) return false;
  s.hit.add(k);
  const dmg = s.dmg * (s.boom ? 1.3 : 1);
  kaijuAirDamage(dmg, s.x, s.y, part);
  if (s.boom) { for (let i = 0; i < 20; i++) { const a = Math.random() * 6.3, sp = rand(1, 4); particles.push({ x: s.x, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 22, col: pick(['y', 'w', 'o']), world: true }); } }
  if (!s.pierce || s.boom) s.life = 0;
  return true;
}
function kaijuAirDamage(dmg, x, y, part) {
  const k = st.kaiju; if (!k || k.hp <= 0) return;
  const mul = part === 'head' ? (k.weak ? 1.8 : 1.25) : 1;
  k.hp -= dmg * mul; k.flash = 4; st.combo++; st.comboT = 100;
  SE.hit(); if (part === 'head') shake = Math.max(shake, 3);
  for (let i = 0; i < 6; i++) particles.push({ x, y, vx: rand(-2, 2), vy: rand(-2, 2), life: 14, col: part === 'head' ? 'y' : 'w', world: true });
  if (part === 'head' && frame % 8 === 0) floaters.push({ text: k.weak ? '弱点！×2' : '頭！', x, y: y - 14, life: 30, col: 'y' });
  if (k.hp <= 0) kaijuDefeated(); else checkRage(k);
}
// ---------- 描画 ----------
function renderKaijuAir() {
  const k = st.kaiju;
  // 夕焼けの空と、燃える街
  const bands = ['#3c2c6c', '#6c3c78', '#a84c70', '#d8705c', '#f09c5c', '#f8c070'];
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, Math.round(i * H / bands.length), W, Math.ceil(H / bands.length)); });
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(40,30,40,.35)'; const sx = (i * 97 + frame * 0.2) % (W + 60) - 30; ctx.beginPath(); ctx.ellipse(sx, 150 - (frame * 0.3 + i * 40) % 140, 26, 14, 0, 0, Math.PI * 2); ctx.fill(); }
  for (const b of st.city) {
    ctx.fillStyle = b.burn ? '#3a2a2a' : '#4a4a70'; ctx.fillRect(b.x, H - b.h, b.w, b.h);
    if (!b.burn) { ctx.fillStyle = P.Y; for (let y = H - b.h + 4; y < H - 4; y += 7) ctx.fillRect(b.x + 3, y, 3, 3); }
    else { if (b.burn < 400) b.burn++; ctx.fillStyle = frame % 6 < 3 ? P.o : P.y; ctx.fillRect(b.x + 2, H - b.h - 6 + (frame % 4), b.w - 4, 6); }
  }
  if (!k) return;
  const a = k.cur, X = kaXf(k), KP = X.P;
  // 予告：腕の通り道（振り上げている間）・尻尾が来る範囲
  if (a && a.id === 'claw' && a.t >= 6 && a.t < 36) {
    const Ps = { ...KP, lean: -0.12 }, sw = [];
    for (let i = 0; i <= 14; i++) { const ang = lerp(2.7, -0.2, i / 14); const M = kaXf(k, { ...Ps, arm: ang }).arm; sw.push(mAp(M, KA_CLAW[0], KA_CLAW[1])); }
    const sh = mAp(X.body, KA_SHOULDER[0], KA_SHOULDER[1]);
    ctx.fillStyle = frame % 8 < 4 ? 'rgba(255,40,40,.28)' : 'rgba(255,200,0,.18)'; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); for (const q of sw) ctx.lineTo(q.x, q.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,80,60,.9)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); sw.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); ctx.setLineDash([]);
  }
  if (a && a.id === 'tail' && a.t < 50 && a.t > 8) {
    ctx.fillStyle = frame % 8 < 4 ? 'rgba(255,40,40,.26)' : 'rgba(255,200,0,.16)'; ctx.fillRect(0, 158, W, H - 158);
    for (let i = 0; i < 5; i++) text('◀', W - 40 - ((frame * 3 + i * 60) % (W - 40)), 190, 14, 'r');
  }
  const tail = kaTail(k);
  if (tail && a.t < 50) drawKaTail(tail); // 振りかぶっている尻尾は体の後ろ
  if (!(k.hp <= 0 && frame % 4 < 2)) {
    const put = (M, spr, x, y) => { ctx.save(); ctx.transform(...M); ctx.drawImage(spr.img, x, y); ctx.restore(); };
    put(X.body, kaijuBodyNA, 0, 0);
    // 背びれが光る（熱線は尻尾側から頭へ、光の弾は波のように）
    if (KP.glow !== null) for (let i = 0; i < 9; i++) {
      const pos = (8 - i) / 8, on = KP.spines ? Math.abs(pos - KP.glow) < 0.22 : pos <= KP.glow * 1.15;
      if (!on) continue;
      const q = mAp(X.body, ...kaPlate(i));
      ctx.fillStyle = 'rgba(150,235,255,.55)'; ctx.beginPath(); ctx.arc(q.x, q.y, 11, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(q.x, q.y, 5, 0, 7); ctx.fill();
    }
    // 振り下ろしの残像
    if (KP.swing) for (const back of [0.5, 1.0]) { ctx.globalAlpha = 0.25 / back; put(kaXf(k, { ...KP, arm: Math.min(2.7, KP.arm + back) }).arm, kaijuArm, -KARM.ox, -KARM.oy); ctx.globalAlpha = 1; }
    put(X.arm, kaijuArm, -KARM.ox, -KARM.oy);
    put(X.head, KP.open ? kaijuHeadOpen : kaijuHead, KHEAD.x, KHEAD.y);
    if (a && a.id === 'breath' && a.t < BREATH_CH(k)) { const m = kaMouth(k); ctx.fillStyle = 'rgba(160,230,255,.9)'; ctx.beginPath(); ctx.arc(m.x, m.y, 3 + a.t / 7, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(m.x, m.y, 2 + a.t / 14, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // 熱線の狙いと発射
  if (a && a.id === 'breath') {
    const CH = BREATH_CH(k), m = kaMouth(k), dx = Math.cos(a.aim || Math.PI), dy = Math.sin(a.aim || 0);
    if (a.t < CH) {
      ctx.strokeStyle = frame % 6 < 3 ? 'rgba(255,40,40,.75)' : 'rgba(255,230,0,.55)'; ctx.lineWidth = a.t > CH - 18 ? 4 : 2; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + dx * 700, m.y + dy * 700); ctx.stroke(); ctx.setLineDash([]);
    } else if (a.t < CH + 50) {
      const wob = Math.sin(a.t * 1.3) * 4;
      for (const [w, col] of [[34 + wob, 'rgba(120,220,255,.4)'], [20 + wob / 2, 'rgba(190,245,255,.75)'], [9, 'rgba(255,255,255,.98)']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + dx * 700, m.y + dy * 700); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(m.x, m.y, 14 + wob, 0, 7); ctx.fill();
    }
  }
  if (k.weak && frame % 12 < 7) { const m = kaMouth(k); text('弱点！', Math.round(m.x + 20), Math.round(Math.max(14, m.y - 34)), 11, 'y'); }
}
function renderKaijuAirFront() {
  const k = st.kaiju; if (!k) return; const a = k.cur;
  const [c1, c2] = KAIJU_COLS[run.kaiju.d.col];
  if (a && a.id === 'claw' && a.t >= 38 && a.t < 50) { // 爪の軌跡
    ctx.strokeStyle = 'rgba(255,255,255,' + (1 - (a.t - 38) / 12).toFixed(2) + ')'; ctx.lineWidth = 4;
    for (let j = 0; j < 3; j++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const ang = lerp(2.4, kaPose(k).arm, i / 10); const q = mAp(kaXf(k, { ...kaPose(k), arm: ang }).arm, KA_CLAW[0] + j * 6, KA_CLAW[1] - j * 8); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); } ctx.stroke(); }
  }
  const tail = kaTail(k);
  if (tail && a.t >= 50) { drawKaTail(tail); if (a.t < 76) { const tip = tail[tail.length - 1]; for (let i = 0; i < 3; i++) particles.push({ x: tip.x + rand(-8, 8), y: tip.y + rand(-4, 10), vx: rand(1, 3), vy: rand(-2, 0), life: 18, col: pick(['e', 'E', 'o']), world: true }); } }
  if (a && a.id === 'roar' && a.t < 50) { const m = kaMouth(k); ctx.strokeStyle = 'rgba(255,255,255,' + (1 - a.t / 50).toFixed(2) + ')'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(m.x, m.y, a.t * 4 + i * 18, 0, Math.PI * 2); ctx.stroke(); } }
}

function drawKaTail(pts) {
  const [c1, c2, pc] = KAIJU_COLS[run.kaiju.d.col];
  for (let i = 0; i < pts.length; i++) { const q = pts[i]; ctx.fillStyle = P[c1]; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill(); }
  for (let i = 0; i < pts.length; i++) { const q = pts[i]; ctx.fillStyle = P[c2]; ctx.beginPath(); ctx.arc(q.x, q.y + q.r * 0.45, q.r * 0.45, 0, 7); ctx.fill(); }
  for (let i = 1; i < pts.length - 2; i += 3) { const q = pts[i], n = pts[i + 1], dx = n.x - q.x, dy = n.y - q.y, l = Math.hypot(dx, dy) || 1, ox = dy / l, oy = -dx / l; ctx.fillStyle = P[pc === 'w' ? 'E' : pc]; ctx.beginPath(); ctx.moveTo(q.x + ox * q.r * 0.7 - dx * 0.3, q.y + oy * q.r * 0.7 - dy * 0.3); ctx.lineTo(q.x + ox * (q.r + 10), q.y + oy * (q.r + 10)); ctx.lineTo(q.x + ox * q.r * 0.7 + dx * 0.6, q.y + oy * q.r * 0.7 + dy * 0.6); ctx.fill(); }
}
// =====================================================================
// 援護：助けた人が、怪獣戦の途中で何度も駆けつけて、攻撃や支援をしてくれる
// =====================================================================
const SUPPORT = {
  jk:     { name: '魔法少女', atk: 'まじかる☆ビーム！', buff: 'atk', buffName: '攻撃力アップ！' },
  jiisan: { name: '金持ちじいさん', atk: 'ヘリ部隊、撃てぇーい！', buff: 'heal', buffName: '物資投下（回復）！' },
  drunk:  { name: 'あのサラリーマン', atk: '名刺手裏剣！', buff: 'barrier', buffName: '名刺バリア！' },
};
// 仲間：一度駆けつけた人は、その後の怪獣戦（再挑戦も）でずっと一緒に戦う
const SUPPORT_CYCLE = { jk: [330, 900], jiisan: [420, 840], drunk: [270, 960] }; // [攻撃の間隔, 支援の間隔]（フレーム）
function newSupport() {
  const ids = run.helped.filter((id, i, a) => a.indexOf(id) === i);
  const S = { members: ids.map((id, i) => ({ id, t: run.joined.includes(id) ? 240 : -30 - i * 60, at: 150 + i * 70, bt: 420 + i * 150, flash: 0 })) };
  for (const id of ids) if (!run.joined.includes(id)) run.joined.push(id);
  return S;
}
function supportArrive(id) {
  if (!run.joined.includes(id)) run.joined.push(id);
  const S = st.support; if (!S || S.members.some((m) => m.id === id)) return;
  S.members.push({ id, t: 0, at: (id === 'jk' ? 210 : 80) + S.members.length * 40, bt: 180 + S.members.length * 90 });
}
function updateSupport() {
  const S = st.support; if (!S) return;
  if (st.buffAtk > 0) st.buffAtk--;
  const k = st.kaiju; if (!k || k.hp <= 0 || k.intro || k.paused) return;
  for (const m of S.members) {
    m.t++; if (m.flash > 0) m.flash--;
    if (m.t === 40) { allyFx.pulse[m.id] = 30; const q = supportPos(m, S.members.indexOf(m)); floaters.push({ icon: 'heart', x: q.x + 12, y: q.y - (st.space ? 4 : 60), life: 60, sc: 2 }); }
    if (m.t < 40) continue;
    if (--m.at <= 0) { supportAttack(m); m.at = SUPPORT_CYCLE[m.id][0]; m.flash = 14; }
    if (--m.bt <= 0) { supportBuff(m); m.bt = SUPPORT_CYCLE[m.id][1]; }
  }
}
function supportPos(a, i) {
  // 空中戦は画面の左上で飛びながら、地上戦は画面の左で一緒に戦う（来るときは画面の外から入ってくる）
  const enter = Math.max(0, Math.min(1, a.t / 40));
  if (st.space) return { x: -40 + (48 + i * 10) * enter, y: 66 + i * 36 + Math.sin((a.t + i * 30) / 14) * 4 };
  return { x: -30 + (40 + i * 26) * enter, y: 160 + i * 14 };
}
function supportAttack(a) {
  const k = st.kaiju; if (!k || k.hp <= 0) return;
  const pw = power() * 2.2;
  a.fx = 24; SE.bigHit(); shake = Math.max(shake, 6);

  if (k.air) { const R = kaRegions(k); kaijuAirDamage(pw, R.head.x + R.head.w / 2, R.head.y + R.head.h / 2, 'head'); a.tx = R.head.x + R.head.w / 2; a.ty = R.head.y + R.head.h / 2; }
  else { hitEnemy(k, { dmg: pw, face: 1, kind: 'big' }); a.tx = k.x - st.camX; a.ty = k.y - 80; }
  if (a.id === 'drunk' && k.cur && !k.cur.stunned) k.cd = Math.max(k.cd, 120);
  // 当たったところに、その人の色の火花
  const col = { jk: 'V', drunk: 'w', jiisan: 'o' }[a.id];
  for (let i = 0; i < 16; i++) particles.push({ x: a.tx + (st.space ? 0 : st.camX), y: a.ty, vx: rand(-3, 3), vy: rand(-3, 2), life: 20, col: i % 3 ? col : 'y', world: !st.space });
}
function supportBuff(a) {
  const p = st.p, b = SUPPORT[a.id].buff;
  if (b === 'atk') st.buffAtk = 60 * 12;
  else if (b === 'heal') p.hp = Math.min(p.maxHp, p.hp + Math.max(4, Math.round(p.maxHp * 0.3)));
  else st.barrier = 2;
  SE.coin(); a.flash = 14;
  const px = p.x - (st.space ? 0 : st.camX), py = p.y - (st.space ? 30 : 50);
  if (b === 'heal') for (let i = 0; i < 6; i++) floaters.push({ icon: 'plus', x: px + rand(-16, 16), y: py - rand(0, 24), life: 40 + i * 4, sc: 2 });
  // 誰がしてくれたか：その人から自分へ光の粒が飛ぶ
  const q = supportPos(a, st.support.members.indexOf(a));
  for (let i = 0; i < 10; i++) { const u = i / 10; particles.push({ x: q.x + 12 + (px - q.x) * u + (st.space ? 0 : st.camX), y: q.y + (st.space ? 20 : -30) + (py - q.y) * u, vx: 0, vy: -0.3, life: 14 + i * 2, col: b === 'heal' ? 'g' : b === 'atk' ? 'o' : 'c', world: !st.space }); }
}
// 助けが要るお客さん：赤い「！」と、残り時間の輪と、汗
function drawSOS(c, x, y) {
  const h = st.helps && st.helps.find((h) => h.c === c && h.state === 'active'); if (!h) return;
  const e = st.enemies.find((e) => e.harass === c && !e.gone);
  const lim = e ? (e.kasu === 'nanpa' ? 420 : 132) : 1, u = e && e.state === 'act' ? Math.min(1, e.t / lim) : e && e.state === 'run' ? 1 : 0;
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = u > 0.7 && frame % 10 < 5 ? '#ffffff' : '#ff3030'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - u)); ctx.stroke();
  drawEmote('bang', x, y, frame % 30 < 15 ? 2 : 1.75);
  if (frame % 24 < 18) drawEmote('sweat', x + 16, y + 10 + (frame % 24) / 4, 1);
}
// 右上：助けた人の顔の枠（助けると光る。怪獣戦では攻撃のたびに光り、下の線が次の攻撃までの時間）
const allyFx = { ping: {}, pulse: {}, fly: [] };
const ALLY_HEAD = {};
function allyHead(id) {
  const key = id === 'jk' && run.joined.includes('jk') ? 'magic' : id;
  if (ALLY_HEAD[key]) return ALLY_HEAD[key];
  const sp = SPR.ch[key + ':stand'] || SPR.ch[key + ':cheer'] || SPR.ch[id + ':stand']; if (!sp) return null;
  const g = sp.img.getContext ? sp.img.getContext('2d') : null; let top = 0, cx = sp.w / 2;
  if (g) { const d = g.getImageData(0, 0, sp.w, sp.h).data; outer: for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) if (d[(y * sp.w + x) * 4 + 3] > 0) { top = y; break outer; } let xs = []; for (let y = top; y < top + 14 && y < sp.h; y++) for (let x = 0; x < sp.w; x++) if (d[(y * sp.w + x) * 4 + 3] > 0) xs.push(x); if (xs.length) cx = (Math.min(...xs) + Math.max(...xs)) / 2; }
  const img = canvas(16, 16), ig = img.getContext('2d'); ig.drawImage(sp.img, Math.round(cx - 8), Math.max(0, top - 1), 16, 16, 0, 0, 16, 16);
  return (ALLY_HEAD[key] = img);
}
function allySlotX(i) { return W - 26 - i * 22; }
function drawAllyHUD() {
  const ids = [];
  if (st.support) for (const m of st.support.members) ids.push(m.id);
  else { for (const id of run.helped.concat(run.helpFailed)) if (!ids.includes(id)) ids.push(id); if (st.helps) for (const h of st.helps) if (h.state === 'active' && !ids.includes(h.id)) ids.push(h.id); }
  ids.forEach((id, i) => {
    const x = allySlotX(i), y = 4, m = st.support && st.support.members.find((m) => m.id === id);
    const helped = run.helped.includes(id), failed = run.helpFailed.includes(id) && !helped, active = !helped && !failed;
    const pulse = allyFx.pulse[id] > 0 ? allyFx.pulse[id]-- : 0, ping = allyFx.ping[id] > 0;
    if (ping && active) allyFx.ping[id] = 2;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - 1, y - 1, 20, 20);
    ctx.fillStyle = active ? (frame % 16 < 8 ? '#ff3030' : '#802020') : failed ? '#606060' : (pulse || (m && m.flash)) ? '#ffffff' : '#f8c840';
    ctx.fillRect(x - 1, y - 1, 20, 2); ctx.fillRect(x - 1, y + 17, 20, 2); ctx.fillRect(x - 1, y - 1, 2, 20); ctx.fillRect(x + 17, y - 1, 2, 20);
    const hd = allyHead(id); if (hd) { if (failed) ctx.globalAlpha = 0.35; ctx.drawImage(hd, x + 1, y + 1); ctx.globalAlpha = 1; }
    if (failed) { ctx.fillStyle = '#c0c0c0'; for (let k = 0; k < 14; k++) { ctx.fillRect(x + 2 + k, y + 2 + k, 2, 2); } }
    if (pulse) { ctx.strokeStyle = 'rgba(255,240,160,' + (pulse / 30).toFixed(2) + ')'; ctx.lineWidth = 2; const r = 12 + (30 - pulse) * 0.6; ctx.strokeRect(x + 8 - r, y + 8 - r, r * 2 + 2, r * 2 + 2); }
    if (m && m.t >= 40) { const u = 1 - Math.max(0, m.at) / SUPPORT_CYCLE[id][0]; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - 1, y + 20, 20, 3); ctx.fillStyle = m.flash ? '#ffffff' : '#f8c840'; ctx.fillRect(x - 1, y + 20, Math.round(20 * u), 3); }
  });
  // 助けた人の顔が、その場から右上の枠へ飛んでいく
  for (const f of allyFx.fly) {
    f.t++; const i = Math.max(0, ids.indexOf(f.id)), tx = allySlotX(i) + 1, ty = 5, u = Math.min(1, f.t / 40), e = u * u * (3 - 2 * u);
    const x = f.x - 8 + (tx - f.x + 8) * e, y = f.y - 8 + (ty - f.y + 8) * e - Math.sin(u * Math.PI) * 30, sc = 2 - e;
    const hd = allyHead(f.id); if (hd) ctx.drawImage(hd, Math.round(x), Math.round(y), Math.round(16 * sc), Math.round(16 * sc));
    if (frame % 2 === 0) particles.push({ x: x + 8 + (st.space ? 0 : st.camX), y: y + 8, vx: rand(-0.5, 0.5), vy: rand(-0.5, 0.5), life: 14, col: 'y', world: !st.space });
    if (f.t === 40) { allyFx.pulse[f.id] = 30; SE.coin(); }
  }
  allyFx.fly = allyFx.fly.filter((f) => f.t < 40);
}
// 怪獣の大技の前に、頭の上で赤い「！」が点滅
function drawKaijuWarn() {
  const k = st.kaiju; if (!k || !(k.warnT > 0) || k.hp <= 0) return;
  k.warnT--; if (frame % 8 >= 5) return;
  let x, y;
  if (k.air) { const R = kaRegions(k); x = R.head.x + R.head.w / 2; y = R.head.y - 12; }
  else { x = k.head.x - st.camX + 70 * KSC; y = k.head.y - 14; }
  drawEmote('bang', Math.max(14, Math.min(W - 14, x)), Math.max(16, y), 3);
}
function drawSupport() {
  const S = st.support; if (!S) return;
  S.members.forEach((a, i) => {
    if (a.t < 0) return; // まだ来ていない
    const pos = supportPos(a, i), x = Math.round(pos.x), y = Math.round(pos.y);
    const air = !!st.space, gy = air ? y + 50 : y + 10; // 足もとの高さ
    let spr, sx = x + 20, sy = y + 20;
    if (a.id === 'jk') {
      // 女子高生として駆けつけ → 光の輪の上でくるくる回って変身 → ほうきで飛ぶ魔法少女
      const T1 = 50, T2 = 190;
      if (a.t < T2) {
        const k = a.t - T1, fy = gy - (air ? 0 : 0);
        let sp, flip = false;
        if (a.t < T1) sp = air ? SPR.ch['jk:cheer'] : SPR.ch['jk:run' + (Math.floor(a.t / 5) % 4)];
        else if (k < 100) { sp = SPR.ch['jk:spin']; flip = Math.floor(k / Math.max(2, 7 - k / 18)) % 2 === 1; }
        else sp = SPR.ch['magic:cheer'];
        if (a.t >= T1) { // 足もとの魔法陣と、立ちのぼる光
          ctx.strokeStyle = frame % 6 < 3 ? '#d8a8ff' : '#fff0a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + 10, fy + 1, 22, 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x + 10, fy + 1, 14, 4, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(220,170,255,' + Math.min(0.35, k / 200).toFixed(2) + ')'; ctx.fillRect(x - 8, fy - 80, 36, 81);
          for (let j = 0; j < 12; j++) { const an = (a.t * 0.18 + j * 0.52), r = Math.max(6, 26 - k * 0.18); ctx.fillStyle = j % 2 ? '#d8a8ff' : '#fff0a0'; ctx.fillRect(Math.round(x + 10 + Math.cos(an) * r), Math.round(fy - 34 + Math.sin(an * 1.3) * 30), 2, 2); }
        }
        drawImg(sp, x + 10 - sp.w / 2, fy - sp.h + 1, flip);
        if (k >= 94 && k < 108) { ctx.fillStyle = 'rgba(255,240,255,' + (1 - Math.abs(k - 100) / 8).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
        if (k === 100) { SE.success(); shake = 8; }
      } else {
        const spr = SPR.ch['magic:' + (a.fx > 0 ? 'broomCast' : 'broom')];
        const bob = Math.round(Math.sin(a.t / 12) * 3);
        const bx = x + 10 - spr.w / 2, by = (air ? y + 6 : y - 52) + bob;
        if (frame % 3 === 0) particles.push({ x: bx + 4 + (st.space ? 0 : st.camX), y: by + 42, vx: -1.2, vy: rand(-0.3, 0.3), life: 18, col: frame % 2 ? 'V' : 'y', world: !st.space });
        drawImg(spr, bx, by); sx = bx + spr.w - 4; sy = by + 26;
      }
    } else if (a.id === 'drunk') {
      // あの酔っぱらい → サングラスをかけて「防衛省の者でね」
      const agent = a.t > 70;
      if (air) {
        ctx.fillStyle = P.w; ctx.beginPath(); ctx.moveTo(x - 14, y + 40); ctx.lineTo(x + 46, y + 45); ctx.lineTo(x - 6, y + 54); ctx.fill();
        ctx.fillStyle = '#c8c4bc'; ctx.beginPath(); ctx.moveTo(x - 6, y + 54); ctx.lineTo(x + 46, y + 45); ctx.lineTo(x + 4, y + 50); ctx.fill();
        const sp = agent ? SPR.ch['drunk_agent:sit'] : SPR.ch['drunk:stand'];
        drawImg(sp, x + 14 - sp.w / 2, (agent ? y + 46 : y + 44) - sp.h + (agent ? 8 : 0));
        sx = x + 26; sy = y + 26;
      } else {
        const sp = agent ? SPR.ch['drunk_agent:' + (a.fx > 0 ? 'toss' : 'stand')] : SPR.ch['drunk:' + (a.t < 40 ? 'walk' + (Math.floor(a.t / 7) % 4) : 'drunk' + (Math.floor(a.t / 20) % 2))];
        drawImg(sp, x + 10 - sp.w / 2, gy - sp.h + 1); sx = x + 18; sy = gy - 44;
      }
      if (a.t > 60 && a.t < 74 && frame % 2) text('キラッ', x + 18, (air ? y + 14 : gy - 60), 8, 'w');
    } else if (a.id === 'jiisan') {
      if (air) { // ヘリに乗って
        ctx.fillStyle = P.d; ctx.fillRect(x - 6, y + 4, 44, 20); ctx.fillStyle = P.C; ctx.fillRect(x + 22, y + 7, 12, 11); ctx.fillStyle = P.d; ctx.fillRect(x - 26, y + 10, 22, 4);
        ctx.fillStyle = frame % 4 < 2 ? P.E : P.w; ctx.fillRect(x - 14, y, 64, 2); ctx.fillStyle = P.d; ctx.fillRect(x + 14, y + 1, 3, 4); ctx.fillRect(x, y + 24, 30, 2);
        const sp = SPR.ch['jiisan:stand']; ctx.drawImage(sp.img, Math.round(sp.w / 2 - 7), 2, 13, 12, x + 22, y + 7, 13, 12);
        sx = x + 36; sy = y + 18;
      } else { const sp = SPR.ch['jiisan:' + (a.fx > 0 ? 'point' : a.t < 40 ? 'walk' + (Math.floor(a.t / 8) % 4) : 'stand')]; drawImg(sp, x + 10 - sp.w / 2, gy - sp.h + 1); sx = x + 24; sy = gy - 40; }
    }
    if (a.fx > 0 && a.tx !== undefined) {
      a.fx--;
      if (a.id === 'jk') { ctx.strokeStyle = 'rgba(170,90,240,.8)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(a.tx, a.ty); ctx.stroke(); ctx.strokeStyle = '#fff0a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(a.tx, a.ty); ctx.stroke(); }
      else for (let j = 0; j < 8; j++) { const u = Math.random(); ctx.fillStyle = a.id === 'drunk' ? P.w : P.o; ctx.fillRect(Math.round(sx + (a.tx - sx) * u), Math.round(sy + (a.ty - sy) * u + rand(-10, 10)), a.id === 'drunk' ? 6 : 4, a.id === 'drunk' ? 4 : 4); }
    }
  });
  if (st.barrier > 0) { const p = st.p, px = st.space ? p.x : p.x - st.camX, py = st.space ? p.y - 30 : p.y - 30 - p.z; ctx.strokeStyle = frame % 10 < 5 ? 'rgba(255,255,255,.8)' : 'rgba(160,230,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); if (st.space) { const c = spaceCenter(p), b = spaceBox(p); ctx.ellipse(c.x, c.y, b.w * 0.7, b.h * 0.8, 0, 0, Math.PI * 2); } else ctx.ellipse(px, py, 30, 40, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (st.buffAtk > 0) { const p = st.p, px = st.space ? p.x : p.x - st.camX, py = st.space ? p.y : p.y - (p.z || 0); if (frame % 3 === 0) particles.push({ x: px + rand(-10, 10) + (st.space ? 0 : st.camX), y: py - rand(0, 50), vx: 0, vy: -1.2, life: 16, col: frame % 2 ? 'o' : 'y', world: !st.space }); }
  drawKaijuWarn();
}
// 被弾をバリアで防ぐ（防いだらtrue）
function barrierBlock() {
  if (!(st.barrier > 0)) return false;
  st.barrier--; st.p.inv = 40; SE.clank();
  floaters.push({ text: 'カキーン', x: st.space ? st.p.x : st.p.x - st.camX, y: st.p.y - 70, life: 40, col: 'c' });
  return true;
}

// =====================================================================
// 怪獣のエマージェンシー
// =====================================================================
let emergency = null;
function triggerEmergency() {
  run.kaijuStarted = true;
  closeDialog(); closePanels(); resetInputs(); ensureKaiju();
  if (!shop) resetShop();
  setPhase('emergency');
  emergency = { t: 0 };
  $('emergency').style.display = 'block';
  SE.siren(); setTimeout(() => SE.roar(), 1200);
  showToast('⚠ 巨大怪獣！', 2000);
}
function emergencyUpdate() {
  emergency.t++;
  if (emergency.t === 300) { $('emergency').style.display = 'none'; $('fade').style.opacity = 1; }
  if (emergency.t === 330) { emergency = null; startStage(true); $('fade').style.opacity = 0; }
  if (shake < 4) shake = 4;
  if (shake > 0) shake--;
}

// ---------- 共通 ----------
function updateParticles() {
  for (const q of particles) { q.x += q.vx; q.y += q.vy; if (!q.steam && !q.world) q.vy += 0.12; q.life--; }
  particles = particles.filter((q) => q.life > 0);
  for (const f of floaters) { f.life--; f.y -= 0.25; }
  floaters = floaters.filter((f) => f.life > 0);
}

// =====================================================================
// 描画
// =====================================================================
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
let bgShop, bgStreet;

function buildBackgrounds() {
  bgShop = canvas(520, H);
  let g = bgShop.getContext('2d');
  g.fillStyle = P.C; g.fillRect(0, 0, 520, H); g.fillStyle = P.c; g.fillRect(0, 0, 520, 30);
  g.fillStyle = P.w; g.fillRect(380, 12, 50, 8); g.fillRect(392, 6, 26, 8); g.fillRect(60, 18, 40, 6);
  const shopsC = ['#e8d0a0', '#d8b890', '#e0c8b0'];
  for (let i = 0; i < 4; i++) {
    const x = i * 130;
    g.fillStyle = shopsC[i % 3]; g.fillRect(x, 34, 128, GROUND - 34);
    g.fillStyle = P.n; g.fillRect(x, 34, 128, 3); g.fillRect(x + 126, 34, 2, GROUND - 34);
    const aw = ['#d82800', '#00a800', '#0058f8', '#e45c10'][i];
    for (let k = 0; k < 128; k += 12) { g.fillStyle = (k / 12) % 2 ? aw : P.w; g.fillRect(x + k, 92, 12, 12); }
    g.fillStyle = '#486078'; g.fillRect(x + 10, 106, 108, GROUND - 106);
    g.fillStyle = '#6880a0'; for (let k = 0; k < 4; k++) g.fillRect(x + 14 + k * 27, 110, 22, GROUND - 114);
    g.fillStyle = P.w; g.fillRect(x + 24, 46, 80, 30); g.fillStyle = aw; g.fillRect(x + 28, 50, 72, 22);
  }
  g.fillStyle = '#c8c8c8'; g.fillRect(0, GROUND, 520, H - GROUND);
  g.fillStyle = P.E; for (let k = 0; k < 520; k += 20) g.fillRect(k, GROUND, 1, H - GROUND);

  bgStreet = canvas(640, H);
  g = bgStreet.getContext('2d');
  g.fillStyle = P.C; g.fillRect(0, 0, 640, H); g.fillStyle = P.c; g.fillRect(0, 0, 640, 26);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let x = 0;
  while (x < 640) {
    const bw = 30 + Math.floor(rnd() * 30), bh = 40 + Math.floor(rnd() * 40);
    g.fillStyle = rnd() < 0.5 ? '#a8b8d8' : '#c0c8e0'; g.fillRect(x, 110 - bh, bw, bh + 10);
    g.fillStyle = '#8898c0'; for (let wy = 110 - bh + 6; wy < 112; wy += 9) for (let wx = x + 4; wx < x + bw - 4; wx += 7) g.fillRect(wx, wy, 3, 4);
    x += bw + 2;
  }
  x = 0; seed = 99;
  while (x < 640) {
    const bw = 70 + Math.floor(rnd() * 30), aw = P[['r', 'g', 'B', 'o', 'p'][Math.floor(rnd() * 5)]];
    g.fillStyle = rnd() < 0.5 ? '#e8d0a0' : '#d8b890'; g.fillRect(x, 64, bw, LANE_TOP - 64);
    g.fillStyle = P.n; g.fillRect(x, 64, bw, 2); g.fillRect(x + bw - 2, 64, 2, LANE_TOP - 64);
    for (let k = 0; k < bw; k += 8) { g.fillStyle = (k / 8) % 2 ? aw : P.w; g.fillRect(x + k, 108, 8, 8); }
    g.fillStyle = '#486078'; g.fillRect(x + 6, 118, bw - 12, LANE_TOP - 118);
    g.fillStyle = P.w; g.fillRect(x + bw / 2 - 18, 74, 36, 14); g.fillStyle = aw; g.fillRect(x + bw / 2 - 15, 77, 30, 8);
    x += bw;
  }
  g.fillStyle = '#d0d0d0'; g.fillRect(0, LANE_TOP - 4, 640, 34);
  g.fillStyle = P.E; for (let k = 0; k < 640; k += 24) g.fillRect(k, LANE_TOP - 4, 1, 34);
  g.fillRect(0, LANE_TOP + 12, 640, 1);
  g.fillStyle = '#909090'; g.fillRect(0, LANE_TOP + 29, 640, 3);
  g.fillStyle = '#585858'; g.fillRect(0, LANE_TOP + 32, 640, H - LANE_TOP - 32);
  g.fillStyle = P.w; for (let k = 0; k < 640; k += 48) g.fillRect(k + 8, 194, 26, 2);
}

function drawImg(s, x, y, flip) { ctx.drawImage(flip ? s.flip : s.img, Math.round(x), Math.round(y)); }

// 時間の経過で空の色が変わる（昼 → 夕方 → 夜 → 明け方）
function timeTint() {
  const f = frac();
  let col = null, a = 0;
  if (f < 0.3) { col = '228,120,40'; a = f / 0.3 * 0.12; }
  else if (f < 0.45) { col = '228,92,16'; a = 0.12 + (f - 0.3) / 0.15 * 0.14; }
  else if (f < 0.85) { col = '10,16,70'; a = 0.25 + Math.min(1, (f - 0.45) / 0.1) * 0.2; }
  else { col = '240,130,150'; a = 0.22 - (f - 0.85) / 0.15 * 0.1; }
  if (a > 0) { ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
}

// 屋台の進化パーツ（大きさ s、左上 x,y、向き flip）
function drawStallMods(x, y, s, flip) {
  const R = (rx, ry, w, h, col) => {
    let X = rx; if (flip) X = 300 - rx - w;
    ctx.fillStyle = P[col] || col; ctx.fillRect(Math.round(x + X * s), Math.round(y + ry * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)));
  };
  if (isBuilt('armor')) { R(4, 154, 292, 22, 'e'); for (let i = 14; i < 296; i += 24) { R(i, 158, 3, 3, 'E'); R(i, 170, 3, 3, 'E'); } R(4, 154, 292, 3, 'E'); }
  if (isBuilt('tire')) for (const cx of [40, 262]) { R(cx - 15, 166, 30, 26, 'k'); R(cx - 12, 163, 24, 32, 'k'); R(cx - 6, 174, 12, 12, 'E'); R(cx - 2, 178, 4, 4, 'd'); }
  if (isBuilt('engine')) { R(-26, 132, 30, 34, 'd'); R(-22, 136, 22, 6, 'e'); R(-22, 146, 22, 6, 'e'); R(-34, 122, 8, 22, 'e'); R(-36, 118, 12, 5, 'k'); }
  if (isBuilt('missile')) for (const mx of [30, 220]) { R(mx, -14, 50, 12, 'E'); R(mx + 50, -12, 8, 8, 'r'); R(mx + 4, -12, 8, 8, 'd'); }
  if (isBuilt('wing')) { R(146, -30, 8, 30, 'd'); const sp = (frame % 6) < 3; R(sp ? 100 : 130, -34, sp ? 100 : 40, 5, 'E'); }
}

function render() {
  ctx.save();
  if (shake > 0) ctx.translate(Math.round(rand(-2.5, 2.5)), Math.round(rand(-2, 2)));
  if (phase === 'street' && st && st.space) renderSpace();
  else if (phase === 'street' && st) renderStreet();
  else renderShop();
  ctx.restore();
  if (phase !== 'title') timeTint();
  renderHUD();
}

function renderShop() {
  const s = shop;
  ctx.drawImage(bgShop, 0, 0); if (W > 520) ctx.drawImage(bgShop, 520, 0);
  drawImg(SPR.stallBig.back, STALL_X, STALL_Y);
  { const pz = s.ojiPose === 'idle' && Math.floor(frame / 30) % 2 ? 'idle2' : s.ojiPose; const b = SPR['ojiShop_' + pz] || SPR.ojiShop_idle; drawImg(b, 66 - b.w / 2, STALL_Y + 148 - 50 - 1); }
  renderPot();
  drawImg(SPR.stallBig.front, STALL_X, STALL_Y);
  if (run) drawStallMods(STALL_X, STALL_Y, 1, false);
  renderFire();
  for (const q of particles) {
    if (q.coin) drawImg(SPR.coin, q.x, q.y);
    else if (q.steam) { ctx.fillStyle = 'rgba(252,252,252,' + (q.life / 60).toFixed(2) + ')'; ctx.fillRect(Math.round(q.x), Math.round(q.y), 3, 3); }
    else { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x), Math.round(q.y), 3, 3); }
  }
  for (const f of floaters) drawFloater(f, Math.round(Math.min(W - 50, Math.max(50, f.x))), Math.round(f.y));
  if (phase === 'emergency' && emergency) {
    // 遠くに怪獣の影
    const a = Math.min(1, emergency.t / 120);
    ctx.globalAlpha = a * 0.8;
    if (kaijuSpr) { if (!kaijuSpr.shadow) { const c = canvas(KW, KH), g = c.getContext('2d'); g.drawImage(kaijuSpr.img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#200010'; g.fillRect(0, 0, KW, KH); kaijuSpr.shadow = c; } ctx.drawImage(kaijuSpr.shadow, W - 260, -30, KW * 1.6, KH * 1.6); }
    ctx.globalAlpha = 1;
  }
}

function renderPot() {
  const s = shop, sw = POT.w / POT.slots;
  s.slots.forEach((it, i) => {
    if (!it) return;
    const spr = SPR['ing_' + it.type + stageOf(it.done)];
    const cx = POT.x + sw * i + sw / 2, bob = Math.sin((frame + i * 20) / (s.temp > 92 ? 4 : 12)) * (s.temp > 60 ? 1 : 0);
    drawImg(spr, cx - spr.w / 2, POT.y + 12 - spr.h + bob);
  });
  ctx.fillStyle = P.E; ctx.fillRect(POT.x - 2, POT.y + 6, POT.w + 4, 3);
  ctx.fillStyle = s.temp > 92 ? '#b07030' : '#9c6428'; ctx.fillRect(POT.x, POT.y + 9, POT.w, 7);
  ctx.fillStyle = P.E; for (let i = 1; i < POT.slots; i++) ctx.fillRect(POT.x + sw * i - 1, POT.y + 4, 2, 12);
  ctx.fillStyle = P.e; ctx.fillRect(POT.x - 4, POT.y + 16, POT.w + 8, 24);
  ctx.fillStyle = P.E; ctx.fillRect(POT.x - 4, POT.y + 16, POT.w + 8, 2);
  ctx.fillStyle = P.d; ctx.fillRect(POT.x - 4, POT.y + 36, POT.w + 8, 4);
  if (phase !== 'shop') return;
  s.slots.forEach((it, i) => {
    const gx = Math.round(POT.x + sw * i + 4), gw = Math.round(sw - 8), gy = POT.y + 22;
    ctx.fillStyle = P.d; ctx.fillRect(gx, gy, gw, 5);
    if (!it) return;
    const d = it.done, col = d < 60 ? P.c : d < 85 ? P.g : d <= 100 ? P.y : P.r;
    ctx.fillStyle = col; ctx.fillRect(gx, gy, Math.round(gw * Math.min(1, d / 100)), 5);
    ctx.fillStyle = P.w; ctx.fillRect(gx + Math.round(gw * 0.6), gy - 1, 1, 7); ctx.fillRect(gx + Math.round(gw * 0.85), gy - 1, 1, 7);
    text(d < 60 ? '生' : d < 85 ? '食べごろ' : d <= 100 ? 'よく煮え' : '煮崩れ', gx + gw / 2, gy + 11, 7, col === P.c ? 'C' : col === P.g ? 'l' : col === P.y ? 'y' : 'r');
  });
  if (s.temp > 92) for (let i = 0; i < 4; i++) { ctx.fillStyle = P.w; ctx.fillRect(POT.x + ((frame * 7 + i * 37) % POT.w), POT.y + 7 + (frame + i) % 3, 3, 2); }
}
function renderFire() {
  const s = shop, fx = STALL_X + 132, fy = STALL_Y + 158, fh = 13;
  const hgt = Math.round(fh * Math.min(1, s.temp / 100));
  for (let i = 0; i < 9; i++) {
    const h = Math.max(2, hgt - Math.abs(4 - i) * 2 + ((frame + i * 3) % 6 < 3 ? 2 : 0));
    ctx.fillStyle = s.heat === 0 ? P.d : P.o; ctx.fillRect(fx + 4 + i * 7, fy + fh - h, 6, h);
    if (s.heat > 0) { ctx.fillStyle = P.y; ctx.fillRect(fx + 6 + i * 7, fy + fh - Math.max(1, h - 5), 2, Math.max(1, h - 5)); }
  }
  if (phase !== 'shop') return;
  const tx = STALL_X + 214, ty = STALL_Y + 156, tw = 70;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(tx - 2, ty - 2, tw + 4, 26);
  text('火：' + HEAT_NAMES[s.heat], tx + 2, ty + 5, 8, 'w', 'left');
  ctx.fillStyle = P.d; ctx.fillRect(tx, ty + 13, tw, 6);
  ctx.fillStyle = '#3a6a3a'; ctx.fillRect(tx + Math.round(tw * 0.72), ty + 13, Math.round(tw * 0.2), 6);
  ctx.fillStyle = s.temp > 92 ? P.r : s.temp >= 72 ? P.y : P.c; ctx.fillRect(tx, ty + 14, Math.round(tw * Math.min(1, s.temp / 100)), 4);
  ctx.fillStyle = P.w; ctx.fillRect(tx + Math.round(tw * 0.72), ty + 12, 1, 8); ctx.fillRect(tx + Math.round(tw * 0.92), ty + 12, 1, 8);
}
function renderOrder(c) {
  const n = c.order.length, bw = 8 + n * 30, bh = 34;
  let bx = Math.round(c.x + 36 - bw / 2), by = c.seat === 1 ? 50 : 26;
  bx = Math.max(STALL_X + 230, Math.min(W - bw - 2, bx));
  if (c.lineT > 0) {
    ctx.font = 'bold 9px "Hiragino Sans","Noto Sans JP",sans-serif';
    const tw = Math.min(W - 8, ctx.measureText(c.line).width + 10);
    const lx = Math.max(4, Math.min(W - tw - 4, c.x + 30 - tw / 2)), ly = by + bh + 6;
    ctx.fillStyle = P.w; ctx.fillRect(lx, ly, tw, 14); ctx.fillStyle = P.k; ctx.fillRect(lx, ly + 13, tw, 1);
    text(c.line, lx + tw / 2, ly + 7, 9, 'k', 'center', false);
  }
  ctx.fillStyle = P.k; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  ctx.fillStyle = P.w; ctx.fillRect(bx, by, bw, bh);
  c.order.forEach((o, i) => {
    const spr = SPR['ing_' + o.type + 1], cx = bx + 4 + i * 30 + 15;
    ctx.globalAlpha = o.got ? 0.25 : 1; drawImg(spr, cx - spr.w / 2, by + 13 - spr.h / 2); ctx.globalAlpha = 1;
    if (o.cond) text(o.cond === 'hot' ? '熱々' : 'よく煮え', cx, by + 26, 7, o.cond === 'hot' ? 'r' : 'b', 'center', false);
    if (o.got) text('✓', cx, by + 12, 12, 'g', 'center', false);
  });
  ctx.fillStyle = P.E; ctx.fillRect(bx + 3, by + bh - 4, bw - 6, 2);
  ctx.fillStyle = c.patience > 0.35 ? P.g : P.r; ctx.fillRect(bx + 3, by + bh - 4, Math.round((bw - 6) * Math.max(0, c.patience)), 2);
}

function renderStreet() {
  const cam = Math.round(st.camX), bx = -(((cam % 640) + 640) % 640), z = st.zoom || 1;
  // 引きのカット（怪獣の全身を見せる）：地面の高さはそのままで、世界を縮めて描く
  if (z < 1) { ctx.fillStyle = P.C; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#585858'; ctx.fillRect(0, 196, W, H - 196); ctx.save(); ctx.translate(0, Math.round(200 * (1 - z))); ctx.scale(z, z); }
  // 街：学校の中では上下にもスクロール。奥（手前）の通りへ移るときは画面ごとスライド
  const TR = st.city && st.trans && st.trans.snap ? st.trans : null, trU = TR ? easeIO(TR.t / 26) : 0;
  if (st.city) { ctx.save(); ctx.translate(0, (TR ? TR.dir * H * (1 - trU) : 0) - Math.round(st.camY)); drawCityBg(); }
  else for (let x = bx; x < W / z + 1; x += 640) ctx.drawImage(bgStreet, x, 0);
  if (st.mod && st.mod.tint) { ctx.fillStyle = st.mod.tint; ctx.fillRect(0, 0, W, H); }
  if (st.shopMode) drawShopStall();
  else if (!st.p.ps.cart && (!st.city || st.row === 1)) { // 置いてきた屋台
    const sm = SPR.stallSmall, sx = (st.city ? gX(areaInfo(STALL_AREA), 30) : 30) - cam;
    drawImg(sm.back, sx, LANE_TOP - sm.h + 4); drawImg(sm.front, sx, LANE_TOP - sm.h + 4);
    drawStallMods(sx, LANE_TOP - sm.h + 4, 0.5, false);
  }
  const shadow = (x, y, w) => { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(Math.round(x - w / 2 - cam), Math.round(y - 2), w, 4); ctx.fillRect(Math.round(x - w / 2 + 2 - cam), Math.round(y - 3), w - 4, 6); };
  const k = st.kaiju;
  if (st.bldgs) drawCityBack();
  if (k && k.hp > 0) drawKaijuWarn(k);
  drawWeaponFx();
  for (const d of st.drops) { const s = SPR['mat_' + d.id]; drawImg(s, d.x - 6 - cam, d.y - 14 - Math.abs(Math.sin(d.t / 10)) * 4); }
  const list = [{ y: st.p.y, draw: drawPlayer }];
  for (const e of st.enemies) list.push({ y: e.y, draw: () => drawEnemy(e) });
  if (st.cust) for (const c of st.cust) list.push({ y: c.y, draw: () => drawCustomer(c) });
  for (const s of st.shots) list.push({ y: s.y, draw: () => drawShot(s) });
  for (const h of st.hazards) list.push({ y: h.y, draw: () => {
    if (h.kind === 'debris') { ctx.fillStyle = frame % 6 < 3 ? 'rgba(255,0,0,.35)' : 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(Math.round(h.x - cam), Math.round(h.y), 18, 7, 0, 0, Math.PI * 2); ctx.fill(); if (h.t < 50) { const fy = Math.round(h.y - 6 - (50 - h.t) * 3.6); ctx.fillStyle = P.e; ctx.fillRect(Math.round(h.x - 9 - cam), fy - 14, 18, 14); ctx.fillStyle = P.E; ctx.fillRect(Math.round(h.x - 6 - cam), fy - 12, 7, 4); } return; }
    if (h.kind === 'wave') { ctx.fillStyle = 'rgba(200,200,200,.75)'; ctx.fillRect(Math.round(h.x - 3 - cam), Math.round(h.y - 30), 6, 34); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(Math.round(h.x - 1 - cam), Math.round(h.y - 36), 2, 8); return; }
    if (h.kind === 'can') { ctx.fillStyle = P.E; ctx.fillRect(Math.round(h.x - 3 - cam), Math.round(h.y - 30 + Math.sin(frame / 3) * 2), 6, 8); ctx.fillStyle = P.r; ctx.fillRect(Math.round(h.x - 3 - cam), Math.round(h.y - 27), 6, 2); return; }
    if (h.kind === 'shout') { ctx.strokeStyle = frame % 4 < 2 ? P.r : P.y; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(Math.round(h.x - cam - Math.sign(h.vx) * i * 7), Math.round(h.y - 30), 6 + i * 4, -1, 1); ctx.stroke(); } return; }
    if (h.kind === 'beam') { ctx.fillStyle = P.p; ctx.fillRect(Math.round(h.x - 10 - cam), Math.round(h.y - 32), 20, 5); ctx.fillStyle = P.w; ctx.fillRect(Math.round(h.x - 7 - cam), Math.round(h.y - 31), 14, 3); return; }
    ctx.fillStyle = P.o; ctx.fillRect(Math.round(h.x - 6 - cam), Math.round(h.y - 30), 12, 10); ctx.fillStyle = P.y; ctx.fillRect(Math.round(h.x - 3 - cam), Math.round(h.y - 28), 6, 6); } });
  if (k && !(k.dead && frame % 4 < 2)) list.push({ y: k.y - 60, draw: () => drawKaiju(k) });
  list.sort((a, b) => a.y - b.y);
  shadow(st.p.x, st.p.y, st.p.ps.cart ? 90 : 22);
  for (const e of st.enemies) if (e.state !== 'dead') shadow(e.x, e.y, 22);
  if (k) shadow(k.x - 4, k.y, 130);
  for (const it of list) it.draw();
  if (k && k.hp > 0) drawKaijuFront(k);
  if (st.city && st.row === 0) drawSchoolFront();
  for (const q of particles) { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x - cam), Math.round(q.y), 3, 3); }
  if (z < 1) ctx.restore();
  if (k && k.hp > 0) drawKaijuMap(k);
  drawSupport();
  for (const f of floaters) drawFloater(f, Math.round(Math.min(W - 40, Math.max(40, f.x))), Math.round(f.y));
  if (st.goT > 0 && frame % 40 < 26) text('GO →', W - 60, 70, 18, 'y');
  if (st.city) {
    drawCityOverlay(); ctx.restore();
    if (TR) ctx.drawImage(TR.snap, 0, Math.round(-TR.dir * H * trU));
    else if (st.trans && !st.trans.snap) { const c = canvas(cv.width, cv.height); c.getContext('2d').drawImage(cv, 0, 0); st.trans.snap = c; }
  }
  if (st.inv) {
    ctx.drawImage(SPR.ufoBig.img, Math.round(W / 2 - 126), Math.round(st.inv.ufoY), 252, 126);
    if (st.inv.t > 170 && frame % 6 < 3) { ctx.fillStyle = 'rgba(184,248,24,.22)'; ctx.fillRect(W / 2 - 50, st.inv.ufoY + 120, 100, H - st.inv.ufoY - 120); }
  }
}
function drawPlayer() {
  const p = st.p, cam = st.camX;
  if (p.inv > 0 && frame % 4 < 2 && p.dashT === 0) return;
  if (st.shopMode && p.inStall) return; // 屋台の中にいるときは屋台と一緒に描く
  if (p.ps.cart) {
    const fly = p.ps.hover;
    const sm = SPR.stallSmall, sx = p.x - 75 - cam, sy = p.y - sm.h - p.z - (fly ? 16 + Math.round(Math.sin(frame / 10) * 2) : 0), flip = p.face < 0;
    if (fly) { // 砲台と砲口の光
      const bx = flip ? sx - 14 : sx + 150;
      ctx.fillStyle = P.d; ctx.fillRect(Math.round(bx), Math.round(sy + 50), 14, 8); ctx.fillStyle = P.e; ctx.fillRect(Math.round(bx), Math.round(sy + 50), 14, 2);
      if (p.muzzle > 0) { p.muzzle--; ctx.fillStyle = P.y; ctx.fillRect(Math.round(flip ? bx - 8 : bx + 14), Math.round(sy + 48), 8, 12); ctx.fillStyle = P.w; ctx.fillRect(Math.round(flip ? bx - 5 : bx + 14), Math.round(sy + 51), 5, 6); }
      // プロペラの風
      if (frame % 8 < 4) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(Math.round(sx + 20), Math.round(p.y - 6), 110, 2); }
    }
    drawImg(sm.back, sx, sy, flip);
    drawOji(p.pose === 'fin' ? 'fin' : p.pose.startsWith('throw') ? p.pose : 'stand', p.x - cam + (flip ? 14 : -14), sy + 22, flip);
    drawImg(sm.front, sx, sy, flip);
    drawStallMods(sx, sy, 0.5, flip);
    if (p.dashT > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(Math.round(sx + (flip ? 150 : -20) + i * 6 * -p.face), Math.round(sy + 30 + i * 12), 18, 3); }
    if (p.pose === 'fin' && !p.ps.missile && !fly) ctx.drawImage(SPR.bigChikuwa.img, Math.round(p.x - 20 - cam), Math.round(sy - 14));
    return;
  }
  { const s = SPR['oji_' + p.pose] || SPR.oji_stand; drawImg(s, p.x - s.w / 2 - cam, p.y - s.h + 1 - p.z, p.face < 0); if (st.shopMode && p.pose === 'throw1') drawIngShot(WEAPON_IDS[p.weapon || 0], p.x - p.face * 7 - cam, p.y - 58 - p.z, 1, -0.4); }
  if (p.pose === 'fin' && !p.ps.missile) ctx.drawImage(SPR.bigChikuwa.img, Math.round(p.x - 20 - cam), Math.round(p.y - 76 - p.z));
}
function drawEnemy(e) {
  if (e.kasu) { drawKasu(e); return; }
  if (st.city && (e.room || null) !== (st.p.room || null)) return;
  if (e.flash && frame % 2) return;
  if (e.state === 'dead' && frame % 4 < 2) return;
  const cam = st.camX;
  let pose = 'walk' + (Math.floor(e.t / 10) % 2);
  if (e.state === 'windup' || e.state === 'crouch' || e.state === 'aim') pose = 'windup';
  else if (e.state === 'punch' || e.state === 'charge') pose = 'punch';
  else if (e.state === 'hurt' || e.state === 'tired') pose = 'hurt';
  else if (e.state === 'down' || e.state === 'dead') pose = 'down';
  if (e.state === 'fuse') pose = 'walk' + (Math.floor(e.t / 4) % 2);
  const spr = SPR['al_' + (e.big ? 'boss' : e.type) + '_' + pose];
  const sx = e.x - spr.w / 2 - cam, sy = e.y - spr.h;
  if (e.state === 'charge' && frame % 4 < 2) { ctx.globalAlpha = 0.5; drawImg(spr, sx - e.face * 10, sy, e.face > 0); ctx.globalAlpha = 1; }
  drawImg(spr, sx, sy, e.face > 0);
  const up = pose !== 'down', sc = e.big ? 1.5 : 1, fx = Math.round(e.x - cam);
  // 盾
  if (e.guard && !e.shieldBroken && up) {
    const shx = fx + e.face * Math.round(12 * sc) - (e.face > 0 ? 0 : Math.round(6 * sc)), shy = Math.round(e.y - 38 * sc);
    ctx.fillStyle = P.e; ctx.fillRect(shx, shy, Math.round(6 * sc), Math.round(26 * sc));
    ctx.fillStyle = P.E; ctx.fillRect(shx + 1, shy + 1, Math.round(4 * sc), Math.round(24 * sc));
    ctx.fillStyle = P.B; ctx.fillRect(shx + 1, shy + Math.round(10 * sc), Math.round(4 * sc), Math.round(4 * sc));
  }
  // 光線銃
  if ((e.type === 'gun' || e.btype === 'gunner') && up) {
    const gy = Math.round(e.y - 28 * sc), gx = fx + e.face * Math.round(10 * sc) - (e.face > 0 ? 0 : Math.round(14 * sc));
    ctx.fillStyle = P.d; ctx.fillRect(gx, gy, Math.round(14 * sc), Math.round(4 * sc)); ctx.fillStyle = P.c; ctx.fillRect(gx + (e.face > 0 ? Math.round(12 * sc) : 0), gy, 2, Math.round(4 * sc));
    if (e.state === 'aim') {
      const len = W, lx = e.face > 0 ? fx : fx - len;
      ctx.fillStyle = frame % 6 < 3 ? 'rgba(255,40,40,.7)' : 'rgba(255,230,0,.55)';
      for (const dy of e.big ? [-16, 0, 16] : [0]) ctx.fillRect(lx, Math.round(e.aimY + dy - 31), len, 3);
    }
  }
  // 自爆の導火線
  if (e.type === 'bomb' && up) {
    const hx = fx - 2, hy = Math.round(e.y - 44);
    ctx.fillStyle = P.d; ctx.fillRect(hx - 3, hy, 10, 7); ctx.fillStyle = P.e; ctx.fillRect(hx + 2, hy - 4, 1, 4);
    if (e.state === 'fuse') { ctx.fillStyle = frame % 4 < 2 ? P.y : P.r; ctx.fillRect(hx + 1, hy - 7, 3, 3); if (frame % 10 < 5) text('!', fx, hy - 14, 12, 'r'); }
  }
  // 突進の予告とめまい
  if (e.state === 'crouch' && frame % 8 < 5) text('!', fx, Math.round(e.y - 60), 14, 'r');
  if (e.state === 'tired') for (let i = 0; i < 3; i++) { const a = frame / 8 + i * 2.1; ctx.fillStyle = P.y; ctx.fillRect(Math.round(fx + Math.cos(a) * 10 - 1), Math.round(e.y - 56 + Math.sin(a) * 3), 3, 3); }
  if (e.big && e.state !== 'dead') { ctx.fillStyle = P.d; ctx.fillRect(fx - 20, Math.round(e.y - spr.h - 8), 40, 4); ctx.fillStyle = P.p; ctx.fillRect(fx - 20, Math.round(e.y - spr.h - 8), Math.round(40 * Math.max(0, e.hp) / e.maxHp), 4); }
}
function drawShot(s) {
  if (s.delay > 0) return;
  if (s.kind === 'lob') { // 山なりのおでん（地面に影）
    const x = Math.round(s.x - st.camX);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - 5, Math.round(s.y - 1), 10, 2);
    if (s.ing === 'big') { const sc = s.scale || 1.4; ctx.save(); ctx.translate(x, Math.round(s.y - s.z)); ctx.rotate(s.rot); ctx.drawImage(SPR.bigChikuwa.img, -20 * sc / 1.4, -8 * sc / 1.4, 40 * sc / 1.4, 16 * sc / 1.4); ctx.restore(); }
    else drawIngShot(s.ing, x, s.y - s.z, 1, s.rot);
    return;
  }
  const x = Math.round(s.x - st.camX), y = Math.round(s.y - s.z);
  if (s.kind === 'daikon') { drawIngShot('daikon', x, y, 1.1, s.rot); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, Math.round(s.y - 1), 12, 2); return; }
  if (s.kind === 'konnyaku') { drawIngShot('konnyaku', x, y, 1.0, frame * 0.2); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, Math.round(s.y - 1), 12, 2); return; }
  if (s.kind === 'egg' || s.kind === 'meteor') {
    const sc = s.kind === 'meteor' ? 3 : 1.1;
    if (s.kind === 'meteor') { ctx.fillStyle = 'rgba(255,0,0,.3)'; ctx.fillRect(Math.round(x - s.r), Math.round(s.y - s.r / 4), s.r * 2, Math.round(s.r / 2)); }
    drawIngShot('tamago', x, y, sc, frame * 0.15); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(Math.round(x - 6 * sc), Math.round(s.y - 1), Math.round(12 * sc), 2); return;
  }
  if (s.kind === 'big') { const sc = s.scale || 1; ctx.save(); ctx.translate(x, y); ctx.rotate(s.rot); if (s.charged) { ctx.fillStyle = s.charged === 2 ? 'rgba(255,230,80,.5)' : 'rgba(120,220,255,.45)'; ctx.fillRect(-24 * sc, -12 * sc, 48 * sc, 24 * sc); } ctx.drawImage(SPR.bigChikuwa.img, -20 * sc, -8 * sc, 40 * sc, 16 * sc); ctx.restore(); }
  else if (s.kind === 'missile') { ctx.fillStyle = P.E; ctx.fillRect(x - 8, y - 3, 16, 6); ctx.fillStyle = P.r; ctx.fillRect(x + (s.vx > 0 ? 6 : -10), y - 3, 4, 6); ctx.fillStyle = P.o; ctx.fillRect(x + (s.vx > 0 ? -12 : 8), y - 2, 4, 4); }
  else drawImg(SPR.chikuwa, x - 7, y - 3, s.vx < 0);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, Math.round(s.y - 1), 12, 2);
}

function fmtTime(ms) { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); }
// 体力：12以下はハート、それより多いとバー
function drawLife(p) {
  if (p.maxHp <= 12) { for (let i = 0; i < p.maxHp; i++) ctx.drawImage(i < p.hp ? SPR.heart.img : SPR.heartEmpty.img, 42 + i * 11, 21); return; }
  ctx.drawImage(SPR.heart.img, 42, 21);
  ctx.fillStyle = P.d; ctx.fillRect(55, 22, 92, 8); ctx.fillStyle = p.hp / p.maxHp < 0.3 ? P.o : P.r; ctx.fillRect(56, 23, Math.round(90 * Math.max(0, p.hp) / p.maxHp), 6);
  text(Math.max(0, Math.ceil(p.hp)) + '/' + p.maxHp, 152, 26, 9, 'w', 'left');
}
function drawChargeHUD(p) {
  if (!(p.charge > 0)) return;
  const px = st.space ? p.x : p.x - st.camX, py = st.space ? p.y - 80 : p.y - (p.ps.cart ? 112 : 72) - p.z;
  ctx.fillStyle = P.d; ctx.fillRect(Math.round(px - 16), Math.round(py), 32, 4);
  ctx.fillStyle = p.charge >= 95 ? (frame % 6 < 3 ? P.y : P.w) : p.charge >= 40 ? P.c : P.E;
  ctx.fillRect(Math.round(px - 16), Math.round(py), Math.round(32 * p.charge / 100), 4);
  ctx.fillStyle = P.w; ctx.fillRect(Math.round(px - 16 + 32 * 0.4), Math.round(py - 1), 1, 6); ctx.fillRect(Math.round(px - 16 + 32 * 0.95), Math.round(py - 1), 1, 6);
}
function renderHUD() {
  if (!run || phase === 'title') return;
  // 着陸までの残り時間
  const left = run.T - elapsed();
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W / 2 - 52, 3, 104, 15);
  text('✈ ' + fmtTime(left), W / 2, 11, 9, run.kaijuStarted && !run.kaijuDead ? 'r' : 'w', 'center', false);
  if (phase === 'base') {
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(41, 4, 70, 15); drawNum('¥' + run.money, 44, 6, 'y');
  }
  if (phase === 'street' && st) {
    const p = st.p;
    if (st.space) { drawLife(p); text('Lv' + run.lv + '  ¥' + run.money, 44, 40, 9, 'y', 'left'); if (st.combo >= 2) text(st.combo + ' HIT', W - 50, 30, 14, 'y'); drawChargeHUD(p); drawAllyHUD(); return; }
    drawLife(p);
    if (st.shopMode) {
      const r = Math.round(st.rep);
      text('¥' + st.sales + ' ' + '★'.repeat(r) + '☆'.repeat(5 - r), 44, 40, 9, 'y', 'left');
      // 営業の残り：夕日が沈んでいくバー
      const u = Math.max(0, Math.min(1, 1 - (run.shopEnd - elapsed()) / Math.max(1, run.shopEnd - (st.shopStart || 0))));
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(44, 49, 60, 3); ctx.fillStyle = '#f8a040'; ctx.fillRect(44, 49, Math.round(60 * u), 3); ctx.fillStyle = '#f8d040'; ctx.fillRect(43 + Math.round(60 * u), 47, 4, 4);
      // 屋台を空けている間：屋台のマークが点滅して、だんだん赤くなる
      if (!p.inStall && st.awayT > 30) { const sec = st.awayT / 60, col = sec >= 12 ? (frame % 20 < 10 ? '#f83030' : '#f8d040') : sec >= 8 ? '#f89030' : '#f8f0e0'; ctx.fillStyle = col; ctx.fillRect(44, 56, 14, 3); ctx.fillRect(45, 59, 2, 6); ctx.fillRect(55, 59, 2, 6); ctx.fillRect(44, 64, 14, 2); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(62, 59, 40, 3); ctx.fillStyle = col; ctx.fillRect(62, 59, Math.round(40 * Math.min(1, sec / 14)), 3); }
    }
    const nm = Object.values(run.mats).reduce((a, b) => a + b, 0);
    if (!st.shopMode) text('Lv' + run.lv + '  ¥' + run.money, 44, 40, 9, 'y', 'left');
    if (st.combo >= 2) text(st.combo + ' HIT', W - 50, 30, 14, 'y');
    if (!st.shopMode) for (let i = 0; i < 3; i++) { ctx.fillStyle = i < p.step ? P.y : 'rgba(255,255,255,.25)'; ctx.fillRect(W - 76 + i * 14, 42, 10, 4); }
    const wid = WEAPON_IDS[p.weapon || 0];
    drawChargeHUD(p); drawAllyHUD();
    if (st.city) drawCityHUD();
    const k = st.kaiju;
    if (k && k.hp > 0) {
      text(k.name, W / 2, 26, 10, 'r');
      ctx.fillStyle = P.d; ctx.fillRect(W / 2 - 90, 33, 180, 5);
      ctx.fillStyle = P.p; ctx.fillRect(W / 2 - 90, 33, Math.round(180 * k.hp / k.maxHp), 5);
    }
  }
}

// ---------- 画面とループ ----------
let toastTimer = 0;
function showToast(t, ms) { const el = $('toast'); el.textContent = t; el.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.style.opacity = 0), ms); }
function showScreen(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('show', s.id === id); }
function startGame() {
  unlockAudio(); closeDialog(); closePanels(); $('fade').style.opacity = 0; $('emergency').style.display = 'none';
  const m = parseFloat($('tMin').value) || 10;
  run = newRun(m);
  particles = []; floaters = []; frame = 0; shake = 0; st = null; emergency = null; kaijuSpr = null; hitstop = 0;
  resetShop(); state = 'play'; showScreen(null);
  startShopStage();
}
function toTitle() { closeDialog(); closePanels(); run = null; st = null; resetShop(); setPhase('title'); state = 'title'; $('emergency').style.display = 'none'; showScreen('titleScreen'); }
function pauseGame() { state = 'pause'; showScreen('pauseScreen'); resetInputs(); }
function resumeGame() { unlockAudio(); resetInputs(); state = 'play'; showScreen(null); last = performance.now(); acc = 0; }
function endGame(win, reason) {
  if (state === 'end') return;
  state = 'end'; resetInputs(); closeDialog(); closePanels(); $('emergency').style.display = 'none';
  const lv = run.built.length ? run.built.map((id) => BLUEPRINTS.find((b) => b.id === id).name).join('・') : 'なし';
  const helped = run.helped.length ? run.helped.map((h) => PEOPLE[HELP_EVENTS.find((e) => e.id === h).who].name).join('、') : 'なし';
  $('endTitle').textContent = win ? '怪獣撃退！無事に着陸！' : (reason || '閉店…');
  $('endText').innerHTML = '売上 ¥' + run.money + '　戦った回数 ' + run.stages + '<br>屋台の進化：' + lv + '<br>助けた人：' + helped + '<br>残り時間 ' + fmtTime(run.T - elapsed());
  setTimeout(() => showScreen('endScreen'), 300);
}
function resetInputs() { if (window.releaseButtons) window.releaseButtons(); for (const k in input) input[k] = false; for (const b of document.querySelectorAll('.btn')) b.classList.remove('on'); if (window.reapplyStick) window.reapplyStick(); }

// 具材ボタン：いま持っている具の絵を出す（押すと次の具に替わる）
const ingIcons = {};
function updateSwapIcon() {
  const id = phase === 'street' && st && st.p ? WEAPON_IDS[st.p.weapon || 0] : WEAPON_IDS[0];
  const b = $('btnSwap'); if (!b || b.dataset.ing === id) return;
  if (!ingIcons[id]) { const s = SPR['ing_' + id + '1'], c = canvas(s.w, s.h); c.getContext('2d').drawImage(s.img, 0, 0); ingIcons[id] = c.toDataURL(); }
  b.dataset.ing = id;
  b.innerHTML = '<img src="' + ingIcons[id] + '" alt="' + INGR_NAME[id] + '"><span class="swapArrow">⇄</span>';
}
function update() {
  frame++;
  updateSwapIcon();
  const shopState = phase === 'street' && st && st.shopMode && !st.inv ? (st.p.inStall ? 'in' : 'out') : (phase === 'street' && nearStall() ? 'out' : '');
  if (document.body.dataset.shop !== shopState) { document.body.dataset.shop = shopState; const ex = $('btnExit'); ex.textContent = shopState === 'out' ? '屋台に戻る' : '屋台を出る'; }
  // 怪獣の出現と時間切れのチェック（どの場面でも）
  if (run && !run.kaijuStarted && elapsed() >= run.kaijuAt && !dialog) triggerEmergency();
  if (run && elapsed() >= run.T && !run.kaijuDead) { endGame(false, '時間切れ…怪獣が空港に上陸してしまった'); return; }
  if (phase === 'street') { if (hitstop > 0 && st && !st.space) { hitstop--; if (shake > 0) shake--; return; } if (!dialog) streetUpdate(); }
  else if (phase === 'emergency') emergencyUpdate();
  else if (phase === 'base') updateParticles();
}

let debugOn = false;
function renderDebug() {
  if (!debugOn) return;
  $('inputDebug').textContent = (input.left ? '←' : '・') + (input.up ? '↑' : '・') + (input.down ? '↓' : '・') + (input.right ? '→' : '・') +
    '  ジャンプ:' + (input.jump ? '●' : '○') + (st ? '  段:' + st.p.step : '') + (run ? '  怪獣出現 ' + fmtTime(run.kaijuAt) : '') + '  ' + fps + 'fps';
}
let last = performance.now(), acc = 0, fps = 60, fpsCount = 0, fpsTime = 0;
function loop(t) {
  const dt = Math.min(100, t - last); last = t;
  if (state === 'play') { acc += dt; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; if (state !== 'play') break; } }
  if (phase === 'title') { frame++; if (!shop) resetShop(); }
  render();
  fpsCount++; fpsTime += dt; if (fpsTime >= 1000) { fps = fpsCount; fpsCount = 0; fpsTime = 0; }
  renderDebug();
  requestAnimationFrame(loop);
}
// 画面の欠け（ダイナミックアイランドやノッチ、ホームバー）を避けて、安全な範囲にゲーム画面を置く
let safeBox = null, cvRect = { x: 0, y: 0, s: 1 };
function safeInsets() {
  if (!safeBox) { safeBox = document.createElement('div'); safeBox.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.appendChild(safeBox); }
  const cs = getComputedStyle(safeBox);
  return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
}
function fit() {
  const sw = window.innerWidth, sh = window.innerHeight, ins = safeInsets();
  // 左右は欠けている側をよける。上下は横向きではほぼ欠けないので、ホームバーぶんだけ少しよける
  const aw = Math.max(200, sw - ins.l - ins.r), ah = Math.max(150, sh - ins.t - Math.min(ins.b, 12));
  const newW = Math.max(360, Math.min(480, Math.round(H * aw / ah)));
  if (newW !== W) { W = newW; cv.width = W; cv.height = H; ctx.imageSmoothingEnabled = false; }
  const scale = Math.min(aw / W, ah / H), cw = Math.floor(W * scale), ch = Math.floor(H * scale);
  const left = Math.round(ins.l + (aw - cw) / 2), top = Math.round(ins.t + (ah - ch) / 2);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.style.left = left + 'px'; cv.style.top = top + 'px';
  cvRect = { x: left, y: top, s: scale };
  // 「屋台を出る」ボタンを屋台の左の出口のそばに置く
  const ex = $('btnExit'); if (ex) { ex.style.left = Math.round(left + 4 * scale) + 'px'; ex.style.top = Math.round(top + 70 * scale) + 'px'; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pauseGame(); });
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 200));

function init() {
  buildSprites(); buildBackgrounds(); buildCityBackgrounds(); buildSchoolCanvases(); setupInput(); fit(); resetShop();
  $('versionLabel').textContent = 'バージョン ' + VERSION;
  $('startBtn').onclick = startGame;
  for (const b of document.querySelectorAll('.preset')) b.onclick = () => { $('tMin').value = b.dataset.m; };
  // メニューのボタンは、指を離した瞬間に反応させる（click を待つと遅れたり、取りこぼしたりする）
  const tap = (id, fn) => { const el = $(id); let down = false; el.addEventListener('pointerdown', () => { down = true; }); el.addEventListener('pointerup', (e) => { if (down) { down = false; e.preventDefault(); fn(); } }); el.addEventListener('pointerleave', () => { down = false; }); };
  tap('resumeBtn', resumeGame);
  $('restartBtn').onclick = toTitle;
  $('againBtn').onclick = toTitle;
  // デバッグ：時間を進める・場面へ飛ぶ
  document.querySelectorAll('[data-skip]').forEach((b) => { b.onclick = () => { if (run) { run.skew += +b.dataset.skip * 60000; showToast('+' + b.dataset.skip + '分', 900); } resumeGame(); }; });
  document.querySelectorAll('[data-jump]').forEach((b) => { b.onclick = () => {
    if (!run) return; const j = b.dataset.jump;
    if (j === 'invade') run.skew += Math.max(0, run.shopEnd - elapsed()) + 200;
    else if (j === 'kaiju') run.skew += Math.max(0, run.kaijuAt - elapsed() - 2000);
    else { run.skew += Math.max(0, run.shopEnd - elapsed()) + 200; if (j === 'sky') startSpace(); else { for (const id of ['tire', 'wing']) if (!isBuilt(id)) buildPart(id); run.kaijuAt = Math.min(run.kaijuAt, elapsed()); startKaijuAir(); } }
    resumeGame();
  }; });
  $('debugBtn').onclick = () => { debugOn = !debugOn; $('debugBtn').textContent = '入力表示：' + (debugOn ? 'オン' : 'オフ'); $('inputDebug').style.display = debugOn ? 'block' : 'none'; };
  $('answerBtn').onclick = () => {
    debugAnswers = !debugAnswers; $('answerBtn').textContent = '（デバッグ）合成の答え：' + (debugAnswers ? 'オン' : 'オフ');
    if ($('synthPanel').classList.contains('show')) renderMatList();
    if ($('rumorPanel').classList.contains('show')) openRumors();
  };
  $('toMerchant').onclick = openMerchant; $('merchBack').onclick = openBaseMenu;
  $('evolveBtn').onclick = () => {
    if (!run) return;
    if (!nextBlueprint() && run.bpKnown < BLUEPRINTS.length) run.bpKnown++;
    const bp = nextBlueprint();
    if (!bp) { showToast('これ以上進化できない', 1000); return; }
    buildPart(bp.id); showToast('（デバッグ）「' + bp.name + '」を付けた', 1400);
    if (phase === 'base') openBaseMenu();
  };
  $('toSynth').onclick = openSynth; $('toRumor').onclick = openRumors;
  $('toSortie').onclick = openSortie; $('sortieBack').onclick = openBaseMenu;
  $('synthBack').onclick = openBaseMenu; $('rumorBack').onclick = openBaseMenu;
  $('doSynth').onclick = doSynth;
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => reg.update()).catch(() => {});
    // 新しい版が入ったら、タイトル画面のときだけ自動で読み込み直す
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && state === 'title') { reloaded = true; location.reload(); } });
  }
}
init();
