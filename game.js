// おでん要塞（仮） 試作その3
// お昼：屋台でおでんを煮て出す → 人助けイベント → 宇宙人襲来 → 生身のおじさんがベルトスクロールで戦う
'use strict';

const VERSION = 'proto-3.0';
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
    R(13, 49, 274, 79, 'm');
    for (let i = 22; i < 287; i += 18) R(i, 49, 1, 79, 'h');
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
    // カウンター
    R(0, 128, 300, 6, 'Y'); R(0, 133, 300, 1, 'b');
    R(4, 134, 292, 42, 'b');
    for (let i = 28; i < 296; i += 24) R(i, 134, 1, 40, 'x');
    R(4, 174, 292, 2, 'n');
    R(14, 142, 66, 22, 'a'); R(14, 142, 66, 2, 'x'); T('おでん', 47, 154, 13, 'R');
    R(130, 138, 76, 26, 'h'); R(132, 140, 72, 22, 'k');  // 火の窓
    // 車輪
    for (const cx of [40, 262]) {
      D(cx, 180, 12, 'k'); D(cx, 180, 9, 'x'); D(cx, 180, 3, 'n');
      R(cx - 1, 171, 2, 18, 'n'); R(cx - 9, 179, 18, 2, 'n');
    }
  });
  return { back, front, w: Wd, h: Hd };
}

// 店のおじさん（上半身。80x94、右向き）
function ojisanShop(pose) {
  return makeSprite(80, 94, (px, disc, oval) => {
    // 体
    px(22, 35, 38, 60, 'w'); px(22, 35, 5, 60, 'E'); px(56, 37, 4, 58, 'E');
    px(27, 46, 30, 48, 'I'); px(27, 46, 30, 2, 'q'); px(32, 35, 3, 11, 'I'); px(49, 35, 3, 11, 'I');
    oval(42, 62, 6, 6, 'w'); px(40, 59, 4, 6, 'I');                  // 前掛けの紋
    // 首と頭
    px(35, 30, 12, 6, 'S');
    px(30, 10, 22, 22, 's'); px(32, 31, 18, 3, 's'); px(33, 33, 16, 1, 'S');
    px(29, 14, 3, 8, 's'); px(29, 16, 2, 4, 'S');                     // 耳
    px(51, 17, 3, 5, 's'); px(52, 21, 2, 1, 'S');                     // 鼻
    px(29, 2, 24, 7, 'k'); px(31, 1, 18, 2, 'k'); px(29, 8, 4, 6, 'k'); px(33, 4, 6, 2, 'e'); // 髪（白髪まじり）
    px(28, 7, 26, 5, 'w'); px(28, 11, 26, 1, 'E');                    // はちまき
    px(23, 6, 6, 4, 'w'); px(20, 9, 5, 3, 'w'); px(22, 12, 4, 2, 'E');
    if (pose === 'happy') { px(43, 17, 5, 1, 'k'); px(42, 18, 1, 1, 'k'); px(48, 18, 1, 1, 'k'); }
    else { px(42, 15, 7, 2, 'k'); px(45, 17, 3, 3, 'k'); px(46, 17, 1, 1, 'w'); }
    px(41, 24, 12, 3, 'k'); px(43, 27, 8, 1, 'k');                    // ひげ
    px(48, 21, 3, 2, 'z');
    if (pose === 'worry') { px(36, 13, 2, 4, 'C'); px(36, 17, 1, 1, 'c'); }
    // 腕
    if (pose === 'serve') {
      px(54, 38, 12, 9, 'w'); px(63, 42, 12, 6, 's'); px(73, 41, 5, 7, 's');
      px(70, 28, 1, 24, 'b'); px(73, 30, 1, 24, 'b');                // 菜箸
    } else {
      px(52, 38, 9, 22, 'w'); px(53, 58, 8, 10, 's'); px(54, 66, 10, 6, 's');
    }
  });
}

// 人物（左向き）。stand: 34x96 / sit: 46x84
const PEOPLE = {
  salary:  { name: 'サラリーマン', hair: 'short', hairC: 'k', top: 'e', top2: 'd', bottom: 'e', shoes: 'k', detail: 'tie' },
  drunk:   { name: '酔ったサラリーマン', hair: 'short', hairC: 'k', top: 'e', top2: 'd', bottom: 'e', shoes: 'k', detail: 'looseTie', flush: true },
  obachan: { name: 'おばちゃん', hair: 'perm', hairC: 'V', top: 'o', top2: 'R', bottom: 'I', skirt: true, shoes: 'n', detail: 'cardigan' },
  student: { name: '学生', hair: 'cap', hairC: 'k', top: 'k', top2: 'd', bottom: 'k', shoes: 'k', detail: 'buttons' },
  jk:      { name: '女子高生', hair: 'long', hairC: 'h', top: 'w', top2: 'E', bottom: 'I', skirt: true, socks: true, shoes: 'n', detail: 'sailor' },
  jiisan:  { name: '金持ちじいさん', hair: 'bald', hairC: 'E', top: 'x', top2: 'h', bottom: 'e', shoes: 'n', detail: 'vest', glasses: true, beard: true },
};
function person(id, pose, f) {
  const o = PEOPLE[id];
  const sit = pose === 'sit';
  const w = sit ? 46 : 34, h = sit ? 84 : 96, ox = sit ? 12 : 0;
  return makeSprite(w, h, (px, disc, oval) => {
    const X = (x) => x + ox;
    // 胴体
    const torsoH = sit ? 30 : 32;
    px(X(7), 28, 20, torsoH, o.top); px(X(23), 28, 4, torsoH, o.top2);
    if (o.detail === 'tie' || o.detail === 'looseTie') { px(X(11), 28, 8, 4, 'w'); px(X(13), 30, 4, o.detail === 'tie' ? 16 : 12, 'r'); if (o.detail === 'looseTie') px(X(12), 29, 6, 2, 'w'); }
    if (o.detail === 'sailor') { px(X(7), 28, 20, 8, 'I'); px(X(7), 31, 20, 1, 'w'); px(X(11), 34, 8, 6, 'r'); px(X(7), 28 + torsoH - 3, 20, 3, 'w'); }
    if (o.detail === 'buttons') { for (let i = 0; i < 4; i++) px(X(13), 31 + i * 7, 2, 2, 'y'); px(X(10), 28, 12, 3, 'd'); }
    if (o.detail === 'cardigan') { px(X(12), 28, 6, torsoH, 'Y'); for (let i = 0; i < 3; i++) px(X(14), 33 + i * 8, 2, 2, 'w'); }
    if (o.detail === 'vest') { px(X(11), 28, 8, torsoH, 'w'); px(X(13), 28, 4, 6, 'R'); px(X(12), 38, 2, 2, 'y'); }
    // 下半身
    if (sit) {
      px(4, 56, 28, 9, o.skirt ? o.bottom : o.bottom);
      if (o.skirt) { px(4, 65, 9, 15, 's'); if (o.socks) px(4, 72, 9, 8, 'w'); }
      else px(4, 65, 9, 15, o.bottom);
      px(0, 80, 14, 4, o.shoes);
    } else {
      const lA = f ? -3 : 0, lB = f ? 3 : 0;
      if (o.skirt) {
        px(7, 60, 20, 13, o.bottom);
        px(10 + lA, 73, 5, 17, 's'); px(19 + lB, 73, 5, 17, 's');
        if (o.socks) { px(10 + lA, 82, 5, 8, 'w'); px(19 + lB, 82, 5, 8, 'w'); }
      } else { px(9 + lA, 60, 7, 30, o.bottom); px(18 + lB, 60, 7, 30, o.bottom); px(15, 60, 4, 4, o.bottom); }
      px(7 + lA, 90, 10, 5, o.shoes); px(17 + lB, 90, 10, 5, o.shoes);
    }
    // 腕
    if (sit) { px(X(4), 32, 14, 7, o.top); px(X(-6), 33, 10, 6, 's'); }
    else { px(10, 30, 6, 24, o.top); px(10, 54, 6, 5, 's'); }
    // 頭
    px(X(13), 24, 8, 4, 'S');
    px(X(9), 6, 16, 18, 's'); px(X(10), 24, 13, 2, 's');
    px(X(21), 11, 3, 6, 'S');
    px(X(7), 13, 2, 4, 's'); px(X(8), 17, 1, 1, 'S');
    px(X(11), 12, 2, 2, 'k'); px(X(10), 10, 4, 1, o.hairC === 'E' ? 'e' : o.hairC);
    px(X(10), 20, 4, 1, 'R');
    if (o.flush) { px(X(10), 16, 4, 2, 'z'); px(X(16), 16, 3, 2, 'z'); }
    if (o.hair === 'short') { px(X(9), 2, 17, 5, o.hairC); px(X(19), 6, 7, 6, o.hairC); px(X(9), 6, 4, 2, o.hairC); }
    if (o.hair === 'perm') { px(X(6), 0, 22, 8, o.hairC); px(X(17), 6, 11, 11, o.hairC); px(X(5), 4, 5, 6, o.hairC); for (let i = 0; i < 5; i++) px(X(7 + i * 4), 1, 2, 2, 'w'); }
    if (o.hair === 'long') { px(X(8), 1, 19, 6, o.hairC); px(X(19), 5, 9, sit ? 28 : 30, o.hairC); px(X(8), 6, 6, 3, o.hairC); }
    if (o.hair === 'bald') { px(X(12), 4, 12, 3, 's'); px(X(19), 8, 6, 7, o.hairC); }
    if (o.hair === 'cap') { px(X(8), 0, 19, 6, 'k'); px(X(4), 5, 9, 2, 'k'); px(X(15), 2, 3, 2, 'y'); px(X(19), 6, 6, 5, 'k'); }
    if (o.glasses) { px(X(9), 11, 7, 1, 'k'); px(X(9), 14, 7, 1, 'k'); px(X(9), 11, 1, 4, 'k'); px(X(15), 11, 1, 4, 'k'); px(X(7), 12, 2, 1, 'k'); }
    if (o.beard) { px(X(8), 19, 9, 3, 'w'); px(X(9), 22, 6, 3, 'w'); }
  });
}

