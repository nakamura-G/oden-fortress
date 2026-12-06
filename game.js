// おでん要塞（仮） 試作その4
// お昼：屋台でおでんを煮て出す → 人助けイベント → 宇宙人襲来 → 生身のおじさんがベルトスクロールで戦う
'use strict';

const VERSION = 'proto-8.0';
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
const PK = 1.4; // 人物の拡大率（おじさんと同じくらいの大きさに）
function person(id, pose, f) {
  const o = PEOPLE[id];
  const sit = pose === 'sit';
  const w = sit ? 46 : 34, h = sit ? 84 : 96, ox = sit ? 12 : 0;
  return makeSprite(Math.round(w * PK), Math.round(h * PK), (px0) => {
    const px = (x, y, a, b, c) => {
      let col, ww, hh;
      if (typeof a === 'number') { ww = a; hh = b; col = c; } else { col = a; ww = b ?? 1; hh = c ?? 1; }
      const x0 = Math.round(x * PK), y0 = Math.round(y * PK);
      px0(x0, y0, col, Math.max(1, Math.round((x + ww) * PK) - x0), Math.max(1, Math.round((y + hh) * PK) - y0));
    };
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
  bindBtn('btnSwap', () => { input.swapPressed = true; });
  bindBtn('btnPause', () => { if (state === 'play') pauseGame(); });
  for (const t of INGR) bindBtn('add_' + t, () => addIngredient(t));
  bindBtn('heat_down', () => changeHeat(-1));
  bindBtn('heat_up', () => changeHeat(1));

  cv.addEventListener('pointerdown', (e) => {
    if (state !== 'play' || phase !== 'shop') return;
    const r = cv.getBoundingClientRect();
    tapPot((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
  });
  $('dialog').addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) dialogNext(); });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (keys[e.code]) return; keys[e.code] = true;
    if (e.code === 'KeyZ' || e.code === 'Space') input.jumpPressed = true;
    if (e.code === 'KeyX') input.attackPressed = true;
    if (e.code === 'KeyC') input.swapPressed = true;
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
};

// =====================================================================
// 1回の移動（ラン）全体の状態
// =====================================================================
let state = 'title';     // title / play / pause / end
let phase = 'title';     // shop / invasion / base / street / emergency
let frame = 0, shake = 0, particles = [], floaters = [];
let run = null;
function setPhase(ph) { phase = ph; document.body.dataset.phase = ph; }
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
  { id: 'wing', name: 'プロペラ', need: ['跳ねる', '光る'], desc: '空を飛べる。宇宙まで行けるようになる' },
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
    money: 0, story: {}, lv: 1, exp: 0, stock: [], partOffer: null, helped: [], assistUsed: false, stages: 0, expectedStages,
  };
}
function isBuilt(id) { return run.built.includes(id); }
function nextBlueprint() { return BLUEPRINTS.find((b) => !isBuilt(b.id)); }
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
// お昼の営業
// =====================================================================
const GROUND = 204;
const STALL_X = 10, STALL_Y = GROUND - 192;
const POT = { x: 118, y: 100, w: 130, slots: 4 };
const HEAT_NAMES = ['消', '弱', '中', '強'], HEAT_TARGET = [12, 55, 78, 100];
let shop;

function resetShop() {
  shop = { slots: new Array(POT.slots).fill(null), temp: 30, heat: 2, seats: [], served: 0, lost: 0, nextIn: 60, ojiPose: 'idle', poseT: 0, event: null, eventDone: false, dialog: null, chat: null, chatCd: 400 };
}
function seatXs() { return W >= 440 ? [316, 380] : [320]; }
function addIngredient(t) {
  if (state !== 'play' || phase !== 'shop' || shop.dialog) return;
  const i = shop.slots.indexOf(null);
  if (i < 0) { say(null, '鍋がいっぱいだ', 'w'); SE.wrong(); return; }
  shop.slots[i] = { type: t, done: 0 };
  setOji('serve', 12); SE.plop();
  for (let k = 0; k < 6; k++) particles.push({ x: POT.x + 16 + i * 32, y: POT.y + 6, vx: rand(-0.75, 0.75), vy: -1 - Math.random(), life: 18, col: 'C' });
}
function changeHeat(d) {
  if (state !== 'play' || phase !== 'shop') return;
  shop.heat = Math.max(0, Math.min(3, shop.heat + d)); SE.fire();
  showToast('火加減：' + HEAT_NAMES[shop.heat], 600);
}
function setOji(p, t) { shop.ojiPose = p; shop.poseT = t; }
const stageOf = (d) => (d < 60 ? 0 : d <= 100 ? 1 : 2);
const ORDER_LINES = { plain: (n) => n + '、ちょうだい', well: (n) => n + '、よく煮えたやつね', hot: (n) => n + '、熱々で！' };

function makeOrder(c, first) {
  const n = 1 + (Math.random() < 0.4 ? 1 : 0);
  const order = [];
  for (let i = 0; i < n; i++) { const r = Math.random(); order.push({ type: pick(INGR), cond: r < 0.25 ? 'well' : r < 0.45 ? 'hot' : null, got: false }); }
  const f = order[0];
  c.order = order; c.patience = 1; c.lineT = 200;
  c.line = (first ? '' : pick(['大将、', 'あと、', 'すいません、追加で'])) + ORDER_LINES[f.cond || 'plain'](INGR_NAME[f.type]) + (n > 1 ? '。あと' + INGR_NAME[order[1].type] + (order[1].cond === 'hot' ? '（熱々）' : order[1].cond === 'well' ? '（よく煮え）' : '') + 'も' : '');
}
function newCustomer() {
  const used = shop.seats.filter(Boolean).map((c) => c.id);
  const ids = ['salary', 'obachan', 'student'].filter((i) => !used.includes(i));
  const c = { id: pick(ids.length ? ids : ['salary', 'obachan', 'student']), x: W + 30, state: 'walk', t: 0, mood: 0, served: 0, maxOrders: 2 + (Math.random() < 0.5 ? 1 : 0), nextOrderT: 0 };
  makeOrder(c, true);
  return c;
}
function cookStep(s) {
  s.temp += (HEAT_TARGET[s.heat] - s.temp) * 0.004;
  const rate = s.temp < 40 ? 0 : ((s.temp - 40) / 60) * 0.13 * (s.temp > 92 ? 1.8 : 1);
  for (const it of s.slots) if (it) it.done = Math.min(140, it.done + rate);
}

function shopUpdate() {
  const s = shop;
  if (s.poseT > 0 && --s.poseT === 0) s.ojiPose = 'idle';
  cookStep(s);
  if (frame % Math.max(4, Math.round(30 - s.temp / 4)) === 0 && s.temp > 45) particles.push({ x: POT.x + 10 + Math.random() * (POT.w - 20), y: POT.y, vx: rand(-0.2, 0.2), vy: -0.5 - Math.random() * 0.6, life: 40, col: 'w', steam: true });
  if (s.temp > 92 && frame % 150 === 0) say(null, '吹きこぼれそう！', 'r');
  const closing = elapsed() >= run.shopEnd;
  if (!s.dialog && !closing) {
    const seats = seatXs();
    if (--s.nextIn <= 0) {
      const free = seats.findIndex((_, i) => !s.seats[i]);
      if (free >= 0) { const c = newCustomer(); c.seat = free; s.seats[free] = c; }
      s.nextIn = 240 + Math.floor(Math.random() * 200);
    }
    if (!s.eventDone && !s.event && elapsed() >= run.helpAt) startHelpEvent();
  }
  for (let i = 0; i < s.seats.length; i++) {
    const c = s.seats[i]; if (!c) continue;
    c.t++;
    const sx = seatXs()[i] ?? W + 40;
    if (c.state === 'walk') { c.x -= 1.5; if (c.x <= sx) { c.x = sx; c.state = 'sit'; } }
    else if (c.state === 'sit') {
      if (c.lineT > 0) c.lineT--;
      if (c.mood > 0) c.mood--;
      if (c.order) {
        if (!s.dialog) c.patience -= 1 / (60 * 45);
        if (c.patience <= 0) { c.state = 'leave'; c.angry = true; s.lost++; say(c, 'もういいよ！', 'r'); }
      } else if (!s.dialog && --c.nextOrderT <= 0) {
        // 食べ終わってしばらくしたら、追加注文か、お勘定
        if (c.served >= c.maxOrders) { c.state = 'leave'; say(c, 'ごちそうさん、また来るよ', 'y'); }
        else makeOrder(c, false);
      }
    } else if (c.state === 'leave') { c.x += c.angry ? 2.4 : 1.6; if (c.x > W + 60) s.seats[i] = null; }
  }
  if (s.event) updateHelpEvent();
  updateChat();
  updateParticles();
  // 営業時間が終わったら宇宙人襲来（会話中は待つ）
  if (closing && !s.dialog && !(s.event && s.event.state === 'talk')) startInvasion();
}

function tapPot(x, y) {
  const s = shop;
  if (s.dialog) return;
  if (y < POT.y - 24 || y > POT.y + 40 || x < POT.x || x > POT.x + POT.w) return;
  const i = Math.floor((x - POT.x) / (POT.w / POT.slots));
  const it = s.slots[i];
  if (!it) return;
  if (stageOf(it.done) === 2) { s.slots[i] = null; SE.plop(); say(null, '煮崩れたのを捨てた', 'w'); return; }
  const c = s.seats.find((c) => c && c.state === 'sit' && c.order && c.order.some((o) => !o.got && o.type === it.type));
  if (!c) { const any = s.seats.find((c) => c && c.state === 'sit' && c.order); if (any) { say(any, INGR_NAME[it.type] + 'は頼んでないよ', 'w'); any.mood = 30; SE.wrong(); } return; }
  const o = c.order.find((o) => !o.got && o.type === it.type);
  const st0 = stageOf(it.done);
  if (st0 === 0) { say(c, 'まだ固いよ！', 'w'); c.mood = 30; c.patience -= 0.08; SE.wrong(); return; }
  if (st0 === 2) { say(c, '煮崩れてるじゃない', 'w'); c.mood = 30; c.patience -= 0.12; s.slots[i] = null; SE.wrong(); return; }
  if (o.cond === 'well' && it.done < 85) { say(c, 'もっと煮えたのがいいな', 'w'); c.mood = 30; c.patience -= 0.06; SE.wrong(); return; }
  if (o.cond === 'hot' && s.temp < 72) { say(c, 'ぬるいなあ…熱々がいい', 'w'); c.mood = 30; c.patience -= 0.06; SE.wrong(); return; }
  o.got = true; s.slots[i] = null; setOji('serve', 15); SE.serve();
  if (c.order.every((o) => o.got)) {
    const pay = c.order.reduce((a, o) => a + (o.type === 'tamago' ? 120 : 100), 0) + (c.order.some((o) => o.cond) ? 50 : 0);
    run.money += pay; s.served++; c.served++; SE.coin(); setOji('happy', 50);
    for (let k = 0; k < 8; k++) particles.push({ x: c.x + 20, y: 120, vx: rand(-1, 1), vy: -2 - Math.random() * 2, life: 32, coin: true });
    say(c, pick(['うまい！', 'あ〜、しみる…', 'これこれ！', 'あったまる〜']), 'y');
    c.order = null; c.nextOrderT = Math.round(rand(480, 900)); // しばらくのんびり食べる
  } else say(c, 'おっ、いいね', 'w');
}
function say(c, msg, col) {
  floaters.push({ text: msg, x: c ? c.x + 30 : POT.x + POT.w / 2, y: c ? 100 : 86, life: 90, col: col || 'w' });
}

// ---------- 客同士の会話 ----------
const SMALL_TALK = [
  [['今日は冷えるねえ'], ['こういう日はおでんに限るよ']],
  [['最近、空が変に光ってない？'], ['あー、ニュースでやってたね。気のせいでしょ']],
  [['ここのたまご、絶品なんだよ'], ['わかる。味がしみてるよね']],
  [['仕事どう？'], ['まあまあ…いや、正直しんどい']],
  [['大将、この屋台いつからやってるの？'], ['（おじさん）親父の代からだから、もう40年かな']],
  [['駅前に新しい店できたね'], ['でも結局ここに来ちゃうんだよなあ']],
];
function seated() { return shop.seats.filter((c) => c && c.state === 'sit'); }
function updateChat() {
  const s = shop;
  if (s.chat) {
    const L = s.chat.lines[s.chat.i];
    if (--s.chat.t <= 0) {
      s.chat.i++;
      if (s.chat.i >= s.chat.lines.length || !s.chat.lines[s.chat.i].c || s.chat.lines[s.chat.i].c.state !== 'sit') { s.chat = null; s.chatCd = Math.round(rand(360, 600)); return; }
      s.chat.t = 170; onChatLine(s.chat.lines[s.chat.i]);
    }
    return;
  }
  if (s.dialog || --s.chatCd > 0) return;
  const cs = seated();
  if (!cs.length) { s.chatCd = 120; return; }
  const a = pick(cs), b = cs.find((c) => c !== a);
  const lines = [];
  if (Math.random() < 0.55) {
    // 噂話
    const teller = b || a;
    lines.push({ c: a, text: b ? pick(['ねえ、聞いた？', 'そういえばさ…', 'これ内緒なんだけど']) : '大将、聞いてよ' });
    lines.push({ c: teller, rumor: true });
    lines.push({ c: a === teller ? a : a, text: b ? pick(['へえ〜、ほんとかなあ', 'またまた〜', 'うそでしょ？']) : pick(['…って話なんだよ', '信じるかどうかは大将次第']) });
  } else {
    const t = pick(SMALL_TALK);
    lines.push({ c: a, text: t[0][0] });
    lines.push({ c: b || a, text: t[1][0] });
  }
  s.chat = { lines, i: 0, t: 170 };
  onChatLine(lines[0]);
}
function onChatLine(L) {
  if (L.rumor) {
    const r = makeRumor(L.c.id);
    L.text = r.line;
    showToast('噂を耳にした（噂メモに記録）', 1600);
  }
  SE.talk();
}
function renderChat() {
  const ch = shop.chat; if (!ch) return;
  const L = ch.lines[ch.i]; if (!L || !L.c || !L.text) return;
  const name = L.text.startsWith('（おじさん）') ? 'おじさん' : SOURCE_NAME[L.c.id];
  const body = L.text.replace('（おじさん）', '');
  const str = name + '「' + body + '」';
  ctx.font = 'bold 10px "Hiragino Sans","Noto Sans JP",sans-serif';
  const tw = Math.min(W - 20, ctx.measureText(str).width + 14);
  const x = Math.max(10, Math.min(W - tw - 10, W / 2 - tw / 2 + 30)), y = 144;
  ctx.fillStyle = 'rgba(0,0,30,.82)'; ctx.fillRect(x, y, tw, 16);
  ctx.fillStyle = P.y; ctx.fillRect(x, y, 3, 16);
  text(str, x + tw / 2 + 1, y + 8, 10, 'w', 'center', false);
  // 話している人の頭の上に「…」
  if (!L.text.startsWith('（おじさん）') && frame % 30 < 22) { ctx.fillStyle = P.w; ctx.fillRect(Math.round(L.c.x + 30), 76, 18, 9); text('…', L.c.x + 39, 79, 9, 'k', 'center', false); }
}

