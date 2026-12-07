'use strict';
// =====================================================================
// 人物のドット絵（試作その14でゼロから描き直し）
// ・体は骨組み（腰・ひざ・肩・ひじ）の角度から描く。座る・歩く・投げるが自然な関節の曲がり方になる
// ・頭は手描きのドット（横顔・後ろ姿・正面）を重ねる
// ・等身は約5.5〜6頭身。光は正面の上から当たる。外側の輪郭は隣の色を暗くした色で囲む
// できあがりは game.js の makeSprite と同じ形 { img, flip, w, h }（右向きが基本）
// =====================================================================
const CHARA = (() => {
  // ---------- 色 ----------
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  // 影は少し青紫に寄せる（のっぺりしない）
  const ramp = (m) => ({ hi: mix(m, '#fff4dc', 0.28), m, sh: mix(m, '#2e2040', 0.3), dk: mix(m, '#1e1428', 0.55), o: mix(m, '#120a14', 0.74) });
  const SKIN = {
    light: { hi: '#fde3cc', m: '#f3c6a2', sh: '#dc9c7c', dk: '#b06c54', o: '#5a2e24' },
    tan:   { hi: '#f8cfa8', m: '#e5aa80', sh: '#c4815e', dk: '#8e5038', o: '#4a2418' },
    old:   { hi: '#f4d6bc', m: '#e2b494', sh: '#c08a6e', dk: '#8c5a46', o: '#4a2a22' },
    red:   { hi: '#fcc8b4', m: '#f0a088', sh: '#d07060', dk: '#a04840', o: '#56201c' },
  };
  const LIGHT = { x: 0.5, y: -0.866 }; // 正面の上から

  // ---------- 描き込み用のバッファ ----------
  function buf(w, h) { return { w, h, c: new Array(w * h).fill(null), o: new Array(w * h).fill(null) }; }
  function put(B, x, y, c, o) { if (x < 0 || y < 0 || x >= B.w || y >= B.h) return; B.c[y * B.w + x] = c; B.o[y * B.w + x] = o; }
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // 形（点の集まり）を塗る。contour なら、すでに描いてある部分との境目に暗い線を入れる
  function paint(B, pts, R, opt) {
    opt = opt || {};
    const keys = new Set(pts.map((p) => p.y * B.w + p.x));
    if (opt.contour) {
      for (const p of pts) for (const [dx, dy] of N4) {
        const x = p.x + dx, y = p.y + dy; if (x < 0 || y < 0 || x >= B.w || y >= B.h) continue;
        const k = y * B.w + x; if (!keys.has(k) && B.c[k]) B.c[k] = opt.line || R.dk;
      }
    }
    for (const p of pts) {
      let col = R.m;
      if (opt.flat) col = opt.flat;
      else if (p.n < -0.32) col = opt.back ? R.dk : R.sh;
      else if (p.n > 0.62 && !opt.back) col = R.hi;
      else if (opt.back) col = R.sh;
      if (opt.fn) col = opt.fn(p, col) || col;
      put(B, p.x, p.y, col, R.o);
    }
  }
  // 太さが変わる棒（腕・脚）
  function capsule(ax, ay, bx, by, ra, rb) {
    const pts = [], r = Math.max(ra, rb) + 1;
    const x0 = Math.floor(Math.min(ax, bx) - r), x1 = Math.ceil(Math.max(ax, bx) + r), y0 = Math.floor(Math.min(ay, by) - r), y1 = Math.ceil(Math.max(ay, by) + r);
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-6;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const cx = x + 0.5, cy = y + 0.5;
      const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / L2));
      const qx = ax + dx * t, qy = ay + dy * t, rr = ra + (rb - ra) * t, d = Math.hypot(cx - qx, cy - qy);
      if (d <= rr) pts.push({ x, y, n: ((cx - qx) * LIGHT.x + (cy - qy) * LIGHT.y) / Math.max(rr, 0.8), t });
    }
    return pts;
  }
  function inPoly(x, y, P) {
    let ins = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i], [xj, yj] = P[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(P, nfn) {
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), pts = [];
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      if (inPoly(x + 0.5, y + 0.5, P)) pts.push({ x, y, n: nfn ? nfn(x + 0.5, y + 0.5) : 0 });
    }
    return pts;
  }
  function ellipse(cx, cy, rx, ry) {
    const pts = [];
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      if (u * u + v * v <= 1) pts.push({ x, y, n: u * LIGHT.x + v * LIGHT.y });
    }
    return pts;
  }
  // 手描きのドット（文字の地図）を置く。pal[文字] = [色, 輪郭色]
  function stamp(B, map, x0, y0, pal, flip) {
    const w = Math.max(...map.map((r) => r.length));
    map.forEach((row, y) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.' || ch === ' ') continue; const e = pal[ch]; if (!e) continue; put(B, Math.round(x0 + (flip ? w - 1 - i : i)), Math.round(y0 + y), e[0], e[1]); } });
  }
  // 最後に外側の輪郭をつけて画像にする
  function finish(B, outline) {
    const c = document.createElement('canvas'); c.width = B.w; c.height = B.h;
    const g = c.getContext('2d');
    const col = B.c.slice();
    if (outline !== false) {
      for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
        const k = y * B.w + x; if (B.c[k]) continue;
        let oc = null;
        for (const [dx, dy] of N4) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= B.w || yy >= B.h) continue; const kk = yy * B.w + xx; if (B.c[kk] && B.o[kk]) { oc = B.o[kk]; if (dy === -1) break; } }
        if (oc) col[k] = oc;
      }
    }
    for (let i = 0; i < col.length; i++) if (col[i]) { g.fillStyle = col[i]; g.fillRect(i % B.w, Math.floor(i / B.w), 1, 1); }
    const f = document.createElement('canvas'); f.width = B.w; f.height = B.h;
    const fg = f.getContext('2d'); fg.translate(B.w, 0); fg.scale(-1, 1); fg.drawImage(c, 0, 0);
    return { img: c, flip: f, w: B.w, h: B.h };
  }
  const rad = (d) => (d * Math.PI) / 180;
  const dir = (d) => [Math.sin(rad(d)), Math.cos(rad(d))]; // 0度＝真下、プラス＝前（右）

  // =====================================================================
  // 頭（手描き）。横顔は右向き。文字：S肌 s肌の影 d肌の濃い影 L肌の明るい所 E目 B眉 M口 O口(開) C頬
  //                          H髪 h髪の影 i髪のつや  ＋ 小物の文字は各キャラで決める
  // ax, ay は首のつけ根（地図の上の座標）
  // =====================================================================
  const FACE_SIDE = {
    ax: 5, ay: 12,
    map: [
      '...SSSSS....',
      '.SSSSSSSSS..',
      'SSSSSSSSSSS.',
      'SSSSSSSSSSL.',
      'SSSSSSSSSSS.',
      'SSSSSSSSBBS.',
      'SSSSsdSSSES.',
      'SSSSsdsSSSSS',
      '.SSSSsSSSSs.',
      '.SSSSSSSSMs.',
      '..sSSSSSSSs.',
      '....ssSSs...',
    ],
  };
  // 表情の差し替え（横顔）。[x, y, 文字]
  const EXPR_SIDE = {
    normal: [],
    shout: [[9, 9, 'O'], [8, 9, 'O'], [9, 10, 'O'], [10, 9, 's'], [9, 5, 'B'], [8, 4, 'B'], [10, 5, 'S']],
    angry: [[9, 5, 'B'], [8, 4, 'B'], [10, 5, 'S'], [9, 9, 'M'], [8, 9, 'M']],
    happy: [[9, 6, 'S'], [9, 5, 'E'], [8, 6, 'E'], [10, 6, 'E'], [9, 9, 'O'], [10, 9, 's']],
    hurt: [[9, 6, 'E'], [8, 5, 'E'], [8, 7, 'E'], [9, 9, 'O']],
    closed: [[9, 6, 'S'], [8, 6, 'E'], [9, 6, 'E']],
    smirk: [[9, 9, 'M'], [10, 8, 'M']],
  };
  const HAIR_SIDE = {
    short: [
      '...iiHHH....',
      '.HHiiHHHHH..',
      'HHHHHHHHHHH.',
      'HHHHHHHHHH..',
      'hHHHHHHHh...',
      'hHHHHHh.....',
      'hHHH........',
      'hhHh........',
      '.hh.........',
    ],
    spiky: [
      '..i.iHH.H...',
      '.HiiHHHHHH..',
      'HHHHHHHHHHHH',
      'HHHHHHHHHHH.',
      'hHHHHHHHh...',
      'hHHHHHh.....',
      'hHHH........',
      'hhHh........',
      '.hh.........',
    ],
    long: [
      '...iiHHH....',
      '.HHiiHHHHH..',
      'HHHHHHHHHHH.',
      'HHHHHHHHHHH.',
      'HHHHHHHHHH..',
      'HHHHHHh.....',
      'HHHHh.......',
      'HHHHh.......',
      'HHHHh.......',
      'HHHHh.......',
      'hHHHh.......',
      'hHHHh.......',
      'hHHHh.......',
      'hHHh........',
      'hHHh........',
      '.hh.........',
    ],
    perm: [
      '..HiHiHH....',
      '.HiHHiHHHH..',
      'HHHHHHHHHHH.',
      'HHiHHHiHHHHH',
      'HHHHHHHHHH..',
      'HHHHHHHh....',
      'HHHHHh......',
      'hHHHh.......',
      'hHhHh.......',
      '.hhh........',
    ],
    bald: [
      '...LLLL.....',
      '.LLSSSSS....',
      'LSSSSSSSS...',
      '............',
      '............',
      '.hh.........',
      'hHH.........',
      'hHh.........',
      '.h..........',
    ],
    cap: [ // 野球帽（つば前）
      '..CCCCCC....',
      '.CccCCCCCC..',
      'CCCCCCCCCCCC',
      'cccccccCCCCC',
      'hHH.........',
      'hHHH........',
      'hHH.........',
      'hhH.........',
      '.h..........',
    ],
    hood: [ // フード
      '..CCCCCCC...',
      '.CccCCCCCC..',
      'CCCCCCCCCCC.',
      'CCCCCCCc....',
      'CCCCCCc.....',
      'CCCCCc......',
      'CCCCc.......',
      'CCCCc.......',
      'CCCCc.......',
      'cCCCc.......',
      'cCCCc.......',
      '.ccc........',
    ],
    oji: [ // 白髪まじりの短髪＋ねじりはちまき（後ろで結ぶ）
      '...iiHHH....',
      '.HHiHHHHHH..',
      'HHHHHHHHHHH.',
      'TTTTTTTTTTT.',
      'tTTTTTTTTTT.',
      'hHHHHHh.....',
      'hHHH........',
      'hhH.........',
    ],
  };
  // 頭のうしろに出る物（はちまきの結び目など）。x はマイナスもあり
  const HAIR_SIDE_EXTRA = {
    oji: [[-1, 3, 'T'], [-2, 3, 'T'], [-3, 2, 'T'], [-3, 4, 't'], [-2, 5, 't'], [-1, 4, 't']],
    long: [],
  };
  // 顔の小物（横顔）
  const ACC_SIDE = {
    glasses: [[7, 6, 'G'], [8, 6, 'G'], [9, 5, 'G'], [10, 5, 'G'], [10, 6, 'G'], [8, 7, 'G'], [9, 7, 'G'], [10, 7, 'G'], [6, 5, 'G'], [5, 5, 'G']],
    sunglasses: [[8, 6, 'K'], [9, 6, 'K'], [10, 6, 'K'], [8, 5, 'G'], [9, 5, 'G'], [10, 5, 'G'], [7, 5, 'G'], [6, 5, 'G'], [5, 5, 'G']],
    shades_up: [[6, 1, 'K'], [7, 1, 'K'], [8, 1, 'K'], [9, 1, 'K'], [5, 2, 'G']],
    beard: [[6, 9, 'W'], [7, 9, 'W'], [8, 10, 'W'], [7, 10, 'W'], [6, 10, 'W'], [9, 10, 'W'], [5, 9, 'W'], [10, 10, 'w'], [8, 11, 'W'], [7, 11, 'W'], [6, 11, 'w']],
    mustache: [[8, 8, 'H'], [9, 8, 'H'], [10, 8, 'H'], [7, 8, 'h'], [10, 9, 'h']],
    flush: [[8, 7, 'C'], [7, 7, 'C'], [11, 7, 'C']],
    mask: [[8, 8, 'W'], [9, 8, 'W'], [10, 8, 'W'], [11, 8, 'W'], [7, 8, 'W'], [7, 9, 'W'], [8, 9, 'W'], [9, 9, 'W'], [10, 9, 'W'], [8, 10, 'W'], [9, 10, 'W'], [10, 10, 'w'], [6, 7, 'w'], [5, 7, 'w']],
    lipstick: [[9, 9, 'R']],
    earring: [[5, 9, 'Y']],
    lash: [[10, 5, 'E']],
  };

  // 後ろ姿の頭（左右対称）
  const HEAD_BACK = {
    ax: 5, ay: 12,
    map: [
      '...SSSSS...',
      '.SSSSSSSSS.',
      'SSSSSSSSSSS',
      'SSSSSSSSSSS',
      'SSSSSSSSSSS',
      'SSSSSSSSSSS',
      'dSSSSSSSSSd',
      'dSSSSSSSSSd',
      '.SSSSSSSSS.',
      '.SSSSSSSSS.',
      '..sSSSSSs..',
      '...sSSSs...',
    ],
  };
  const HAIR_BACK = {
    short: ['...iiHHH...', '.HiiHHHHHH.', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', '.HHHHHHHHH.', '.HHHHHHHHH.', '.hHHHHHHHh.', '..hhhhhhh..'],
    spiky: ['.i.iHH.H.H.', '.HiiHHHHHH.', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', '.HHHHHHHHH.', '.HHHHHHHHH.', '.hHHHHHHHh.', '..hhhhhhh..'],
    long: ['...iiHHH...', '.HiiHHHHHH.', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', '.HHHHHHHHH.', '.HHHHHHHHH.', '.HHHHHHHHH.', '.hHHHHHHHh.', '..hHHHHHh..', '..h.hhh.h..'],
    perm: ['..HiHiHH...', '.HiHHiHHHH.', 'HHHHHHHHHHH', 'HHiHHHHiHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', 'HHHHHHHHHHH', '.HHHHHHHHH.', '.hHHHHHHHh.', '..hhhhhhh..'],
    bald: ['...LLLL....', '.LLSSSSSS..', '...........', '...........', '...........', '.h.......h.', 'hHH.....HHh', 'hHHHHHHHHHh', '.hHHHHHHHh.', '..hhhhhhh..'],
    cap: ['..CCCCCC...', '.CccCCCCCC.', 'CCCCCCCCCCC', 'CCCCCCCCCCC', 'ccccWWWcccc', 'HHHHHHHHHHH', '.HHHHHHHHH.', '.HHHHHHHHH.', '.hHHHHHHHh.', '..hhhhhhh..'],
    hood: ['..CCCCCCC..', '.CccCCCCCC.', 'CCCCCCCCCCC', 'CCCCCCCCCCC', 'CCCCCCCCCCC', 'CCCCCCCCCCC', 'CCCCCCCCCCC', 'CCCCCCCCCCC', 'CCCCCCCCCCC', 'cCCCCCCCCCc', 'cCCCCCCCCCc', '.ccccccccc.'],
    oji: ['...iiHHH...', '.HiiHHHHHH.', 'HHHHHHHHHHH', 'TTTTTTTTTTT', 'tTTTTtTTTTt', 'HHHHHHHHHHH', '.HHHHHHHHH.', '.HHHHHHHHH.', '.hHHHHHHHh.', '..hhhhhhh..'],
  };
  // 正面の頭（おじさん用）
  const HEAD_FRONT = {
    ax: 5, ay: 12,
    map: [
      '...SSSSS...',
      '.SSSSSSSSS.',
      'SSSSSSSSSSS',
      'SSSSSSSSSSS',
      'SSSSSSSSSSS',
      'SSBBSSSBBSS',
      'dSSESSSESSd',
      'dSSSSLSSSSd',
      '.SSSSdSSSS.',
      '.sSSMMMSSs.',
      '..sSSSSSs..',
      '...sSSSs...',
    ],
  };
  const EXPR_FRONT = {
    normal: [],
    happy: [[3, 6, 'S'], [7, 6, 'S'], [2, 6, 'E'], [4, 6, 'E'], [3, 5, 'E'], [6, 6, 'E'], [8, 6, 'E'], [7, 5, 'E'], [3, 5, 'S'], [7, 5, 'S'], [4, 9, 'O'], [5, 9, 'O'], [6, 9, 'O'], [5, 10, 'O']],
    shout: [[4, 9, 'O'], [5, 9, 'O'], [6, 9, 'O'], [4, 10, 'O'], [5, 10, 'O'], [6, 10, 'O'], [2, 4, 'B'], [8, 4, 'B']],
    worry: [[2, 5, 'S'], [3, 5, 'B'], [4, 4, 'B'], [8, 5, 'S'], [7, 5, 'B'], [6, 4, 'B']],
  };
  const HAIR_FRONT = {
    oji: ['...iiHHH...', '.HiHHHHHHH.', 'HHHHHHHHHHH', 'TTTTTTTTTTT', 'tTTTTTTTTTt', 'h.........h', 'h.........h'],
  };
  const ACC_FRONT = { mustache: [[2, 8, 'H'], [3, 8, 'H'], [4, 8, 'H'], [6, 8, 'H'], [7, 8, 'H'], [8, 8, 'H'], [5, 8, 'h'], [2, 9, 'h'], [8, 9, 'h']] };

  // 大きい頭（拠点のおじさん・大クレーマー）。ax, ay は首のつけ根
  const BIG_FRONT_OJI = {
    ax: 8, ay: 18,
    map: [
      '.....iiHHHH......',
      '...HiiHHHHHHHH...',
      '..HHHHHHHHHHHHH..',
      '.HHHHHHHHHHHHHHH.',
      '.TTTTTTTTTTTTTTT.',
      'TTTTTTTTTTTTTTTTT',
      'tTTTTTTTtTTTTTTTt',
      '.hSSSSSSSSSSSSSh.',
      '.hSBBBSSSSSBBBSh.',
      'dSSSSSSSSSSSSSSSd',
      'dSSSEESSSSSEESSSd',
      'dSSSSSSSLSSSSSSSd',
      '.SSSSSSSLSSSSSSS.',
      '.SSSSSSdddSSSSSS.',
      '.SSHHHHHHHHHHHSS.',
      '.sSHHHHhHhHHHHSs.',
      '..sSSSSMMMSSSSs..',
      '...sSSSSSSSSSs...',
      '.....ssSSSss.....',
    ],
    happy: { 10: 'dSSESSESSSESSESSd', 9: 'dSSSEESSSSSEESSSd', 16: '..sSSSOOOOOSSSs..' },
    worry: { 8: '.hSSSBBSSSBBSSSh.', 16: '..sSSSSMMMSSSSs..' },
  };
  const BIG_SIDE_KUREMA = { // 横顔・パーマ・メガネ・口紅。右向き
    ax: 7, ay: 17,
    map: [
      '....HiHiHHH.......',
      '..HiHHiHHiHHH.....',
      '.HHHHHHHHHHHHH....',
      'HHiHHHHiHHHHHHH...',
      'HHHHHHHHHHHHHHHH..',
      'HHHHHHHHHHHSSSSS..',
      'HHHHHHHHHSSSSSSSS.',
      'HHHHHHHSSSSSSBBBS.',
      'HHHHHHsSSSGGGGGGGG',
      'hHHHHsdSSSGSSSEESG',
      'hHHHHsdsSSGGGGGGGG',
      'hHHHHSsSSSSSSSSSSS',
      '.hHHHSSSSSSSSSSSs.',
      '.hhHSSSSSSSSSSRRs.',
      '..hhsSSSSSSSSSSSs.',
      '....sSSSSSSSSSSs..',
      '......ssSSSSSs....',
    ],
    shout: { 13: '.hhHSSSSSSSSSOOOs.', 14: '..hhsSSSSSSSSOOOs.', 7: 'HHHHHHHSSSSSSBBSB' },
  };

  const BIG_HEADS = { KUREMA: BIG_SIDE_KUREMA, OJI: BIG_FRONT_OJI };
  // 魔女の帽子（横から・右向き）。頭の地図の左上からのずれ
  const HAT_SIDE = { dx: -2, dy: -7, map: [
    '..........cc...',
    '........CCc....',
    '.......CCCC....',
    '......CCCCC....',
    '.....CCCCCC....',
    '....CCCCCCCC...',
    '....YYYYYYYY...',
    'cCCCCCCCCCCCCCc',
    '.ccccccccccccc.',
  ] };
  const HAT_BACK = { dx: -2, dy: -7, map: [
    '.......cc......',
    '......CCc......',
    '......CCCC.....',
    '.....CCCCC.....',
    '.....CCCCCC....',
    '....CCCCCCC....',
    '....YYYYYYY....',
    'cCCCCCCCCCCCCCc',
    '.ccccccccccccc.',
  ] };
  HAIR_SIDE.witch = HAIR_SIDE.long;
  HAIR_BACK.witch = HAIR_BACK.long;

  // =====================================================================
  // 横から見た体（右向き）
  // pose: legN/legF = [もも, すね, つま先]（度。0＝真下、プラス＝前）、armN/armF = [上腕, 前腕]
  //       lean（上体の前傾）、up（体を持ち上げる量）、expr（表情）、head:[dx,dy]
  // =====================================================================
  function sideFigure(sp, pose, s) {
    const b = sp.body, k = s;
    const Wd = Math.round((sp.boxW || 44) * k), Hd = Math.round((sp.boxH || 66) * k);
    const B = buf(Wd, Hd);
    const gy = Hd - 0.5 - (pose.lift || 0) * k; // 足の裏
    const legN = pose.legN || [0, 0, 0], legF = pose.legF || [0, 0, 0];
    const ankH = 1.8 * k;
    const ext = (lg) => b.thigh * k * Math.cos(rad(lg[0])) + b.shin * k * Math.cos(rad(lg[1]));
    const hipY = pose.hipY !== undefined ? pose.hipY * k : gy - ankH - Math.max(ext(legN), ext(legF)) - (pose.up || 0) * k;
    const hipX = Wd / 2 + (pose.dx || 0) * k;
    const lean = (pose.lean || 0) + (sp.defLean || 0);
    const u = [Math.sin(rad(lean)), -Math.cos(rad(lean))], f = [Math.cos(rad(lean)), Math.sin(rad(lean))];
    const T = b.torso * k;
    const N = [hipX + u[0] * T, hipY + u[1] * T];
    const at = (t) => [N[0] + (hipX - N[0]) * t, N[1] + (hipY - N[1]) * t];
    const C = sp.col;
    // 胴の輪郭（前側と後ろ側の幅）
    const FW = [[0, 2.0], [0.12, 3.6 + (b.chest || 0)], [0.32, 3.8 + (b.chest || 0) * 0.8 + (b.belly || 0) * 0.3], [0.55, 3.4 + (b.belly || 0)], [0.75, 3.2 + (b.belly || 0) * 0.8], [1, 3.4 + (b.belly || 0) * 0.3]];
    const BW = [[0, 1.8], [0.12, 3.4 + (b.back || 0)], [0.35, 3.3 + (b.back || 0) * 0.6], [0.6, 2.8], [0.82, 3.2 + (b.butt || 0)], [1, 3.8 + (b.butt || 0)]];
    const edge = (tab, sign, t0, t1) => tab.filter(([t]) => t >= t0 - 1e-6 && t <= t1 + 1e-6).map(([t, w]) => { const p = at(t); return [p[0] + f[0] * w * k * sign, p[1] + f[1] * w * k * sign]; });
    const torsoPts = (t0, t1) => {
      const front = edge(FW, 1, t0, t1), back = edge(BW, -1, t0, t1).reverse();
      const p0 = at(t0), p1 = at(t1);
      const fw0 = interp(FW, t0), fw1 = interp(FW, t1), bw0 = interp(BW, t0), bw1 = interp(BW, t1);
      const P = [[p0[0] + f[0] * fw0 * k, p0[1] + f[1] * fw0 * k], ...front, [p1[0] + f[0] * fw1 * k, p1[1] + f[1] * fw1 * k], [p1[0] - f[0] * bw1 * k, p1[1] - f[1] * bw1 * k], ...back, [p0[0] - f[0] * bw0 * k, p0[1] - f[1] * bw0 * k]];
      return poly(P, (x, y) => { const rel = (x - hipX) * f[0] + (y - hipY) * f[1]; return rel / (4 * k) * 0.9 + 0.1; });
    };
    // 関節の位置
    const leg = (lg) => { const d1 = dir(lg[0]), d2 = dir(lg[1]); const K = [hipX + d1[0] * b.thigh * k, hipY + d1[1] * b.thigh * k]; const A = [K[0] + d2[0] * b.shin * k, K[1] + d2[1] * b.shin * k]; return { K, A, fa: lg[2] || 0 }; };
    const sh = [N[0] + u[0] * -2.6 * k - f[0] * 0.4 * k, N[1] + u[1] * -2.6 * k - f[1] * 0.4 * k];
    const arm = (am) => { const d1 = dir(am[0]), d2 = dir(am[1]); const E = [sh[0] + d1[0] * b.ua * k, sh[1] + d1[1] * b.ua * k]; const Wr = [E[0] + d2[0] * b.fa * k, E[1] + d2[1] * b.fa * k]; const Hn = [Wr[0] + d2[0] * 1.2 * k, Wr[1] + d2[1] * 1.2 * k]; return { E, Wr, Hn, d2 }; };
    const geo = (x, y) => { const vx = x - N[0], vy = y - N[1]; const t = (vx * (hipX - N[0]) + vy * (hipY - N[1])) / (T * T); const p = at(t); return { t, rel: (x - p[0]) * f[0] + (y - p[1]) * f[1], fw: interp(FW, t) * k, bw: interp(BW, t) * k }; };
    const LN = leg(legN), LF = leg(legF);
    const AN = arm(pose.armN || [8, -10]), AF = arm(pose.armF || [-6, -14]);
    const skin = SKIN[sp.skin || 'light'];
    const R = (c) => (typeof c === 'string' ? ramp(c) : c);
    // 腕を描く
    const drawArm = (A, back) => {
      const sleeve = R(C.sleeve || C.top), short = sp.shortSleeve;
      const o = { back, contour: !back };
      paint(B, capsule(sh[0], sh[1], A.E[0], A.E[1], 1.8 * k, 1.6 * k), sleeve, o);
      paint(B, capsule(A.E[0], A.E[1], A.Wr[0], A.Wr[1], 1.55 * k, 1.35 * k), short ? skin : sleeve, o);
      if (!short && C.cuff) paint(B, capsule(A.Wr[0] - A.d2[0] * 0.8 * k, A.Wr[1] - A.d2[1] * 0.8 * k, A.Wr[0], A.Wr[1], 1.4 * k, 1.4 * k), R(C.cuff), o);
      paint(B, capsule(A.Wr[0], A.Wr[1], A.Hn[0], A.Hn[1], 1.45 * k, 1.35 * k), skin, o);
    };
    // 脚を描く
    const drawLeg = (Lg, back) => {
      const o = { back, contour: !back };
      const pants = R(C.pants), lower = sp.skirt ? skin : pants;
      if (!sp.skirt) paint(B, capsule(hipX, hipY, Lg.K[0], Lg.K[1], 2.7 * k, 2.2 * k), pants, o);
      else paint(B, capsule(hipX, hipY, Lg.K[0], Lg.K[1], 2.3 * k, 1.9 * k), skin, o);
      paint(B, capsule(Lg.K[0], Lg.K[1], Lg.A[0], Lg.A[1], sp.skirt ? 1.75 * k : 2.1 * k, sp.skirt ? 1.3 * k : 1.7 * k), lower, o);
      if (C.socks) { const S0 = [Lg.K[0] + (Lg.A[0] - Lg.K[0]) * 0.45, Lg.K[1] + (Lg.A[1] - Lg.K[1]) * 0.45]; paint(B, capsule(S0[0], S0[1], Lg.A[0], Lg.A[1], 1.6 * k, 1.35 * k), R(C.socks), o); }
      // くつ
      const ca = Math.cos(rad(Lg.fa)), sa = Math.sin(rad(Lg.fa));
      const shoeLen = sp.shoeLen || 4.6;
      const loc = [[-2.0, -1.4], [1.2, -1.8], [shoeLen - 0.6, -0.2], [shoeLen, 0.8], [shoeLen - 0.4, 1.8], [-2.2, 1.8]];
      const Pp = loc.map(([x, y]) => [Lg.A[0] + (x * ca - y * sa) * k, Lg.A[1] + (x * sa + y * ca) * k]);
      paint(B, poly(Pp, (x, y) => (y < Lg.A[1] ? 0.7 : 0)), R(C.shoes), { back, contour: !back });
    };
    // スカート（太ももを覆う）
    const drawSkirt = () => {
      const w0 = at(0.74), fx = Math.max(LN.K[0], LF.K[0]), bx = Math.min(LN.K[0], LF.K[0]);
      const hem = Math.max(hipY + (sp.skirtLen || 9) * k, Math.min(LN.K[1], LF.K[1]) - 1 * k);
      const P = [[w0[0] + f[0] * 3.2 * k, w0[1]], [Math.min(hipX + 7 * k, Math.max(fx + 2.2 * k, hipX + 4 * k)), hem], [Math.max(hipX - 7.5 * k, Math.min(bx - 2.4 * k, hipX - 4.6 * k)), hem], [w0[0] - f[0] * 3.4 * k, w0[1]]];
      paint(B, poly(P, (x) => (x - hipX) / (5 * k)), R(C.skirt), { contour: true, fn: (p, c) => (sp.pleats && (p.x % 3 === 0) && p.y > w0[1] + 2 ? R(C.skirt).sh : c) });
    };

    // ---- 描く順番：奥の腕 → 奥の脚 → 胴 → 手前の脚 → スカート → 首と頭 → 手前の腕 ----
    const ctx = { AN, AF, LN, LF, sh, N, u, f, at, geo, hipX, hipY, k, pose, R, paint, capsule, poly, ellipse, skin, put };
    if (sp.propBack) sp.propBack(B, ctx);
    drawArm(AF, true);
    if (sp.propFar) sp.propFar(B, ctx);
    drawLeg(LF, true);
    if (pose.broom) { // ほうき（腰の下を通る柄と、後ろの穂）
      const y0 = hipY + 2.6 * k, x0 = hipX - 13 * k, x1 = hipX + 15 * k;
      paint(B, capsule(x0, y0 + 1.2 * k, x1, y0 - 1.6 * k, 0.9 * k, 0.8 * k), R('#8a5a30'), { contour: true });
      paint(B, poly([[x0 + 1 * k, y0 - 0.6 * k], [x0 - 9 * k, y0 - 3.4 * k], [x0 - 11 * k, y0 + 1.6 * k], [x0 - 8 * k, y0 + 5 * k], [x0 + 1 * k, y0 + 2.8 * k]], (x, y) => (y < y0 ? 0.6 : -0.5)), R('#d8b050'), { contour: true, fn: (p, c) => (p.y % 2 === 0 && p.x < x0 - 2 * k ? R('#d8b050').sh : c) });
      paint(B, capsule(x0 + 0.5 * k, y0 - 1 * k, x0 + 0.5 * k, y0 + 2.6 * k, 0.8 * k, 0.8 * k), R('#a0306a'), { contour: true });
    }
    paint(B, torsoPts(0.7, 1), R(C.pants), {});
    paint(B, torsoPts(0, sp.topLen || 0.74), R(C.top), { fn: sp.torsoFn ? (p, c) => sp.torsoFn(p, c, ctx) : null });
    drawLeg(LN, false);
    if (sp.skirt) drawSkirt();
    if (sp.torsoOver) sp.torsoOver(B, ctx);
    // 首
    const nk = [N[0] + u[0] * 2 * k, N[1] + u[1] * 2 * k];
    paint(B, capsule(N[0], N[1] + 1, nk[0], nk[1], 1.6 * k, 1.5 * k), skin, { fn: (p) => (p.x < N[0] ? skin.sh : null) });
    if (sp.collar) sp.collar(B, ctx);
    // 頭
    const hd = pose.head || [0, 0];
    drawHeadSide(B, sp, nk[0] + hd[0] * k, nk[1] + hd[1] * k, pose.expr || 'normal', k);
    drawArm(AN, false);
    if (sp.prop) sp.prop(B, ctx);
    return finish(B);
  }
  function interp(tab, t) {
    for (let i = 1; i < tab.length; i++) if (t <= tab[i][0] + 1e-9) { const [t0, w0] = tab[i - 1], [t1, w1] = tab[i]; return w0 + (w1 - w0) * ((t - t0) / (t1 - t0 || 1)); }
    return tab[tab.length - 1][1];
  }
  function headPal(sp) {
    const skin = SKIN[sp.skin || 'light'], hair = ramp(sp.col.hair || '#2a2228');
    const cap = sp.col.cap ? ramp(sp.col.cap) : hair, band = ramp(sp.col.band || '#f4f2ee');
    return {
      S: [skin.m, skin.o], s: [skin.sh, skin.o], d: [skin.dk, skin.o], L: [skin.hi, skin.o],
      E: ['#231a1c', skin.o], B: [hair.dk, skin.o], M: [skin.dk, skin.o], O: ['#6a2028', skin.o], C: ['#e88a7c', skin.o],
      H: [hair.m, hair.o], h: [hair.sh, hair.o], i: [hair.hi, hair.o],
      C2: [cap.m, cap.o], c: [cap.sh, cap.o], T: [band.m, band.o], t: [band.sh, band.o],
      G: [sp.col.glass || '#2a2a30', '#101014'], K: ['#16161c', '#08080c'], W: ['#f2f0ec', '#6a6660'], w: ['#cfcac2', '#5a5650'], R: ['#c8243c', skin.o], Y: ['#f0c040', skin.o],
    };
  }
  function drawHeadSide(B, sp, nx, ny, expr, k) {
    const big = sp.bigHead && k > 1.2;
    const pal = headPal(sp);
    if (big) {
      const H = BIG_HEADS[sp.bigHead], map = H.map.slice();
      if (H[expr]) for (const r in H[expr]) map[r] = H[expr][r];
      stamp(B, map, nx - H.ax, ny - H.ay, Object.assign({}, pal, { C: [ '#e88a7c', SKIN.light.o ] }));
      return;
    }
    const ox = nx - FACE_SIDE.ax, oy = ny - FACE_SIDE.ay;
    const face = FACE_SIDE.map.map((r) => r.split(''));
    for (const [x, y, ch] of EXPR_SIDE[expr] || []) if (face[y]) face[y][x] = ch;
    for (const a of sp.acc || []) for (const [x, y, ch] of ACC_SIDE[a] || []) if (face[y] && face[y][x] !== '.') face[y][x] = ch;
    const hair = HAIR_SIDE[sp.hair || 'short'];
    stamp(B, face.map((r) => r.join('')), ox, oy, pal);
    if (hair) stamp(B, hair, ox, oy, sp.hair === 'cap' || sp.hair === 'hood' ? Object.assign({}, pal, { C: pal.C2 }) : pal);
    for (const [x, y, ch] of HAIR_SIDE_EXTRA[sp.hair] || []) { const e = pal[ch]; if (e) put(B, Math.round(ox + x), Math.round(oy + y), e[0], e[1]); }
    if (sp.hair === 'witch') stamp(B, HAT_SIDE.map, ox + HAT_SIDE.dx, oy + HAT_SIDE.dy, Object.assign({}, pal, { C: pal.C2 }));
    for (const a of sp.acc || []) if (a === 'shades_up' || a === 'beard' || a === 'mask') for (const [x, y, ch] of ACC_SIDE[a]) { const e = pal[ch]; if (e) put(B, Math.round(ox + x), Math.round(oy + y), e[0], e[1]); }
  }

  // =====================================================================
  // 後ろ姿で座る（屋台のカウンターに向かって座っている）
  // pose: arm（'rest' 両ひじをカウンターに／'eat' 右手を口へ／'drink'／'sleep' 突っ伏す）、look（-1 なら左を向いて横顔）
  // 返す画像の下端は地面。seatUp はいすの座面の高さ
  // =====================================================================
  function backSeated(sp, pose, s, seatUp) {
    const k = s, b = sp.body;
    const Wd = Math.round(30 * k), Hd = Math.round(38 * k + seatUp);
    const B = buf(Wd, Hd);
    const cx = Wd / 2, seatY = Hd - seatUp; // 座面の上
    const slump = pose.arm === 'sleep' ? 3 * k : 0;
    const hipY = seatY - 1, T = (b.torso - 0.5) * k;
    const shY = hipY - T + 2.5 * k + slump, nY = hipY - T + 1 * k + slump;
    const sw = (b.shoulder || 7) * k, ww = (b.waist || 5.2) * k + (b.belly || 0) * 0.4 * k, hw = (b.hipW || 6.4) * k + (b.butt || 0) * 0.5 * k;
    const C = sp.col, R = (c) => (typeof c === 'string' ? ramp(c) : c), skin = SKIN[sp.skin || 'light'];
    const topR = R(C.top), pantsR = R(C.pants);
    // かかと（いすの足かけに乗せている）
    for (const side of [-1, 1]) {
      const hx = cx + side * 3.2 * k, hy = seatY + seatUp * 0.55;
      paint(B, poly([[hx - 2 * k, hy - 1.5 * k], [hx + 2 * k, hy - 1.5 * k], [hx + 2 * k, hy + 1.4 * k], [hx - 2 * k, hy + 1.4 * k]]), R(C.shoes), { back: true });
      if (sp.skirt || C.socks) paint(B, capsule(hx, hy - 4.5 * k, hx, hy - 1.6 * k, 1.3 * k, 1.3 * k), C.socks ? R(C.socks) : skin, { back: true });
      else paint(B, capsule(hx, hy - 4.5 * k, hx, hy - 1.6 * k, 1.6 * k, 1.6 * k), pantsR, { back: true });
    }
    // 腰まわり（いすに乗ったおしり）
    const lower = sp.skirt ? R(C.skirt) : pantsR;
    paint(B, poly([[cx - ww, hipY - 6 * k], [cx + ww, hipY - 6 * k], [cx + hw, hipY - 1.5 * k], [cx + hw - 1 * k, hipY + 1.2 * k], [cx - hw + 1 * k, hipY + 1.2 * k], [cx - hw, hipY - 1.5 * k]], (x) => -(x - cx) / hw * 0.5), lower, {});
    // 背中
    const rel = (x) => (x - cx) / sw;
    const back = [[cx - 2.2 * k, nY], [cx + 2.2 * k, nY], [cx + sw - 1.4 * k, shY - 1.2 * k], [cx + sw, shY + 0.6 * k], [cx + sw - 0.6 * k, shY + 7 * k], [cx + ww, hipY - 5 * k], [cx - ww, hipY - 5 * k], [cx - sw + 0.6 * k, shY + 7 * k], [cx - sw, shY + 0.6 * k], [cx - sw + 1.4 * k, shY - 1.2 * k]];
    paint(B, poly(back, (x, y) => -rel(x) * 0.6 + (y < shY + 2 * k ? 0.4 : 0)), topR, { fn: sp.backFn ? (p, c) => sp.backFn(p, c, { cx, shY, nY, hipY, sw, ww, k, R }) : null });
    if (sp.backOver) sp.backOver(B, { cx, shY, nY, hipY, sw, ww, k, R, paint, capsule, poly, skin });
    // 腕（ひじから先はカウンターの上で、体に隠れて見えない）
    const sleeve = R(C.sleeve || C.top);
    const arm = (side, mode) => {
      const S = [cx + side * (sw - 1.2 * k), shY + 1.2 * k];
      let E;
      if (mode === 'eat') E = [cx + side * (sw + 2.2 * k), shY + 4.2 * k];
      else if (mode === 'drink') E = [cx + side * (sw + 1.4 * k), shY + 2.4 * k];
      else if (mode === 'sleep') E = [cx + side * (sw + 2.6 * k), shY + 4.5 * k];
      else E = [cx + side * (sw + 1.0 * k), shY + 8.2 * k];
      paint(B, capsule(S[0], S[1], E[0], E[1], 1.9 * k, 1.7 * k), sleeve, { contour: true });
      // ひじの先（前に向かうので短く見える）
      const F = [E[0] - side * 1.6 * k, E[1] - (mode === 'rest' ? 0.8 : 2) * k];
      paint(B, capsule(E[0], E[1], F[0], F[1], 1.6 * k, 1.5 * k), sleeve, { contour: true, fn: (p, c) => (p.y < E[1] - 0.5 * k ? sleeve.sh : c) });
      if (mode === 'drink') paint(B, capsule(F[0], F[1], F[0] - side * 0.5 * k, F[1] - 2.2 * k, 1.3 * k, 1.3 * k), skin, { contour: true });
    };
    const mode = pose.arm || 'rest';
    arm(-1, mode === 'sleep' ? 'sleep' : 'rest');
    arm(1, mode);
    // 首と頭
    const nx = cx, ny = nY;
    paint(B, capsule(nx, ny + 1, nx, ny - 1.6 * k, 1.8 * k, 1.7 * k), skin, { fn: (p) => (p.y > ny ? skin.sh : null) });
    if (sp.collarBack) sp.collarBack(B, { cx, nY, shY, k, R, paint, capsule, poly });
    const hy = ny - 1.6 * k + (pose.arm === 'sleep' ? 3 * k : pose.arm === 'eat' ? 1 * k : 0);
    if (pose.look) drawHeadSideFlip(B, sp, nx + (pose.look < 0 ? -0.5 : 0.5) * k, hy, pose.expr || 'normal', k, pose.look < 0);
    else drawHeadBack(B, sp, nx, hy, k);
    if (sp.propSeat) sp.propSeat(B, { cx, shY, nY, hipY, sw, k, R, paint, capsule, poly, pose, skin });
    return finish(B);
  }
  function drawHeadBack(B, sp, nx, ny, k) {
    const pal = headPal(sp);
    const ox = nx - HEAD_BACK.ax - 0.5, oy = ny - HEAD_BACK.ay;
    stamp(B, HEAD_BACK.map, ox, oy, pal);
    const hair = HAIR_BACK[sp.hair || 'short'];
    if (hair) stamp(B, hair, ox, oy, sp.hair === 'cap' || sp.hair === 'hood' ? Object.assign({}, pal, { C: pal.C2 }) : pal);
    if (sp.hair === 'witch') stamp(B, HAT_BACK.map, ox + HAT_BACK.dx, oy + HAT_BACK.dy, Object.assign({}, pal, { C: pal.C2 }));
    if (sp.hair === 'oji') { const T = pal.T, t = pal.t; put(B, Math.round(ox + 5), Math.round(oy + 3), t[0], T[1]); put(B, Math.round(ox + 4), Math.round(oy + 5), T[0], T[1]); put(B, Math.round(ox + 6), Math.round(oy + 5), T[0], T[1]); }
  }
  function drawHeadSideFlip(B, sp, nx, ny, expr, k, flip) {
    // 横顔を左右反転して置く（左を向く）
    const T = buf(30, 30);
    drawHeadSide(T, sp, 15, 20, expr, k);
    for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) {
      const c = T.c[y * 30 + x]; if (!c) continue;
      const X = flip ? 30 - 1 - x : x; put(B, Math.round(nx + X - 15 + (flip ? 1 : 0)), Math.round(ny + y - 20), c, T.o[y * 30 + x]);
    }
  }

  // =====================================================================
  // 正面（屋台の中のおじさん：カウンターより上だけ）
  // pose: arm（'cook0' 'cook1' 菜箸で鍋をみる／'serve' 皿を出す／'arms' 腕組み）、expr
  // =====================================================================
  function frontBust(sp, pose, s, big) {
    const k = s, b = sp.body;
    const Wd = Math.round(40 * k), Hd = Math.round(44 * k);
    const B = buf(Wd, Hd);
    const C = sp.col, R = (c) => (typeof c === 'string' ? ramp(c) : c), skin = SKIN[sp.skin || 'light'];
    const cx = Wd / 2, headH = big ? 19 : 12;
    const nY = (big ? 20 : 13) * k * (big ? 0.62 : 1) + (big ? 6 : 0);
    const neckY = big ? Math.round(headH + 1) : 13;
    const shY = neckY + 2.5 * k, sw = (b.shoulder || 7.4) * k, hipY = Hd;
    const top = R(C.top), apron = R(C.apron);
    // 胴（白い作務衣）
    paint(B, poly([[cx - 2.4 * k, neckY], [cx + 2.4 * k, neckY], [cx + sw - 1.2 * k, shY - 1 * k], [cx + sw, shY + 1 * k], [cx + sw - 0.4 * k, shY + 9 * k], [cx + sw - 1 * k, hipY], [cx - sw + 1 * k, hipY], [cx - sw + 0.4 * k, shY + 9 * k], [cx - sw, shY + 1 * k], [cx - sw + 1.2 * k, shY - 1 * k]], (x) => (x - cx) / sw * 0.7), top, {});
    // えり（打ち合わせ）
    paint(B, poly([[cx - 2.2 * k, neckY], [cx + 0.6 * k, neckY + 5 * k], [cx + 0.6 * k, neckY + 6.5 * k], [cx - 2.8 * k, neckY + 1 * k]]), top, { flat: top.sh });
    paint(B, poly([[cx + 2.2 * k, neckY], [cx - 0.4 * k, neckY + 4 * k], [cx + 2.8 * k, neckY + 1 * k]]), top, { flat: top.sh });
    // 前掛け（胸から下）
    const ay = shY + 6 * k;
    paint(B, poly([[cx - sw + 2.2 * k, ay], [cx + sw - 2.2 * k, ay], [cx + sw - 1.6 * k, hipY], [cx - sw + 1.6 * k, hipY]], (x) => (x - cx) / sw * 0.6), apron, { contour: true });
    paint(B, capsule(cx - sw + 2.4 * k, ay, cx - 3.6 * k, neckY + 1.2 * k, 0.6 * k, 0.6 * k), apron, { flat: apron.m });
    paint(B, capsule(cx + sw - 2.4 * k, ay, cx + 3.6 * k, neckY + 1.2 * k, 0.6 * k, 0.6 * k), apron, { flat: apron.m });
    // 前掛けの屋号（白抜きの丸）
    const my = ay + 7 * k;
    paint(B, ellipse(cx, my, 2.6 * k, 2.6 * k), apron, { flat: '#f2efe6' });
    paint(B, ellipse(cx, my, 1.4 * k, 1.4 * k), apron, { flat: apron.m });
    // 腕
    const mode = pose.arm || 'cook0';
    const arm = (side, E, Wr) => {
      const S = [cx + side * (sw - 1.4 * k), shY + 1 * k];
      paint(B, capsule(S[0], S[1], E[0], E[1], 2 * k, 1.8 * k), top, { contour: true });
      paint(B, capsule(E[0], E[1], Wr[0], Wr[1], 1.7 * k, 1.5 * k), skin, { contour: true }); // 腕まくり
      paint(B, ellipse(Wr[0], Wr[1], 1.7 * k, 1.6 * k), skin, { contour: true });
    };
    if (mode === 'serve') {
      arm(-1, [cx - sw - 0.5 * k, shY + 8 * k], [cx - 4 * k, shY + 12 * k]);
      arm(1, [cx + sw + 0.5 * k, shY + 8 * k], [cx + 4 * k, shY + 12 * k]);
      // 皿とおでん
      paint(B, ellipse(cx, shY + 11.5 * k, 7 * k, 1.6 * k), R('#e8e4da'), { contour: true });
      paint(B, ellipse(cx - 2.5 * k, shY + 9.6 * k, 1.8 * k, 1.6 * k), R('#e8c070'), {});
      paint(B, ellipse(cx + 1.5 * k, shY + 9.4 * k, 1.6 * k, 1.9 * k), R('#f0f0e8'), {});
      paint(B, capsule(cx + 4 * k, shY + 7.5 * k, cx + 4 * k, shY + 10.5 * k, 0.9 * k, 0.9 * k), R('#c08a50'), {});
    } else if (mode === 'arms') {
      arm(-1, [cx - sw - 0.4 * k, shY + 8 * k], [cx + 3 * k, shY + 9 * k]);
      arm(1, [cx + sw + 0.4 * k, shY + 8 * k], [cx - 3 * k, shY + 10 * k]);
    } else {
      const sx = mode === 'cook1' ? 1 : 0;
      arm(-1, [cx - sw - 0.6 * k, shY + 8.5 * k], [cx - 3.5 * k, shY + 13 * k]);
      arm(1, [cx + sw + 0.8 * k, shY + 7.5 * k], [cx + (6 + sx) * k, shY + 12.5 * k - sx * k]);
      // 菜箸
      const hx = cx + (6 + sx) * k, hy = shY + 12.5 * k - sx * k;
      paint(B, capsule(hx - 1 * k, hy - 4 * k, hx + 1.5 * k, hy + 8 * k, 0.5, 0.5), R('#c89a5a'), { flat: '#c89a5a' });
      paint(B, capsule(hx + 0.4 * k, hy - 4 * k, hx + 2.8 * k, hy + 8 * k, 0.5, 0.5), R('#b0844a'), { flat: '#b0844a' });
    }
    // 首と頭
    if (big) {
      paint(B, capsule(cx, neckY + 1, cx, neckY - 2 * k, 2.6 * k, 2.6 * k), skin, {});
      const H = BIG_FRONT_OJI, map = H.map.slice(), ex = pose.expr || 'normal';
      if (H[ex]) for (const r in H[ex]) map[r] = H[ex][r];
      stamp(B, map, cx - H.ax - 0.5, neckY - H.ay + 1, headPal(sp));
    } else {
      paint(B, capsule(cx, neckY + 1, cx, neckY - 1.5 * k, 1.8 * k, 1.8 * k), skin, {});
      const face = HEAD_FRONT.map.map((r) => r.split(''));
      for (const [x, y, ch] of EXPR_FRONT[pose.expr || 'normal'] || []) face[y][x] = ch;
      for (const [x, y, ch] of ACC_FRONT.mustache) if (!(pose.expr === 'shout' || pose.expr === 'happy') || y !== 9) face[y][x] = ch;
      const ox = cx - HEAD_FRONT.ax - 0.5, oy = neckY - HEAD_FRONT.ay + 0.5;
      const pal = headPal(sp);
      stamp(B, face.map((r) => r.join('')), ox, oy, pal);
      stamp(B, HAIR_FRONT.oji, ox, oy, pal);
      // はちまきの結び目（右後ろにちょっと見える）
      put(B, Math.round(ox + 11), Math.round(oy + 3), pal.T[0], pal.T[1]); put(B, Math.round(ox + 12), Math.round(oy + 2), pal.t[0], pal.T[1]);
    }
    if (pose.sweat) { put(B, Math.round(cx - 6 * k), Math.round(neckY - 9 * k), '#9ad8f8', '#3a7aa8'); put(B, Math.round(cx - 6 * k), Math.round(neckY - 8 * k), '#9ad8f8', '#3a7aa8'); }
    return finish(B);
  }

  return { sideFigure, backSeated, frontBust, ramp, mix, SKIN, paint, capsule, poly, ellipse, put, buf, finish };
})();