// 生身のおじさん（32x58、右向き）
function ojisanStreet(pose) {
  return makeSprite(32, 58, (px) => {
    // 足
    const legs = {
      stand: [[12, 43, 0], [19, 43, 0]], walk0: [[10, 43, -1], [20, 43, 1]], walk1: [[14, 43, 1], [17, 43, -1]],
      jump: [[11, 41, 0], [20, 39, 0]], hurt: [[10, 43, 0], [18, 43, 0]],
    };
    const lp = legs[pose] || legs.stand;
    for (const [lx, ly] of lp) { px(lx, ly, 'q', 5, 55 - ly); px(lx - 1, 55, 'h', 7, 3); }
    // 体
    px(9, 19, 16, 16, 'w'); px(9, 19, 3, 16, 'E');
    px(11, 23, 14, 21, 'I'); px(12, 19, 2, 4, 'I'); px(21, 19, 2, 4, 'I');
    // 頭
    px(15, 16, 6, 3, 'S');
    px(11, 5, 13, 12, 's'); px(12, 17, 11, 1, 'S');
    px(24, 9, 1, 3, 's'); px(11, 8, 2, 4, 'S');
    px(11, 0, 13, 4, 'k'); px(11, 3, 2, 3, 'k');
    px(10, 3, 15, 3, 'w'); px(7, 3, 3, 2, 'w'); px(5, 5, 3, 2, 'w');
    px(19, 7, 4, 1, 'k'); px(20, 8, 2, 2, 'k');
    px(19, 13, 6, 2, 'k'); px(20, 15, 4, 1, 'k');
    if (pose === 'hurt') { px(19, 7, 4, 3, 's'); px(19, 8, 1, 1, 'k'); px(22, 8, 1, 1, 'k'); px(20, 9, 2, 1, 'k'); }
    // 腕
    if (pose === 'throw1') { px(20, 21, 10, 4, 'w'); px(28, 20, 4, 5, 's'); px(7, 22, 4, 10, 'w'); px(7, 32, 4, 3, 's'); }
    else if (pose === 'throw2') { px(18, 17, 10, 4, 'w'); px(27, 15, 4, 5, 's'); px(4, 22, 7, 4, 'w'); px(2, 22, 3, 4, 's'); }
    else if (pose === 'fin') { px(9, 6, 4, 14, 'w'); px(20, 6, 4, 14, 'w'); px(9, 3, 4, 4, 's'); px(20, 3, 4, 4, 's'); }
    else if (pose === 'hurt') { px(4, 16, 6, 4, 'w'); px(2, 14, 3, 3, 's'); px(23, 18, 6, 4, 'w'); px(28, 16, 3, 3, 's'); }
    else { px(8, 21, 4, 12, 'w'); px(8, 33, 4, 3, 's'); px(21, 21, 4, 12, 'w'); px(21, 33, 4, 3, 's'); }
  });
}