// ---------- 人助けイベント ----------
const HELP_EVENTS = [
  { id: 'jk', who: 'jk',
    lines: ['あ、あの…すみません。', '財布、家に忘れちゃって…。', 'でも部活帰りでお腹ペコペコで…。ツケって、だめですか？'],
    choices: [
      { label: 'いいよ、食べていきな', help: true, cost: 'item', after: ['ほ、ほんとですか！？', '……おいしい！あったまる〜。', 'ありがとうございます。これ、お礼です！'], reward: '手作りのお守りをもらった', money: 0 },
      { label: 'ごめんね、うちは現金だけなんだ', help: false, after: ['…そうですよね。失礼しました。'] },
    ],
    assist: { name: '魔法少女', lines: ['おじさん！しっかりして！', 'あのときのおでんのお礼です！', '――変身！！'], power: 'beam' } },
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
function startHelpEvent() { shop.event = { def: pick(HELP_EVENTS), x: W + 30, state: 'walk', t: 0 }; }
function updateHelpEvent() {
  const e = shop.event; e.t++;
  if (e.state === 'walk') { e.x -= 1.5; if (e.x <= 300) { e.x = 300; e.state = 'talk'; openDialog(PEOPLE[e.def.who].name, e.def.lines, e.def.choices); } }
  else if (e.state === 'leave') { e.x += 1.7; if (e.x > W + 60) { shop.event = null; shop.eventDone = true; } }
}
function resolveHelp(choice) {
  const e = shop.event, s = shop;
  if (choice.help) {
    run.helped.push(e.def.id);
    if (choice.cost === 'item' || choice.cost === 'item2') {
      for (let k = 0; k < (choice.cost === 'item2' ? 2 : 1); k++) {
        let best = -1; s.slots.forEach((it, i) => { if (it && (best < 0 || Math.abs(it.done - 80) < Math.abs(s.slots[best].done - 80))) best = i; });
        if (best >= 0) s.slots[best] = null;
      }
      setOji('serve', 20);
    }
    if (choice.cost === 'away') { $('fade').style.opacity = 0.85; for (let f = 0; f < 600; f++) { cookStep(s); for (const c of s.seats) if (c && c.state === 'sit' && c.order) c.patience -= 1 / (60 * 45); } setTimeout(() => ($('fade').style.opacity = 0), 900); }
  }
  openDialog(PEOPLE[e.def.who].name, choice.after, null, () => {
    if (choice.help) { run.money += choice.money || 0; showToast(choice.reward, 1800); }
    e.state = 'leave';
  });
}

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
    b.onclick = (ev) => { ev.stopPropagation(); closeDialog(); resolveHelp(ch); };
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
// 宇宙人襲来
// =====================================================================
let invasion = null;
function startInvasion() {
  closeDialog(); setPhase('invasion');
  invasion = { t: 0, ufoY: -100 };
  for (const c of shop.seats) if (c) { c.state = 'leave'; c.angry = true; }
  if (shop.event) shop.event.state = 'leave';
  SE.siren();
}
function invasionUpdate() {
  const v = invasion; if (v.done) return; v.t++;
  if (v.t < 150) v.ufoY += (4 - v.ufoY) * 0.03;
  if (v.t === 40) showToast('な、なんだあれは！？', 1500);
  if (v.t === 150) { showToast('宇宙人だー！！', 1500); shake = 30; noise(0.6, 0.12); shop.ojiPose = 'worry'; }
  if (v.t > 150) { for (const c of shop.seats) if (c) { c.x += 3; c.t++; } if (shop.event) { shop.event.x += 3; shop.event.t++; } }
  if (v.t > 150 && v.t % 12 === 0 && v.t < 240) for (let i = 0; i < 8; i++) particles.push({ x: W / 2 + rand(-40, 40), y: v.ufoY + 120, vx: rand(-1.5, 1.5), vy: Math.random() * 3, life: 30, col: 'G' });
  if (v.t === 250) showToast('店は俺が守る！', 1600);
  if (v.t === 320) $('fade').style.opacity = 1;
  if (v.t === 360) {
    invasion.done = true; $('fade').style.opacity = 0;
    openDialog('宇宙人の司令官', ['チキュウジンニ告グ。我々ハ、コノ星ノ“ダシ”ヲイタダキニ来タ。', 'トクニ、ソノ屋台……キサマノ秘伝ノダシハ、銀河一ノ旨味ト聞イテイル。', 'オトナシク渡セ。'], null,
      () => openDialog('おじさん', ['……ダシは、屋台の命だ。', '誰が渡すかよ！'], null, () => { invasion = null; startStage(); }));
  }
  updateParticles();
  if (shake > 0) shake--;
}

// =====================================================================
// 屋台（拠点）：合成と進化
// =====================================================================
let synthSel = [];
let debugAnswers = false; // デバッグ：合成の答えを表示
function enterBase() {
  setPhase('base'); closePanels(); resetInputs();
  shop.ojiPose = 'idle'; shop.seats = []; shop.event = null;
  // 避難していた常連から噂を聞く
  rollMerchant();
  if (run.stages > 0) { const src = pick(['salary', 'obachan', 'student']); const r = makeRumor(src); showToast('噂：' + SOURCE_NAME[src] + '「' + r.line + '」', 3400); }
  if (!run.story.note) {
    run.story.note = true;
    openDialog('おじさん', ['……ん？ 屋台の引き出しに、親父のノートが。', '「屋台は、いざという時は要塞になる」……なんだこりゃ。', '設計図だ。“性質”の組み合わせで部品が作れるって書いてある。', '宇宙人の部品と、うちのおでん……。常連さんたちの噂話がヒントになりそうだ。'], null, openBaseMenu);
    return;
  }
  openBaseMenu();
}
function closePanels() { for (const id of ['basePanel', 'synthPanel', 'rumorPanel', 'merchantPanel']) $(id).classList.remove('show'); }
function bpHtml(bp) {
  if (!bp) return '<div class="bp">屋台は最強の要塞になった！</div>';
  return '<div class="bp">次の設計図：<b>' + bp.name + '</b><br>必要な性質：<b>' + bp.need.join('</b> ＋ <b>') + '</b><br><small>' + bp.desc + '</small></div>';
}
function openBaseMenu() {
  closePanels(); $('basePanel').classList.add('show');
  const lv = run.built.length;
  $('baseInfo').innerHTML = '屋台の進化：' + (lv ? run.built.map((id) => BLUEPRINTS.find((b) => b.id === id).name).join('・') : 'まだただの屋台') + '<br>所持金 ¥' + run.money + '　Lv' + run.lv + '（次まで経験値 ' + (needExp(run.lv) - run.exp) + '）　体力は全回復した';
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
function doSynth() {
  if (synthSel.length !== 2) return;
  const [a, b] = synthSel;
  for (const k of synthSel) { if (MATS[k].oden) run.money -= 100; else run.mats[k]--; }
  const pa = run.props[a], pb = run.props[b];
  const hit = BLUEPRINTS.find((bp) => !isBuilt(bp.id) && ((bp.need[0] === pa && bp.need[1] === pb) || (bp.need[0] === pb && bp.need[1] === pa)));
  synthSel = [];
  if (hit) {
    run.built.push(hit.id); run.known[a] = true; run.known[b] = true; SE.success(); shake = 20;
    for (let i = 0; i < 40; i++) particles.push({ x: STALL_X + 150 + rand(-120, 120), y: rand(40, 180), vx: rand(-2, 2), vy: rand(-3, 0), life: 50, col: pick(['y', 'w', 'o']) });
    closePanels();
    const extra = { tire: '親父、屋台が走り出したよ。', engine: 'エンジン音がいい。ダシの香りと排気の匂いが混ざってるが……。', wing: '親父……屋台が、飛んじまった。これなら宇宙の母艦まで行ける！', missile: 'おでんミサイル……親父のノート、何でも書いてあるな。', armor: 'これで屋台は、本物の要塞だ。' }[hit.id];
    openDialog('おじさん', ['よし……できた！「' + hit.name + '」だ！', hit.desc + '。', extra], null, openBaseMenu);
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
const diff = () => 1 + frac() * 1.3;

function playerStats() {
  const cart = isBuilt('tire');
  return {
    cart, maxHp: (cart ? 8 : 6) + (isBuilt('armor') ? 4 : 0) + (run.lv - 1),
    speed: (cart ? 1.7 : 1.9) * (isBuilt('engine') ? 1.4 : 1), armor: isBuilt('armor'),
    dash: isBuilt('engine'), hover: isBuilt('wing'), missile: isBuilt('missile'),
  };
}
function newPlayer() {
  const ps = playerStats();
  return { x: 140, y: 182, z: 0, vz: 0, face: 1, hp: ps.maxHp, maxHp: ps.maxHp, inv: 0, atkT: 0, step: 0, window: 0, buffered: false, pose: 'stand', walkT: 0, hurtT: 0, dashT: 0, ps, weapon: (st && st.p && st.p.weapon) || 0 };
}
function startStage(kaiju) {
  if (!kaiju && isBuilt('wing')) { startSpace(); return; }
  setPhase('street'); closePanels(); resetInputs();
  const zones = kaiju ? [{ x: 0, waves: [] }] : [{ x: 0, waves: [waveFor(0)] }, { x: 520, waves: [waveFor(1), ['boss', 'g']] }];
  st = { p: newPlayer(), fx: [], walls: [], enemies: [], shots: [], drops: [], camX: 0, zones, zone: 0, wave: -1, locked: true, camLock: 0, spawnQ: [], combo: 0, comboT: 0, goT: 0, cleared: false, finText: 0, kaiju: null, helpers: [], hazards: [] };
  $('btnAttack').textContent = (isBuilt('tire') && isBuilt('wing')) ? '撃つ' : '投げる';
  if (kaiju) startKaiju();
  else { startZone(0); showToast(playerStats().cart ? (playerStats().hover ? '空飛ぶ屋台、出撃！' : '屋台で出撃だ！') : 'おでんの具で追い払え！', 1500); }
}
function waveFor(i) {
  const n = 2 + Math.min(4, Math.floor(diff() + i * 0.6));
  return new Array(n).fill('g');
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
  showToast('撃退！素材を持って屋台に戻ろう', 1800);
  setTimeout(() => { if (phase === 'street' && st && st.cleared && !st.kaiju) { $('fade').style.opacity = 1; setTimeout(() => { if (phase === 'street') enterBase(); $('fade').style.opacity = 0; }, 500); } }, 1800);
}
function spawnEnemy(type) {
  const fromLeft = Math.random() < 0.3 && st.zone > 0;
  const x = fromLeft ? st.camX - 30 : st.camX + W + 30;
  const y = LANE_TOP + 8 + Math.random() * (LANE_BOT - LANE_TOP - 16);
  const big = type === 'boss';
  const hp = Math.round((big ? 26 : 4) * diff());
  st.enemies.push({ type, big, x, y, z: 0, vx: 0, hp, maxHp: hp, state: 'walk', t: 0, cd: 40, face: -1, armor: 0, flash: 0 });
  if (big) showToast('中ボス：宇宙人の親玉だ！', 1400);
}

function streetUpdate() {
  if (st.space) { spaceUpdate(); return; }
  const p = st.p, ps = p.ps;
  for (const s of st.spawnQ) if (--s.at === 0) spawnEnemy(s.t);
  st.spawnQ = st.spawnQ.filter((s) => s.at > 0);

  const busy = p.atkT > 0 || p.hurtT > 0;
  let mx = 0, my = 0;
  if (input.left) mx -= 1; if (input.right) mx += 1; if (input.up) my -= 1; if (input.down) my += 1;
  if (p.hurtT > 0) { mx = 0; my = 0; }
  const sp = ps.speed * (busy ? 0.4 : 1);
  if (p.dashT > 0) { p.dashT--; p.x += p.face * 6; }
  else { p.x += mx * sp; p.y += my * sp * 0.6; }
  if (mx && p.atkT === 0 && p.dashT === 0) p.face = mx;
  p.y = Math.max(LANE_TOP, Math.min(LANE_BOT, p.y));
  const half = ps.cart ? 50 : 14;
  const minX = (st.locked ? st.camLock : st.camX) + half, maxX = (st.locked ? st.camLock : st.camX) + W - half;
  p.x = Math.max(minX, Math.min(maxX, p.x));
  // ジャンプ（エンジンがあればダッシュ、プロペラがあれば長く浮く）
  if (input.jumpPressed && p.hurtT === 0) {
    if (ps.dash && p.z === 0 && p.dashT === 0) { p.dashT = 14; p.inv = Math.max(p.inv, 16); SE.jump(); }
    else if (p.z === 0) { p.vz = ps.cart ? 4.0 : 4.6; SE.jump(); }
  }
  input.jumpPressed = false;
  if (p.z > 0 || p.vz > 0) { p.z += p.vz; p.vz -= (ps.hover && input.jump && p.vz < 0) ? 0.06 : 0.3; if (p.z <= 0) { p.z = 0; p.vz = 0; } }
  // ダッシュ体当たり
  if (p.dashT > 0) for (const e of st.enemies) if (e.state !== 'down' && e.state !== 'dead' && Math.abs(e.y - p.y) < 14 && Math.abs(e.x - p.x) < half + 10 && !e.dashHit) { e.dashHit = true; hitEnemy(e, { dmg: 2, face: p.face, kind: 'big', knock: true }); }
  if (p.dashT === 0) for (const e of st.enemies) e.dashHit = false;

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
  else if (p.atkT > 0) p.pose = p.step === 3 ? (p.atkT > 22 ? 'fin' : 'throw1') : (p.step === 2 ? 'throw2' : 'throw1');
  else if (p.z > 0) p.pose = 'jump';
  else if (mx || my) { p.walkT++; p.pose = Math.floor(p.walkT / 8) % 2 ? 'walk1' : 'walk0'; }
  else p.pose = 'stand';

  if (input.swapPressed) swapWeapon();
  input.swapPressed = false;
  updateShots(); updateWeaponFx(); updateEnemies(); updateDrops();
  if (st.kaiju) updateKaiju();
  updateHelpers();

  if (st.locked) st.camX += (st.camLock - st.camX) * 0.1;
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
  const bonus = run.dmgBonus + lvBonus();
  const wid = WEAPON_IDS[p.weapon || 0];
  if (wid !== 'chikuwa') { doAttackOther(step, wid, base, f, bonus); return; }
  if (step === 1) {
    p.atkT = 12; SE.throw1();
    st.shots.push({ ...base, kind: 'chikuwa', vx: f * 6.5, dmg: 1 + bonus, life: 50, hit: new Set(), lane: ps.cart ? 12 : 9 });
  } else if (step === 2) {
    p.atkT = 14; SE.throw1(); setTimeout(() => SE.throw1(), 60);
    st.shots.push({ ...base, y: p.y - 7, kind: 'chikuwa', vx: f * 6.5, dmg: 1 + bonus, life: 50, hit: new Set(), lane: 10 });
    st.shots.push({ ...base, y: p.y + 7, kind: 'chikuwa', vx: f * 6.5, dmg: 1 + bonus, life: 50, hit: new Set(), lane: 10, delay: 4 });
  } else if (ps.missile) {
    p.atkT = 30; SE.throw3(); shake = 6; st.finText = 70;
    for (let k = 0; k < 3; k++) st.shots.push({ ...base, kind: 'missile', vx: f * 2, vz: 3 - k, dmg: 3 + bonus, life: 120, hit: new Set(), lane: 14, delay: 6 + k * 6, homing: true, vy: 0 });
  } else {
    p.atkT = 34; SE.throw3(); shake = 8; st.finText = 70;
    st.shots.push({ ...base, kind: 'big', vx: f * 4.6, dmg: 3 + bonus, life: 70, hit: new Set(), lane: 16, pierce: true, knock: true, delay: 10, rot: 0 });
  }
}
function targets() {
  const list = st.enemies.filter((e) => e.state !== 'down' && e.state !== 'dead');
  if (st.kaiju && st.kaiju.hp > 0) list.push(st.kaiju);
  return list;
}
function updateShots() {
  for (const s of st.shots) {
    if (s.delay > 0) { s.delay--; if (s.ox !== undefined) s.x = st.p.x + s.face * s.ox; if (s.kind === 'big') s.y = st.p.y; continue; }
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
      const ew = e.isKaiju ? 46 : 14;
      const lane = s.lane + (e.isKaiju ? 22 : 0);
      if (Math.abs(e.y - s.y) < lane && Math.abs(e.x - s.x) < ew + (s.kind === 'big' ? 18 : 6)) {
        if (s.kind === 'konnyaku' && s.z > 26) continue;
        s.hit.add(e); hitEnemy(e, s);
        if (!s.pierce || (s.maxHits && s.hit.size >= s.maxHits)) s.life = 0;
      }
    }
    if (s.x < st.camX - 60 || s.x > st.camX + W + 60) s.life = 0;
  }
  st.shots = st.shots.filter((s) => s.life > 0);
}
function hitEnemy(e, s) {
  e.hp -= s.dmg; e.flash = 6;
  st.combo++; st.comboT = 100;
  const big = s.kind === 'big' || s.kind === 'missile';
  big ? SE.bigHit() : SE.hit();
  for (let i = 0; i < (big ? 14 : 6); i++) particles.push({ x: e.x, y: e.y - 30, vx: rand(-2, 2), vy: rand(-2.7, 0.3), life: 18, col: big ? 'y' : 'w', world: true });
  if (e.isKaiju) { if (e.hp <= 0) kaijuDefeated(); return; }
  if (e.hp <= 0) {
    e.state = 'down'; e.t = 0; e.vx = s.face * 3.5; e.dead = true; dropMaterial(e);
    gainMoney(e.big ? 300 : 30, e.x - st.camX, e.y - 20); addExp(e.big ? 60 : 10);
    if (e.big && !run.story.boss1) { run.story.boss1 = true; setTimeout(() => openDialog('宇宙人の司令官', ['ヌウ……タカガ屋台ノオヤジニ……。', 'ダガ、マダ序ノ口ダ。我々ノ母艦ハ、宇宙デ待ッテイル。'], null, null), 600); }
    if (e.big) dropMaterial(e);
    return;
  }
  if (e.big) { if (big || ++e.armor >= 4) { e.armor = 0; e.state = 'hurt'; e.t = 0; e.vx = s.face * 1; } return; }
  if (big || s.knock) { e.state = 'down'; e.t = 0; e.vx = s.face * 3.5; return; }
  e.state = 'hurt'; e.t = 0; e.vx = s.face * 1.6;
}
function dropMaterial(e) {
  const ids = Object.keys(MATS).filter((k) => MATS[k].alien);
  st.drops.push({ id: pick(ids), x: e.x, y: e.y, t: 0 });
  if (Math.random() < 0.25) st.drops.push({ id: pick(ids), x: e.x + 10, y: e.y + 4, t: 0 });
}
function updateDrops() {
  const p = st.p, half = p.ps.cart ? 50 : 18;
  for (const d of st.drops) {
    d.t++;
    if (Math.abs(d.x - p.x) < half && Math.abs(d.y - p.y) < 14) { d.got = true; addMat(d.id); SE.pickup(); floaters.push({ text: MATS[d.id].name + ' GET', x: d.x - st.camX, y: d.y - 40, life: 60, col: 'y' }); }
  }
  st.drops = st.drops.filter((d) => !d.got);
}
function updateEnemies() {
  const p = st.p, half = p.ps.cart ? 46 : 0;
  for (const e of st.enemies) {
    e.t++; if (e.flash) e.flash--;
    const reach = (e.big ? 44 : 30) + half; let spd = (e.big ? 0.6 : 0.95) * Math.min(1.4, 0.8 + frac() * 0.6);
    if (e.slow > 0) { e.slow--; spd *= 0.4; }
    if (e.state === 'walk') {
      const side = e.x > p.x ? 1 : -1;
      const tx = p.x + side * reach, ty = p.y;
      const dx = tx - e.x, dy = ty - e.y;
      e.x += Math.sign(dx) * Math.min(Math.abs(dx), spd);
      e.y += Math.sign(dy) * Math.min(Math.abs(dy), spd * 0.7);
      e.face = p.x < e.x ? -1 : 1;
      for (const o of st.enemies) if (o !== e && o.state !== 'dead' && Math.abs(o.x - e.x) < 14 && Math.abs(o.y - e.y) < 6) e.y += e.y < o.y ? -0.6 : 0.6;
      e.y = Math.max(LANE_TOP, Math.min(LANE_BOT, e.y));
      if (e.cd > 0) e.cd--;
      if (Math.abs(dx) < 6 && Math.abs(dy) < 5 && e.cd === 0) { e.state = 'windup'; e.t = 0; }
    } else if (e.state === 'windup') { if (e.t > (e.big ? 28 : 20)) { e.state = 'punch'; e.t = 0; } }
    else if (e.state === 'punch') {
      if (e.t === 2 && !wallBlocks(e) && p.z < 12 && Math.abs(p.y - e.y) < (p.ps.cart ? 14 : 9) + (e.big ? 4 : 0) && Math.abs(p.x - e.x) < reach + 8 && Math.sign(p.x - e.x) === e.face) hurtPlayer(e.x, e.big ? 2 : 1);
      if (e.t > 10) { e.state = 'walk'; e.t = 0; e.cd = 60 + Math.floor(Math.random() * 40); }
    } else if (e.state === 'hurt') { e.x += e.vx; e.vx *= 0.8; if (e.t > 14) { e.state = 'walk'; e.cd = 20; } }
    else if (e.state === 'down') {
      e.x += e.vx; e.vx *= 0.9;
      if (e.t > (e.dead ? 30 : 50)) { if (e.dead) { e.state = 'dead'; e.t = 0; } else { e.state = 'walk'; e.cd = 40; } }
    }
  }
  st.enemies = st.enemies.filter((e) => !(e.state === 'dead' && e.t > 30));
  if (st.locked && !st.kaiju && st.spawnQ.length === 0 && st.enemies.length === 0) nextWave();
}
function hurtPlayer(fromX, dmg) {
  const p = st.p;
  if (p.inv > 0 || p.dashT > 0) return;
  if (p.ps.armor && Math.random() < 0.35) { p.inv = 30; floaters.push({ text: '装甲で防いだ！', x: p.x - st.camX, y: p.y - 70, life: 50, col: 'c' }); SE.hit(); return; }
  p.hp -= dmg; p.inv = 70; p.hurtT = 18; shake = 8; SE.hurt();
  p.x += (p.x < fromX ? -1 : 1) * 10; p.atkT = 0; p.step = 0; p.buffered = false;
  if (p.hp <= 0) playerDown();
}
function playerDown() {
  const p = st.p;
  if (!st.kaiju) {
    // 通常の戦い：屋台に逃げ帰る（素材は半分落とす）
    p.hp = 0;
    showToast('やられた…屋台に逃げ帰る', 1800);
    for (const k of Object.keys(run.mats)) run.mats[k] = Math.floor(run.mats[k] / 2);
    st.cleared = true;
    setTimeout(() => { if (phase === 'street') { $('fade').style.opacity = 1; setTimeout(() => { enterBase(); $('fade').style.opacity = 0; }, 500); } }, 1500);
    return;
  }
  // 怪獣戦：助けた人が駆けつける（1回だけ）。いなければ自力で再挑戦
  if (run.helped.length && !run.assistUsed) {
    run.assistUsed = true; state = 'play';
    const ev = HELP_EVENTS.find((e) => e.id === run.helped[0]);
    st.kaiju.paused = true;
    openDialog(ev.assist.name, ev.assist.lines, null, () => {
      for (const id of run.helped) st.helpers.push({ id, power: HELP_EVENTS.find((e) => e.id === id).assist.power, t: 0, x: 0 });
      p.hp = p.maxHp; p.inv = 120; st.kaiju.paused = false;
      showToast('助けた人が駆けつけた！', 1600);
    });
  } else {
    showToast('まだだ…！もう一度！', 1600);
    p.hp = p.maxHp; p.inv = 150;
    st.kaiju.hp = st.kaiju.maxHp; st.enemies = [];
  }
}

// =====================================================================
// 宇宙フェーズ（プロペラで空を飛べるようになってから）
// =====================================================================
let stars = [];
function startSpace() {
  setPhase('street'); closePanels(); resetInputs();
  const p = newPlayer(); p.x = 110; p.y = 160;
  st = { space: true, p, enemies: [], shots: [], ebul: [], drops: [], t: 0, motherAt: 60 * 38, mother: null, cleared: false, combo: 0, comboT: 0, finText: 0, camX: 0, helpers: [], hazards: [], kaiju: null };
  if (!stars.length) for (let i = 0; i < 90; i++) stars.push({ x: Math.random() * 480, y: Math.random() * H, z: 0.3 + Math.random() * 1.7 });
  $('btnAttack').textContent = '撃つ';
  showToast('宇宙まで来た！宇宙人の母艦を叩け！', 1800);
  if (!run.story.space) { run.story.space = true; openDialog('おじさん', ['……本当に宇宙まで来ちまった。', '地球が、青いな。親父にも見せたかったぜ。'], null, null); }
}
const spaceBox = (p) => ({ x: p.x - 56, y: p.y - 62, w: 112, h: 66 });
function spawnSpace(kind) {
  const y = rand(56, 200), d = diff();
  if (kind === 'ufo') st.enemies.push({ kind, x: W + 30, y, by: y, w: 30, h: 15, hp: Math.round(3 * d), vx: -1.3 - Math.random() * 0.6, t: rand(0, 100), cd: rand(60, 140), money: 40, exp: 12 });
  else if (kind === 'rock') st.enemies.push({ kind, x: W + 30, y, w: 22, h: 20, hp: Math.round(2 * d), vx: -2.2 - Math.random(), vy: rand(-0.4, 0.4), t: 0, money: 20, exp: 6 });
  else { const hp = Math.round(45 * d); st.mother = { kind: 'mother', x: W + 90, y: 110, w: 84, h: 42, hp, maxHp: hp, t: 0, cd: 90, money: 500, exp: 80 }; st.enemies.push(st.mother); showToast('中ボス：宇宙人の母艦！', 1500); }
}
function spaceUpdate() {
  const p = st.p, ps = p.ps;
  st.t++;
  let mx = 0, my = 0;
  if (input.left) mx -= 1; if (input.right) mx += 1; if (input.up) my -= 1; if (input.down) my += 1;
  const sp = ps.speed * 1.25;
  if (p.dashT > 0) { p.dashT--; p.x += 5; } else { p.x += mx * sp; p.y += my * sp; }
  p.x = Math.max(70, Math.min(W - 70, p.x)); p.y = Math.max(100, Math.min(H - 6, p.y));
  if (input.jumpPressed && p.dashT === 0) { p.dashT = 14; p.inv = Math.max(p.inv, 16); SE.jump(); }
  input.jumpPressed = false;
  // 3連撃（屋台の砲台から）
  if (input.attackPressed) {
    if (p.atkT === 0) { p.step = (p.window > 0 && p.step < 3) ? p.step + 1 : 1; spaceAttack(p.step); }
    else if (p.step < 3) p.buffered = true;
  }
  input.attackPressed = false;
  if (p.atkT > 0) { p.atkT--; if (p.atkT === 0) { if (p.buffered && p.step < 3) { p.buffered = false; p.step++; spaceAttack(p.step); } else { p.window = p.step >= 3 ? 0 : 22; if (p.step >= 3) p.step = 0; } } }
  else if (p.window > 0 && --p.window === 0) p.step = 0;
  if (p.inv > 0) p.inv--;
  if (p.muzzle > 0) p.muzzle--;
  if (input.swapPressed) swapWeapon();
  input.swapPressed = false;

  // 敵の出現
  if (!st.mother && st.t < st.motherAt && st.t % Math.max(28, Math.round(60 / diff())) === 0) spawnSpace(Math.random() < 0.65 ? 'ufo' : 'rock');
  if (!st.mother && st.t === st.motherAt) spawnSpace('mother');
  // 敵の動き
  const pb = spaceBox(p);
  for (const e of st.enemies) {
    e.t++; if (e.flash) e.flash--;
    if (e.kind === 'ufo') {
      e.x += e.vx; e.y = e.by + Math.sin(e.t / 25) * 18;
      if (--e.cd <= 0 && e.x < W - 20) { e.cd = rand(100, 160) / Math.min(1.6, diff()); const dx = p.x - e.x, dy = p.y - 30 - e.y, l = Math.hypot(dx, dy) || 1; st.ebul.push({ x: e.x, y: e.y, vx: dx / l * 2.4, vy: dy / l * 2.4 }); }
    } else if (e.kind === 'rock') { e.x += e.vx; e.y += e.vy; }
    else if (e.kind === 'mother') {
      e.x += (W - 70 - e.x) * 0.02; e.y = 110 + Math.sin(e.t / 60) * 60;
      if (--e.cd <= 0) {
        e.cd = Math.round(80 / Math.min(1.5, diff()));
        if (Math.random() < 0.6) for (let i = -3; i <= 3; i++) st.ebul.push({ x: e.x - 30, y: e.y + 10, vx: -2.4, vy: i * 0.5 });
        else { spawnSpace('ufo'); spawnSpace('ufo'); }
      }
    }
    if (e.hp > 0 && p.inv === 0 && p.dashT === 0 && overlapBox(pb, { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h })) spaceHurt();
  }
  st.enemies = st.enemies.filter((e) => e.hp > 0 && e.x > -60);
  for (const b of st.ebul) { b.x += b.vx; b.y += b.vy; if (p.inv === 0 && p.dashT === 0 && b.x > pb.x && b.x < pb.x + pb.w && b.y > pb.y && b.y < pb.y + pb.h) { b.dead = true; spaceHurt(); } }
  st.ebul = st.ebul.filter((b) => !b.dead && b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20);
  // 自分の弾
  for (const s of st.shots) {
    if (s.delay > 0) { s.delay--; s.x = p.x + 80; s.y = p.y - 34; continue; }
    if (s.homing) {
      const t = st.enemies.slice().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
      if (t) { s.vx += Math.sign(t.x - s.x) * 0.3; s.vy += Math.sign(t.y - s.y) * 0.3; s.vx = Math.max(-6, Math.min(6, s.vx)); s.vy = Math.max(-4, Math.min(4, s.vy)); }
      if (frame % 3 === 0) particles.push({ x: s.x, y: s.y, vx: 0, vy: 0, life: 12, col: 'E', world: true });
    }
    s.x += s.vx; s.y += s.vy || 0; s.life--; if (s.rot !== undefined) s.rot += 0.35;
    if (s.bounceEdges && (s.y < 50 || s.y > 206)) s.vy = -s.vy;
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
        s.hit.add(e); e.hp -= s.dmg; e.flash = 5; st.combo++; st.comboT = 100;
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
    if (l < 30) { d.got = true; addMat(d.id); SE.pickup(); floaters.push({ text: MATS[d.id].name + ' GET', x: d.x, y: d.y - 20, life: 60, col: 'y' }); }
  }
  st.drops = st.drops.filter((d) => !d.got && d.x > -20);
  for (const s of stars) { s.x -= s.z; if (s.x < 0) { s.x = W; s.y = Math.random() * H; } }
  if (st.comboT > 0 && --st.comboT === 0) st.combo = 0;
  if (st.finText > 0) st.finText--;
  updateParticles();
  if (shake > 0) shake--;
}
const overlapBox = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function spaceAttack(step) {
  const p = st.p, bonus = run.dmgBonus + lvBonus(), x = p.x + 80, y = p.y - 34;
  p.muzzle = 8;
  const wid = WEAPON_IDS[p.weapon || 0];
  if (wid === 'daikon') {
    if (step < 3) { p.atkT = 14; SE.daikon(); for (const vy of step === 1 ? [0] : [-1, 1]) st.shots.push({ kind: 'daikon', x, y, vx: 4.5, vy, dmg: 2 + bonus, life: 110, hit: new Set(), pierce: true, rot: 0 }); }
    else { p.atkT = 30; SE.throw3(); st.finText = 70; st.shots.push({ kind: 'daikon', big: true, x, y, vx: 3.5, vy: 0, dmg: 4 + bonus, life: 160, hit: new Set(), pierce: true, rot: 0 }); }
    return;
  }
  if (wid === 'konnyaku') {
    if (step < 3) { p.atkT = 12; SE.konnyaku(); for (const vy of step === 1 ? [-2] : [-2.5, 0, 2.5]) st.shots.push({ kind: 'konnyaku', x, y, vx: 5, vy, bounceEdges: true, dmg: 1 + bonus, life: 150, hit: new Set(), pierce: true }); }
    else { p.atkT = 30; SE.roar(); st.finText = 70; shake = 22; st.ebul = []; for (const e of st.enemies) { e.hp -= 2 + bonus; e.flash = 8; if (e.hp <= 0) spaceKill(e); } }
    return;
  }
  if (wid === 'tamago') {
    if (step < 3) { p.atkT = 14; SE.throw1(); for (const vy of step === 1 ? [0] : [-0.8, 0.8]) st.shots.push({ kind: 'egg', x, y, vx: 5, vy, dmg: 2 + bonus, life: 120, hit: new Set(), boom: 30 }); }
    else { p.atkT = 30; SE.throw3(); st.finText = 70; st.shots.push({ kind: 'egg', big: true, x, y, vx: 3, vy: 0, dmg: 5 + bonus, life: 160, hit: new Set(), boom: 75 }); }
    return;
  }
  if (step === 1) { p.atkT = 10; SE.throw1(); st.shots.push({ kind: 'chikuwa', x, y, vx: 7, vy: 0, dmg: 1 + bonus, life: 80, hit: new Set() }); }
  else if (step === 2) { p.atkT = 12; SE.throw1(); for (const vy of [-1.2, 1.2]) st.shots.push({ kind: 'chikuwa', x, y, vx: 7, vy, dmg: 1 + bonus, life: 80, hit: new Set() }); }
  else if (p.ps.missile) { p.atkT = 28; SE.throw3(); st.finText = 70; for (let k = 0; k < 3; k++) st.shots.push({ kind: 'missile', x, y, vx: 2, vy: (k - 1) * 2, dmg: 3 + bonus, life: 140, hit: new Set(), homing: true, delay: 4 + k * 5 }); }
  else { p.atkT = 30; SE.throw3(); st.finText = 70; shake = 6; st.shots.push({ kind: 'big', x, y, vx: 5, vy: 0, dmg: 3 + bonus, life: 90, hit: new Set(), pierce: true, rot: 0 }); }
}
function spaceKill(e) {
  const d = diff();
  gainMoney(e.money, e.x, e.y); addExp(e.exp);
  for (let i = 0; i < (e.kind === 'mother' ? 60 : 12); i++) particles.push({ x: e.x + rand(-e.w / 2, e.w / 2), y: e.y + rand(-e.h / 2, e.h / 2), vx: rand(-3, 3), vy: rand(-3, 3), life: rand(20, 40), col: pick(['y', 'o', 'w']), world: true });
  noise(0.25, 0.1);
  const ids = Object.keys(MATS).filter((k) => MATS[k].alien);
  if (e.kind === 'mother') {
    for (let i = 0; i < 4; i++) st.drops.push({ id: pick(ids), x: e.x + rand(-30, 30), y: e.y + rand(-20, 20), t: 0 });
    st.cleared = true; run.stages++; shake = 30;
    showToast('母艦撃沈！屋台に戻ろう', 1800);
    if (!run.story.mother) { run.story.mother = true; setTimeout(() => openDialog('宇宙人の司令官', ['母艦ガ……！ オノレ、屋台メ……！', 'ダガ遅イ。最終兵器ハ、スデニ目覚メヨウトシテイル……！'], null, null), 300); }
    setTimeout(() => { if (phase === 'street' && st && st.space) { for (const dr of st.drops) addMat(dr.id); $('fade').style.opacity = 1; setTimeout(() => { if (phase === 'street') enterBase(); $('fade').style.opacity = 0; }, 500); } }, 2200);
  } else if (Math.random() < 0.55) st.drops.push({ id: pick(ids), x: e.x, y: e.y, t: 0 });
}
function spaceHurt() {
  const p = st.p;
  if (p.inv > 0) return;
  if (p.ps.armor && Math.random() < 0.35) { p.inv = 30; floaters.push({ text: '装甲で防いだ！', x: p.x, y: p.y - 50, life: 50, col: 'c' }); return; }
  p.hp--; p.inv = 80; shake = 8; SE.hurt();
  if (p.hp <= 0) {
    p.hp = 0; showToast('やられた…屋台に逃げ帰る', 1800);
    for (const k of Object.keys(run.mats)) run.mats[k] = Math.floor(run.mats[k] / 2);
    st.cleared = true;
    setTimeout(() => { if (phase === 'street') { $('fade').style.opacity = 1; setTimeout(() => { enterBase(); $('fade').style.opacity = 0; }, 500); } }, 1500);
  }
}
function renderSpace() {
  ctx.fillStyle = '#04041c'; ctx.fillRect(0, 0, W, H);
  for (const s of stars) { ctx.fillStyle = s.z > 1.3 ? P.w : s.z > 0.8 ? P.E : P.e; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.z > 1.5 ? 2 : 1, 1); }
  // 地球
  ctx.fillStyle = '#1848b8'; ctx.beginPath(); ctx.ellipse(W / 2, H + 300, W, 330, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#38a838'; for (let i = 0; i < 6; i++) { ctx.fillRect(((i * 97 - frame * 0.2) % (W + 80) + W + 80) % (W + 80) - 40, H - 22 + (i % 3) * 5, 50, 6); }
  ctx.fillStyle = 'rgba(120,200,255,.35)'; ctx.fillRect(0, H - 34, W, 3);
  const p = st.p;
  for (const d of st.drops) drawImg(SPR['mat_' + d.id], d.x - 6, d.y - 6);
  for (const e of st.enemies) {
    if (e.flash && frame % 2) continue;
    if (e.kind === 'ufo') drawImg(SPR.ufo, e.x - 15, e.y - 8);
    else if (e.kind === 'rock') { ctx.fillStyle = P.m; ctx.fillRect(Math.round(e.x - 11), Math.round(e.y - 9), 22, 18); ctx.fillStyle = P.x; ctx.fillRect(Math.round(e.x - 8), Math.round(e.y - 6), 8, 6); ctx.fillStyle = P.h; ctx.fillRect(Math.round(e.x + 2), Math.round(e.y + 2), 5, 4); }
    else drawImg(SPR.ufoBig, e.x - 42, e.y - 21);
  }
  for (const b of st.ebul) { ctx.fillStyle = P.p; ctx.fillRect(Math.round(b.x - 3), Math.round(b.y - 3), 6, 6); ctx.fillStyle = P.w; ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 2, 2); }
  for (const s of st.shots) {
    if (s.delay > 0) continue;
    if (s.kind === 'big') { ctx.save(); ctx.translate(Math.round(s.x), Math.round(s.y)); ctx.rotate(s.rot); ctx.drawImage(SPR.bigChikuwa.img, -20, -8); ctx.restore(); }
    else if (s.kind === 'missile') { ctx.fillStyle = P.E; ctx.fillRect(Math.round(s.x - 8), Math.round(s.y - 3), 16, 6); ctx.fillStyle = P.r; ctx.fillRect(Math.round(s.x + 6), Math.round(s.y - 3), 4, 6); }
    else if (s.kind === 'daikon') drawIngShot('daikon', s.x, s.y, s.big ? 2.4 : 1.2, s.rot);
    else if (s.kind === 'konnyaku') drawIngShot('konnyaku', s.x, s.y, 1.1, frame * 0.2);
    else if (s.kind === 'egg') drawIngShot('tamago', s.x, s.y, s.big ? 2.6 : 1.2, frame * 0.15);
    else drawImg(SPR.chikuwa, s.x - 7, s.y - 3);
  }
  // 空飛ぶ屋台
  if (!(p.inv > 0 && frame % 4 < 2 && p.dashT === 0)) {
    const sm = SPR.stallSmall, sx = p.x - 75, sy = p.y - sm.h + 10 + Math.round(Math.sin(frame / 10) * 2);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? P.y : P.o; ctx.fillRect(Math.round(sx - 10 - i * 6 - (frame % 3) * 2), Math.round(sy + 70 + i), 8, 6); } // 噴射
    drawImg(sm.back, sx, sy);
    drawImg(SPR.oji_stand, sx + 60, sy + 22);
    drawImg(sm.front, sx, sy);
    drawStallMods(sx, sy, 0.5, false);
    const bx = sx + 150;
    ctx.fillStyle = P.d; ctx.fillRect(Math.round(bx), Math.round(sy + 50), 14, 8);
    if (p.muzzle > 0) { ctx.fillStyle = P.y; ctx.fillRect(Math.round(bx + 14), Math.round(sy + 48), 8, 12); }
    if (p.dashT > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(Math.round(sx - 30), Math.round(sy + 20 + i * 14), 24, 3); }
  }
  for (const q of particles) { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x), Math.round(q.y), 3, 3); }
  for (const f of floaters) text(f.text, Math.round(f.x), Math.round(f.y), 10, f.col);
  if (st.mother && st.mother.hp > 0) { text('宇宙人の母艦', W / 2, 26, 10, 'r'); ctx.fillStyle = P.d; ctx.fillRect(W / 2 - 90, 33, 180, 5); ctx.fillStyle = P.p; ctx.fillRect(W / 2 - 90, 33, Math.round(180 * st.mother.hp / st.mother.maxHp), 5); }
  else { const left = Math.max(0, st.motherAt - st.t); ctx.fillStyle = P.d; ctx.fillRect(W / 2 - 50, 26, 100, 3); ctx.fillStyle = P.y; ctx.fillRect(W / 2 - 50, 26, Math.round(100 * (1 - left / st.motherAt)), 3); }
}