// =====================================================================
// 登場人物（色・体つき・小物）とポーズ
// =====================================================================
const CAST = (() => {
  const { ramp, mix } = CHARA;
  const BODY = {
    man:   { thigh: 14, shin: 13, torso: 17, ua: 10, fa: 9, chest: 0.4, shoulder: 7.2 },
    slim:  { thigh: 14, shin: 13.5, torso: 17, ua: 10, fa: 9, chest: 0, back: -0.3, shoulder: 6.8 },
    teen:  { thigh: 14, shin: 13, torso: 16.5, ua: 10, fa: 9, chest: 0, shoulder: 6.8, waist: 4.8 },
    woman: { thigh: 13, shin: 12.5, torso: 16, ua: 9.5, fa: 8.5, chest: 0.3, back: -0.4, butt: 0.4, shoulder: 6.2, waist: 4.4, hipW: 6.4 },
    oji:   { thigh: 12.5, shin: 12, torso: 17, ua: 10, fa: 9, chest: 0.7, belly: 1.1, shoulder: 7.6, waist: 5.8 },
    oba:   { thigh: 12, shin: 11.5, torso: 16, ua: 9, fa: 8.5, chest: 0.9, belly: 1.5, butt: 0.9, shoulder: 6.6, waist: 6.2, hipW: 7.2 },
    old:   { thigh: 12.5, shin: 12, torso: 16, ua: 9.5, fa: 8.5, back: 0.8, shoulder: 6.6 },
    big:   { thigh: 14, shin: 13, torso: 18, ua: 10.5, fa: 9.5, chest: 1.3, belly: 2.8, butt: 1.2, shoulder: 8.4, waist: 7.4, hipW: 8 },
    beefy: { thigh: 14, shin: 13, torso: 17, ua: 10, fa: 9, chest: 1.2, belly: 1.6, back: 0.4, shoulder: 8, waist: 6.4 },
  };
  // 胴の前側の帯（シャツ・ネクタイ・ボタンなど）を描くための道具
  const front = (p, c, X, rules) => { const g = X.geo(p.x + 0.5, p.y + 0.5); const d = g.fw - g.rel; for (const r of rules) { const col = r(g, d, p); if (col) return col; } return c; };
  const P = (B, X, pts, col, opt) => X.paint(B, X.poly(pts), X.R(col), Object.assign({ contour: true }, opt || {}));
  const C = (B, X, a, b, r1, r2, col, opt) => X.paint(B, X.capsule(a[0], a[1], b[0], b[1], r1, r2), X.R(col), Object.assign({ contour: true }, opt || {}));

  const shirtTie = (tie, shirt) => (p, c, X) => front(p, c, X, [
    (g, d) => (g.t < 0.42 && d < 1.0 ? shirt || '#f2f1ee' : null),
    (g, d) => (g.t > 0.06 && g.t < 0.5 && d >= 1.0 && d < 2.0 && tie ? tie : null),
  ]);
  // かばん（奥の手に提げる）
  const briefcase = (B, X) => { const h = X.AF.Hn; P(B, X, [[h[0] - 4 * X.k, h[1] + 1 * X.k], [h[0] + 4 * X.k, h[1] + 1 * X.k], [h[0] + 4 * X.k, h[1] + 7 * X.k], [h[0] - 4 * X.k, h[1] + 7 * X.k]], '#3a2a24'); P(B, X, [[h[0] - 1.5 * X.k, h[1] - 0.5], [h[0] + 1.5 * X.k, h[1] - 0.5], [h[0] + 1.5 * X.k, h[1] + 1.2 * X.k], [h[0] - 1.5 * X.k, h[1] + 1.2 * X.k]], '#2a1e1a', { contour: false }); };
  const schoolBag = (B, X) => { const h = X.AF.Hn; P(B, X, [[h[0] - 5 * X.k, h[1] + 1 * X.k], [h[0] + 4 * X.k, h[1] + 1 * X.k], [h[0] + 4 * X.k, h[1] + 7 * X.k], [h[0] - 5 * X.k, h[1] + 7 * X.k]], '#24243a'); };
  const negiBag = (B, X) => { const h = X.AF.Hn, k = X.k; C(B, X, [h[0] + 1 * k, h[1] - 1 * k], [h[0] + 5 * k, h[1] - 11 * k], 0.9 * k, 0.8 * k, '#4aa048'); C(B, X, [h[0] - 0.5 * k, h[1] - 1 * k], [h[0] + 2.5 * k, h[1] - 9 * k], 0.8 * k, 0.8 * k, '#7ac858'); P(B, X, [[h[0] - 4 * k, h[1]], [h[0] + 4 * k, h[1]], [h[0] + 4.5 * k, h[1] + 8 * k], [h[0] - 4.5 * k, h[1] + 8 * k]], '#d8cfb8'); };
  const cane = (B, X) => { const h = X.AN.Hn, k = X.k; C(B, X, [h[0], h[1] - 1 * k], [h[0] + 2 * k, h[1] + 18 * k], 0.7 * k, 0.7 * k, '#5a3a24'); C(B, X, [h[0] - 1.5 * k, h[1] - 1.2 * k], [h[0] + 1 * k, h[1] - 1.2 * k], 0.9 * k, 0.9 * k, '#d0a040'); };
  const orizume = (B, X) => { const h = X.AN.Hn, k = X.k; C(B, X, [h[0], h[1]], [h[0], h[1] + 3 * k], 0.4, 0.4, '#e8e0d0', { contour: false }); P(B, X, [[h[0] - 3.5 * k, h[1] + 3 * k], [h[0] + 3.5 * k, h[1] + 3 * k], [h[0] + 3.5 * k, h[1] + 6.5 * k], [h[0] - 3.5 * k, h[1] + 6.5 * k]], '#e8dcc0'); P(B, X, [[h[0] - 0.6 * k, h[1] + 3 * k], [h[0] + 0.6 * k, h[1] + 3 * k], [h[0] + 0.6 * k, h[1] + 6.5 * k], [h[0] - 0.6 * k, h[1] + 6.5 * k]], '#c8383a', { contour: false }); };
  const purse = (B, X) => { const h = X.AN.Hn, k = X.k; P(B, X, [[h[0] - 3 * k, h[1] + 1 * k], [h[0] + 3 * k, h[1] + 1 * k], [h[0] + 3.6 * k, h[1] + 6 * k], [h[0] - 3.6 * k, h[1] + 6 * k]], '#a8443a'); };
  const handbag = (B, X) => { const h = X.AF.E, k = X.k; P(B, X, [[h[0] - 5 * k, h[1] + 1 * k], [h[0] + 4 * k, h[1] + 1 * k], [h[0] + 5 * k, h[1] + 8 * k], [h[0] - 6 * k, h[1] + 8 * k]], '#c89a3a'); C(B, X, [h[0] - 3 * k, h[1] + 1 * k], [h[0], h[1] - 2 * k], 0.5 * k, 0.5 * k, '#8a6a2a', { contour: false }); };
  const phoneStick = (B, X) => { const h = X.AN.Hn, k = X.k, d = X.AN.d2; const tip = [h[0] + d[0] * 12 * k, h[1] + d[1] * 12 * k]; C(B, X, h, tip, 0.5 * k, 0.5 * k, '#a0a0a8'); P(B, X, [[tip[0] - 2 * k, tip[1] - 3 * k], [tip[0] + 2 * k, tip[1] - 3 * k], [tip[0] + 2 * k, tip[1] + 3 * k], [tip[0] - 2 * k, tip[1] + 3 * k]], '#26262e'); X.put(B, Math.round(tip[0] - 2 * k), Math.round(tip[1] - 2 * k), '#e83a3a', '#000'); };
  const wand = (B, X) => { const h = X.AN.Hn, k = X.k, d = X.AN.d2; const tip = [h[0] + d[0] * 7 * k, h[1] + d[1] * 7 * k]; C(B, X, h, tip, 0.6 * k, 0.6 * k, '#f0e0ff'); X.paint(B, X.ellipse(tip[0], tip[1], 1.8 * k, 1.8 * k), X.R('#f8d850'), { contour: true }); };
  const cards = (B, X) => { const h = X.AN.Hn, k = X.k; for (let i = 0; i < 3; i++) P(B, X, [[h[0] - 1 * k + i, h[1] - 3 * k - i], [h[0] + 3 * k + i, h[1] - 3 * k - i], [h[0] + 3 * k + i, h[1] - 0.5 * k - i], [h[0] - 1 * k + i, h[1] - 0.5 * k - i]], '#f4f4f0'); };
  // 前掛け（横から）：胸の下から、ひざ下まで垂れる
  const apronSide = (col) => (B, X) => {
    const k = X.k, a = X.at(0.42), b = X.at(1), fw0 = X.geo(a[0], a[1]).fw;
    const kneeY = Math.max(X.LN.K[1], X.LF.K[1]) + 3 * k, fx = Math.max(X.LN.K[0], X.LF.K[0]);
    const hx = Math.max(b[0] + 4.6 * k, fx + 2.6 * k);
    P(B, X, [[a[0] + X.f[0] * (fw0 - 1.6 * k), a[1]], [a[0] + X.f[0] * (fw0 + 0.8 * k), a[1]], [hx, kneeY], [hx - 3.6 * k, kneeY], [b[0] + 0.5 * k, b[1] - 1 * k]], col);
    C(B, X, [a[0] + X.f[0] * fw0, a[1]], [X.N[0] + 1.5 * k, X.N[1] + 1 * k], 0.5 * k, 0.5 * k, col, { contour: false });
  };
  // セーラー服の襟（横から：背中に垂れる四角）
  const sailorSide = (B, X) => {
    const k = X.k, n = X.N, b = X.at(0.38), bw = X.geo(b[0], b[1]).bw;
    P(B, X, [[n[0] - 2 * k, n[1] - 0.5], [n[0] + 1.6 * k, n[1] + 1 * k], [b[0] - bw + 2.4 * k, b[1]], [b[0] - bw - 0.6 * k, b[1]]], '#28306a');
    C(B, X, [n[0] + 1 * k, n[1] + 2 * k], [n[0] + 2.4 * k, n[1] + 5 * k], 0.9 * k, 0.6 * k, '#d03040'); // スカーフ
  };

  const cast = {
    oji: { name: 'おじさん', body: BODY.oji, skin: 'tan', hair: 'oji', acc: ['mustache'], col: { hair: '#4a4448', band: '#f6f4ee', top: '#efebe2', pants: '#2a2e46', shoes: '#4a3424', apron: '#2a3274' }, sleeve: null, shortSleeve: false, torsoOver: apronSide('#2a3274'),
      collar: (B, X) => { const k = X.k; C(B, X, [X.N[0] - 1 * k, X.N[1] + 0.5], [X.N[0] + 2 * k, X.N[1] + 4 * k], 0.7 * k, 0.6 * k, '#d8d2c4', { contour: false }); } },
    salary: { name: 'サラリーマン', body: BODY.man, hair: 'short', col: { hair: '#26222a', top: '#5c6274', pants: '#525868', shoes: '#26222a', cuff: null }, torsoFn: shirtTie('#b02e3c'), propFar: briefcase,
      collarBack: (B, X) => { const k = X.k; X.paint(B, X.poly([[X.cx - 2.4 * k, X.nY - 0.5], [X.cx + 2.4 * k, X.nY - 0.5], [X.cx + 2.2 * k, X.nY + 1.2 * k], [X.cx - 2.2 * k, X.nY + 1.2 * k]]), X.R('#f2f1ee'), {}); } },
    drunk: { name: '酔ったサラリーマン', body: BODY.man, hair: 'oji', acc: ['flush'], skin: 'red', col: { hair: '#26222a', band: '#c83a44', top: '#ecebe6', pants: '#525868', shoes: '#26222a' }, torsoFn: shirtTie(null), prop: orizume,
      collarBack: (B, X) => {} },
    drunk_agent: { name: '防衛省の男', body: BODY.man, hair: 'short', acc: ['sunglasses'], col: { hair: '#26222a', top: '#22242e', pants: '#22242e', shoes: '#141418' }, torsoFn: shirtTie('#141418'), prop: cards },
    obachan: { name: 'おばちゃん', body: BODY.oba, hair: 'perm', skirt: true, skirtLen: 15, col: { hair: '#5a3050', top: '#c8783e', pants: '#4a4e7a', skirt: '#4a4e7a', shoes: '#6a4a3a' },
      torsoFn: (p, c, X) => front(p, c, X, [(g, d) => (g.t < 0.75 && d < 1.2 ? '#ece0c0' : null), (g, d) => (g.t < 0.75 && d >= 1.2 && d < 1.8 && Math.round(p.y) % 4 === 0 ? '#ece0c0' : null)]), propFar: negiBag },
    student: { name: '学生', body: BODY.teen, hair: 'short', col: { hair: '#1e1a20', top: '#1e2030', pants: '#1e2030', shoes: '#141216' },
      torsoFn: (p, c, X) => front(p, c, X, [(g, d) => (d < 1.0 && g.t > 0.08 && g.t < 0.8 && Math.round(p.y) % 4 === 1 ? '#e8c040' : null)]), propFar: schoolBag,
      collar: (B, X) => { const k = X.k; C(B, X, [X.N[0] - 1.2 * k, X.N[1] - 0.5], [X.N[0] + 1.6 * k, X.N[1] - 0.5], 1.3 * k, 1.3 * k, '#14141e', { contour: false }); },
      collarBack: (B, X) => { const k = X.k; X.paint(B, X.poly([[X.cx - 2.6 * k, X.nY - 1.5], [X.cx + 2.6 * k, X.nY - 1.5], [X.cx + 2.6 * k, X.nY + 1], [X.cx - 2.6 * k, X.nY + 1]]), X.R('#14141e'), {}); } },
    jk: { name: '女子高生', body: BODY.woman, hair: 'long', skirt: true, skirtLen: 10, pleats: true, col: { hair: '#3a2620', top: '#f2f1ec', cuff: '#28306a', pants: '#2a3264', skirt: '#2a3264', socks: '#262a40', shoes: '#3a2620' }, collar: sailorSide, propFar: schoolBag,
      backOver: (B, X) => { const k = X.k; X.paint(B, X.poly([[X.cx - 5.4 * k, X.nY], [X.cx + 5.4 * k, X.nY], [X.cx + 5.6 * k, X.shY + 6 * k], [X.cx - 5.6 * k, X.shY + 6 * k]]), X.R('#28306a'), {}); X.paint(B, X.poly([[X.cx - 4.4 * k, X.shY + 4.6 * k], [X.cx + 4.4 * k, X.shY + 4.6 * k], [X.cx + 4.4 * k, X.shY + 5.2 * k], [X.cx - 4.4 * k, X.shY + 5.2 * k]]), X.R('#f2f1ec'), { flat: '#f2f1ec' }); } },
    magic: { name: '魔法少女', body: BODY.woman, hair: 'witch', skirt: true, skirtLen: 12, col: { hair: '#3a2620', cap: '#4a2470', top: '#6a32a0', cuff: '#2a1448', pants: '#4a2470', skirt: '#5a2a8a', socks: '#24142e', shoes: '#2a1438' }, prop: wand,
      collar: (B, X) => { const k = X.k; C(B, X, [X.N[0] + 0.5 * k, X.N[1] + 1.5 * k], [X.N[0] + 2 * k, X.N[1] + 3.5 * k], 1 * k, 0.8 * k, '#f8d850'); } },
    jiisan: { name: '金持ちじいさん', body: BODY.old, hair: 'bald', skin: 'old', acc: ['glasses', 'beard'], col: { hair: '#dcdad4', glass: '#b08a3a', top: '#7a5534', sleeve: '#ecebe6', pants: '#686874', shoes: '#3a2418' }, torsoFn: shirtTie('#a02030', '#ecebe6'), prop: cane, defLean: 8 },
    // 迷惑客
    donari: { name: '怒鳴る客', body: BODY.beefy, hair: 'short', acc: ['flush'], skin: 'red', shortSleeve: true, col: { hair: '#1e1a1e', top: '#b8343c', pants: '#8a7a58', shoes: '#3a2a20' }, torsoFn: (p, c, X) => front(p, c, X, [(g, d) => (g.t < 0.2 && d < 1.2 ? '#e8e4dc' : null)]) },
    warikomi: { name: '割り込み客', body: BODY.man, hair: 'cap', col: { hair: '#1e1a1e', cap: '#2a7a44', top: '#2a7a44', pants: '#2a7a44', shoes: '#ecebe6' },
      torsoFn: (p, c, X) => front(p, c, X, [(g, d) => (g.t < 0.35 && d < 1.0 ? '#f4f4f0' : null)]),
      backFn: (p, c, X) => (Math.abs(p.x + 0.5 - X.cx) > X.sw - 1.6 * X.k && p.y < X.shY + 9 * X.k ? '#f4f4f0' : c) },
    satsuei: { name: '迷惑配信者', body: BODY.slim, hair: 'spiky', col: { hair: '#8a4ab0', top: '#c03a86', pants: '#26262e', shoes: '#f0f0ec' },
      torsoFn: (p, c, X) => front(p, c, X, [(g, d) => (g.t > 0.55 && g.t < 0.75 && d < 2.6 ? '#a02e70' : null)]), prop: phoneStick },
    isuwari: { name: '居座り客', body: BODY.big, hair: 'bald', skin: 'old', col: { hair: '#3a3438', top: '#7a5c3c', pants: '#5a5a62', shoes: '#4a6a8a' }, topLen: 0.86,
      torsoFn: (p, c, X) => front(p, c, X, [(g, d) => (d < 1.0 && Math.round(p.y) % 5 === 2 ? '#d8c8a0' : null)]) },
    thief: { name: 'ひったくり', body: BODY.slim, hair: 'hood', acc: ['mask'], col: { hair: '#1e1a1e', cap: '#2a2a34', top: '#2a2a34', pants: '#22222a', shoes: '#4a4a54' } },
    nanpa: { name: 'しつこい男', body: BODY.slim, hair: 'spiky', acc: ['shades_up'], col: { hair: '#e0bc60', top: '#f4f4f2', pants: '#3c5a94', shoes: '#7a4a2a' },
      torsoFn: (p, c, X) => front(p, c, X, [(g, d) => (g.t < 0.3 && d < 1.2 ? (X.skin.m) : null), (g, d) => (g.t > 0.28 && g.t < 0.34 && d < 1.6 ? '#e8c040' : null)]) },
    kurema: { name: '大クレーマー', body: BODY.oba, skin: 'light', bigHead: null, skirt: true, skirtLen: 14, col: { hair: '#7a2e5c', top: '#d8a040', pants: '#5a2a6a', skirt: '#5a2a6a', shoes: '#2a1a20', glass: '#c03070' },
      torsoFn: (p, c) => (((p.x * 7 + p.y * 13) % 11 === 0 || (p.x * 5 + p.y * 3) % 13 === 1) ? '#5a3418' : c), propFar: handbag },
  };
  cast.kurema.bigHead = 'KUREMA';
  cast.thief_bag = Object.assign({}, cast.thief, { prop: purse });
  // 腕のそでの色（なければ上着）
  for (const id in cast) { const s = cast[id]; s.col.sleeve = s.col.sleeve || s.col.top; }

  // ---------- ポーズ（右向き） ----------
  const POSE = {
    stand: { legN: [3, 0, 0], legF: [-4, -1, 0], armN: [5, -4], armF: [-5, -9] },
    walk0: { legN: [24, 6, -14], legF: [-20, -30, 22], armN: [-20, -14], armF: [18, 2] },
    walk1: { legN: [3, 0, 0], legF: [18, -34, 14], armN: [-4, -6], armF: [4, -6] },
    walk2: { legN: [-20, -30, 22], legF: [24, 6, -14], armN: [18, 2], armF: [-20, -14] },
    walk3: { legN: [18, -34, 14], legF: [3, 0, 0], armN: [4, -6], armF: [-4, -6] },
    run0: { lean: 14, legN: [46, 8, -8], legF: [-24, -76, 40], armN: [-48, 40], armF: [46, 140] },
    run1: { lean: 14, legN: [10, -10, 4], legF: [30, -70, 30], armN: [-10, 70], armF: [10, 110] },
    run2: { lean: 14, legN: [-24, -76, 40], legF: [46, 8, -8], armN: [46, 140], armF: [-48, 40] },
    run3: { lean: 14, legN: [30, -70, 30], legF: [10, -10, 4], armN: [10, 110], armF: [-10, 70] },
    throw1: { lean: -8, legN: [22, 6, -6], legF: [-18, -10, 10], armN: [-140, -100], armF: [40, 60], expr: 'angry' },
    throw2: { lean: 14, legN: [26, 4, -6], legF: [-24, -18, 16], armN: [82, 92], armF: [-34, -10], expr: 'shout' },
    fin: { lean: -4, legN: [18, 4, 0], legF: [-16, -6, 6], armN: [146, 172], armF: [140, 176], expr: 'shout' },
    hurt: { lean: -16, legN: [14, 0, 0], legF: [-12, -24, 10], armN: [64, 30], armF: [-40, -70], expr: 'hurt', head: [-1, 0] },
    jump: { legN: [46, -30, 10], legF: [14, -60, 24], armN: [100, 140], armF: [-60, -30], expr: 'shout' },
    fly: { lean: -30, legN: [56, 30, 0], legF: [-30, -70, 20], armN: [140, 175], armF: [-130, -165], expr: 'hurt' },
    stun: { lean: -14, legN: [16, 4, 0], legF: [-12, -14, 6], armN: [40, 90], armF: [-40, 20], expr: 'hurt' },
    yell0: { lean: 10, legN: [16, 2, 0], legF: [-12, -6, 4], armN: [130, 150], armF: [-20, 30], expr: 'shout' },
    yell1: { lean: 14, legN: [16, 2, 0], legF: [-12, -6, 4], armN: [100, 130], armF: [-20, 30], expr: 'shout' },
    point: { lean: 6, legN: [10, 0, 0], legF: [-8, -4, 0], armN: [86, 90], armF: [-30, 40], expr: 'angry' },
    shout: { lean: 18, legN: [24, 4, -4], legF: [-20, -14, 12], armN: [60, 120], armF: [-50, -100], expr: 'shout' },
    film0: { legN: [6, 0, 0], legF: [-6, -2, 0], armN: [110, 128], armF: [24, 150], expr: 'smirk' },
    film1: { legN: [6, 0, 0], legF: [-6, -2, 0], armN: [104, 122], armF: [30, 160], expr: 'happy' },
    lean: { lean: 18, legN: [8, 0, 0], legF: [-14, -6, 4], armN: [60, 30], armF: [-20, 10], expr: 'smirk' },
    sneak0: { lean: 26, legN: [40, -10, -6], legF: [6, -40, 20], armN: [50, 20], armF: [20, 0] },
    sneak1: { lean: 26, legN: [10, -30, 10], legF: [36, -12, -6], armN: [40, 10], armF: [30, 10] },
    reach: { lean: 30, legN: [34, -6, -4], legF: [-6, -30, 14], armN: [74, 70], armF: [30, 30], expr: 'smirk' },
    toss: { lean: 6, legN: [12, 0, 0], legF: [-10, -6, 4], armN: [120, 150], armF: [-20, -10], expr: 'happy' },
    cheer: { legN: [6, 0, 0], legF: [-6, -2, 0], armN: [140, 160], armF: [130, 165], expr: 'happy' },
    sit: { legN: [86, 4, 0], legF: [80, 0, 0], armN: [40, 70], armF: [30, 60], hipY: 48 }, // 乗り物の上など
    broom: { lean: 8, legN: [64, 14, 30], legF: [54, 4, 30], armN: [70, 84], armF: [40, 60], hipY: 40, broom: true, expr: 'smirk' },
    broomCast: { lean: 14, legN: [64, 14, 30], legF: [54, 4, 30], armN: [96, 100], armF: [40, 60], hipY: 40, broom: true, expr: 'shout' },
    spin: { legN: [10, 0, 0], legF: [-8, -30, 20], armN: [150, 170], armF: [-120, -150], expr: 'closed' },
  };
  const STAG = { drunk0: { lean: -6, legN: [20, 6, -10], legF: [-14, -26, 16], armN: [100, 120], armF: [-30, -50], expr: 'happy', head: [-1, 0] }, drunk1: { lean: 8, legN: [-12, -24, 16], legF: [18, 4, -10], armN: [80, 110], armF: [-20, -20], expr: 'happy', head: [1, 1] } };
  Object.assign(POSE, STAG);
  return { cast, POSE, BODY };
})();