// 宇宙人（30x50、左向き）
function alien(pose, big) {
  const sc = big ? 1.5 : 1;
  const w = Math.round(30 * sc), h = Math.round(50 * sc);
  const body = big ? 'v' : 'l', head = big ? 'V' : 'G', dark = big ? 'q' : 'L';
  if (pose === 'down') {
    return makeSprite(h, Math.round(18 * sc), (px, disc, oval) => {
      const S = (x, y, ww, hh, c) => px(Math.round(x * sc), Math.round(y * sc), c, Math.max(1, Math.round(ww * sc)), Math.max(1, Math.round(hh * sc)));
      S(0, 2, 18, 14, head); S(3, 5, 4, 3, 'k'); S(3, 10, 4, 3, 'k'); S(18, 6, 22, 8, body); S(40, 5, 10, 4, body); S(40, 10, 10, 4, body);
    });
  }
  return makeSprite(w, h, (px, disc, oval) => {
    const S = (x, y, ww, hh, c) => px(Math.round(x * sc), Math.round(y * sc), c, Math.max(1, Math.round(ww * sc)), Math.max(1, Math.round(hh * sc)));
    // 足
    const f = pose === 'walk1';
    S(f ? 9 : 10, 36, 4, 14, body); S(f ? 18 : 16, 36, 4, 14, body); S(f ? 7 : 8, 48, 6, 2, dark); S(f ? 18 : 16, 48, 6, 2, dark);
    // 胴
    S(9, 20, 13, 17, body); S(18, 20, 4, 17, dark);
    if (big) { S(8, 21, 15, 8, 'E'); S(10, 23, 4, 2, 'r'); }
    // 頭
    S(4, 0, 22, 19, head); S(2, 4, 26, 10, head); S(6, 18, 18, 2, head);
    S(5, 7, 7, 6, 'k'); S(15, 7, 7, 6, 'k'); S(6, 8, 2, 2, 'w'); S(16, 8, 2, 2, 'w');
    S(11, 15, 6, 1, dark);
    S(13, -1, 2, 1, dark);
    // 腕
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
  for (const p of ['idle', 'serve', 'happy', 'worry']) SPR['ojiShop_' + p] = ojisanShop(p);
  for (const p of ['stand', 'walk0', 'walk1', 'throw1', 'throw2', 'fin', 'hurt', 'jump']) SPR['oji_' + p] = ojisanStreet(p);
  for (const id in PEOPLE) { SPR['p_' + id + '_sit'] = person(id, 'sit'); SPR['p_' + id + '_0'] = person(id, 'stand', 0); SPR['p_' + id + '_1'] = person(id, 'stand', 1); }
  for (const p of ['walk0', 'walk1', 'windup', 'punch', 'hurt', 'down']) { SPR['al_' + p] = alien(p, false); SPR['boss_' + p] = alien(p, true); }
  for (const t of INGR) for (let s = 0; s < 3; s++) SPR['ing_' + t + s] = ingredient(t, s);
  SPR.chikuwa = makeSprite(15, 6, (px) => { px(0, 0, 'Y', 15, 6); px(2, 0, 'b', 3, 6); px(7, 0, 'b', 3, 6); px(12, 0, 'b', 2, 6); px(0, 1, 'h', 1, 4); px(14, 1, 'h', 1, 4); px(0, 2, 'k', 1, 2); });
  SPR.bigChikuwa = makeSprite(40, 16, (px) => { px(0, 1, 'Y', 40, 14); px(1, 0, 'Y', 38, 16); for (let i = 3; i < 38; i += 7) px(i, 0, 'b', 4, 16); px(0, 4, 'h', 2, 8); px(38, 4, 'h', 2, 8); px(0, 6, 'k', 1, 4); });
  SPR.heart = makeSprite(10, 9, (px) => { px(1, 0, 'r', 3, 1); px(6, 0, 'r', 3, 1); px(0, 1, 'r', 10, 3); px(1, 4, 'r', 8, 1); px(2, 5, 'r', 6, 1); px(3, 6, 'r', 4, 1); px(4, 7, 'r', 2, 1); px(1, 1, 'w', 2, 1); });
  SPR.heartEmpty = makeSprite(10, 9, (px) => { px(1, 0, 'd', 3, 1); px(6, 0, 'd', 3, 1); px(0, 1, 'd', 10, 3); px(1, 4, 'd', 8, 1); px(2, 5, 'd', 6, 1); px(3, 6, 'd', 4, 1); px(4, 7, 'd', 2, 1); });
  SPR.coin = makeSprite(8, 8, (px, disc) => { disc(4, 4, 3, 'y'); px(3, 2, 'Y', 1, 4); });
  SPR.stool = makeSprite(22, 26, (px, disc, oval) => { oval(11, 3, 10, 3, 'r'); px(1, 3, 'R', 20, 2); px(9, 5, 4, 19, 'E'); px(3, 23, 16, 3, 'e'); });
  SPR.ufoBig = makeSprite(84, 42, (px) => {
    px(28, 0, 'c', 28, 15); px(24, 4, 'c', 36, 11); px(32, 3, 'w', 8, 3);
    px(6, 15, 'E', 72, 3); px(0, 18, 'E', 84, 8); px(8, 26, 'e', 68, 6); px(18, 32, 'd', 48, 5); px(30, 37, 'd', 24, 3);
    for (let i = 0; i < 10; i++) px(4 + i * 8, 21, i % 2 ? 'y' : 'r', 4, 2);
    px(37, 36, 'p', 10, 4);
  });
}

// ---------- ピクセル数字 ----------
const DIGITS = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '¥': '101010111010010',
};
function drawNum(text, x, y, col, scale = 2) {
  ctx.fillStyle = P[col] || col;
  for (const ch of String(text)) {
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

// ---------- 入力 ----------
const input = { left: false, right: false, up: false, down: false, jump: false, jumpPressed: false, attackPressed: false };
const keys = {};
function $(id) { return document.getElementById(id); }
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
    base.style.left = knob.style.left = ox + 'px'; base.style.top = knob.style.top = oy + 'px';
    updateStick(0, 0);
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stickId) return;
    let dx = e.clientX - ox, dy = e.clientY - oy;
    const len = Math.hypot(dx, dy);
    if (len > R) { const k = (len - R) / len; ox += dx * k; oy += dy * k; dx = e.clientX - ox; dy = e.clientY - oy; base.style.left = ox + 'px'; base.style.top = oy + 'px'; }
    knob.style.left = (ox + dx) + 'px'; knob.style.top = (oy + dy) + 'px';
    updateStick(dx, dy);
  });
  const endStick = (e) => { if (e.pointerId !== stickId) return; stickId = null; base.style.display = knob.style.display = 'none'; updateStick(0, 0); };
  zone.addEventListener('pointerup', endStick); zone.addEventListener('pointercancel', endStick);
  function updateStick(dx, dy) { input.left = dx < -14; input.right = dx > 14; input.up = dy < -14; input.down = dy > 14; }

  const bindBtn = (id, onDown, onUp) => {
    const el = $(id), held = new Set();
    el.addEventListener('pointerdown', (e) => { held.add(e.pointerId); el.setPointerCapture(e.pointerId); el.classList.add('on'); onDown(); });
    const up = (e) => { if (!held.delete(e.pointerId)) return; if (held.size === 0) { el.classList.remove('on'); onUp && onUp(); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  bindBtn('btnJump', () => { input.jump = true; input.jumpPressed = true; }, () => { input.jump = false; });
  bindBtn('btnAttack', () => { input.attackPressed = true; });
  bindBtn('btnPause', () => { if (state === 'play') pauseGame(); });
  for (const t of INGR) bindBtn('add_' + t, () => addIngredient(t));
  bindBtn('heat_down', () => changeHeat(-1));
  bindBtn('heat_up', () => changeHeat(1));

  // 鍋の具をタップして出す
  cv.addEventListener('pointerdown', (e) => {
    if (state !== 'play' || phase !== 'shop') return;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    tapPot(x, y);
  });
  $('dialog').addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) dialogNext(); });

  window.addEventListener('keydown', (e) => {
    if (keys[e.code]) return; keys[e.code] = true;
    if (e.code === 'KeyZ' || e.code === 'Space') input.jumpPressed = true;
    if (e.code === 'KeyX') input.attackPressed = true;
    if (e.code === 'Escape' && state === 'play') pauseGame();
    syncKeys();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; syncKeys(); });
  function syncKeys() {
    if ('ArrowLeft' in keys || 'ArrowRight' in keys || 'ArrowUp' in keys || 'ArrowDown' in keys) {
      input.left = !!keys.ArrowLeft; input.right = !!keys.ArrowRight; input.up = !!keys.ArrowUp; input.down = !!keys.ArrowDown;
    }
    input.jump = !!(keys.KeyZ || keys.Space);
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
  siren: () => { for (let i = 0; i < 4; i++) setTimeout(() => beep(i % 2 ? 660 : 880, 0.28, 'square', 0.05), i * 300); },
  throw1: () => beep(900, 0.05, 'square', 0.035, -300),
  throw3: () => { beep(200, 0.25, 'sawtooth', 0.06, 400); },
  hit: () => beep(500, 0.05, 'square', 0.05, -250),
  bigHit: () => { noise(0.2, 0.12); beep(120, 0.2, 'square', 0.06, -60); },
  hurt: () => beep(200, 0.25, 'sawtooth', 0.06, -150),
  jump: () => beep(320, 0.12, 'square', 0.04, 380),
};

// ---------- 状態 ----------
let state = 'title';     // title / play / pause / end
let phase = 'title';     // shop / invasion / street
let frame = 0, shake = 0, money = 0, particles = [], floaters = [];
function setPhase(ph) { phase = ph; document.body.dataset.phase = ph; }

// =====================================================================
// お昼の営業
// =====================================================================
const GROUND = 204;
const STALL_X = 10, STALL_Y = GROUND - 192;
const POT = { x: 118, y: 100, w: 130, slots: 4 };
const HEAT_NAMES = ['消', '弱', '中', '強'], HEAT_TARGET = [12, 55, 78, 100];
let shop;

function resetShop() {
  shop = {
    slots: new Array(POT.slots).fill(null), temp: 30, heat: 2, seats: [], queue: [],
    served: 0, lost: 0, goal: 5, nextIn: 60, ojiPose: 'idle', poseT: 0,
    event: null, eventDone: false, helped: [], dialog: null, pausedForDialog: false,
  };
}
function seatXs() { return W >= 420 ? [324, 374] : [324]; }

function addIngredient(t) {
  if (state !== 'play' || phase !== 'shop' || shop.dialog) return;
  const i = shop.slots.indexOf(null);
  if (i < 0) { say(null, '鍋がいっぱいだ', 'w'); SE.wrong(); return; }
  shop.slots[i] = { type: t, done: 0 };
  setOji('serve', 12); SE.plop();
  for (let k = 0; k < 6; k++) particles.push({ x: POT.x + 16 + i * 32, y: POT.y + 6, vx: (Math.random() - 0.5) * 1.5, vy: -1 - Math.random(), life: 18, col: 'C' });
}
function changeHeat(d) {
  if (state !== 'play' || phase !== 'shop') return;
  shop.heat = Math.max(0, Math.min(3, shop.heat + d)); SE.fire();
  showToast('火加減：' + HEAT_NAMES[shop.heat], 600);
}
function setOji(p, t) { shop.ojiPose = p; shop.poseT = t; }
const stageOf = (d) => (d < 60 ? 0 : d <= 100 ? 1 : 2);

const ORDER_LINES = {
  plain: (n) => n + '、ちょうだい',
  well: (n) => n + '、よく煮えたやつね',
  hot: (n) => n + '、熱々で！',
};
function newCustomer() {
  const types = ['salary', 'obachan', 'student', 'salary', 'obachan'];
  const id = types[Math.floor(Math.random() * types.length)];
  const n = 1 + (Math.random() < 0.45 ? 1 : 0);
  const order = [];
  for (let i = 0; i < n; i++) {
    const type = INGR[Math.floor(Math.random() * INGR.length)];
    const r = Math.random();
    const cond = r < 0.25 ? 'well' : r < 0.45 ? 'hot' : null;
    order.push({ type, cond, got: false });
  }
  const first = order[0];
  const line = ORDER_LINES[first.cond || 'plain'](INGR_NAME[first.type]) + (n > 1 ? '。あと' + INGR_NAME[order[1].type] + (order[1].cond === 'hot' ? '（熱々）' : order[1].cond === 'well' ? '（よく煮え）' : '') + 'も' : '');
  return { id, order, x: W + 30, state: 'walk', t: 0, patience: 1, line, lineT: 200, mood: 0 };
}