// ---------- お金と経験値 ----------
function gainMoney(base, x, y) {
  const m = Math.round(base * diff() / 10) * 10;
  run.money += m;
  floaters.push({ text: '+¥' + m, x: x, y: y - 30, life: 50, col: 'y' });
}
function needExp(lv) { return 30 + lv * 20; }
function lvBonus() { return Math.floor((run.lv - 1) / 2); }
function addExp(n) {
  run.exp += n;
  while (run.exp >= needExp(run.lv)) {
    run.exp -= needExp(run.lv); run.lv++;
    SE.success(); showToast('レベルアップ！ Lv' + run.lv + '（体力と攻撃力が上がった）', 1600);
    if (st && st.p) { st.p.maxHp++; st.p.hp = Math.min(st.p.maxHp, st.p.hp + 2); }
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
      run.partOffer.sold = true; run.built.push(bp.id); closePanels();
      openDialog('おじさん', ['高かったが…「' + bp.name + '」を手に入れた！', bp.desc + '。'], null, openMerchant);
    });
  }
  $('merchMoney').textContent = '所持金 ¥' + run.money;
}

// =====================================================================
// おでんの具ごとの攻撃（3連撃）
// =====================================================================
const WEAPON_IDS = ['chikuwa', 'daikon', 'konnyaku', 'tamago'];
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
  SE.plop(); showToast(INGR_NAME[id] + '：' + COMBO_NAMES[id].join(' → '), 1600);
}
function explodeAt(x, y, r, dmg, face) {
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
      lanes.forEach((dy, k) => st.shots.push({ ...base, y: p.y + dy, z: 6, kind: 'daikon', vx: f * 4.2, dmg: 2 + bonus, life: 70, hit: new Set(), lane: 11, pierce: true, maxHits: 3, knock: true, rot: 0, delay: k * 4 }));
    } else {
      p.atkT = 36; SE.throw3(); st.finText = 70;
      st.fx.push({ kind: 'oroshi', x: p.x + f * 95, w: 140, t: 100, dmg: 1 + bonus });
    }
  } else if (wid === 'konnyaku') {
    if (step === 1) { p.atkT = 12; SE.konnyaku(); st.shots.push({ ...base, kind: 'konnyaku', vx: f * 5, vz: 2.4, dmg: 1 + bonus, life: 90, hit: new Set(), lane: 10, pierce: true, bounce: 3 }); }
    else if (step === 2) { p.atkT = 14; SE.konnyaku(); st.walls.push({ x: p.x + f * (p.ps.cart ? 70 : 34), y: p.y, face: f, t: 220 }); showToast('ぷるぷる盾！（敵の攻撃を防ぐ）', 900); }
    else {
      p.atkT = 34; SE.roar(); st.finText = 70; shake = 24;
      for (const e of targets()) { if (Math.abs(e.x - st.camX - W / 2) < W / 2 + 20) { hitEnemy(e, { dmg: 2 + bonus, face: e.x > p.x ? 1 : -1, kind: 'chikuwa' }); if (!e.isKaiju && e.state !== 'down') { e.state = 'hurt'; e.t = -70; e.vx = 0; } } }
    }
  } else if (wid === 'tamago') {
    if (step < 3) {
      p.atkT = 14; SE.throw1();
      const vs = step === 1 ? [3.2] : [2.4, 4.0];
      vs.forEach((v, k) => st.shots.push({ ...base, kind: 'egg', vx: f * v, vz: 3.4, dmg: 2 + bonus, life: 140, hit: new Set(), lane: 12, r: 26, delay: k * 5 }));
    } else {
      p.atkT = 34; SE.throw3(); st.finText = 70;
      st.shots.push({ kind: 'meteor', x: p.x + f * 110, y: p.y, z: 230, vz: -5.5, vx: 0, dmg: 5 + bonus, life: 200, hit: new Set(), lane: 0, r: 50, face: f });
    }
  }
}
function updateWeaponFx() {
  // 大根おろしの雨
  for (const z of st.fx) {
    z.t--;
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
    if (REAL()) { ctx.fillStyle = lin(ctx, x - 6, 0, x + 6, 0, [[0, 'rgba(110,104,98,.85)'], [0.5, 'rgba(170,164,156,.85)'], [1, 'rgba(90,84,78,.85)']]); rrect(ctx, x - 6 - wob, w.y - 44, 12 + wob * 2, 44, 3); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(124,124,124,.85)'; ctx.fillRect(Math.round(x - 6), Math.round(w.y - 44), 12, 44); }
    ctx.fillStyle = 'rgba(20,20,20,.5)'; for (let i = 0; i < 6; i++) ctx.fillRect(Math.round(x - 3 + (i % 2) * 4), Math.round(w.y - 40 + i * 7), 1.5, 1.5);
  }
  for (const z of st.fx) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(Math.round(z.x - z.w / 2 - cam), LANE_TOP - 70, z.w, H - LANE_TOP + 70); }
}
function drawIngShot(type, x, y, sc, rot) {
  if (REAL()) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ingReal(ctx, type, 70, 0, 8 * sc, sc); ctx.restore(); }
  else { const s = SPR['ing_' + type + '1']; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot); ctx.drawImage(s.img, -s.w / 2 * sc, -s.h / 2 * sc, s.w * sc, s.h * sc); ctx.restore(); }
}