// ---------- まとめて作る ----------
const CHAR_SCALE = { isuwari: 1.2, kurema: 1.45 };
const SIDE_POSES = {
  oji: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'throw1', 'throw2', 'fin', 'hurt', 'jump', 'cheer', 'run0', 'run1', 'run2', 'run3'],
  salary: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'fly', 'cheer'],
  drunk: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'drunk0', 'drunk1', 'toss', 'fly', 'stun'],
  drunk_agent: ['stand', 'toss', 'cheer', 'sit'],
  obachan: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'fly'],
  student: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'fly'],
  jk: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'run0', 'run1', 'run2', 'run3', 'fly', 'cheer', 'spin'],
  magic: ['stand', 'cheer', 'toss', 'broom', 'broomCast'],
  jiisan: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'fly', 'point'],
  donari: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'yell0', 'yell1', 'stun', 'fly'],
  warikomi: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'run0', 'run1', 'run2', 'run3', 'stun', 'fly'],
  satsuei: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'film0', 'film1', 'stun', 'fly', 'run0', 'run1', 'run2', 'run3'],
  isuwari: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'stun', 'fly'],
  thief: ['stand', 'sneak0', 'sneak1', 'reach', 'run0', 'run1', 'run2', 'run3', 'stun', 'fly'],
  thief_bag: ['run0', 'run1', 'run2', 'run3'],
  nanpa: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'lean', 'stun', 'fly', 'run0', 'run1', 'run2', 'run3'],
  kurema: ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'point', 'shout', 'stun', 'fly'],
};
const SEAT_POSES = { rest: { arm: 'rest' }, eat: { arm: 'eat' }, drink: { arm: 'drink' }, sleep: { arm: 'sleep' }, look: { arm: 'rest', look: -1 }, lookHappy: { arm: 'rest', look: -1, expr: 'happy' }, lookAngry: { arm: 'rest', look: -1, expr: 'angry' } };
const SEATERS = ['salary', 'drunk', 'obachan', 'student', 'jk', 'jiisan', 'warikomi', 'isuwari', 'donari', 'nanpa', 'satsuei', 'thief'];
function buildCharacters(seatUp) {
  const out = {};
  for (const id in SIDE_POSES) {
    const sp = CAST.cast[id], s = CHAR_SCALE[id] || 1;
    for (const p of SIDE_POSES[id]) out[id + ':' + p] = CHARA.sideFigure(sp, CAST.POSE[p], s);
  }
  for (const id of SEATERS) {
    const sp = CAST.cast[id], s = CHAR_SCALE[id] || 1;
    for (const p in SEAT_POSES) out[id + ':seat_' + p] = CHARA.backSeated(sp, SEAT_POSES[p], s, seatUp);
  }
  const oji = CAST.cast.oji;
  for (const [n, p] of Object.entries({ cook0: { arm: 'cook0' }, cook1: { arm: 'cook1' }, serve: { arm: 'serve', expr: 'happy' }, arms: { arm: 'arms', expr: 'shout' }, happy: { arm: 'cook0', expr: 'happy' }, worry: { arm: 'cook0', expr: 'worry', sweat: true } })) {
    out['oji:front_' + n] = CHARA.frontBust(oji, p, 1, false);
    out['oji:big_' + n] = CHARA.frontBust(oji, p, 1.6, true);
  }
  return out;
}