function shopUpdate() {
  const s = shop;
  if (s.poseT > 0 && --s.poseT === 0) s.ojiPose = 'idle';
  // 火加減と温度
  s.temp += (HEAT_TARGET[s.heat] - s.temp) * 0.004;
  const boil = s.temp > 92;
  // 煮え具合
  const rate = s.temp < 40 ? 0 : ((s.temp - 40) / 60) * 0.13 * (boil ? 1.8 : 1);
  for (const it of s.slots) if (it) it.done = Math.min(140, it.done + rate);
  if (frame % Math.max(4, Math.round(30 - s.temp / 4)) === 0 && s.temp > 45) particles.push({ x: POT.x + 10 + Math.random() * (POT.w - 20), y: POT.y, vx: (Math.random() - 0.5) * 0.4, vy: -0.5 - Math.random() * 0.6, life: 40, col: 'w', steam: true });
  if (boil && frame % 150 === 0) say(null, '吹きこぼれそう！', 'r');

  if (!s.dialog) {
    // 客を呼ぶ
    const seats = seatXs();
    const active = s.seats.filter((c) => c && c.state !== 'leave').length;
    if (--s.nextIn <= 0 && active < seats.length && s.served + s.lost + active < s.goal) {
      const c = newCustomer(); c.seat = seats.findIndex((_, i) => !s.seats[i] || s.seats[i].state === 'gone');
      if (c.seat >= 0) { s.seats[c.seat] = c; }
      s.nextIn = 300 + Math.floor(Math.random() * 240);
    }
    // 人助けイベント（2人目を出したあと）
    if (!s.eventDone && !s.event && s.served >= 2) startHelpEvent();
  }
  for (let i = 0; i < s.seats.length; i++) {
    const c = s.seats[i]; if (!c) continue;
    c.t++;
    const sx = seatXs()[i] ?? W + 40;
    if (c.state === 'walk') { c.x -= 1.4; if (c.x <= sx) { c.x = sx; c.state = 'sit'; } }
    else if (c.state === 'sit') {
      if (!s.dialog) c.patience -= 1 / (60 * 45);
      if (c.lineT > 0) c.lineT--;
      if (c.mood > 0) c.mood--;
      if (c.patience <= 0) { c.state = 'leave'; c.angry = true; s.lost++; say(c, 'もういいよ！', 'r'); }
    } else if (c.state === 'leave') { c.x += c.angry ? 2.2 : 1.5; if (c.x > W + 40) { c.state = 'gone'; s.seats[i] = null; } }
  }
  // イベントの人
  if (s.event) updateHelpEvent();
  updateParticles();

  // 営業終了 → 宇宙人襲来
  const allGone = s.seats.every((c) => !c);
  if (s.served + s.lost >= s.goal && s.eventDone && allGone && !s.dialog) startInvasion();
}

function tapPot(x, y) {
  const s = shop;
  if (s.dialog) return;
  if (y < POT.y - 24 || y > POT.y + 40 || x < POT.x || x > POT.x + POT.w) return;
  const i = Math.floor((x - POT.x) / (POT.w / POT.slots));
  const it = s.slots[i];
  if (!it) return;
  // 注文している客（座っていて、まだ受け取っていない品がある）
  const c = s.seats.find((c) => c && c.state === 'sit' && c.order.some((o) => !o.got && o.type === it.type));
  if (!c) {
    const any = s.seats.find((c) => c && c.state === 'sit');
    if (any) { say(any, INGR_NAME[it.type] + 'は頼んでないよ', 'w'); any.mood = 30; SE.wrong(); }
    return;
  }
  const o = c.order.find((o) => !o.got && o.type === it.type);
  const st = stageOf(it.done);
  if (st === 0) { say(c, 'まだ固いよ！', 'w'); c.mood = 30; c.patience -= 0.08; SE.wrong(); return; }
  if (st === 2) { say(c, '煮崩れてるじゃない', 'w'); c.mood = 30; c.patience -= 0.12; s.slots[i] = null; SE.wrong(); return; }
  if (o.cond === 'well' && it.done < 85) { say(c, 'もっと煮えたのがいいな', 'w'); c.mood = 30; c.patience -= 0.06; SE.wrong(); return; }
  if (o.cond === 'hot' && s.temp < 72) { say(c, 'ぬるいなあ…熱々がいい', 'w'); c.mood = 30; c.patience -= 0.06; SE.wrong(); return; }
  o.got = true; s.slots[i] = null; setOji('serve', 15); SE.serve();
  if (c.order.every((o) => o.got)) {
    const pay = c.order.reduce((a, o) => a + (o.type === 'tamago' ? 120 : o.type === 'konnyaku' ? 100 : o.type === 'daikon' ? 100 : 110), 0);
    const tip = c.order.some((o) => o.cond) ? 50 : 0;
    money += pay + tip; s.served++; SE.coin();
    say(c, tip ? 'うまい！これは気持ち' : 'うまい！ごちそうさん', 'y');
    setOji('happy', 50);
    for (let k = 0; k < 8; k++) particles.push({ x: c.x + 10, y: 120, vx: (Math.random() - 0.5) * 2, vy: -2 - Math.random() * 2, life: 32, coin: true });
    c.state = 'leave';
  } else { say(c, 'おっ、いいね', 'w'); }
}

function say(c, msg, col) {
  const x = c ? c.x + 22 : POT.x + POT.w / 2, y = c ? 108 : 86;
  floaters.push({ text: msg, x, y, life: 90, col: col || 'w' });
}

// ---------- 人助けイベント ----------
const HELP_EVENTS = [
  {
    id: 'jk', who: 'jk',
    lines: ['あ、あの…すみません。', '財布、家に忘れちゃって…。', 'でも部活帰りでお腹ペコペコで…。ツケって、だめですか？'],
    choices: [
      { label: 'いいよ、食べていきな', help: true, cost: 'item',
        after: ['ほ、ほんとですか！？', '……おいしい！あったまる〜。', 'ありがとうございます。これ、お礼です！'], reward: '手作りのお守りをもらった', money: 0 },
      { label: 'ごめんね、うちは現金だけなんだ', help: false, after: ['…そうですよね。失礼しました。'] },
    ],
  },
  {
    id: 'drunk', who: 'drunk',
    lines: ['うぃ〜…大将ぉ…もう一杯…。', '…あれ、終電ってどっちだっけ…。', '（カウンターに突っ伏して寝てしまった）'],
    choices: [
      { label: '駅まで送ってやるか', help: true, cost: 'away',
        after: ['（おじさんは屋台を空けて、駅まで肩を貸した）', 'すまないねえ大将…これ、名刺…。'], reward: 'くしゃくしゃの名刺をもらった', money: 10 },
      { label: 'お客さん、起きて起きて！', help: false, after: ['…ん？ああ…帰る帰る…。', '（ふらふらと帰っていった）'] },
    ],
  },
  {
    id: 'jiisan', who: 'jiisan',
    lines: ['ふん、ここが噂の屋台か。', '……むっ！この大根、硬いのう！', '作り直せ。わしは柔らかいのしか食わん。'],
    choices: [
      { label: 'すみません、作り直します', help: true, cost: 'item2',
        after: ['……ふむ。まあ、悪くない。', '小僧、これは駄賃じゃ。'], reward: 'ポチ袋をもらった（中身は50円）', money: 50 },
      { label: 'うちはこれが自慢なんで', help: false, after: ['ふん！二度と来んわい！'] },
    ],
  },
];

function startHelpEvent() {
  const ev = HELP_EVENTS[Math.floor(Math.random() * HELP_EVENTS.length)];
  shop.event = { def: ev, x: W + 30, state: 'walk', t: 0 };
}
function updateHelpEvent() {
  const e = shop.event; e.t++;
  const stopX = 300;
  if (e.state === 'walk') { e.x -= 1.4; if (e.x <= stopX) { e.x = stopX; e.state = 'talk'; openDialog(e.def.who, e.def.lines, e.def.choices); } }
  else if (e.state === 'leave') { e.x += 1.6; if (e.x > W + 40) { shop.event = null; shop.eventDone = true; } }
}
function resolveHelp(choice) {
  const e = shop.event, s = shop;
  if (choice.help) {
    s.helped.push(e.def.id);
    if (choice.cost === 'item' || choice.cost === 'item2') {
      // 鍋の中で一番食べごろの具を無料で出す（じいさんは2つ）
      for (let k = 0; k < (choice.cost === 'item2' ? 2 : 1); k++) {
        let best = -1; s.slots.forEach((it, i) => { if (it && (best < 0 || Math.abs(it.done - 80) < Math.abs(s.slots[best].done - 80))) best = i; });
        if (best >= 0) s.slots[best] = null;
      }
      setOji('serve', 20);
    }
    if (choice.cost === 'away') awayFromShop(60 * 10);
  }
  openDialog(e.def.who, choice.after, null, () => {
    if (choice.help) { money += choice.money || 0; showToast(choice.reward, 1800); }
    e.state = 'leave';
  });
}
// 屋台を空けている間：鍋は煮え続け、客は待たされる
function awayFromShop(frames) {
  $('fade').style.opacity = 0.85;
  for (let f = 0; f < frames; f++) {
    shop.temp += (HEAT_TARGET[shop.heat] - shop.temp) * 0.004;
    const rate = shop.temp < 40 ? 0 : ((shop.temp - 40) / 60) * 0.13 * (shop.temp > 92 ? 1.8 : 1);
    for (const it of shop.slots) if (it) it.done = Math.min(140, it.done + rate);
    for (const c of shop.seats) if (c && c.state === 'sit') c.patience -= 1 / (60 * 45);
  }
  setTimeout(() => ($('fade').style.opacity = 0), 900);
}