// ---------- 怪獣 ----------
const KAIJU_HEADS = [{ id: 'horn', name: 'ツノ', atk: 'beam' }, { id: 'beak', name: 'クチバシ', atk: 'fire' }];
const KAIJU_ARMS = [{ id: 'claw', name: 'ハサミ', atk: 'claw' }, { id: 'tent', name: 'ショクシュ', atk: 'slam' }];
let kaijuSpr = null;
function buildKaiju(head, arm, tail, col) {
  const c1 = col, c2 = { L: 'g', v: 'V', R: 'r', t: 'T' }[col] || 'g';
  return makeSprite(130, 120, (px, disc, oval) => {
    if (tail) { for (let i = 0; i < 40; i++) px(88 + i, 70 + Math.round(Math.sin(i / 8) * 6), c1, 4, 12 - Math.floor(i / 5)); }
    oval(70, 76, 34, 36, c1); oval(62, 82, 20, 24, c2);
    for (let i = 0; i < 6; i++) px(80 + i * 4, 36 + i * 6, 'w', 4, 4);   // 背びれ
    px(48, 104, c1, 14, 16); px(80, 104, c1, 14, 16); px(44, 116, 'w', 4, 4); px(50, 116, 'w', 4, 4); px(76, 116, 'w', 4, 4); px(82, 116, 'w', 4, 4);
    oval(40, 34, 22, 20, c1); px(22, 30, 'y', 8, 6); px(24, 31, 'k', 4, 4); px(26, 31, 'w', 1, 1);
    if (head === 'horn') { for (let i = 0; i < 14; i++) px(32 - i, 12 - i, 'w', 4, 3); px(44, 6, 'w', 4, 10); }
    else { for (let i = 0; i < 14; i++) px(4 + i, 36 + Math.floor(i / 3), 'y', 14 - i, 3); px(8, 44, 'r', 12, 3); }
    if (arm === 'claw') { px(30, 60, c1, 20, 10); px(16, 54, 'R', 16, 6); px(16, 66, 'R', 16, 6); px(14, 58, 'k', 6, 8); }
    else { for (let i = 0; i < 30; i++) px(38 - i, 62 + Math.round(Math.sin(i / 4) * 4), c2, 4, 6); oval(8, 64, 5, 5, 'p'); }
  });
}
function startKaiju() {
  const head = pick(KAIJU_HEADS), arm = pick(KAIJU_ARMS), tail = Math.random() < 0.6, col = pick(['L', 'v', 'R', 't']);
  kaijuSpr = buildKaiju(head.id, arm.id, tail, col);
  const hp = Math.round(70 + 28 * Math.min(6, run.expectedStages));
  st.kaiju = { isKaiju: true, name: 'ダシ喰らい（' + arm.name + head.name + '）', x: st.camX + W + 80, y: 180, hp, maxHp: hp, atks: [head.atk, arm.atk].concat(tail ? ['quake'] : []), cd: 120, cur: null, t: 0, flash: 0, minionT: 600, paused: false };
  st.locked = true; st.camLock = 0;
  showToast(st.kaiju.name + 'が現れた！', 2200);
}
function updateKaiju() {
  const k = st.kaiju, p = st.p;
  if (k.hp <= 0 || k.paused || dialog) return;
  k.t++; if (k.flash) k.flash--;
  const wantX = Math.min(st.camX + W - 75, Math.max(p.x + 120, st.camX + W * 0.55));
  if (!k.cur) {
    const kspd = k.x > st.camX + W - 70 ? 1.6 : 0.6;
    k.x += Math.sign(wantX - k.x) * Math.min(Math.abs(wantX - k.x), kspd);
    k.y += Math.sign(p.y - k.y) * Math.min(Math.abs(p.y - k.y), 0.35);
    k.y = Math.max(LANE_TOP + 6, Math.min(LANE_BOT - 4, k.y));
    if (--k.cd <= 0) { k.cur = { id: pick(k.atks), t: 0, ty: p.y, tx: p.x }; if (k.cur.id === 'quake') showToast('跳んでかわせ！', 900); }
  } else {
    const a = k.cur; a.t++;
    if (a.id === 'beam') {
      if (a.t === 50) { SE.roar(); if (p.z < 20 && Math.abs(p.y - a.ty) < 12 && p.x < k.x) hurtPlayer(k.x, 2); }
      if (a.t > 70) endAtk(k, 70);
    } else if (a.id === 'fire') {
      if (a.t % 20 === 0 && a.t <= 60) st.hazards.push({ kind: 'fireball', x: k.x - 50, y: p.y, vx: -3.2, life: 140 });
      if (a.t > 70) endAtk(k, 80);
    } else if (a.id === 'claw') {
      if (a.t === 28) { SE.bigHit(); if (p.z < 14 && Math.abs(p.y - k.y) < 18 && p.x > k.x - 120 && p.x < k.x) hurtPlayer(k.x, 1); }
      if (a.t > 45) endAtk(k, 60);
    } else if (a.id === 'slam') {
      if (a.t === 48) { SE.bigHit(); shake = 10; if (Math.hypot(p.x - a.tx, (p.y - a.ty) * 2) < 30 && p.z < 14) hurtPlayer(a.tx + 1, 2); }
      if (a.t > 60) endAtk(k, 60);
    } else if (a.id === 'quake') {
      if (a.t === 45) { SE.roar(); shake = 25; if (p.z < 6) hurtPlayer(k.x, 1); }
      if (a.t > 60) endAtk(k, 90);
    }
  }
  // 時々手下を呼ぶ
  if (--k.minionT <= 0) { k.minionT = 700; spawnEnemy('g'); spawnEnemy('g'); }
  // 火の玉
  for (const h of st.hazards) { h.x += h.vx; h.life--; if (p.z < 14 && Math.abs(h.y - p.y) < 9 && Math.abs(h.x - p.x) < (p.ps.cart ? 44 : 12)) { hurtPlayer(h.x + 1, 1); h.life = 0; } }
  st.hazards = st.hazards.filter((h) => h.life > 0 && h.x > st.camX - 40);
  // 体当たり
  if (Math.abs(p.y - k.y) < 16 && Math.abs(p.x - k.x) < 40 + (p.ps.cart ? 40 : 0) && p.z < 20) hurtPlayer(k.x, 1);
}
function endAtk(k, cd) { k.cur = null; k.cd = Math.max(40, Math.round(cd / Math.min(1.6, diff()))); }
function kaijuDefeated() {
  const k = st.kaiju; if (k.dead) return;
  k.dead = true; run.kaijuDead = true; shake = 40; SE.roar();
  for (let i = 0; i < 90; i++) particles.push({ x: k.x + rand(-50, 50), y: k.y - rand(0, 110), vx: rand(-3, 3), vy: rand(-4, 1), life: rand(40, 80), col: pick(['y', 'o', 'w', 'r']), world: true });
  setTimeout(() => {
    const lines = ['……やった。', '旨味ってのはな、食い尽くすもんじゃねえ。分け合うもんだ。'];
    const thanks = { jk: '女子高生「おじさん、ありがとう！ 今度はちゃんとお金持ってくるね！」', drunk: 'サラリーマン「大将、今度は一杯おごらせてくれ」', jiisan: 'じいさん「ふん……悪くない味じゃった。また寄らせてもらうぞ」' };
    const after = run.helped.length ? run.helped.map((h) => thanks[h]) : ['……ひとりで戦うのは、ちと寂しかったな。'];
    openDialog('おじさん', lines.concat(after, ['（屋台は、ゆっくりと空港に降りていった）', '……さて。着いた先でも、のれんを出すか。']), null, () => endGame(true));
  }, 2200);
}
function updateHelpers() {
  const k = st.kaiju;
  for (const h of st.helpers) {
    h.t++;
    const tgt = k && k.hp > 0 ? k : targets()[0];
    if (!tgt) continue;
    const period = h.power === 'beam' ? 150 : h.power === 'cards' ? 90 : 220;
    if (h.t % period === 0) {
      const dmg = h.power === 'beam' ? 6 : h.power === 'cards' ? 3 : 9;
      h.fx = 20; h.tx = tgt.x; h.ty = tgt.y;
      hitEnemy(tgt, { dmg, face: 1, kind: 'big' });
    }
    if (h.fx > 0) h.fx--;
  }
}

// =====================================================================
// 怪獣のエマージェンシー
// =====================================================================
let emergency = null;
function triggerEmergency() {
  run.kaijuStarted = true;
  closeDialog(); closePanels(); resetInputs();
  if (!shop) resetShop();
  setPhase('emergency');
  emergency = { t: 0 };
  $('emergency').style.display = 'block';
  SE.siren(); setTimeout(() => SE.roar(), 1200);
  showToast('⚠ エマージェンシー！ 目的地に巨大怪獣が出現！', 2600);
}
function emergencyUpdate() {
  emergency.t++;
  if (emergency && emergency.t === 170) showToast('着陸までに倒さないと…！', 1600);
  if (emergency.t === 300) { $('emergency').style.display = 'none'; $('fade').style.opacity = 1; }
  if (emergency.t === 330) {
    emergency = null; $('fade').style.opacity = 0;
    openDialog('宇宙人の司令官', ['最終兵器、起動。', 'コノ“ダシ喰らい”ハ、星ノ旨味ヲ食イ尽クス怪獣ダ。', '貴様ガ向カウ空港デ、待ッテイルゾ……！'], null,
      () => openDialog('おじさん', ['空港……俺の行き先じゃねえか。', '着陸までに片付けてやる！'], null, () => startStage(true)));
  }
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
  if (isBuilt('armor')) { R(4, 134, 292, 42, 'e'); for (let i = 14; i < 296; i += 24) { R(i, 138, 3, 3, 'E'); R(i, 168, 3, 3, 'E'); } R(4, 134, 292, 3, 'E'); }
  if (isBuilt('tire')) for (const cx of [40, 262]) { R(cx - 15, 166, 30, 26, 'k'); R(cx - 12, 163, 24, 32, 'k'); R(cx - 6, 174, 12, 12, 'E'); R(cx - 2, 178, 4, 4, 'd'); }
  if (isBuilt('engine')) { R(-26, 132, 30, 34, 'd'); R(-22, 136, 22, 6, 'e'); R(-22, 146, 22, 6, 'e'); R(-34, 122, 8, 22, 'e'); R(-36, 118, 12, 5, 'k'); }
  if (isBuilt('missile')) for (const mx of [30, 220]) { R(mx, -14, 50, 12, 'E'); R(mx + 50, -12, 8, 8, 'r'); R(mx + 4, -12, 8, 8, 'd'); }
  if (isBuilt('wing')) { R(146, -30, 8, 30, 'd'); const sp = (frame % 6) < 3; R(sp ? 100 : 130, -34, sp ? 100 : 40, 5, 'E'); }
}

// =====================================================================
// リアルな絵柄（試作）：内部解像度を上げて、陰影つきのイラスト調で描く
// =====================================================================
let artMode = 'real';            // 'real'（リアル） / 'dot'（ドット絵）
let RS = 3;                      // 内部解像度の倍率（リアル時は3倍）
const REAL = () => artMode === 'real';

function lin(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [o, col] of stops) g.addColorStop(o, col); return g; }
function rad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); for (const [o, col] of stops) g.addColorStop(o, col); return g; }
function rrect(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, Math.abs(rx)), Math.max(0.1, Math.abs(ry)), 0, 0, Math.PI * 2); }
function toRGB(c) {
  if (c[0] === '#') { const v = parseInt(c.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
  const m = c.match(/\d+/g); return [+m[0], +m[1], +m[2]];
}
function hexMix(a, b, t) {
  const A = toRGB(a), B = toRGB(b);
  const r = Math.round(A[0] * (1 - t) + B[0] * t), g = Math.round(A[1] * (1 - t) + B[1] * t), bl = Math.round(A[2] * (1 - t) + B[2] * t);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}
function limb(c, pts, w, col, hi) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke();
  if (hi) { c.strokeStyle = hi; c.lineWidth = w * 0.35; c.beginPath(); c.moveTo(pts[0][0] + w * 0.12, pts[0][1] - w * 0.1); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0] + w * 0.12, pts[i][1] - w * 0.1); c.stroke(); }
}

// ---------- 人物（顔・服・ポーズを指定して描く） ----------
// o: { x, y(足元), h(身長), f(1=右向き/-1=左向き), sit, arm, walk, expr, skin, hair, hairCol, top, topCol, bottom, skirt, socks, shoes, apron, hachimaki, mustache, beard, glasses, flush, age }
function drawHuman(c, o) {
  const h = o.h, u = h / 7.3, f = o.f || 1;
  const skin = o.skin || '#f0c4a2', skinD = hexMix(skin, '#8a4a2a', 0.35), skinL = hexMix(skin, '#ffffff', 0.25);
  const sit = !!o.sit;
  const dy = sit ? h * 0.2 : 0;               // 座ると上半身が下がる
  const shoulderY = -h * 0.80 + dy, waistY = -h * 0.58 + dy, hipY = -h * 0.49 + dy;
  const headCy = -h + u * 0.58 + dy, hrx = u * 0.45, hry = u * 0.56;
  const sw = u * 0.95, hw = u * 0.72;
  const top = o.topCol || '#f2f2f2', topD = hexMix(top, '#000000', 0.35), topL = hexMix(top, '#ffffff', 0.2);
  const bottom = o.bottom || '#2a2a38', bottomD = hexMix(bottom, '#000000', 0.35);
  c.save(); c.translate(o.x, o.y); c.scale(f, 1);

  // 影
  c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, sit ? u * 0.8 : 0, 1, u * 1.3, u * 0.22); c.fill();

  // 腕の形（ポーズ）
  const arm = o.arm || 'down';
  const arms = {
    down: [[sw * 0.85, shoulderY + u * 1.35], [sw * 0.9, shoulderY + u * 2.55]],
    counter: [[sw * 1.05, shoulderY + u * 1.25], [sw + u * 1.1, shoulderY + u * 1.75]],
    forward: [[sw * 1.1, shoulderY + u * 1.1], [sw + u * 1.5, shoulderY + u * 1.2]],
    chopsticks: [[sw * 1.1, shoulderY + u * 1.0], [sw + u * 1.7, shoulderY + u * 0.95]],
    up: [[sw * 0.8, shoulderY - u * 0.9], [sw * 0.6, shoulderY - u * 2.0]],
    throw1: [[sw + u * 0.7, shoulderY + u * 0.1], [sw + u * 1.8, shoulderY - u * 0.1]],
    throw2: [[sw + u * 0.5, shoulderY - u * 0.7], [sw + u * 1.6, shoulderY - u * 1.3]],
    both: [[sw * 0.6, shoulderY - u * 1.0], [u * 0.5, shoulderY - u * 2.1]],
    flail: [[sw * 1.4, shoulderY - u * 0.3], [sw + u * 1.4, shoulderY - u * 1.0]],
    lean: [[sw * 1.1, shoulderY + u * 1.2], [sw + u * 1.4, shoulderY + u * 1.25]],
  };
  const farArms = {
    down: [[-sw * 0.6, shoulderY + u * 1.35], [-sw * 0.55, shoulderY + u * 2.5]],
    both: [[-sw * 0.4, shoulderY - u * 1.0], [-u * 0.3, shoulderY - u * 2.1]],
    throw1: [[-sw * 1.0, shoulderY + u * 1.0], [-sw * 1.2, shoulderY + u * 2.0]],
    throw2: [[-sw * 0.9, shoulderY + u * 0.8], [-sw * 1.4, shoulderY + u * 1.4]],
    flail: [[-sw * 1.4, shoulderY - u * 0.3], [-sw - u * 1.2, shoulderY - u * 1.0]],
  };
  const near = arms[arm] || arms.down;
  const far = farArms[arm] || (sit || arm === 'counter' || arm === 'lean' ? [[sw * 0.6, shoulderY + u * 1.2], [sw + u * 0.9, shoulderY + u * 1.4]] : farArms.down);
  const sleeve = o.top === 'apronShirt' ? '#f4f4f4' : top;

  // 奥の腕
  limb(c, [[-sw * 0.3, shoulderY + u * 0.2], far[0], far[1]], u * 0.36, hexMix(sleeve, '#000000', 0.3));
  c.fillStyle = skinD; ell(c, far[1][0], far[1][1], u * 0.19, u * 0.19); c.fill();

  // 脚
  const w = o.walk || 0;
  const legW = u * 0.44;
  const pants = o.skirt ? skin : bottom, pantsD = o.skirt ? skinD : bottomD;
  if (sit) {
    for (const [k, col] of [[-1, pantsD], [1, pants]]) {
      const zx = k * u * 0.12;
      limb(c, [[zx, hipY], [u * 1.75 + zx, hipY + u * 0.1], [u * 1.85 + zx, -u * 0.25]], legW, col);
      c.fillStyle = o.shoes || '#222'; ell(c, u * 2.05 + zx, -u * 0.12, u * 0.36, u * 0.16); c.fill();
      if (o.socks) { limb(c, [[u * 1.83 + zx, hipY + u * 1.4], [u * 1.85 + zx, -u * 0.3]], legW * 0.95, '#f4f4f4'); }
    }
  } else {
    for (const [k, col] of [[-1, pantsD], [1, pants]]) {
      const sx = k * w * u * 0.9;
      const knee = [sx * 0.5 + u * 0.12 + Math.abs(w) * u * 0.25, -h * 0.27];
      limb(c, [[k * u * 0.15, hipY], knee, [sx, -u * 0.18]], legW, col);
      if (o.socks) limb(c, [[(knee[0] + sx) / 2, -h * 0.14], [sx, -u * 0.2]], legW * 0.95, '#f4f4f4');
      c.fillStyle = o.shoes || '#222'; ell(c, sx + u * 0.22, -u * 0.12, u * 0.38, u * 0.16); c.fill();
    }
  }
  // スカート
  if (o.skirt) {
    c.fillStyle = lin(c, -hw, 0, hw, 0, [[0, bottomD], [1, bottom]]);
    c.beginPath(); c.moveTo(-hw * 1.05, waistY); c.lineTo(hw * 1.05, waistY);
    if (sit) { c.lineTo(u * 1.6, hipY + u * 0.4); c.lineTo(-hw * 1.1, hipY + u * 0.4); }
    else { c.lineTo(hw * 1.5, -h * 0.33); c.lineTo(-hw * 1.5, -h * 0.33); }
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = u * 0.05;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * hw * 0.4, waistY + u * 0.1); c.lineTo(i * hw * 0.6, sit ? hipY + u * 0.35 : -h * 0.34); c.stroke(); }
  }

  // 胴体
  const body = () => {
    c.beginPath();
    c.moveTo(-sw, shoulderY + u * 0.25); c.quadraticCurveTo(-sw, shoulderY, -sw * 0.6, shoulderY - u * 0.05);
    c.lineTo(sw * 0.6, shoulderY - u * 0.05); c.quadraticCurveTo(sw, shoulderY, sw, shoulderY + u * 0.25);
    c.lineTo(hw * 1.0, waistY); c.lineTo(hw * 1.05, hipY + u * 0.15); c.lineTo(-hw * 1.05, hipY + u * 0.15); c.lineTo(-hw * 0.95, waistY); c.closePath();
  };
  const t = o.top || 'shirt';
  c.fillStyle = lin(c, -sw, 0, sw, 0, [[0, topD], [0.55, top], [1, topL]]); body(); c.fill();
  // 服の種類ごとの描き込み
  if (t === 'suit') {
    c.fillStyle = '#f4f4f4'; c.beginPath(); c.moveTo(u * 0.05, shoulderY); c.lineTo(u * 0.55, shoulderY); c.lineTo(u * 0.3, shoulderY + u * 1.4); c.closePath(); c.fill();
    c.fillStyle = o.tie || '#b0202a'; c.beginPath(); c.moveTo(u * 0.25, shoulderY + u * 0.05); c.lineTo(u * 0.38, shoulderY + u * 0.05); c.lineTo(u * 0.42, shoulderY + u * 1.6); c.lineTo(u * 0.3, shoulderY + u * 1.75); c.lineTo(u * 0.2, shoulderY + u * 1.6); c.closePath(); c.fill();
    c.strokeStyle = topD; c.lineWidth = u * 0.08; c.beginPath(); c.moveTo(u * 0.6, shoulderY); c.lineTo(u * 0.25, shoulderY + u * 1.5); c.lineTo(u * 0.2, hipY); c.stroke();
    if (o.looseTie) { c.fillStyle = '#f4f4f4'; ell(c, u * 0.32, shoulderY + u * 0.15, u * 0.2, u * 0.12); c.fill(); }
  } else if (t === 'gakuran') {
    c.fillStyle = '#0c0c14'; c.fillRect(-u * 0.1, shoulderY - u * 0.2, u * 0.65, u * 0.3);
    c.fillStyle = '#e8c04a'; for (let i = 0; i < 5; i++) { ell(c, u * 0.42, shoulderY + u * 0.3 + i * u * 0.5, u * 0.07, u * 0.07); c.fill(); }
  } else if (t === 'sailor') {
    c.fillStyle = '#1c2a5c'; c.beginPath(); c.moveTo(-sw, shoulderY); c.lineTo(u * 0.2, shoulderY); c.lineTo(u * 0.55, shoulderY + u * 0.9); c.lineTo(-sw * 0.9, shoulderY + u * 1.0); c.closePath(); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = u * 0.05; c.beginPath(); c.moveTo(-sw * 0.85, shoulderY + u * 0.85); c.lineTo(u * 0.45, shoulderY + u * 0.75); c.stroke();
    c.fillStyle = '#d0242a'; c.beginPath(); c.moveTo(u * 0.25, shoulderY + u * 0.6); c.lineTo(u * 0.75, shoulderY + u * 0.65); c.lineTo(u * 0.5, shoulderY + u * 1.3); c.closePath(); c.fill();
  } else if (t === 'cardigan') {
    c.fillStyle = '#f2ead8'; c.beginPath(); c.moveTo(u * 0.05, shoulderY); c.lineTo(u * 0.6, shoulderY); c.lineTo(u * 0.35, shoulderY + u * 0.8); c.closePath(); c.fill();
    c.fillStyle = '#f2e6c2'; for (let i = 0; i < 4; i++) { ell(c, u * 0.5, shoulderY + u * 0.9 + i * u * 0.45, u * 0.06, u * 0.06); c.fill(); }
  } else if (t === 'vest') {
    c.fillStyle = '#f2f2f2'; c.beginPath(); c.moveTo(-u * 0.1, shoulderY); c.lineTo(u * 0.65, shoulderY); c.lineTo(u * 0.4, hipY); c.lineTo(u * 0.0, hipY); c.closePath(); c.fill();
    c.fillStyle = '#7a2a2a'; c.fillRect(u * 0.2, shoulderY, u * 0.18, u * 0.5);
    c.strokeStyle = '#d8b040'; c.lineWidth = u * 0.04; c.beginPath(); c.moveTo(u * 0.45, shoulderY + u * 1.4); c.quadraticCurveTo(u * 0.7, shoulderY + u * 1.7, u * 0.85, shoulderY + u * 1.4); c.stroke();
  }
  if (o.apron) {
    c.fillStyle = lin(c, -hw, 0, hw, 0, [[0, '#141c48'], [0.6, '#24306e'], [1, '#2e3c84']]);
    c.beginPath(); c.moveTo(-hw * 0.6, shoulderY + u * 0.6); c.lineTo(hw * 1.0, shoulderY + u * 0.6); c.lineTo(hw * 1.25, sit ? hipY + u * 0.4 : -h * 0.26); c.lineTo(-hw * 0.9, sit ? hipY + u * 0.4 : -h * 0.26); c.closePath(); c.fill();
    c.strokeStyle = '#1a2458'; c.lineWidth = u * 0.12; c.beginPath(); c.moveTo(-hw * 0.4, shoulderY + u * 0.65); c.lineTo(-u * 0.2, shoulderY - u * 0.05); c.moveTo(hw * 0.8, shoulderY + u * 0.65); c.lineTo(u * 0.45, shoulderY - u * 0.05); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)'; ell(c, u * 0.25, waistY - u * 0.1, u * 0.28, u * 0.28); c.fill();
    c.fillStyle = '#24306e'; ell(c, u * 0.25, waistY - u * 0.1, u * 0.17, u * 0.17); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = u * 0.05;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-hw * 0.3 + i * hw * 0.5, waistY + u * 0.4); c.lineTo(-hw * 0.35 + i * hw * 0.55, -h * 0.28); c.stroke(); }
  }

  // 首と頭
  c.fillStyle = skinD; c.fillRect(-u * 0.18, headCy + hry * 0.6, u * 0.4, (shoulderY - headCy) - hry * 0.5);
  // 長い髪（後ろ側）
  const hairCol = o.hairCol || '#1c1c1c', hairL = hexMix(hairCol, '#ffffff', 0.25);
  if (o.hair === 'long') { c.fillStyle = hairCol; c.beginPath(); c.moveTo(-hrx * 1.05, headCy - hry * 0.2); c.quadraticCurveTo(-hrx * 1.4, headCy + hry * 2.2, -hrx * 0.2, shoulderY + u * 1.1); c.lineTo(hrx * 0.1, headCy); c.closePath(); c.fill(); }
  c.fillStyle = rad(c, hrx * 0.3, headCy - hry * 0.3, u * 0.05, hrx * 1.5, [[0, skinL], [0.6, skin], [1, skinD]]);
  ell(c, 0, headCy, hrx, hry); c.fill();
  ell(c, hrx * 0.25, headCy + hry * 0.45, hrx * 0.75, hry * 0.52); c.fill();          // あご
  // 耳
  c.fillStyle = skin; ell(c, -hrx * 0.15, headCy + hry * 0.08, hrx * 0.2, hry * 0.26); c.fill();
  c.fillStyle = skinD; ell(c, -hrx * 0.13, headCy + hry * 0.1, hrx * 0.09, hry * 0.14); c.fill();
  // 鼻
  c.fillStyle = skin; c.beginPath(); c.moveTo(hrx * 0.82, headCy - hry * 0.12); c.lineTo(hrx * 1.12, headCy + hry * 0.25); c.lineTo(hrx * 0.86, headCy + hry * 0.33); c.closePath(); c.fill();
  c.strokeStyle = skinD; c.lineWidth = u * 0.04; c.beginPath(); c.moveTo(hrx * 1.1, headCy + hry * 0.27); c.lineTo(hrx * 0.88, headCy + hry * 0.33); c.stroke();
  // 目と眉
  const ex = hrx * 0.5, ey = headCy - hry * 0.05;
  if (o.expr === 'smile') { c.strokeStyle = '#2a1a10'; c.lineWidth = u * 0.06; c.beginPath(); c.arc(ex, ey + u * 0.03, u * 0.09, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  else {
    c.fillStyle = '#fbfbf4'; ell(c, ex, ey, u * 0.11, u * 0.065); c.fill();
    c.fillStyle = '#2a1a12'; ell(c, ex + u * 0.04, ey, u * 0.055, u * 0.06); c.fill();
    c.fillStyle = '#ffffff'; ell(c, ex + u * 0.06, ey - u * 0.02, u * 0.017, u * 0.017); c.fill();
    c.strokeStyle = skinD; c.lineWidth = u * 0.03; c.beginPath(); c.moveTo(ex - u * 0.11, ey - u * 0.05); c.quadraticCurveTo(ex, ey - u * 0.1, ex + u * 0.12, ey - u * 0.03); c.stroke();
  }
  c.strokeStyle = o.hairCol === '#e8e8e8' ? '#a8a8a8' : hairCol; c.lineWidth = u * (o.thickBrow ? 0.1 : 0.06);
  c.beginPath(); c.moveTo(ex - u * 0.14, ey - u * 0.16 + (o.expr === 'worry' ? -u * 0.04 : 0)); c.lineTo(ex + u * 0.15, ey - u * 0.19 + (o.expr === 'angry' ? u * 0.06 : 0)); c.stroke();
  // 口
  if (o.expr === 'shout') { c.fillStyle = '#5a1a1a'; ell(c, hrx * 0.55, headCy + hry * 0.62, u * 0.12, u * 0.1); c.fill(); }
  else { c.strokeStyle = '#8a3a2a'; c.lineWidth = u * 0.04; c.beginPath(); c.moveTo(hrx * 0.35, headCy + hry * 0.62); c.quadraticCurveTo(hrx * 0.55, headCy + hry * (o.expr === 'smile' ? 0.75 : 0.64), hrx * 0.8, headCy + hry * 0.58); c.stroke(); }
  if (o.flush) { c.fillStyle = 'rgba(240,90,90,.35)'; ell(c, hrx * 0.45, headCy + hry * 0.3, u * 0.17, u * 0.09); c.fill(); }
  if (o.age) { c.strokeStyle = 'rgba(120,60,40,.45)'; c.lineWidth = u * 0.025; c.beginPath(); c.moveTo(-hrx * 0.1, headCy - hry * 0.55); c.lineTo(hrx * 0.55, headCy - hry * 0.6); c.moveTo(hrx * 0.25, headCy + hry * 0.3); c.quadraticCurveTo(hrx * 0.3, headCy + hry * 0.55, hrx * 0.45, headCy + hry * 0.7); c.stroke(); }
  if (o.mustache) { c.fillStyle = '#1e1a18'; c.beginPath(); c.moveTo(hrx * 0.4, headCy + hry * 0.42); c.quadraticCurveTo(hrx * 0.75, headCy + hry * 0.3, hrx * 1.08, headCy + hry * 0.45); c.quadraticCurveTo(hrx * 0.75, headCy + hry * 0.6, hrx * 0.4, headCy + hry * 0.55); c.closePath(); c.fill(); }
  if (o.stubble) { c.fillStyle = 'rgba(60,50,60,.18)'; ell(c, hrx * 0.35, headCy + hry * 0.6, hrx * 0.7, hry * 0.35); c.fill(); }
  if (o.beard) { c.fillStyle = '#ececec'; c.beginPath(); c.moveTo(hrx * 0.0, headCy + hry * 0.4); c.quadraticCurveTo(hrx * 0.6, headCy + hry * 1.6, hrx * 1.0, headCy + hry * 0.5); c.closePath(); c.fill(); }
  // 髪
  c.fillStyle = lin(c, 0, headCy - hry, 0, headCy, [[0, hairL], [1, hairCol]]);
  if (o.hair === 'short' || o.hair === 'long') {
    c.beginPath(); c.ellipse(-hrx * 0.08, headCy - hry * 0.32, hrx * 1.04, hry * 0.74, 0, Math.PI, 0); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-hrx * 1.12, headCy - hry * 0.32); c.quadraticCurveTo(-hrx * 0.4, headCy - hry * 0.55, hrx * 0.95, headCy - hry * 0.42); c.lineTo(hrx * 0.96, headCy - hry * 0.3); c.quadraticCurveTo(-hrx * 0.4, headCy - hry * 0.4, -hrx * 1.1, headCy - hry * 0.1); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-hrx * 1.05, headCy - hry * 0.2); c.quadraticCurveTo(-hrx * 1.1, headCy + hry * 0.5, -hrx * 0.45, headCy + hry * 0.55); c.lineTo(-hrx * 0.3, headCy - hry * 0.2); c.closePath(); c.fill();
    if (o.hair === 'long') { c.beginPath(); c.moveTo(hrx * 0.1, headCy - hry * 0.95); c.quadraticCurveTo(hrx * 1.0, headCy - hry * 0.7, hrx * 0.95, headCy - hry * 0.2); c.lineTo(hrx * 0.2, headCy - hry * 0.4); c.closePath(); c.fill(); }
    if (o.grayTemple) { c.fillStyle = 'rgba(200,200,200,.6)'; ell(c, -hrx * 0.55, headCy + hry * 0.05, hrx * 0.25, hry * 0.25); c.fill(); }
  } else if (o.hair === 'perm') {
    for (let i = 0; i < 11; i++) { const a = Math.PI * (0.85 + i * 0.13); c.fillStyle = i % 2 ? hairCol : hairL; ell(c, Math.cos(a) * hrx * 0.95, headCy - hry * 0.15 + Math.sin(a) * hry * 0.9, hrx * 0.32, hry * 0.3); c.fill(); }
    c.fillStyle = hairCol; ell(c, -hrx * 0.7, headCy + hry * 0.2, hrx * 0.35, hry * 0.45); c.fill();
  } else if (o.hair === 'bald') {
    c.fillStyle = hairCol; c.beginPath(); c.ellipse(-hrx * 0.45, headCy + hry * 0.05, hrx * 0.55, hry * 0.4, 0, Math.PI * 0.5, Math.PI * 1.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, hrx * 0.1, headCy - hry * 0.7, hrx * 0.35, hry * 0.12); c.fill();
  } else if (o.hair === 'cap') {
    c.fillStyle = '#121218'; c.beginPath(); c.ellipse(0, headCy - hry * 0.35, hrx * 1.08, hry * 0.7, 0, Math.PI, Math.PI * 2); c.fill(); c.fillRect(-hrx * 1.08, headCy - hry * 0.42, hrx * 2.16, hry * 0.3);
    c.fillStyle = '#060608'; c.beginPath(); c.moveTo(hrx * 0.4, headCy - hry * 0.15); c.lineTo(hrx * 1.5, headCy - hry * 0.05); c.lineTo(hrx * 0.4, headCy - hry * 0.02); c.closePath(); c.fill();
    c.fillStyle = '#e8c04a'; ell(c, hrx * 0.45, headCy - hry * 0.55, hrx * 0.15, hry * 0.12); c.fill();
  }
  if (o.hachimaki) {
    c.fillStyle = lin(c, 0, headCy - hry * 0.55, 0, headCy - hry * 0.25, [[0, '#ffffff'], [1, '#d8d8d8']]);
    c.beginPath(); c.moveTo(-hrx * 1.07, headCy - hry * 0.42); c.quadraticCurveTo(0, headCy - hry * 0.7, hrx * 1.02, headCy - hry * 0.5); c.lineTo(hrx * 1.0, headCy - hry * 0.25); c.quadraticCurveTo(0, headCy - hry * 0.45, -hrx * 1.05, headCy - hry * 0.15); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120,120,120,.5)'; c.lineWidth = u * 0.03;
    for (let i = 0; i < 6; i++) { const xx = -hrx * 0.9 + i * hrx * 0.36; c.beginPath(); c.moveTo(xx, headCy - hry * 0.55); c.lineTo(xx + hrx * 0.15, headCy - hry * 0.28); c.stroke(); }
    c.fillStyle = '#f2f2f2'; ell(c, -hrx * 1.1, headCy - hry * 0.3, hrx * 0.22, hry * 0.17); c.fill();
    c.beginPath(); c.moveTo(-hrx * 1.15, headCy - hry * 0.25); c.quadraticCurveTo(-hrx * 1.7, headCy - hry * 0.1, -hrx * 1.75, headCy + hry * 0.25); c.lineTo(-hrx * 1.5, headCy + hry * 0.2); c.quadraticCurveTo(-hrx * 1.45, headCy - hry * 0.05, -hrx * 1.1, headCy - hry * 0.15); c.closePath(); c.fill();
  }
  if (o.glasses) { c.strokeStyle = '#2a2a2a'; c.lineWidth = u * 0.04; ell(c, ex + u * 0.02, ey, u * 0.17, u * 0.13); c.stroke(); c.beginPath(); c.moveTo(ex - u * 0.15, ey - u * 0.02); c.lineTo(-hrx * 0.05, ey - u * 0.04); c.stroke(); }

  // 手前の腕
  limb(c, [[sw * 0.55, shoulderY + u * 0.2], near[0], near[1]], u * 0.38, sleeve, 'rgba(255,255,255,.18)');
  if (o.rolled) limb(c, [[(near[0][0] * 2 + near[1][0]) / 3, (near[0][1] * 2 + near[1][1]) / 3], near[1]], u * 0.3, skin);
  c.fillStyle = skin; ell(c, near[1][0], near[1][1], u * 0.21, u * 0.2); c.fill();
  if (arm === 'chopsticks') { c.strokeStyle = '#c8955a'; c.lineWidth = u * 0.07; c.beginPath(); c.moveTo(near[1][0], near[1][1] - u * 0.1); c.lineTo(near[1][0] + u * 0.9, near[1][1] + u * 0.9); c.moveTo(near[1][0] + u * 0.05, near[1][1]); c.lineTo(near[1][0] + u * 1.0, near[1][1] + u * 0.85); c.stroke(); }
  if (o.hold) o.hold(c, near[1][0], near[1][1], u);
  c.restore();
}