// 会話ウィンドウ
function openDialog(who, lines, choices, onEnd) {
  shop.dialog = { who, lines, i: 0, choices, onEnd };
  $('dialog').classList.add('show');
  $('dlgName').textContent = PEOPLE[who] ? PEOPLE[who].name : who;
  showLine();
}
function showLine() {
  const d = shop.dialog, last = d.i === d.lines.length - 1;
  $('dlgText').textContent = d.lines[d.i]; SE.talk();
  const box = $('dlgChoices'); box.innerHTML = '';
  $('dlgNext').style.display = last && d.choices ? 'none' : 'block';
  if (last && d.choices) {
    d.choices.forEach((ch, k) => {
      const b = document.createElement('button'); b.textContent = ch.label; if (k) b.className = 'alt';
      b.onclick = (ev) => { ev.stopPropagation(); closeDialog(); resolveHelp(ch); };
      box.appendChild(b);
    });
  }
}
function dialogNext() {
  const d = shop && shop.dialog; if (!d) return;
  if (d.i < d.lines.length - 1) { d.i++; showLine(); return; }
  if (d.choices) return;
  const end = d.onEnd; closeDialog(); end && end();
}
function closeDialog() { if (shop) shop.dialog = null; $('dialog').classList.remove('show'); }

// =====================================================================
// 宇宙人襲来の演出
// =====================================================================
let invasion = null;
function startInvasion() {
  closeDialog();
  setPhase('invasion');
  invasion = { t: 0, ufoY: -100 };
  for (const c of shop.seats) if (c) { c.state = 'leave'; c.angry = true; }
  if (shop.event) shop.event.state = 'leave';
  SE.siren();
}
function invasionUpdate() {
  const v = invasion; v.t++;
  if (v.t < 150) v.ufoY += (4 - v.ufoY) * 0.03;
  if (v.t === 40) showToast('な、なんだあれは！？', 1500);
  if (v.t === 150) { showToast('宇宙人だー！！', 1500); shake = 30; noise(0.6, 0.12); }
  if (v.t === 160) { shop.ojiPose = 'worry'; }
  if (v.t > 150) { for (const c of shop.seats) if (c) { c.x += 3; c.t++; } if (shop.event) { shop.event.x += 3; shop.event.t++; } }
  if (v.t > 150 && v.t % 12 === 0 && v.t < 240) for (let i = 0; i < 8; i++) particles.push({ x: W / 2 + (Math.random() - 0.5) * 80, y: v.ufoY + 80, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 3, life: 30, col: 'G' });
  if (v.t === 250) showToast('店は俺が守る！', 1600);
  if (v.t === 320) $('fade').style.opacity = 1;
  if (v.t === 360) { startStreet(); $('fade').style.opacity = 0; invasion = null; }
  updateParticles();
  if (shake > 0) shake--;
}

// =====================================================================
// 生身で戦う（奥行きのある横スクロール）
// =====================================================================
const LANE_TOP = 150, LANE_BOT = 208;
let st; // street state
const ZONES = [
  { x: 0, waves: [['g', 'g', 'g']] },
  { x: 520, waves: [['g', 'g', 'g'], ['g', 'g']] },
  { x: 1040, waves: [['boss', 'g', 'g']] },
];

function startStreet() {
  setPhase('street');
  st = {
    p: { x: 200, y: 182, z: 0, vz: 0, face: 1, hp: 6, maxHp: 6, inv: 0, atkT: 0, step: 0, window: 0, buffered: false, pose: 'stand', walkT: 0, hurtT: 0 },
    enemies: [], shots: [], camX: 0, zone: 0, wave: -1, locked: true, spawnQ: [], combo: 0, comboT: 0, goT: 0, cleared: false, finText: 0,
  };
  startZone(0);
  showToast('おでんの具で追い払え！', 1500);
}
function startZone(i) {
  st.zone = i; st.wave = -1; st.locked = true; st.camLock = ZONES[i].x; nextWave();
}
function nextWave() {
  st.wave++;
  const z = ZONES[st.zone];
  if (st.wave >= z.waves.length) {
    st.locked = false;
    if (st.zone === ZONES.length - 1) { st.cleared = true; setTimeout(() => endGame(true), 1500); }
    else { st.goT = 180; }
    return;
  }
  st.spawnQ = z.waves[st.wave].map((t, k) => ({ t, at: 30 + k * 50 }));
}
function spawnEnemy(type) {
  const fromLeft = Math.random() < 0.3 && st.zone > 0;
  const x = fromLeft ? st.camX - 30 : st.camX + W + 30;
  const y = LANE_TOP + 8 + Math.random() * (LANE_BOT - LANE_TOP - 16);
  const big = type === 'boss';
  st.enemies.push({ type, big, x, y, z: 0, vx: 0, hp: big ? 30 : 5, maxHp: big ? 30 : 5, state: 'walk', t: 0, cd: 40, face: -1, armor: 0, flash: 0 });
  if (big) showToast('親玉が出た！', 1300);
}

function streetUpdate() {
  const p = st.p;
  // スポーン
  for (const s of st.spawnQ) if (--s.at === 0) spawnEnemy(s.t);
  st.spawnQ = st.spawnQ.filter((s) => s.at > 0);

  // 移動
  const busy = p.atkT > 0 || p.hurtT > 0;
  const sp = busy ? 0.4 : 1;
  let mx = 0, my = 0;
  if (input.left) mx -= 1; if (input.right) mx += 1; if (input.up) my -= 1; if (input.down) my += 1;
  if (p.hurtT > 0) { mx = 0; my = 0; }
  p.x += mx * 1.9 * sp; p.y += my * 1.15 * sp;
  if (mx && p.atkT === 0) p.face = mx;
  p.y = Math.max(LANE_TOP, Math.min(LANE_BOT, p.y));
  const minX = st.locked ? st.camLock + 14 : st.camX + 14;
  const maxX = st.locked ? st.camLock + W - 14 : st.camX + W - 14;
  p.x = Math.max(minX, Math.min(maxX, p.x));
  // ジャンプ
  if (input.jumpPressed && p.z === 0 && p.hurtT === 0) { p.vz = 4.6; SE.jump(); }
  input.jumpPressed = false;
  if (p.z > 0 || p.vz > 0) { p.z += p.vz; p.vz -= 0.3; if (p.z <= 0) { p.z = 0; p.vz = 0; } }

  // ちくわコンボ（3連撃）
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

  // ポーズ
  if (p.hurtT > 0) p.pose = 'hurt';
  else if (p.atkT > 0) p.pose = p.step === 3 ? (p.atkT > 22 ? 'fin' : 'throw1') : (p.step === 2 ? 'throw2' : 'throw1');
  else if (p.z > 0) p.pose = 'jump';
  else if (mx || my) { p.walkT++; p.pose = Math.floor(p.walkT / 8) % 2 ? 'walk1' : 'walk0'; }
  else p.pose = 'stand';

  updateShots(); updateEnemies();

  // カメラ
  if (st.locked) st.camX += (st.camLock - st.camX) * 0.1;
  else {
    st.camX += (Math.max(st.camX, p.x - W * 0.45) - st.camX) * 0.1;
    const nz = st.zone + 1;
    if (nz < ZONES.length && p.x > ZONES[nz].x + W * 0.55) startZone(nz);
  }
  if (st.goT > 0) st.goT--;
  if (st.comboT > 0 && --st.comboT === 0) st.combo = 0;
  if (st.finText > 0) st.finText--;
  updateParticles();
  if (shake > 0) shake--;
}

function doAttack(step) {
  const p = st.p, f = p.face;
  const base = { x: p.x + f * 14, y: p.y, z: p.z + 30, face: f };
  if (step === 1) {
    p.atkT = 12; SE.throw1();
    st.shots.push({ ...base, kind: 'chikuwa', vx: f * 6.5, dmg: 1, life: 45, hit: new Set(), lane: 9 });
  } else if (step === 2) {
    p.atkT = 14; SE.throw1(); setTimeout(() => SE.throw1(), 60);
    st.shots.push({ ...base, y: p.y - 7, kind: 'chikuwa', vx: f * 6.5, dmg: 1, life: 45, hit: new Set(), lane: 10 });
    st.shots.push({ ...base, y: p.y + 7, kind: 'chikuwa', vx: f * 6.5, dmg: 1, life: 45, hit: new Set(), lane: 10, delay: 4 });
  } else {
    p.atkT = 34; SE.throw3(); shake = 8; st.finText = 70;
    st.shots.push({ ...base, kind: 'big', vx: f * 4.6, dmg: 3, life: 70, hit: new Set(), lane: 16, pierce: true, knock: true, delay: 10, rot: 0 });
  }
}

function updateShots() {
  for (const s of st.shots) {
    if (s.delay > 0) { s.delay--; s.x = st.p.x + s.face * 14; s.y = s.kind === 'big' ? st.p.y : s.y; continue; }
    s.x += s.vx; s.life--; if (s.rot !== undefined) s.rot += 0.35;
    for (const e of st.enemies) {
      if (s.life <= 0 || e.state === 'down' || e.state === 'dead' || s.hit.has(e)) continue;
      const ew = e.big ? 22 : 14;
      if (Math.abs(e.y - s.y) < s.lane + (e.big ? 6 : 0) && Math.abs(e.x - s.x) < ew + (s.kind === 'big' ? 18 : 6)) {
        s.hit.add(e); hitEnemy(e, s);
        if (!s.pierce) s.life = 0;
      }
    }
    if (s.x < st.camX - 40 || s.x > st.camX + W + 40) s.life = 0;
  }
  st.shots = st.shots.filter((s) => s.life > 0);
}

function hitEnemy(e, s) {
  e.hp -= s.dmg; e.flash = 6;
  st.combo++; st.comboT = 100;
  const big = s.kind === 'big';
  big ? SE.bigHit() : SE.hit();
  for (let i = 0; i < (big ? 14 : 6); i++) particles.push({ x: e.x, y: e.y - 30, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.9) * 3, life: 18, col: big ? 'y' : 'w', world: true });
  if (e.hp <= 0) { e.state = 'down'; e.t = 0; e.vx = s.face * 3.5; e.dead = true; return; }
  if (big || (!e.big && s.knock)) { e.state = 'down'; e.t = 0; e.vx = s.face * (e.big ? 2 : 3.5); return; }
  if (e.big) { if (++e.armor >= 4) { e.armor = 0; e.state = 'hurt'; e.t = 0; e.vx = s.face * 1; } return; }
  e.state = 'hurt'; e.t = 0; e.vx = s.face * 1.6;
}

function updateEnemies() {
  const p = st.p;
  for (const e of st.enemies) {
    e.t++; if (e.flash) e.flash--;
    const reach = e.big ? 44 : 30, spd = e.big ? 0.6 : 0.95;
    if (e.state === 'walk') {
      // プレイヤーの横（左右どちらか近い側）を目指す
      const side = e.x > p.x ? 1 : -1;
      const tx = p.x + side * reach, ty = p.y;
      const dx = tx - e.x, dy = ty - e.y;
      e.x += Math.sign(dx) * Math.min(Math.abs(dx), spd);
      e.y += Math.sign(dy) * Math.min(Math.abs(dy), spd * 0.7);
      e.face = p.x < e.x ? -1 : 1;
      // 仲間と重ならないように
      for (const o of st.enemies) if (o !== e && o.state !== 'dead' && Math.abs(o.x - e.x) < 14 && Math.abs(o.y - e.y) < 6) e.y += e.y < o.y ? -0.6 : 0.6;
      e.y = Math.max(LANE_TOP, Math.min(LANE_BOT, e.y));
      if (e.cd > 0) e.cd--;
      if (Math.abs(dx) < 6 && Math.abs(dy) < 5 && e.cd === 0) { e.state = 'windup'; e.t = 0; }
      if (e.big && e.cd === 0 && Math.random() < 0.004) { e.state = 'charge'; e.t = 0; e.vx = (p.x < e.x ? -1 : 1) * 3.4; showToast('突進してくる！', 700); }
    } else if (e.state === 'windup') {
      if (e.t > (e.big ? 26 : 20)) { e.state = 'punch'; e.t = 0; }
    } else if (e.state === 'punch') {
      if (e.t === 2 && p.inv === 0 && p.z < 12 && Math.abs(p.y - e.y) < (e.big ? 12 : 9) && Math.abs(p.x - e.x) < reach + 8 && Math.sign(p.x - e.x) === e.face) hurtPlayer(e);
      if (e.t > 10) { e.state = 'walk'; e.t = 0; e.cd = e.big ? 70 : 60 + Math.floor(Math.random() * 40); }
    } else if (e.state === 'charge') {
      e.x += e.vx; e.face = Math.sign(e.vx);
      if (p.inv === 0 && p.z < 12 && Math.abs(p.y - e.y) < 12 && Math.abs(p.x - e.x) < 24) hurtPlayer(e);
      if (e.t > 50 || e.x < st.camX + 10 || e.x > st.camX + W - 10) { e.state = 'walk'; e.cd = 80; }
    } else if (e.state === 'hurt') {
      e.x += e.vx; e.vx *= 0.8;
      if (e.t > 14) { e.state = 'walk'; e.cd = 20; }
    } else if (e.state === 'down') {
      e.x += e.vx; e.vx *= 0.9;
      if (e.t > (e.dead ? 30 : 50)) {
        if (e.dead) { e.state = 'dead'; e.t = 0; }
        else { e.state = 'walk'; e.cd = 40; }
      }
    } else if (e.state === 'dead') { /* 点滅して消える */ }
    // 親玉は体力半分で手下を呼ぶ
    if (e.big && !e.called && e.hp <= e.maxHp / 2 && e.state !== 'dead') { e.called = true; st.spawnQ.push({ t: 'g', at: 20 }, { t: 'g', at: 60 }); showToast('手下を呼んだ！', 900); }
  }
  st.enemies = st.enemies.filter((e) => !(e.state === 'dead' && e.t > 30));
  if (st.locked && st.spawnQ.length === 0 && st.enemies.length === 0) nextWave();
}

function hurtPlayer(e) {
  const p = st.p;
  p.hp -= 1; p.inv = 70; p.hurtT = 18; shake = 8; SE.hurt();
  p.x += (p.x < e.x ? -1 : 1) * 10; p.atkT = 0; p.step = 0; p.buffered = false;
  if (p.hp <= 0) endGame(false);
}

// ---------- 共通 ----------
function updateParticles() {
  for (const q of particles) { q.x += q.vx; q.y += q.vy; if (!q.steam) q.vy += 0.12; q.life--; }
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
  // お店の背景（商店街の店先）
  bgShop = canvas(520, H);
  let g = bgShop.getContext('2d');
  g.fillStyle = P.C; g.fillRect(0, 0, 520, H);
  g.fillStyle = P.c; g.fillRect(0, 0, 520, 30);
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

  // 通りの背景（奥行きあり）
  bgStreet = canvas(640, H);
  g = bgStreet.getContext('2d');
  g.fillStyle = P.C; g.fillRect(0, 0, 640, H);
  g.fillStyle = P.c; g.fillRect(0, 0, 640, 26);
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
  // 歩道と車道（奥行きの帯）
  g.fillStyle = '#d0d0d0'; g.fillRect(0, LANE_TOP - 4, 640, 34);
  g.fillStyle = P.E; for (let k = 0; k < 640; k += 24) { g.fillRect(k, LANE_TOP - 4, 1, 34); }
  g.fillRect(0, LANE_TOP + 12, 640, 1);
  g.fillStyle = '#909090'; g.fillRect(0, LANE_TOP + 29, 640, 3);
  g.fillStyle = '#585858'; g.fillRect(0, LANE_TOP + 32, 640, H - LANE_TOP - 32);
  g.fillStyle = P.w; for (let k = 0; k < 640; k += 48) g.fillRect(k + 8, 194, 26, 2);
}

function render() {
  ctx.save();
  if (shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * 5), Math.round((Math.random() - 0.5) * 4));
  if (phase === 'street') renderStreet();
  else renderShop();
  ctx.restore();
  renderHUD();
}

function drawImg(s, x, y, flip) { ctx.drawImage(flip ? s.flip : s.img, Math.round(x), Math.round(y)); }