// 登場人物の見た目
const LOOKS = {
  oji: { hair: 'short', hairCol: '#2a2622', grayTemple: true, top: 'apronShirt', topCol: '#f4f4f0', bottom: '#2c2c3a', shoes: '#4a3020', apron: true, hachimaki: true, mustache: true, stubble: true, age: 1, thickBrow: true, rolled: true, skin: '#e8b48c' },
  salary: { hair: 'short', hairCol: '#1a1a1a', top: 'suit', topCol: '#5a6070', bottom: '#4a4e5c', shoes: '#141414', tie: '#a8202a' },
  drunk: { hair: 'short', hairCol: '#1a1a1a', top: 'suit', topCol: '#5a6070', bottom: '#4a4e5c', shoes: '#141414', tie: '#a8202a', looseTie: true, flush: true },
  obachan: { hair: 'perm', hairCol: '#8a72c8', top: 'cardigan', topCol: '#d8602a', bottom: '#30386a', skirt: true, shoes: '#5a3a20', age: 1 },
  student: { hair: 'cap', hairCol: '#141414', top: 'gakuran', topCol: '#16161e', bottom: '#16161e', shoes: '#141414' },
  jk: { hair: 'long', hairCol: '#4a2a18', top: 'sailor', topCol: '#f6f6f6', bottom: '#20285a', skirt: true, socks: true, shoes: '#3a2418' },
  jiisan: { hair: 'bald', hairCol: '#e8e8e8', top: 'vest', topCol: '#7a5030', bottom: '#5a5a60', shoes: '#3a2a20', glasses: true, beard: true, age: 1 },
};
function drawPerson(id, x, y, h, f, extra) { drawHuman(ctx, Object.assign({}, LOOKS[id], { x, y, h, f }, extra || {})); }

// ---------- 屋台（設計上 300x192） ----------
function stallReal(c, x, y, s, part) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (part === 'back') {
    // 内壁
    c.fillStyle = lin(c, 0, 49, 0, 128, [[0, '#5a3618'], [1, '#7a4c24']]); c.fillRect(13, 49, 274, 79);
    for (let i = 13; i < 287; i += 17) { c.fillStyle = 'rgba(0,0,0,' + (0.08 + ((i * 7) % 5) * 0.02) + ')'; c.fillRect(i, 49, 1.2, 79); c.fillStyle = 'rgba(255,220,170,.05)'; c.fillRect(i + 3, 49, 5, 79); }
    // お品書き
    const menu = [['大根', 100], ['ちくわ', 120], ['たまご', 120], ['こんにゃく', 100], ['もち巾着', 160]];
    menu.forEach(([t, pr], i) => {
      const mx = 150 + i * 26;
      c.fillStyle = lin(c, mx, 54, mx + 22, 90, [[0, '#f6ecd4'], [1, '#e2d2ae']]); c.fillRect(mx, 54, 22, 36);
      c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(mx + 22, 56, 1.5, 34);
      c.fillStyle = '#1a1208'; c.font = 'bold 6.5px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'top';
      [...t].slice(0, 4).forEach((ch, k) => c.fillText(ch, mx + 11, 57 + k * 6.6));
      c.fillStyle = '#a01818'; c.font = 'bold 5px sans-serif'; c.fillText(pr + '円', mx + 11, 84);
    });
    // 屋根
    c.fillStyle = lin(c, 0, 0, 0, 19, [[0, '#2a1a10'], [0.5, '#4a2e18'], [1, '#2a1a10']]);
    c.beginPath(); c.moveTo(14, 0); c.lineTo(286, 0); c.lineTo(300, 12); c.lineTo(0, 12); c.closePath(); c.fill();
    c.fillStyle = lin(c, 0, 12, 0, 19, [[0, '#8a5a2c'], [1, '#5a3818']]); c.fillRect(0, 12, 300, 7);
    c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 20; i < 290; i += 10) c.fillRect(i, 1, 1, 10);
    // のれん
    for (let i = 0; i < 7; i++) {
      const nx = 8 + i * 41;
      c.fillStyle = lin(c, nx, 19, nx + 38, 52, [[0, '#1c2a68'], [0.5, '#24347c'], [1, '#18245a']]);
      c.beginPath(); c.moveTo(nx, 19); c.lineTo(nx + 38, 19); c.lineTo(nx + 38, 49 + Math.sin(frame / 40 + i) * 1.2);
      c.quadraticCurveTo(nx + 19, 52 + Math.sin(frame / 30 + i) * 1.5, nx, 49); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(nx + 6, 19, 3, 30); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(nx + 30, 19, 4, 30);
    }
    c.fillStyle = '#f4f2ea'; c.font = 'bold 22px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    ['お', 'で', 'ん'].forEach((t, i) => c.fillText(t, 8 + (i + 2) * 41 + 19, 35));
    // 柱
    for (const px0 of [4, 287]) { c.fillStyle = lin(c, px0, 0, px0 + 9, 0, [[0, '#3a2412'], [0.5, '#6a4222'], [1, '#2a1a0c']]); c.fillRect(px0, 19, 9, 150); }
  } else {
    // ちょうちん（光る）
    c.fillStyle = rad(c, 255, 76, 4, 46, [[0, 'rgba(255,160,80,.35)'], [1, 'rgba(255,120,40,0)']]); ell(c, 255, 76, 46, 46); c.fill();
    c.fillStyle = '#1a1a1a'; c.fillRect(254, 46, 2, 8); rrect(c, 245, 53, 20, 4, 1.5); c.fill(); rrect(c, 245, 96, 20, 4, 1.5); c.fill();
    c.fillStyle = rad(c, 250, 70, 2, 22, [[0, '#ff7a50'], [0.6, '#e02a1a'], [1, '#9a140c']]); ell(c, 255, 76, 15, 21); c.fill();
    c.strokeStyle = 'rgba(80,0,0,.35)'; c.lineWidth = 0.8; for (let k = -3; k <= 3; k++) { c.beginPath(); c.ellipse(255, 76 + k * 5.5, 15 * Math.cos(k / 4.2), 1.5, 0, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = '#1a0a08'; c.font = 'bold 9px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('お', 255, 67); c.fillText('で', 255, 77); c.fillText('ん', 255, 87);
    c.fillStyle = '#1a1a1a'; c.fillRect(254, 100, 2, 5);
    // カウンター
    c.fillStyle = lin(c, 0, 126, 0, 134, [[0, '#d8a868'], [0.5, '#b88444'], [1, '#7a5228']]); c.fillRect(-2, 126, 304, 8);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-2, 126, 304, 1);
    c.fillStyle = lin(c, 0, 134, 0, 176, [[0, '#7a4e24'], [1, '#56341a']]); c.fillRect(4, 134, 292, 42);
    for (let i = 4; i < 296; i += 24) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(i, 134, 1, 42); c.fillStyle = 'rgba(255,220,170,.06)'; c.fillRect(i + 4, 134, 8, 42); }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(4, 134, 292, 3);
    // 看板
    c.fillStyle = lin(c, 14, 142, 14, 164, [[0, '#f6ecd4'], [1, '#e0cca4']]); rrect(c, 14, 142, 66, 22, 2); c.fill();
    c.fillStyle = '#a01818'; c.font = 'bold 13px "Hiragino Mincho ProN","Yu Mincho",serif'; c.fillText('おでん', 47, 153.5);
    // 火の窓
    c.fillStyle = '#2a1a10'; rrect(c, 129, 137, 78, 28, 2); c.fill();
    c.fillStyle = '#0a0606'; c.fillRect(132, 140, 72, 22);
    // 車輪
    for (const cx of [40, 262]) {
      c.fillStyle = lin(c, cx - 13, 0, cx + 13, 0, [[0, '#3a2410'], [0.5, '#7a5028'], [1, '#2a1a0a']]); ell(c, cx, 180, 13, 13); c.fill();
      c.fillStyle = '#4a2e14'; ell(c, cx, 180, 9.5, 9.5); c.fill();
      c.strokeStyle = '#8a6030'; c.lineWidth = 1.6; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(cx, 180); c.lineTo(cx + Math.cos(a) * 9, 180 + Math.sin(a) * 9); c.stroke(); }
      c.fillStyle = '#2a1a0a'; ell(c, cx, 180, 2.5, 2.5); c.fill();
    }
  }
  c.restore();
}

// ---------- おでんの具 ----------
function ingReal(c, type, d, cx, by, sc) {
  // d：煮え具合（0〜140）。色は生 → 食べごろ → 煮崩れ と連続的に変わる
  const t1 = Math.min(1, d / 85), t2 = Math.max(0, Math.min(1, (d - 100) / 40));
  c.save(); c.translate(cx, by); c.scale(sc, sc);
  if (type === 'daikon') {
    const side = hexMix(hexMix('#e8e2d0', '#c88a42', t1), '#6a4420', t2), topc = hexMix(hexMix('#fbf8ee', '#e8b066', t1), '#8a5a2a', t2);
    c.fillStyle = side; c.beginPath(); c.ellipse(0, -5, 10, 4, 0, 0, Math.PI); c.lineTo(-10, -12); c.ellipse(0, -12, 10, 4, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.fillStyle = rad(c, -2, -13, 1, 11, [[0, hexMix(topc, '#ffffff', 0.3)], [1, topc]]); ell(c, 0, -12, 10, 4); c.fill();
    c.strokeStyle = 'rgba(120,70,20,.35)'; c.lineWidth = 0.6; ell(c, 0, -12, 6, 2.2); c.stroke();
    if (t2 > 0.3) { c.strokeStyle = '#3a2410'; c.lineWidth = 1; c.beginPath(); c.moveTo(-2, -16); c.lineTo(1, -10); c.lineTo(-1, -5); c.stroke(); }
  } else if (type === 'chikuwa') {
    const base = hexMix(hexMix('#f2dcae', '#e0b060', t1), '#8a5a28', t2), burn = hexMix(hexMix('#c88a40', '#9a5a20', t1), '#4a2a10', t2);
    c.fillStyle = lin(c, 0, -14, 0, -4, [[0, hexMix(base, '#ffffff', 0.25)], [0.5, base], [1, hexMix(base, '#000000', 0.25)]]); rrect(c, -12, -14, 24, 10, 5); c.fill();
    c.fillStyle = burn; for (let i = -9; i < 10; i += 5) { ell(c, i, -9, 1.8, 4.6); c.fill(); }
    c.fillStyle = '#6a4220'; ell(c, -11.5, -9, 1.8, 4.2); c.fill(); c.fillStyle = '#2a1608'; ell(c, -11.5, -9, 1, 2.4); c.fill();
  } else if (type === 'konnyaku') {
    const col = hexMix(hexMix('#9c9690', '#7a6a5c', t1), '#4a3a30', t2);
    c.fillStyle = lin(c, -9, -18, 9, -3, [[0, hexMix(col, '#ffffff', 0.2)], [1, hexMix(col, '#000000', 0.25)]]);
    c.beginPath(); c.moveTo(0, -19); c.quadraticCurveTo(1.5, -19, 10, -4); c.quadraticCurveTo(10, -2.5, 8, -2.5); c.lineTo(-8, -2.5); c.quadraticCurveTo(-10, -2.5, -9.5, -4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(20,15,10,.6)'; for (const [a, b] of [[0, -12], [-3, -7], [3, -6], [-5, -4], [5, -9], [1, -5]]) { ell(c, a, b, 0.6, 0.6); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.5; for (let k = -6; k <= 6; k += 3) { c.beginPath(); c.moveTo(k * 0.5, -15); c.lineTo(k, -4); c.stroke(); }
  } else {
    const col = hexMix(hexMix('#fbfaf4', '#c8884a', t1), '#6a3a18', t2);
    c.fillStyle = rad(c, -2, -14, 1, 10, [[0, hexMix(col, '#ffffff', 0.4)], [1, col]]); ell(c, 0, -10, 6.5, 8); c.fill();
    if (t2 > 0.3) { c.fillStyle = '#f8e070'; ell(c, 1, -10, 2.5, 3); c.fill(); }
  }
  c.restore();
}

// ---------- 背景 ----------
function makeRealBackgrounds() {
  const mk = (draw) => { const cv2 = canvas(640 * RS, H * RS), g = cv2.getContext('2d'); g.scale(RS, RS); draw(g); return cv2; };
  const sky = (g, h) => {
    g.fillStyle = lin(g, 0, 0, 0, h, [[0, '#5aa6ea'], [0.7, '#a8d4f6'], [1, '#e2f0fa']]); g.fillRect(0, 0, 640, h);
    for (const [cx, cy, r] of [[80, 26, 14], [260, 16, 18], [460, 30, 12], [580, 18, 16]]) for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,' + (0.35 + k * 0.05) + ')'; ell(g, cx + k * r * 0.6 - r, cy + Math.sin(k) * 3, r * (0.8 + (k % 3) * 0.2), r * 0.55); g.fill(); }
  };
  const buildings = (g, base, top) => {
    let x = 0, seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    while (x < 640) {
      const bw = 30 + rnd() * 40, bh = top + rnd() * 50;
      g.fillStyle = lin(g, x, 0, x + bw, 0, [[0, '#9aa8c0'], [1, '#c4ccdc']]); g.fillRect(x, base - bh, bw, bh);
      g.fillStyle = 'rgba(80,100,140,.35)'; for (let wy = base - bh + 5; wy < base - 4; wy += 7) for (let wx = x + 3; wx < x + bw - 4; wx += 6) g.fillRect(wx, wy, 3, 4);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, base - bh, 2, bh);
      x += bw + 1;
    }
  };
  const shops = (g, top, base, awY) => {
    let x = 0, seed = 21; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cols = [['#e8d4ac', '#c8a878'], ['#dcc8b0', '#b8a084'], ['#ece0c8', '#cbb898']], aw = ['#c0302a', '#2a8a3a', '#2a5aaa', '#d8702a', '#8a3a9a'];
    while (x < 640) {
      const bw = 90 + rnd() * 40, cc = cols[Math.floor(rnd() * 3)], a = aw[Math.floor(rnd() * 5)];
      g.fillStyle = lin(g, 0, top, 0, base, [[0, cc[0]], [1, cc[1]]]); g.fillRect(x, top, bw, base - top);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + bw - 2, top, 2, base - top);
      // 看板
      g.fillStyle = '#f6f2e8'; rrect(g, x + bw * 0.2, top + 8, bw * 0.6, 18, 2); g.fill(); g.fillStyle = a; rrect(g, x + bw * 0.2 + 3, top + 11, bw * 0.6 - 6, 12, 2); g.fill();
      // 日よけ
      for (let k = 0; k < bw; k += 10) { g.fillStyle = (k / 10) % 2 ? a : '#f6f6f0'; g.beginPath(); g.moveTo(x + k, awY); g.lineTo(x + k + 10, awY); g.lineTo(x + k + 11, awY + 12); g.lineTo(x + k - 1, awY + 12); g.closePath(); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, awY + 12, bw, 3);
      // ガラス戸
      g.fillStyle = lin(g, 0, awY + 15, 0, base, [[0, '#2e4058'], [1, '#4a6480']]); g.fillRect(x + 8, awY + 15, bw - 16, base - awY - 15);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x + 14, awY + 15); g.lineTo(x + 30, awY + 15); g.lineTo(x + 18, base); g.lineTo(x + 8, base); g.closePath(); g.fill();
      x += bw;
    }
  };
  bgShopReal = mk((g) => {
    sky(g, GROUND); buildings(g, 80, 30); shops(g, 34, GROUND, 92);
    g.fillStyle = lin(g, 0, GROUND, 0, H, [[0, '#c4c0b8'], [1, '#9a968e']]); g.fillRect(0, GROUND, 640, H - GROUND);
    g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 0.6; for (let k = -40; k < 680; k += 22) { g.beginPath(); g.moveTo(k, GROUND); g.lineTo(k - 8, H); g.stroke(); }
  });
  bgStreetReal = mk((g) => {
    sky(g, LANE_TOP); buildings(g, 72, 30); shops(g, 60, LANE_TOP - 4, 106);
    g.fillStyle = lin(g, 0, LANE_TOP - 4, 0, LANE_TOP + 29, [[0, '#d4d0c8'], [1, '#b4b0a8']]); g.fillRect(0, LANE_TOP - 4, 640, 33);
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 0.6; for (let k = -40; k < 680; k += 26) { g.beginPath(); g.moveTo(k, LANE_TOP - 4); g.lineTo(k - 10, LANE_TOP + 29); g.stroke(); }
    for (let r = 0; r < 3; r++) { g.beginPath(); g.moveTo(0, LANE_TOP + 4 + r * 9); g.lineTo(640, LANE_TOP + 4 + r * 9); g.stroke(); }
    g.fillStyle = lin(g, 0, LANE_TOP + 29, 0, LANE_TOP + 33, [[0, '#e8e8e8'], [1, '#8a8a8a']]); g.fillRect(0, LANE_TOP + 29, 640, 4);
    g.fillStyle = lin(g, 0, LANE_TOP + 33, 0, H, [[0, '#3a3a40'], [1, '#55555c']]); g.fillRect(0, LANE_TOP + 33, 640, H - LANE_TOP - 33);
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 640; k += 56) g.fillRect(k + 8, 194, 30, 2.5);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let k = 0; k < 200; k++) g.fillRect((k * 53) % 640, LANE_TOP + 36 + (k * 17) % 30, 1, 1);
  });
}
let bgShopReal = null, bgStreetReal = null;