function renderShop() {
  const s = shop;
  ctx.drawImage(bgShop, 0, 0); if (W > 520) ctx.drawImage(bgShop, 520, 0);
  // 屋台の奥 → おじさん → 鍋 → 屋台の手前
  drawImg(SPR.stallBig.back, STALL_X, STALL_Y);
  drawImg(SPR['ojiShop_' + s.ojiPose], 26, 46);
  renderPot();
  drawImg(SPR.stallBig.front, STALL_X, STALL_Y);
  renderFire();
  // 椅子と客
  seatXs().forEach((x) => drawImg(SPR.stool, x + 16, GROUND - 26));
  for (const c of s.seats) {
    if (!c) continue;
    if (c.state === 'sit') drawImg(SPR['p_' + c.id + '_sit'], c.x, GROUND - 91);
    else drawImg(SPR['p_' + c.id + '_' + (Math.floor(c.t / 8) % 2)], c.x, GROUND - 96, c.state === 'leave');
  }
  if (s.event) {
    const e = s.event;
    drawImg(SPR['p_' + e.def.who + '_' + (e.state === 'talk' ? 0 : Math.floor(e.t / 8) % 2)], e.x, GROUND - 96, e.state === 'leave');
  }
  // 注文の吹き出し
  for (const c of s.seats) if (c && c.state === 'sit') renderOrder(c);
  // 湯気・コイン・セリフ
  for (const q of particles) {
    if (q.coin) drawImg(SPR.coin, q.x, q.y);
    else if (q.steam) { ctx.fillStyle = 'rgba(252,252,252,' + (q.life / 60).toFixed(2) + ')'; ctx.fillRect(Math.round(q.x), Math.round(q.y), 3, 3); }
    else { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x), Math.round(q.y), 3, 3); }
  }
  for (const f of floaters) text(f.text, Math.round(Math.min(W - 50, Math.max(50, f.x))), Math.round(f.y), 10, f.col);
  if (invasion) {
    ctx.drawImage(SPR.ufoBig.img, Math.round(W / 2 - 126), Math.round(invasion.ufoY), 252, 126);
    if (invasion.t > 150 && frame % 6 < 3) { ctx.fillStyle = 'rgba(184,248,24,.22)'; ctx.fillRect(W / 2 - 50, invasion.ufoY + 120, 100, GROUND - invasion.ufoY - 120); }
  }
}

function renderPot() {
  const s = shop, sw = POT.w / POT.slots;
  // 具（だしから上に出ている部分）
  s.slots.forEach((it, i) => {
    if (!it) return;
    const spr = SPR['ing_' + it.type + stageOf(it.done)];
    const cx = POT.x + sw * i + sw / 2;
    const bob = Math.sin((frame + i * 20) / (s.temp > 92 ? 4 : 12)) * (s.temp > 60 ? 1 : 0);
    drawImg(spr, cx - spr.w / 2, POT.y + 8 - spr.h + 4 + bob);
  });
  // 鍋のふち・だし・仕切り
  ctx.fillStyle = P.E; ctx.fillRect(POT.x - 2, POT.y + 6, POT.w + 4, 3);
  ctx.fillStyle = s.temp > 92 ? '#b07030' : '#9c6428'; ctx.fillRect(POT.x, POT.y + 9, POT.w, 7);
  ctx.fillStyle = P.E; for (let i = 1; i < POT.slots; i++) ctx.fillRect(POT.x + sw * i - 1, POT.y + 4, 2, 12);
  // 鍋の正面
  ctx.fillStyle = P.e; ctx.fillRect(POT.x - 4, POT.y + 16, POT.w + 8, 24);
  ctx.fillStyle = P.E; ctx.fillRect(POT.x - 4, POT.y + 16, POT.w + 8, 2);
  ctx.fillStyle = P.d; ctx.fillRect(POT.x - 4, POT.y + 36, POT.w + 8, 4);
  // 煮え具合ゲージ
  s.slots.forEach((it, i) => {
    const gx = Math.round(POT.x + sw * i + 4), gw = Math.round(sw - 8), gy = POT.y + 22;
    ctx.fillStyle = P.d; ctx.fillRect(gx, gy, gw, 5);
    if (!it) return;
    const d = it.done, col = d < 60 ? P.c : d < 85 ? P.g : d <= 100 ? P.y : P.r;
    ctx.fillStyle = col; ctx.fillRect(gx, gy, Math.round(gw * Math.min(1, d / 100)), 5);
    ctx.fillStyle = P.w; ctx.fillRect(gx + Math.round(gw * 0.6), gy - 1, 1, 7); ctx.fillRect(gx + Math.round(gw * 0.85), gy - 1, 1, 7);
    text(d < 60 ? '生' : d < 85 ? '食べごろ' : d <= 100 ? 'よく煮え' : '煮崩れ', gx + gw / 2, gy + 11, 7, col === P.c ? 'C' : col === P.g ? 'l' : col === P.y ? 'y' : 'r');
  });
  // 吹きこぼれの泡
  if (s.temp > 92) for (let i = 0; i < 4; i++) { ctx.fillStyle = P.w; ctx.fillRect(POT.x + ((frame * 7 + i * 37) % POT.w), POT.y + 7 + (frame + i) % 3, 3, 2); }
}

function renderFire() {
  const s = shop;
  const fx = STALL_X + 132, fy = STALL_Y + 140, fw = 72, fh = 22;
  const hgt = Math.round(fh * Math.min(1, s.temp / 100));
  for (let i = 0; i < 9; i++) {
    const h = Math.max(2, hgt - Math.abs(4 - i) * 2 + ((frame + i * 3) % 6 < 3 ? 2 : 0));
    ctx.fillStyle = s.heat === 0 ? P.d : P.o; ctx.fillRect(fx + 4 + i * 7, fy + fh - h, 6, h);
    if (s.heat > 0) { ctx.fillStyle = P.y; ctx.fillRect(fx + 6 + i * 7, fy + fh - Math.max(1, h - 5), 2, Math.max(1, h - 5)); }
  }
  // 温度計
  const tx = STALL_X + 214, ty = STALL_Y + 144, tw = 70;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(tx - 2, ty - 2, tw + 4, 26);
  text('火：' + HEAT_NAMES[s.heat], tx + 2, ty + 5, 8, 'w', 'left');
  ctx.fillStyle = P.d; ctx.fillRect(tx, ty + 13, tw, 6);
  ctx.fillStyle = '#3a6a3a'; ctx.fillRect(tx + Math.round(tw * 0.72), ty + 13, Math.round(tw * 0.2), 6);
  ctx.fillStyle = s.temp > 92 ? P.r : s.temp >= 72 ? P.y : P.c; ctx.fillRect(tx, ty + 14, Math.round(tw * Math.min(1, s.temp / 100)), 4);
  ctx.fillStyle = P.w; ctx.fillRect(tx + Math.round(tw * 0.72), ty + 12, 1, 8); ctx.fillRect(tx + Math.round(tw * 0.92), ty + 12, 1, 8);
}

function renderOrder(c) {
  const n = c.order.length, bw = 8 + n * 30, bh = 34;
  let bx = Math.round(c.x + 26 - bw / 2), by = c.seat === 1 ? 66 : 30;
  bx = Math.max(STALL_X + 230, Math.min(W - bw - 2, bx));
  if (c.lineT > 0) {
    ctx.font = 'bold 9px "Hiragino Sans","Noto Sans JP",sans-serif';
    const tw = Math.min(W - 8, ctx.measureText(c.line).width + 10);
    const lx = Math.max(4, Math.min(W - tw - 4, c.x + 22 - tw / 2));
    ctx.fillStyle = P.w; ctx.fillRect(lx, by - 18, tw, 14); ctx.fillStyle = P.k; ctx.fillRect(lx, by - 5, tw, 1);
    text(c.line, lx + tw / 2, by - 11, 9, 'k', 'center', false);
  }
  ctx.fillStyle = P.k; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  ctx.fillStyle = P.w; ctx.fillRect(bx, by, bw, bh);
  ctx.fillRect(Math.round(c.x + 24), by + bh, 5, 4);
  c.order.forEach((o, i) => {
    const spr = SPR['ing_' + o.type + 1];
    const cx = bx + 4 + i * 30 + 15;
    ctx.globalAlpha = o.got ? 0.25 : 1;
    drawImg(spr, cx - spr.w / 2, by + 13 - spr.h / 2);
    ctx.globalAlpha = 1;
    if (o.cond) text(o.cond === 'hot' ? '熱々' : 'よく煮え', cx, by + 26, 7, o.cond === 'hot' ? 'r' : 'b', 'center', false);
    if (o.got) text('✓', cx, by + 12, 12, 'g', 'center', false);
  });
  ctx.fillStyle = P.E; ctx.fillRect(bx + 3, by + bh - 4, bw - 6, 2);
  ctx.fillStyle = c.patience > 0.35 ? P.g : P.r; ctx.fillRect(bx + 3, by + bh - 4, Math.round((bw - 6) * Math.max(0, c.patience)), 2);
}