// ---------- 宇宙人 ----------
function alienReal(c, x, y, f, pose, t, big) {
  const h = big ? 78 : 50, u = h / 5;
  const skin = big ? '#9a78e0' : '#9ce070', skinD = big ? '#5a3a9a' : '#4a9a3a';
  c.save(); c.translate(x, y); c.scale(-f, 1); // 素の絵は左向き
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 1, u * 1.2, u * 0.2); c.fill();
  if (pose === 'down') {
    c.rotate(-Math.PI / 2 * 0.95); c.translate(u * 0.6, -u * 0.4);
  } else if (pose === 'hurt') c.rotate(0.25);
  // 脚
  const w = pose === 'walk1' ? 1 : pose === 'walk0' ? -1 : 0;
  for (const k of [-1, 1]) limb(c, [[k * u * 0.25, -u * 1.9], [k * u * 0.25 + w * k * u * 0.4, -u * 0.9], [k * u * 0.3 + w * k * u * 0.6, -u * 0.1]], u * 0.32, k < 0 ? '#6a6e78' : '#8a8e98');
  c.fillStyle = '#2a2a30'; for (const k of [-1, 1]) { ell(c, k * u * 0.3 + w * k * u * 0.6 - u * 0.15, -u * 0.08, u * 0.32, u * 0.14); c.fill(); }
  // 体（銀色のスーツ）
  c.fillStyle = lin(c, -u * 0.6, 0, u * 0.6, 0, [[0, '#7a7e88'], [0.5, '#d8dce4'], [1, '#8a8e98']]);
  rrect(c, -u * 0.55, -u * 3.2, u * 1.1, u * 1.45, u * 0.4); c.fill();
  c.fillStyle = big ? '#d02a2a' : '#30c0e0'; c.fillRect(-u * 0.55, -u * 2.0, u * 1.1, u * 0.16);
  if (big) { c.fillStyle = '#d8b040'; ell(c, 0, -u * 2.7, u * 0.22, u * 0.22); c.fill(); }
  // 腕
  const armP = pose === 'windup' ? [[u * 0.7, -u * 3.0], [u * 1.2, -u * 3.5]] : pose === 'punch' ? [[-u * 0.9, -u * 2.8], [-u * 1.8, -u * 2.8]] : [[-u * 0.6, -u * 2.4], [-u * 0.5, -u * 1.7]];
  limb(c, [[-u * 0.3, -u * 3.0], ...armP], u * 0.24, skin);
  c.fillStyle = skinD; ell(c, armP[1][0], armP[1][1], u * 0.17, u * 0.17); c.fill();
  // 頭（大きな頭と黒い目）
  c.fillStyle = skinD; c.fillRect(-u * 0.15, -u * 3.5, u * 0.3, u * 0.4);
  c.fillStyle = rad(c, -u * 0.3, -u * 4.6, u * 0.2, u * 1.3, [[0, hexMix(skin, '#ffffff', 0.35)], [0.6, skin], [1, skinD]]);
  c.beginPath(); c.moveTo(0, -u * 3.35); c.quadraticCurveTo(-u * 1.1, -u * 3.7, -u * 1.0, -u * 4.6); c.quadraticCurveTo(-u * 0.9, -u * 5.4, 0, -u * 5.4); c.quadraticCurveTo(u * 0.9, -u * 5.4, u * 1.0, -u * 4.6); c.quadraticCurveTo(u * 1.1, -u * 3.7, 0, -u * 3.35); c.fill();
  for (const k of [-1, 1]) {
    c.save(); c.translate(k * u * 0.45 - u * 0.15, -u * 4.35); c.rotate(k * 0.45);
    c.fillStyle = '#060608'; ell(c, 0, 0, u * 0.38, u * 0.2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; ell(c, -u * 0.1, -u * 0.06, u * 0.08, u * 0.05); c.fill();
    c.restore();
  }
  c.strokeStyle = skinD; c.lineWidth = u * 0.05; c.beginPath(); c.moveTo(-u * 0.4, -u * 3.75); c.lineTo(-u * 0.05, -u * 3.72); c.stroke();
  if (big) { c.fillStyle = lin(c, 0, -u * 5.6, 0, -u * 4.8, [[0, '#f0f0f8'], [1, '#9a9aa8']]); c.beginPath(); c.ellipse(0, -u * 4.9, u * 1.05, u * 0.6, 0, Math.PI, 0); c.fill(); c.fillStyle = '#d02a2a'; ell(c, 0, -u * 5.35, u * 0.12, u * 0.12); c.fill(); }
  c.restore();
}

// ---------- 火 ----------
function fireReal(c, fx, fy, fw, fh, temp, heat) {
  c.save(); c.beginPath(); c.rect(fx, fy, fw, fh); c.clip();
  for (let i = 0; i < 8; i++) { c.fillStyle = rad(c, fx + 6 + i * 9, fy + fh - 2, 0.5, 5, [[0, heat ? '#ff9a40' : '#5a2a1a'], [1, '#3a0a04']]); ell(c, fx + 6 + i * 9, fy + fh - 2, 5, 3); c.fill(); }
  if (heat > 0) {
    const hh = fh * Math.min(1, temp / 100);
    for (let i = 0; i < 7; i++) {
      const x0 = fx + 8 + i * 9.5, fl = hh * (0.7 + 0.3 * Math.sin(frame / 4 + i * 1.7));
      c.fillStyle = lin(c, 0, fy + fh - fl, 0, fy + fh, [[0, 'rgba(255,230,120,0)'], [0.35, 'rgba(255,200,80,.9)'], [1, 'rgba(255,90,20,.95)']]);
      c.beginPath(); c.moveTo(x0 - 4, fy + fh); c.quadraticCurveTo(x0 - 4, fy + fh - fl * 0.5, x0 + Math.sin(frame / 5 + i) * 1.5, fy + fh - fl); c.quadraticCurveTo(x0 + 4, fy + fh - fl * 0.5, x0 + 4, fy + fh); c.closePath(); c.fill();
    }
  }
  c.restore();
}

const OJI_POSE = { idle: ['counter', 'normal'], serve: ['chopsticks', 'normal'], happy: ['counter', 'smile'], worry: ['down', 'worry'] };
function drawShopPeopleReal() {
  const s = shop;
  const stoolY = GROUND - 150 * 0.29;
  if (phase === 'shop' || phase === 'invasion' || phase === 'title') {
    seatXs().forEach((x) => {
      const cx = x + 42;
      ctx.fillStyle = lin(ctx, cx - 2, 0, cx + 2, 0, [[0, '#8a8e98'], [0.5, '#e8ecf0'], [1, '#7a7e88']]); ctx.fillRect(cx - 2, stoolY, 4, GROUND - stoolY - 2);
      ctx.fillStyle = '#6a6e78'; ell(ctx, cx, GROUND - 1, 10, 2.5); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, stoolY - 4, 0, stoolY + 3, [[0, '#e0483a'], [1, '#8a1a14']]); ell(ctx, cx, stoolY, 12, 4); ctx.fill();
    });
    for (const c of s.seats) {
      if (!c) continue;
      if (c.state === 'sit') drawPerson(c.id, c.x + 46, GROUND, 150, -1, { sit: true, arm: 'lean', expr: c.mood > 0 ? 'angry' : 'normal' });
      else drawPerson(c.id, c.x + 30, GROUND, 150, c.state === 'leave' ? 1 : -1, { walk: Math.sin(c.t / 6), expr: c.angry ? 'angry' : 'normal' });
    }
    if (s.event) { const e = s.event; drawPerson(e.def.who, e.x + 24, GROUND, 150, e.state === 'leave' ? 1 : -1, { walk: e.state === 'talk' ? 0 : Math.sin(e.t / 6) }); }
  }
}
function drawPotReal() {
  const s = shop, sw = POT.w / POT.slots;
  s.slots.forEach((it, i) => {
    if (!it) return;
    const cx = POT.x + sw * i + sw / 2, bob = Math.sin((frame + i * 20) / (s.temp > 92 ? 4 : 12)) * (s.temp > 60 ? 0.8 : 0);
    ingReal(ctx, it.type, it.done, cx, POT.y + 15 + bob, 1.15);
  });
  // だし
  ctx.fillStyle = lin(ctx, 0, POT.y + 8, 0, POT.y + 16, [[0, s.temp > 92 ? 'rgba(220,150,70,.95)' : 'rgba(200,130,55,.92)'], [1, 'rgba(130,70,25,.95)']]); ctx.fillRect(POT.x, POT.y + 9, POT.w, 7);
  ctx.fillStyle = 'rgba(255,230,180,.35)'; for (let i = 0; i < 6; i++) { ell(ctx, POT.x + 10 + ((i * 23 + frame * 0.3) % (POT.w - 20)), POT.y + 11, 5, 0.8); ctx.fill(); }
  ctx.fillStyle = lin(ctx, 0, POT.y + 4, 0, POT.y + 16, [[0, '#f0f2f4'], [1, '#8a8e96']]); for (let i = 1; i < POT.slots; i++) ctx.fillRect(POT.x + sw * i - 0.8, POT.y + 4, 1.6, 12);
  ctx.fillStyle = lin(ctx, 0, POT.y + 5, 0, POT.y + 9, [[0, '#ffffff'], [1, '#a8acb4']]); ctx.fillRect(POT.x - 3, POT.y + 6, POT.w + 6, 3);
  ctx.fillStyle = lin(ctx, POT.x - 4, 0, POT.x + POT.w + 4, 0, [[0, '#6a6e76'], [0.25, '#d8dce2'], [0.5, '#f4f6f8'], [0.75, '#b8bcc4'], [1, '#62666e']]); ctx.fillRect(POT.x - 4, POT.y + 9, POT.w + 8, 31);
  ctx.fillStyle = lin(ctx, 0, POT.y + 9, 0, POT.y + 40, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]); ctx.fillRect(POT.x - 4, POT.y + 9, POT.w + 8, 31);
  if (s.temp > 92) for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ell(ctx, POT.x + ((frame * 5 + i * 37) % POT.w), POT.y + 9 + (frame + i) % 3, 2, 1.3); ctx.fill(); }
}

function render() {
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.imageSmoothingEnabled = false;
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
  if (REAL()) {
    ctx.drawImage(bgShopReal, 0, 0, 640, H);
    stallReal(ctx, STALL_X, STALL_Y, 1, 'back');
    const op = OJI_POSE[s.ojiPose] || OJI_POSE.idle;
    drawPerson('oji', 70, GROUND, 150, 1, { arm: op[0], expr: op[1] });
    renderPot();
    stallReal(ctx, STALL_X, STALL_Y, 1, 'front');
    if (run) drawStallMods(STALL_X, STALL_Y, 1, false);
    renderFire();
    drawShopPeopleReal();
  } else {
  ctx.drawImage(bgShop, 0, 0); if (W > 520) ctx.drawImage(bgShop, 520, 0);
  drawImg(SPR.stallBig.back, STALL_X, STALL_Y);
  drawImg(SPR['ojiShop_' + s.ojiPose], 26, 46);
  renderPot();
  drawImg(SPR.stallBig.front, STALL_X, STALL_Y);
  if (run) drawStallMods(STALL_X, STALL_Y, 1, false);
  renderFire();
  }
  if (phase === 'shop' || phase === 'invasion' || phase === 'title') {
    if (!REAL()) {
    seatXs().forEach((x) => drawImg(SPR.stool, x + 30, GROUND - 26));
    for (const c of s.seats) {
      if (!c) continue;
      if (c.state === 'sit') drawImg(SPR['p_' + c.id + '_sit'], c.x, GROUND - 117);
      else drawImg(SPR['p_' + c.id + '_' + (Math.floor(c.t / 8) % 2)], c.x, GROUND - 134, c.state === 'leave');
    }
    if (s.event) { const e = s.event; drawImg(SPR['p_' + e.def.who + '_' + (e.state === 'talk' ? 0 : Math.floor(e.t / 8) % 2)], e.x, GROUND - 134, e.state === 'leave'); }
    }
    for (const c of s.seats) if (c && c.state === 'sit' && c.order) renderOrder(c);
    renderChat();
  }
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
  if (phase === 'emergency' && emergency) {
    // 遠くに怪獣の影
    const a = Math.min(1, emergency.t / 120);
    ctx.globalAlpha = a * 0.8;
    ctx.fillStyle = '#200010'; ctx.beginPath(); ctx.ellipse(W - 70, 70, 50, 60, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(W - 120, 20, 20, 40); ctx.globalAlpha = 1;
  }
}

function renderPot() {
  const s = shop, sw = POT.w / POT.slots;
  if (REAL()) drawPotReal(); else {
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
  }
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
  const s = shop, fx = STALL_X + 132, fy = STALL_Y + 140, fh = 22;
  const hgt = Math.round(fh * Math.min(1, s.temp / 100));
  if (REAL()) fireReal(ctx, fx, fy, 72, fh, s.temp, s.heat); else
  for (let i = 0; i < 9; i++) {
    const h = Math.max(2, hgt - Math.abs(4 - i) * 2 + ((frame + i * 3) % 6 < 3 ? 2 : 0));
    ctx.fillStyle = s.heat === 0 ? P.d : P.o; ctx.fillRect(fx + 4 + i * 7, fy + fh - h, 6, h);
    if (s.heat > 0) { ctx.fillStyle = P.y; ctx.fillRect(fx + 6 + i * 7, fy + fh - Math.max(1, h - 5), 2, Math.max(1, h - 5)); }
  }
  if (phase !== 'shop') return;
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
    ctx.globalAlpha = o.got ? 0.25 : 1; if (REAL()) ingReal(ctx, o.type, 80, cx, by + 21, 0.95); else drawImg(spr, cx - spr.w / 2, by + 13 - spr.h / 2); ctx.globalAlpha = 1;
    if (o.cond) text(o.cond === 'hot' ? '熱々' : 'よく煮え', cx, by + 26, 7, o.cond === 'hot' ? 'r' : 'b', 'center', false);
    if (o.got) text('✓', cx, by + 12, 12, 'g', 'center', false);
  });
  ctx.fillStyle = P.E; ctx.fillRect(bx + 3, by + bh - 4, bw - 6, 2);
  ctx.fillStyle = c.patience > 0.35 ? P.g : P.r; ctx.fillRect(bx + 3, by + bh - 4, Math.round((bw - 6) * Math.max(0, c.patience)), 2);
}