function renderStreet() {
  const cam = Math.round(st.camX);
  const bx = -(cam % 640);
  ctx.drawImage(bgStreet, bx, 0); ctx.drawImage(bgStreet, bx + 640, 0);
  // 置いてきた屋台
  drawImg(SPR.stallSmall.back, 40 - cam, LANE_TOP - SPR.stallSmall.h + 4);
  drawImg(SPR.stallSmall.front, 40 - cam, LANE_TOP - SPR.stallSmall.h + 4);
  // 影
  const shadow = (x, y, w) => { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(Math.round(x - w / 2 - cam), Math.round(y - 2), w, 4); ctx.fillRect(Math.round(x - w / 2 + 2 - cam), Math.round(y - 3), w - 4, 6); };
  // 奥にいるものから順に描く
  const list = [];
  list.push({ y: st.p.y, draw: drawPlayer });
  for (const e of st.enemies) list.push({ y: e.y, draw: () => drawEnemy(e) });
  for (const s of st.shots) list.push({ y: s.y, draw: () => drawShot(s) });
  list.sort((a, b) => a.y - b.y);
  shadow(st.p.x, st.p.y, 22);
  for (const e of st.enemies) if (e.state !== 'dead') shadow(e.x, e.y, e.big ? 34 : 22);
  for (const it of list) it.draw();
  for (const q of particles) { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x - cam), Math.round(q.y), 3, 3); }
  if (st.goT > 0 && frame % 40 < 26) text('GO →', W - 60, 70, 18, 'y');
}
function drawPlayer() {
  const p = st.p;
  if (p.inv > 0 && frame % 4 < 2) return;
  const spr = SPR['oji_' + p.pose];
  drawImg(spr, p.x - 16 - st.camX, p.y - 58 - p.z, p.face < 0);
  if (p.pose === 'fin') { // 頭上に巨大ちくわ
    ctx.drawImage(SPR.bigChikuwa.img, Math.round(p.x - 20 - st.camX), Math.round(p.y - 76 - p.z));
  }
}
function drawEnemy(e) {
  if (e.flash && frame % 2) return;
  if (e.state === 'dead' && frame % 4 < 2) return;
  const pre = e.big ? 'boss_' : 'al_';
  let pose = 'walk' + (Math.floor(e.t / 10) % 2);
  if (e.state === 'windup') pose = 'windup';
  else if (e.state === 'punch') pose = 'punch';
  else if (e.state === 'hurt') pose = 'hurt';
  else if (e.state === 'down' || e.state === 'dead') pose = 'down';
  else if (e.state === 'charge') pose = 'punch';
  const spr = SPR[pre + pose];
  if (pose === 'down') drawImg(spr, e.x - spr.w / 2 - st.camX, e.y - spr.h, e.face > 0);
  else drawImg(spr, e.x - spr.w / 2 - st.camX, e.y - spr.h, e.face > 0);
  if (e.big && e.state !== 'dead') { // 親玉の体力
    ctx.fillStyle = P.d; ctx.fillRect(Math.round(e.x - 20 - st.camX), Math.round(e.y - spr.h - 8), 40, 4);
    ctx.fillStyle = P.p; ctx.fillRect(Math.round(e.x - 20 - st.camX), Math.round(e.y - spr.h - 8), Math.round(40 * Math.max(0, e.hp) / e.maxHp), 4);
  }
}
function drawShot(s) {
  if (s.delay > 0) return;
  const x = Math.round(s.x - st.camX), y = Math.round(s.y - s.z);
  if (s.kind === 'big') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(s.rot); ctx.drawImage(SPR.bigChikuwa.img, -20, -8); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 16, Math.round(s.y - 2), 32, 4);
  } else {
    drawImg(SPR.chikuwa, x - 7, y - 3, s.vx < 0);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, Math.round(s.y - 1), 12, 2);
  }
}

function renderHUD() {
  if (phase === 'shop' || phase === 'invasion') {
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(41, 6, 70, 15);
    drawNum('¥' + money, 44, 8, 'y');
    if (shop) {
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(118, 6, 10 + shop.goal * 11, 15);
      for (let i = 0; i < shop.goal; i++) { ctx.fillStyle = i < shop.served ? P.y : (i < shop.served + shop.lost ? P.R : P.d); ctx.fillRect(123 + i * 11, 10, 8, 7); }
    }
  }
  if (phase === 'street') {
    const p = st.p;
    for (let i = 0; i < p.maxHp; i++) ctx.drawImage(i < p.hp ? SPR.heart.img : SPR.heartEmpty.img, 44 + i * 13, 9);
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(126, 6, 70, 15); drawNum('¥' + money, 129, 8, 'y');
    if (st.combo >= 2) { text(st.combo + ' HIT', W - 50, 18, 14, 'y'); }
    // コンボ段階の表示
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i < p.step ? P.y : 'rgba(255,255,255,.25)'; ctx.fillRect(W - 76 + i * 14, 30, 10, 4); }
    if (st.finText > 0) text('ちくわ三連・大車輪！', W / 2, 46, 16, 'o');
  }
}

// ---------- 画面とループ ----------
let toastTimer = 0;
function showToast(t, ms) { const el = $('toast'); el.textContent = t; el.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.style.opacity = 0), ms); }
function showScreen(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('show', s.id === id); }
function startGame() {
  unlockAudio(); closeDialog(); $('fade').style.opacity = 0;
  money = 0; particles = []; floaters = []; frame = 0; shake = 0; invasion = null; st = null;
  resetShop(); setPhase('shop'); state = 'play'; showScreen(null);
  showToast('いらっしゃい！お昼の営業開始', 1600);
}
function pauseGame() { state = 'pause'; showScreen('pauseScreen'); resetInputs(); }
function resumeGame() { unlockAudio(); state = 'play'; showScreen(null); last = performance.now(); acc = 0; }
function endGame(win) {
  if (state !== 'play') return;
  state = 'end'; resetInputs();
  $('endTitle').textContent = win ? '撃退成功！' : '閉店…';
  const helped = shop && shop.helped.length ? '（助けた人：' + shop.helped.map((h) => PEOPLE[HELP_EVENTS.find((e) => e.id === h).who].name).join('、') + '）' : '';
  $('endText').textContent = (win ? '売上 ¥' + money + '　' : 'もう一度いってみよう　') + helped;
  setTimeout(() => showScreen('endScreen'), win ? 0 : 500);
}
function resetInputs() { for (const k in input) input[k] = false; for (const b of document.querySelectorAll('.btn')) b.classList.remove('on'); }

function update() {
  frame++;
  if (phase === 'shop') shopUpdate();
  else if (phase === 'invasion') invasionUpdate();
  else if (phase === 'street') streetUpdate();
}

let debugOn = false;
function renderDebug() {
  if (!debugOn) return;
  $('inputDebug').textContent = (input.left ? '←' : '・') + (input.up ? '↑' : '・') + (input.down ? '↓' : '・') + (input.right ? '→' : '・') +
    '  ジャンプ:' + (input.jump ? '●' : '○') + (st ? '  コンボ段:' + st.p.step : '') + '  ' + fps + 'fps';
}

let last = performance.now(), acc = 0, fps = 60, fpsCount = 0, fpsTime = 0;
function loop(now) {
  const dt = Math.min(100, now - last); last = now;
  if (state === 'play') {
    acc += dt;
    while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; if (state !== 'play') break; }
  }
  if (phase === 'title') { if (!shop) resetShop(); frame++; shop.temp = 70; }
  render();
  fpsCount++; fpsTime += dt;
  if (fpsTime >= 1000) { fps = fpsCount; fpsCount = 0; fpsTime = 0; }
  renderDebug();
  requestAnimationFrame(loop);
}

function fit() {
  const sw = window.innerWidth, sh = window.innerHeight;
  const newW = Math.max(360, Math.min(480, Math.round(H * sw / sh)));
  if (newW !== W) { W = newW; cv.width = W; cv.height = H; ctx.imageSmoothingEnabled = false; }
  const scale = Math.min(sw / W, sh / H);
  cv.style.width = Math.floor(W * scale) + 'px'; cv.style.height = Math.floor(H * scale) + 'px';
}

document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pauseGame(); });
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 200));

function init() {
  buildSprites(); buildBackgrounds(); setupInput(); fit();
  $('versionLabel').textContent = 'バージョン ' + VERSION;
  $('startBtn').onclick = startGame;
  $('resumeBtn').onclick = resumeGame;
  $('restartBtn').onclick = startGame;
  $('againBtn').onclick = startGame;
  $('skipBtn').onclick = () => { if (phase === 'shop') { closeDialog(); shop.eventDone = true; shop.event = null; startInvasion(); } resumeGame(); };
  $('debugBtn').onclick = () => { debugOn = !debugOn; $('debugBtn').textContent = '入力表示：' + (debugOn ? 'オン' : 'オフ'); $('inputDebug').style.display = debugOn ? 'block' : 'none'; };
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();