function renderStreet() {
  const cam = Math.round(st.camX), bx = -(((cam % 640) + 640) % 640);
  if (REAL()) { ctx.drawImage(bgStreetReal, bx, 0, 640, H); ctx.drawImage(bgStreetReal, bx + 640, 0, 640, H); }
  else { ctx.drawImage(bgStreet, bx, 0); ctx.drawImage(bgStreet, bx + 640, 0); }
  if (!st.p.ps.cart) { // 置いてきた屋台
    const sm = SPR.stallSmall;
    if (REAL()) { stallReal(ctx, 30 - cam, LANE_TOP - sm.h + 4, 0.5, 'back'); stallReal(ctx, 30 - cam, LANE_TOP - sm.h + 4, 0.5, 'front'); }
    else { drawImg(sm.back, 30 - cam, LANE_TOP - sm.h + 4); drawImg(sm.front, 30 - cam, LANE_TOP - sm.h + 4); }
    drawStallMods(30 - cam, LANE_TOP - sm.h + 4, 0.5, false);
  }
  const shadow = (x, y, w) => { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(Math.round(x - w / 2 - cam), Math.round(y - 2), w, 4); ctx.fillRect(Math.round(x - w / 2 + 2 - cam), Math.round(y - 3), w - 4, 6); };
  // 怪獣の攻撃予告
  const k = st.kaiju;
  if (k && k.cur && k.hp > 0) {
    const a = k.cur;
    ctx.fillStyle = frame % 6 < 3 ? 'rgba(255,0,0,.35)' : 'rgba(255,255,0,.25)';
    if (a.id === 'beam' && a.t < 50) ctx.fillRect(0, Math.round(a.ty - 12 - 40), Math.round(k.x - cam - 40), 24);
    if (a.id === 'beam' && a.t >= 50) { ctx.fillStyle = 'rgba(255,255,200,.9)'; ctx.fillRect(0, Math.round(a.ty - 8 - 40), Math.round(k.x - cam - 40), 16); }
    if (a.id === 'claw' && a.t < 28) ctx.fillRect(Math.round(k.x - 120 - cam), Math.round(k.y - 18), 120, 36);
    if (a.id === 'slam' && a.t < 48) { ctx.beginPath(); ctx.ellipse(Math.round(a.tx - cam), Math.round(a.ty), 30, 15, 0, 0, Math.PI * 2); ctx.fill(); }
    if (a.id === 'quake' && a.t < 45) ctx.fillRect(0, LANE_TOP - 4, W, 4);
  }
  drawWeaponFx();
  for (const d of st.drops) { const s = SPR['mat_' + d.id]; drawImg(s, d.x - 6 - cam, d.y - 14 - Math.abs(Math.sin(d.t / 10)) * 4); }
  const list = [{ y: st.p.y, draw: drawPlayer }];
  for (const e of st.enemies) list.push({ y: e.y, draw: () => drawEnemy(e) });
  for (const s of st.shots) list.push({ y: s.y, draw: () => drawShot(s) });
  for (const h of st.hazards) list.push({ y: h.y, draw: () => { ctx.fillStyle = P.o; ctx.fillRect(Math.round(h.x - 6 - cam), Math.round(h.y - 30), 12, 10); ctx.fillStyle = P.y; ctx.fillRect(Math.round(h.x - 3 - cam), Math.round(h.y - 28), 6, 6); } });
  if (k && !(k.dead && frame % 4 < 2)) list.push({ y: k.y, draw: () => { if (k.flash && frame % 2) return; drawImg(kaijuSpr, k.x - 65 - cam, k.y - 120 + (k.cur && k.cur.id === 'quake' && k.cur.t < 45 ? -Math.min(20, k.cur.t) : 0)); } });
  list.sort((a, b) => a.y - b.y);
  shadow(st.p.x, st.p.y, st.p.ps.cart ? 90 : 22);
  for (const e of st.enemies) if (e.state !== 'dead') shadow(e.x, e.y, 22);
  if (k) shadow(k.x, k.y, 90);
  for (const it of list) it.draw();
  for (const q of particles) { ctx.fillStyle = P[q.col]; ctx.fillRect(Math.round(q.x - cam), Math.round(q.y), 3, 3); }
  // 助けに来た人
  st.helpers.forEach((h, i) => {
    const who = HELP_EVENTS.find((e) => e.id === h.id).who;
    const spr = SPR['p_' + who + '_0'];
    ctx.drawImage(spr.flip, 8 + i * 30, 60, Math.round(spr.w / 2), Math.round(spr.h / 2));
    if (h.fx > 0 && h.tx !== undefined) {
      ctx.fillStyle = h.power === 'beam' ? 'rgba(255,120,220,.85)' : h.power === 'cards' ? P.w : P.o;
      if (h.power === 'beam') ctx.fillRect(30 + i * 30, Math.round(h.ty - 60), Math.round(h.tx - cam - 30), 8);
      else for (let j = 0; j < 5; j++) ctx.fillRect(Math.round(h.tx - cam + rand(-30, 30)), Math.round(h.ty - rand(20, 80)), 5, 5);
    }
  });
  for (const f of floaters) text(f.text, Math.round(f.x), Math.round(f.y), 10, f.col);
  if (st.goT > 0 && frame % 40 < 26) text('GO →', W - 60, 70, 18, 'y');
}
const REAL_ARM = { stand: 'down', walk0: 'down', walk1: 'down', throw1: 'throw1', throw2: 'throw2', fin: 'both', hurt: 'flail', jump: 'up' };
function drawPlayer() {
  const p = st.p, cam = st.camX;
  if (p.inv > 0 && frame % 4 < 2 && p.dashT === 0) return;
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
    if (REAL()) {
      stallReal(ctx, sx, sy, 0.5, 'back');
      drawPerson('oji', p.x - cam + (flip ? 10 : -10), sy + 88, 64, p.face, { arm: REAL_ARM[p.pose] || 'counter' });
      stallReal(ctx, sx, sy, 0.5, 'front');
    } else {
    drawImg(sm.back, sx, sy, flip);
    drawImg(SPR['oji_' + (p.pose === 'fin' ? 'fin' : p.pose.startsWith('throw') ? p.pose : 'stand')], p.x - 16 - cam + (flip ? 14 : -14), sy + 22, flip);
    drawImg(sm.front, sx, sy, flip);
    }
    drawStallMods(sx, sy, 0.5, flip);
    if (p.dashT > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(Math.round(sx + (flip ? 150 : -20) + i * 6 * -p.face), Math.round(sy + 30 + i * 12), 18, 3); }
    if (p.pose === 'fin' && !p.ps.missile && !fly) ctx.drawImage(SPR.bigChikuwa.img, Math.round(p.x - 20 - cam), Math.round(sy - 14));
    return;
  }
  if (REAL()) {
    const walk = p.pose === 'walk0' ? Math.sin(p.walkT / 5) : p.pose === 'walk1' ? Math.sin(p.walkT / 5) : 0;
    drawPerson('oji', p.x - cam, p.y - p.z, 62, p.face, { arm: REAL_ARM[p.pose] || 'down', walk, expr: p.pose === 'hurt' ? 'shout' : p.atkT > 0 ? 'angry' : 'normal' });
  } else drawImg(SPR['oji_' + p.pose], p.x - 16 - cam, p.y - 58 - p.z, p.face < 0);
  if (p.pose === 'fin' && !p.ps.missile) ctx.drawImage(SPR.bigChikuwa.img, Math.round(p.x - 20 - cam), Math.round(p.y - 76 - p.z));
}
function drawEnemy(e) {
  if (e.flash && frame % 2) return;
  if (e.state === 'dead' && frame % 4 < 2) return;
  let pose = 'walk' + (Math.floor(e.t / 10) % 2);
  if (e.state === 'windup') pose = 'windup'; else if (e.state === 'punch') pose = 'punch'; else if (e.state === 'hurt') pose = 'hurt'; else if (e.state === 'down' || e.state === 'dead') pose = 'down';
  const spr = SPR[(e.big ? 'boss_' : 'al_') + pose];
  if (REAL()) alienReal(ctx, e.x - st.camX, e.y, e.face, pose, e.t, e.big);
  else drawImg(spr, e.x - spr.w / 2 - st.camX, e.y - spr.h, e.face > 0);
  if (e.big && e.state !== 'dead') { ctx.fillStyle = P.d; ctx.fillRect(Math.round(e.x - 20 - st.camX), Math.round(e.y - spr.h - 8), 40, 4); ctx.fillStyle = P.p; ctx.fillRect(Math.round(e.x - 20 - st.camX), Math.round(e.y - spr.h - 8), Math.round(40 * Math.max(0, e.hp) / e.maxHp), 4); }
}
function drawShot(s) {
  if (s.delay > 0) return;
  const x = Math.round(s.x - st.camX), y = Math.round(s.y - s.z);
  if (s.kind === 'daikon') { drawIngShot('daikon', x, y, 1.1, s.rot); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, Math.round(s.y - 1), 12, 2); return; }
  if (s.kind === 'konnyaku') { drawIngShot('konnyaku', x, y, 1.0, frame * 0.2); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, Math.round(s.y - 1), 12, 2); return; }
  if (s.kind === 'egg' || s.kind === 'meteor') {
    const sc = s.kind === 'meteor' ? 3 : 1.1;
    if (s.kind === 'meteor') { ctx.fillStyle = 'rgba(255,120,40,.35)'; ell(ctx, x, y - 10, 22, 30); ctx.fill(); ctx.fillStyle = 'rgba(255,0,0,.3)'; ell(ctx, x, Math.round(s.y), s.r, s.r / 2); ctx.fill(); }
    drawIngShot('tamago', x, y, sc, frame * 0.15); ctx.fillStyle = 'rgba(0,0,0,.22)'; ell(ctx, x, Math.round(s.y), 6 * sc, 2 * sc); ctx.fill(); return;
  }
  if (s.kind === 'big') { ctx.save(); ctx.translate(x, y); ctx.rotate(s.rot); ctx.drawImage(SPR.bigChikuwa.img, -20, -8); ctx.restore(); }
  else if (s.kind === 'missile') { ctx.fillStyle = P.E; ctx.fillRect(x - 8, y - 3, 16, 6); ctx.fillStyle = P.r; ctx.fillRect(x + (s.vx > 0 ? 6 : -10), y - 3, 4, 6); ctx.fillStyle = P.o; ctx.fillRect(x + (s.vx > 0 ? -12 : 8), y - 2, 4, 4); }
  else drawImg(SPR.chikuwa, x - 7, y - 3, s.vx < 0);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, Math.round(s.y - 1), 12, 2);
}

function fmtTime(ms) { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); }
function renderHUD() {
  if (!run || phase === 'title') return;
  // 着陸までの残り時間
  const left = run.T - elapsed();
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W / 2 - 52, 3, 104, 15);
  text('着陸まで ' + fmtTime(left), W / 2, 11, 9, run.kaijuStarted && !run.kaijuDead ? 'r' : 'w', 'center', false);
  if (phase === 'shop' || phase === 'invasion' || phase === 'base') {
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(41, 4, 70, 15); drawNum('¥' + run.money, 44, 6, 'y');
  }
  if (phase === 'street' && st) {
    const p = st.p;
    if (st.space) { for (let i = 0; i < p.maxHp; i++) ctx.drawImage(i < p.hp ? SPR.heart.img : SPR.heartEmpty.img, 42 + i * 11, 21); text('Lv' + run.lv + '　素材 ' + Object.values(run.mats).reduce((a, b) => a + b, 0) + '　¥' + run.money, 44, 40, 9, 'y', 'left'); if (st.combo >= 2) text(st.combo + ' HIT', W - 50, 30, 14, 'y'); const wid2 = WEAPON_IDS[p.weapon || 0]; text('具：' + INGR_NAME[wid2], W - 70, 54, 9, 'w', 'center'); if (st.finText > 0) text((p.ps.missile && wid2 === 'chikuwa') ? 'おでんミサイル発射！' : COMBO_NAMES[wid2][2] + '！', W / 2, 52, 15, 'o'); return; }
    for (let i = 0; i < p.maxHp; i++) ctx.drawImage(i < p.hp ? SPR.heart.img : SPR.heartEmpty.img, 42 + i * 11, 21);
    const nm = Object.values(run.mats).reduce((a, b) => a + b, 0);
    text('Lv' + run.lv + '　素材 ' + nm + '　¥' + run.money, 44, 40, 9, 'y', 'left');
    if (st.combo >= 2) text(st.combo + ' HIT', W - 50, 30, 14, 'y');
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i < p.step ? P.y : 'rgba(255,255,255,.25)'; ctx.fillRect(W - 76 + i * 14, 42, 10, 4); }
    const wid = WEAPON_IDS[p.weapon || 0];
    text('具：' + INGR_NAME[wid], W - 70, 54, 9, 'w', 'center');
    if (st.finText > 0) text((p.ps.missile && wid === 'chikuwa') ? 'おでんミサイル発射！' : COMBO_NAMES[wid][2] + '！', W / 2, 52, 15, 'o');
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
  particles = []; floaters = []; frame = 0; shake = 0; invasion = null; st = null; emergency = null;
  resetShop(); setPhase('shop'); state = 'play'; showScreen(null);
  openDialog('おじさん', ['この屋台は、親父から継いで三十年になる。', '派手さはねえが、うちのダシは日本一だと思ってる。', '……さて。今日ものれんを出すか。'], null, () => showToast('いらっしゃい！お昼の営業開始', 1600));
}
function toTitle() { closeDialog(); closePanels(); run = null; st = null; resetShop(); setPhase('title'); state = 'title'; $('emergency').style.display = 'none'; showScreen('titleScreen'); }
function pauseGame() { state = 'pause'; showScreen('pauseScreen'); resetInputs(); }
function resumeGame() { unlockAudio(); state = 'play'; showScreen(null); last = performance.now(); acc = 0; }
function endGame(win, reason) {
  if (state === 'end') return;
  state = 'end'; resetInputs(); closeDialog(); closePanels(); $('emergency').style.display = 'none';
  const lv = run.built.length ? run.built.map((id) => BLUEPRINTS.find((b) => b.id === id).name).join('・') : 'なし';
  const helped = run.helped.length ? run.helped.map((h) => PEOPLE[HELP_EVENTS.find((e) => e.id === h).who].name).join('、') : 'なし';
  $('endTitle').textContent = win ? '怪獣撃退！無事に着陸！' : (reason || '閉店…');
  $('endText').innerHTML = '売上 ¥' + run.money + '　戦った回数 ' + run.stages + '<br>屋台の進化：' + lv + '<br>助けた人：' + helped + '<br>残り時間 ' + fmtTime(run.T - elapsed());
  setTimeout(() => showScreen('endScreen'), 300);
}
function resetInputs() { for (const k in input) input[k] = false; for (const b of document.querySelectorAll('.btn')) b.classList.remove('on'); }

function update() {
  frame++;
  // 怪獣の出現と時間切れのチェック（どの場面でも）
  if (run && !run.kaijuStarted && elapsed() >= run.kaijuAt && phase !== 'invasion' && !dialog) triggerEmergency();
  if (run && elapsed() >= run.T && !run.kaijuDead) { endGame(false, '時間切れ…怪獣が空港に上陸してしまった'); return; }
  if (phase === 'shop') shopUpdate();
  else if (phase === 'invasion') { if (invasion) invasionUpdate(); }
  else if (phase === 'street') { if (!dialog) streetUpdate(); }
  else if (phase === 'emergency') { if (emergency) emergencyUpdate(); }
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
  if (phase === 'title') { frame++; if (!shop) resetShop(); shop.temp = 70; }
  render();
  fpsCount++; fpsTime += dt; if (fpsTime >= 1000) { fps = fpsCount; fpsCount = 0; fpsTime = 0; }
  renderDebug();
  requestAnimationFrame(loop);
}
function fit() {
  const sw = window.innerWidth, sh = window.innerHeight;
  const newW = Math.max(360, Math.min(480, Math.round(H * sw / sh)));
  if (newW !== W || cv.width !== W * RS) { W = newW; cv.width = W * RS; cv.height = H * RS; ctx.imageSmoothingEnabled = false; }
  const scale = Math.min(sw / W, sh / H);
  cv.style.width = Math.floor(W * scale) + 'px'; cv.style.height = Math.floor(H * scale) + 'px';
}
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pauseGame(); });
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 200));

function init() {
  try { const a = localStorage.getItem('oden_art'); if (a) artMode = a; } catch (e) {}
  RS = REAL() ? 3 : 1;
  buildSprites(); buildBackgrounds(); makeRealBackgrounds(); setupInput(); fit(); resetShop();
  const artBtn = $('artBtn');
  const showArt = () => (artBtn.textContent = '絵柄：' + (REAL() ? 'リアル（試作）' : 'ドット絵'));
  showArt();
  artBtn.onclick = () => {
    artMode = REAL() ? 'dot' : 'real'; RS = REAL() ? 3 : 1;
    try { localStorage.setItem('oden_art', artMode); } catch (e) {}
    makeRealBackgrounds(); fit(); showArt();
  };
  $('versionLabel').textContent = 'バージョン ' + VERSION;
  $('startBtn').onclick = startGame;
  for (const b of document.querySelectorAll('.preset')) b.onclick = () => { $('tMin').value = b.dataset.m; };
  $('resumeBtn').onclick = resumeGame;
  $('restartBtn').onclick = toTitle;
  $('againBtn').onclick = toTitle;
  $('skipBtn').onclick = () => { if (run) { run.skew += 60000; showToast('時間を1分進めた', 900); } resumeGame(); };
  $('debugBtn').onclick = () => { debugOn = !debugOn; $('debugBtn').textContent = '入力表示：' + (debugOn ? 'オン' : 'オフ'); $('inputDebug').style.display = debugOn ? 'block' : 'none'; };
  $('answerBtn').onclick = () => {
    debugAnswers = !debugAnswers; $('answerBtn').textContent = '（デバッグ）合成の答え：' + (debugAnswers ? 'オン' : 'オフ');
    if ($('synthPanel').classList.contains('show')) renderMatList();
    if ($('rumorPanel').classList.contains('show')) openRumors();
  };
  $('toMerchant').onclick = openMerchant; $('merchBack').onclick = openBaseMenu;
  $('evolveBtn').onclick = () => {
    if (!run) return;
    const bp = nextBlueprint();
    if (!bp) { showToast('これ以上進化できない', 1000); return; }
    run.built.push(bp.id); showToast('（デバッグ）「' + bp.name + '」を付けた', 1400);
    if (phase === 'base') openBaseMenu();
  };
  $('toSynth').onclick = openSynth; $('toRumor').onclick = openRumors;
  $('toSortie').onclick = () => { $('fade').style.opacity = 1; setTimeout(() => { startStage(false); $('fade').style.opacity = 0; }, 400); };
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
