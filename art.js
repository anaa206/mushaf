// Drawing: paper, the binding, and the official page artwork.
// The Qur'anic outlines come from pages/NNN.json and are painted exactly as given; only colour is chosen here.
"use strict";
const THEMES = {
  ivory: { name: "Ivory", paper: "#fbf8ef", ink: "#1f2622", tint: "#d3decd", desk: "#94a592", desk2: "#7e907d", art: { band: "#3e5644", deep: "#3e5644", gold: "#b99a55", leaf: "#a9b8a6", petal: "#fbf8f0", core: "#7d4f6d", say: "#f7f5ec", plate: "#e2ebda" } },
  white: { name: "White", paper: "#fdfdfb", ink: "#1e2421", tint: "#d6e0d3", desk: "#9dab9f", desk2: "#87968a", art: { band: "#3e5644", deep: "#3e5644", gold: "#b99a55", leaf: "#a9b8a6", petal: "#fbf8f0", core: "#7d4f6d", say: "#f7f5ec", plate: "#e5ede1" } },
  warm: { name: "Cream", paper: "#f9ebd2", ink: "#241f1b", tint: "#dcdcc0", desk: "#a5a880", desk2: "#8f926a", art: { band: "#3e5644", deep: "#3e5644", gold: "#b99a55", leaf: "#a9b8a6", petal: "#fbf8f0", core: "#7d4f6d", say: "#f7f5ec", plate: "#e7e6c3" } },
  night: { name: "Night", paper: "#18221d", ink: "#dddccb", tint: "#2f4238", desk: "#101713", desk2: "#0a0f0c", art: { band: "#30443a", deep: "#34493d", gold: "#8d7a4c", leaf: "#7f8e7e", petal: "#cfc6b2", core: "#7a5069", say: "#d6cdb9", plate: "#25362c", dim: true }, dark: true },
};
// the decoration's colour: green as drawn, or navy or red. Each changes the border, banners, markers, cover and bars;
// per paper: [tint, desk, desk2, band and ring, leaf, pale fill], and for night its own paper too
const DECORS = {
  green: { bar: "#3e5644", rim: "#123d30", accent: ["#3e5644", "#708f7c"], pin: ["#35503f", "#9db5a4"], cover: ["#1c5a45", "#134636", "#0a2c22", "#0c3327"] },
  navy: { bar: "#2c3c58", rim: "#18243a", accent: ["#2c3c58", "#8197bd"], pin: ["#2f4568", "#a3b4d0"], cover: ["#2a4068", "#1c2d4d", "#0f1a30", "#13213a"], night: "#161d2a",
    ivory: ["#d0d8e4", "#8e9bb0", "#7a879c", "#2c3c58", "#a6b1c4", "#dfe6f0"], white: ["#d4dbe6", "#97a3b6", "#828ea2", "#2c3c58", "#a6b1c4", "#e3e9f2"], warm: ["#d9d6cc", "#a3a28f", "#8d8c79", "#2c3c58", "#a6b1c4", "#e2e0d4"], dark: ["#2c3a52", "#0e131c", "#080b11", "#2e3c56", "#7f8a9e", "#222c3e"] },
  red: { bar: "#6a2a2f", rim: "#45171c", accent: ["#6a2a2f", "#c0868b"], pin: ["#6e2a30", "#d0a3a6"], cover: ["#7a2a30", "#5c1d23", "#3a0f14", "#40141a"], night: "#231719",
    ivory: ["#e6d2d0", "#b49b97", "#9d8480", "#6a2a2f", "#c8a9a6", "#f1e2de"], white: ["#e8d6d4", "#b9a3a0", "#a28c89", "#6a2a2f", "#c8a9a6", "#f3e6e3"], warm: ["#e3cdb8", "#b8a089", "#a18972", "#6a2a2f", "#c8a9a6", "#efdcc6"], dark: ["#4a2c30", "#170e10", "#0f090a", "#52292e", "#9b7f7f", "#36222a"] },
};
let decor = "green";
const dressed = {};
function look(paper, d = decor) { // a paper in the chosen decoration
  const T = THEMES[paper], D = DECORS[d], c = D[T.dark ? "dark" : paper]; if (!c) return T;
  return dressed[d + paper] ||= { ...T, paper: T.dark ? D.night : T.paper, tint: c[0], desk: c[1], desk2: c[2], art: { ...T.art, band: c[3], deep: c[3], leaf: c[4], plate: c[5] } };
}
function setDecor(d) { // the pictures come again in the new colour
  if (!DECORS[d] || d === decor) return; decor = d;
  for (const o of [pictures, shown, pics]) for (const k in o) delete o[k];
}
const decorPath = f => decor === "green" ? f : `decor/${decor}/${f}`;
const PW = 510.236, PH = 729.448, TAU = Math.PI * 2;

function rng(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

// A tile of grain for plain leather; the paper itself is one flat colour.
const grain = {};
function grainTile(kind) {
  if (grain[kind]) return grain[kind];
  const n = 320, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d"), r = rng(77);
  if (kind === "leather") {
    const im = g.createImageData(n, n), pts = [];
    for (let i = 0; i < 5200; i++) pts.push([r() * n, r() * n]);
    const cell = 10, m = n / cell, b = Array.from({ length: m * m }, () => []);
    pts.forEach(p => b[(p[1] / cell | 0) * m + (p[0] / cell | 0)].push(p));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let a = 99, d = 99, cx = x / cell | 0, cy = y / cell | 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const p of b[((cy + j + m) % m) * m + (cx + i + m) % m]) {
        let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); dx = Math.min(dx, n - dx); dy = Math.min(dy, n - dy);
        const q = Math.hypot(dx, dy); if (q < a) { d = a; a = q; } else if (q < d) d = q;
      }
      const e = Math.min(1, (d - a) / 1.7), k = (y * n + x) * 4;
      im.data[k] = im.data[k + 1] = im.data[k + 2] = e < .5 ? 0 : 255; im.data[k + 3] = e < .5 ? 34 * (1 - e * 2) : 10 * (e - .5) * 2;
    }
    g.putImageData(im, 0, 0);
  }
  return grain[kind] = c;
}

function paperBase(g, w, h, dpr, T, spine, seam) { // spine: 1 right edge, -1 left edge, 0 none
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = T.paper; g.fillRect(0, 0, w, h);
  if (!spine) return; // a page on its own is plain paper
  {
    const L = Math.min(w * .13, 80 * dpr), x = spine > 0 ? w : 0, k = g.createLinearGradient(x, 0, x - spine * L, 0);
    const c = T.dark ? "0,0,0" : "30,50,40";
    k.addColorStop(0, `rgba(${c},.16)`); k.addColorStop(.22, `rgba(${c},.065)`); k.addColorStop(.6, `rgba(${c},.018)`); k.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = k; g.fillRect(spine > 0 ? w - L : 0, 0, L, h);
    if (seam) { g.fillStyle = T.dark ? "rgba(205,220,205,.24)" : "rgba(30,50,40,.34)"; g.fillRect(0, 0, Math.max(1, Math.round(dpr)), h); } // the fold of the open book
  }
}

// ---- official page artwork -------------------------------------------------
const pathOf = new Map(); // shared outlines (border, rosettes) are parsed once
function outline(d, shared) {
  if (typeof d === "number") { if (!pathOf.has(d)) pathOf.set(d, new Path2D(shared[d])); return pathOf.get(d); }
  return new Path2D(d);
}
// view: {s, x, y} maps page units to canvas pixels

// ---- arabesque -------------------------------------------------------------
function leaf(g, x, y, a, l, w) {
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(l * .25, -w, l * .75, -w * .9, l, -w * .1); g.bezierCurveTo(l * .7, w * .25, l * .3, w * .7, 0, 0); g.fill(); g.restore();
}
function bloom(g, x, y, r, n, hole) {
  g.beginPath();
  for (let i = 0; i < n; i++) { const a = i / n * TAU; g.moveTo(x, y); g.ellipse(x + Math.cos(a) * r * .58, y + Math.sin(a) * r * .58, r * .42, r * .24, a, 0, TAU); }
  g.fill();
  if (hole) { const f = g.fillStyle; g.fillStyle = hole; g.beginPath(); g.arc(x, y, r * .24, 0, TAU); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(x, y, r * .12, 0, TAU); g.fill(); }
}
// one islimi scroll curling in on itself, leaves budding outward, a flower at its heart
function scroll(g, x, y, r, a0, dir, lw, hole, turns = 1.35) {
  const N = 46, P = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = a0 + dir * t * turns * TAU, q = r * (1 - .72 * t); P.push([x + Math.cos(a) * q, y + Math.sin(a) * q, a]); }
  g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  for (let i = 4; i < N - 5; i += 6) { const p = P[i], s = 1 - i / N * .55, o = (i / 6 | 0) % 2; leaf(g, p[0], p[1], p[2] + dir * (o ? 2.5 : .72), r * .36 * s, r * .12 * s * dir * (o ? -1 : 1)); }
  bloom(g, x, y, r * .27, 6, hole);
}
function lobed(g, cx, cy, rx, ry, n, depth, rot = 0) { // pointed cusps between round lobes
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = rot + i / n * TAU, p = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    if (!i) { g.moveTo(...p); continue; }
    const b = rot + (i - .5) / n * TAU, k = 1 - depth, o = TAU / n * .42;
    const q = (t, f) => [cx + Math.cos(t) * rx * f, cy + Math.sin(t) * ry * f];
    g.bezierCurveTo(...q(b - o, k), ...q(b - o * .5, k), ...q(b, k)); g.bezierCurveTo(...q(b + o * .5, k), ...q(b + o, k), ...p);
  }
  g.closePath();
}

// ---- the binding -----------------------------------------------------------
function paintCover(w, h, dpr, round, font) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"), u = Math.min(w, h * .72), cx = w / 2, cy = h / 2;
  if (round) { g.beginPath(); g.roundRect(0, 0, w, h, [round, 3 * dpr, 3 * dpr, round]); g.clip(); }
  const bg = g.createRadialGradient(cx, h * .38, u * .1, cx, cy, Math.hypot(w, h) * .6);
  const [c0, c1, c2, c3] = DECORS[decor].cover; bg.addColorStop(0, c0); bg.addColorStop(.55, c1); bg.addColorStop(1, c2); g.fillStyle = bg; g.fillRect(0, 0, w, h);

  const deep = c3;
  // gilding is drawn on its own layer so it can be pressed into the leather
  const L = document.createElement("canvas"); L.width = w; L.height = h; const o = L.getContext("2d");
  const gold = o.createLinearGradient(0, 0, w, h);
  [["0", "#a97d35"], [".16", "#e6ca84"], [".32", "#c0934a"], [".47", "#f3e0a6"], [".6", "#c79b50"], [".78", "#e2c57d"], ["1", "#9c7130"]].forEach(s => gold.addColorStop(+s[0], s[1]));
  o.fillStyle = o.strokeStyle = gold;
  const pad = u * .045, B = u * .085, rect = (i, lw) => { o.lineWidth = lw; o.strokeRect(i, i, w - 2 * i, h - 2 * i); };
  rect(pad, u * .006); rect(pad + u * .013, u * .0022);
  const b0 = pad + u * .024, b1 = b0 + B; rect(b0, u * .0032); rect(b1, u * .0032); rect(b1 + u * .012, u * .0065);
  // running vine in the border
  const side = (x0, y0, x1, y1) => {
    const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / (B * 1.45) / 2) * 2), st = len / n, a = Math.atan2(y1 - y0, x1 - x0);
    o.save(); o.translate(x0, y0); o.rotate(a); o.lineWidth = u * .0034; o.beginPath();
    for (let x = 0; x <= len; x += len / (n * 16)) { const y = Math.sin(x / st * Math.PI) * B * .25; x ? o.lineTo(x, y) : o.moveTo(x, y); } o.stroke();
    for (let i = 0; i < n; i++) {
      const m = (i + .5) * st, s = i % 2 ? -1 : 1;
      bloom(o, m, -s * B * .13, B * .25, 8, deep);
      leaf(o, i * st + st * .08, 0, s * .95, B * .4, B * .13 * -s); leaf(o, i * st + st * .02, 0, Math.PI + s * .95, B * .34, B * .11 * s);
      leaf(o, m + B * .14, s * B * .26, -.35 * s, B * .3, B * .1 * s); leaf(o, m - B * .14, s * B * .26, Math.PI + .35 * s, B * .3, -B * .1 * s);
    }
    o.restore();
  };
  const bm = (b0 + b1) / 2, q = B / 2 + u * .004;
  side(bm + q, bm, w - bm - q, bm); side(w - bm - q, h - bm, bm + q, h - bm); side(w - bm, bm + q, w - bm, h - bm - q); side(bm, h - bm - q, bm, bm + q);
  for (const [x, y] of [[bm, bm], [w - bm, bm], [bm, h - bm], [w - bm, h - bm]]) { // eight-pointed stars at the corners
    o.lineWidth = u * .0032;
    for (const r of [0, Math.PI / 4]) { o.save(); o.translate(x, y); o.rotate(r); o.strokeRect(-B * .29, -B * .29, B * .58, B * .58); o.restore(); }
    bloom(o, x, y, B * .24, 8, deep);
  }
  // corner-pieces: quarters of a lobed medallion
  const f = b1 + u * .012, R = u * .2;
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    o.save(); o.translate(sx > 0 ? f : w - f, sy > 0 ? f : h - f); o.scale(sx, sy);
    o.beginPath(); o.rect(0, 0, R * 1.5, R * 1.5); o.clip();
    lobed(o, 0, 0, R, R, 16, .1); o.save(); o.clip();
    scroll(o, R * .37, R * .37, R * .25, Math.PI * 1.25, 1, u * .0034, null); scroll(o, R * .74, R * .2, R * .15, Math.PI, -1, u * .003, null); scroll(o, R * .2, R * .74, R * .15, Math.PI * 1.5, 1, u * .003, null);
    bloom(o, R * .08, R * .08, R * .1, 8); o.restore();
    o.lineWidth = u * .0042; lobed(o, 0, 0, R, R, 16, .1); o.stroke(); o.lineWidth = u * .0016; lobed(o, 0, 0, R * 1.05, R * 1.05, 16, .1); o.stroke();
    o.restore();
  }
  // central shamsah
  const rx = u * .262, ry = Math.min(rx * 1.28, h * .25), K = 16;
  g.save(); lobed(g, cx, cy, rx, ry, K, .1, -Math.PI / 2); g.fillStyle = deep; g.fill(); g.restore();
  const at = fn => { for (let i = 0; i < K; i++) { const a = (i + .5) / K * TAU; fn(a, i); } };
  o.save(); lobed(o, cx, cy, rx, ry, K, .1, -Math.PI / 2); o.clip();
  at((a, i) => scroll(o, cx + Math.cos(a) * rx * .79, cy + Math.sin(a) * ry * .79, u * .035, a + (i % 2 ? 2 : -2), i % 2 ? 1 : -1, u * .0026, deep, 1.15));
  o.restore();
  o.lineWidth = u * .006; lobed(o, cx, cy, rx, ry, K, .1, -Math.PI / 2); o.stroke(); o.lineWidth = u * .002; lobed(o, cx, cy, rx * 1.045, ry * 1.035, K, .1, -Math.PI / 2); o.stroke();
  for (let i = 0; i < K; i++) { // fine rays tipped with buds
    const a = i / K * TAU - Math.PI / 2, c1 = Math.cos(a), s1 = Math.sin(a), e = 1.045, up = Math.abs(s1), l = (i % 2 ? .034 : .05) * (.55 + .45 * up);
    const X = cx + c1 * rx * e, Y = cy + s1 * ry * e, X2 = X + c1 * u * l, Y2 = Y + s1 * u * l;
    o.lineWidth = u * .0022; o.beginPath(); o.moveTo(X, Y); o.lineTo(X2, Y2); o.stroke(); leaf(o, X2, Y2, a, u * .02, u * .006); leaf(o, X2, Y2, a, u * .02, -u * .006); bloom(o, X + c1 * u * l * .55, Y + s1 * u * l * .55, u * .009, 4);
  }
  for (const s of [-1, 1]) { // pendants above and below
    const y = cy + s * (ry * 1.035 + u * .1), y2 = y + s * u * .055;
    if (Math.abs(y2 - cy) > h / 2 - f - u * .06) continue;
    o.lineWidth = u * .0042; lobed(o, cx, y, u * .043, u * .058, 8, .12, -Math.PI / 2); o.stroke(); bloom(o, cx, y, u * .031, 8, deep);
    leaf(o, cx, y2, s * Math.PI / 2, u * .042, u * .011); leaf(o, cx, y2, s * Math.PI / 2, u * .042, -u * .011);
  }
  // title plate
  o.save(); o.globalCompositeOperation = "destination-out"; lobed(o, cx, cy, rx * .62, ry * .6, 12, .07, -Math.PI / 2); o.fill(); o.restore();
  o.lineWidth = u * .0046; lobed(o, cx, cy, rx * .62, ry * .6, 12, .07, -Math.PI / 2); o.stroke(); o.lineWidth = u * .0017; lobed(o, cx, cy, rx * .575, ry * .555, 12, .07, -Math.PI / 2); o.stroke();
  o.textAlign = "center"; o.textBaseline = "alphabetic"; o.direction = "rtl";
  o.font = `${u * .084}px ${font}`; o.fillText("ٱلۡقُرۡءَانُ", cx, cy - u * .012); o.fillText("ٱلۡكَرِيمُ", cx, cy + u * .098);

  g.save(); g.shadowColor = "rgba(0,12,6,.75)"; g.shadowBlur = u * .006; g.shadowOffsetX = u * .0016; g.shadowOffsetY = u * .0032; g.drawImage(L, 0, 0); g.restore();
  g.save(); g.scale(dpr / 1.6, dpr / 1.6); g.fillStyle = g.createPattern(grainTile("leather"), "repeat"); g.fillRect(0, 0, w * 2, h * 2); g.restore();
  // light across the leather, and the groove where the board meets the spine (right edge)
  const sh = g.createLinearGradient(0, 0, w, h); sh.addColorStop(0, "rgba(255,245,210,.13)"); sh.addColorStop(.45, "rgba(255,245,210,0)"); sh.addColorStop(1, "rgba(0,0,0,.24)"); g.fillStyle = sh; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(w, 0, w - u * .05, 0); [[0, .5], [.3, .12], [.55, .34], [.75, .05], [1, 0]].forEach(([p, a]) => gr.addColorStop(p, `rgba(0,18,10,${a})`)); g.fillStyle = gr; g.fillRect(w - u * .05, 0, u * .05, h);
  return c;
}

// The cover pictures. "tall" fills an upright phone; "book" is shown whole everywhere else. The title is set in type, in the empty oval.
const COVERS = { tall: { src: "cover-tall.webp", w: 1056, h: 2263 }, book: { src: "cover-book.webp", w: 1232, h: 1760 }, leather: { src: "cover-leather.webp" },
  backTall: { src: "cover-back-tall.webp", w: 1056, h: 2288 }, backBook: { src: "cover-back-book.webp", w: 1232, h: 1760 } };
const pics = {};
function pic(k) { return pics[k] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pics[k]; no(Error(k)); }; i.src = decorPath(COVERS[k].src); }); }
async function pictureCover(w, h, dpr, full, font) {
  const a = w / h, kind = full && a < .55 ? "tall" : "book", framed = full && kind === "book", K = COVERS[kind];
  const [im, hide] = await Promise.all([pic(kind), framed ? pic("leather") : null]);
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
  let s, x, y;
  if (framed) { // a screen squarer than a phone: the whole cover, set into more of the same leather
    s = Math.min(w * .95 / K.w, h * .95 / K.h); x = (w - K.w * s) / 2; y = (h - K.h * s) / 2;
    g.save(); g.scale(s, s); g.fillStyle = g.createPattern(hide, "repeat"); g.fillRect(0, 0, w / s, h / s); g.restore();
    const l = document.createElement("canvas"); l.width = Math.ceil(K.w * s); l.height = Math.ceil(K.h * s); const q = l.getContext("2d"), f = 14 * s; q.drawImage(im, 0, 0, l.width, l.height); q.globalCompositeOperation = "destination-in";
    for (const [x1, y1] of [[l.width, 0], [0, l.height]]) { const n = x1 || y1, m = q.createLinearGradient(0, 0, x1, y1); m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(f / n, "#000"); m.addColorStop(1 - f / n, "#000"); m.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = m; q.fillRect(0, 0, l.width, l.height); }
    g.drawImage(l, x, y);
  } else {
    if (!full) { g.beginPath(); g.roundRect(0, 0, w, h, [9 * dpr, 3 * dpr, 3 * dpr, 9 * dpr]); g.clip(); }
    s = Math.max(w / K.w, h / K.h); x = (w - K.w * s) / 2; y = (h - K.h * s) / 2; g.drawImage(im, x, y, K.w * s, K.h * s);
  }
  const gr = g.createLinearGradient(w, 0, w * .965, 0); [[0, .42], [.35, .1], [.6, .26], [1, 0]].forEach(([p, o]) => gr.addColorStop(p, `rgba(0,18,8,${o})`)); g.fillStyle = gr; g.fillRect(w * .965, 0, w * .035, h);
  return c;
}

// The back board: plain leather, its spine on the left.
async function backCover(w, h, dpr, full) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
  if (!full) { g.beginPath(); g.roundRect(0, 0, w, h, [3 * dpr, 9 * dpr, 9 * dpr, 3 * dpr]); g.clip(); }
  const k = full && w / h < .55 ? "backTall" : "backBook", K = COVERS[k];
  try { const im = await pic(k), s = Math.max(w / K.w, h / K.h); g.drawImage(im, (w - K.w * s) / 2, (h - K.h * s) / 2, K.w * s, K.h * s); }
  catch { g.fillStyle = "#05321a"; g.fillRect(0, 0, w, h); g.save(); g.scale(dpr / 1.6, dpr / 1.6); g.fillStyle = g.createPattern(grainTile("leather"), "repeat"); g.fillRect(0, 0, w * 2, h * 2); g.restore(); }
  const gr = g.createLinearGradient(0, 0, w * .035, 0); [[0, .42], [.35, .1], [.6, .26], [1, 0]].forEach(([p, o]) => gr.addColorStop(p, `rgba(0,18,8,${o})`)); g.fillStyle = gr; g.fillRect(0, 0, w * .035, h);
  return c;
}

// ---- the page without its border ("Closer") ---------------------------------
// The script stays exactly where and as it is. The border and margin medallions are left out,
// and the heading and page number, which sit outside the border, are brought in beside the text.
function extent(d, m) { // bounds of a relative outline, in page units
  const T = d.match(/[a-z]|-?\d+/gi); let i = 0, x = 0, y = 0, sx = 0, sy = 0, c = "", a = 1e9, b = 1e9, A = -1e9, B = -1e9;
  while (i < T.length) {
    if (/[a-z]/i.test(T[i])) c = T[i++];
    if (c === "z") { x = sx; y = sy; continue; }
    if (c === "h") x += +T[i++]; else if (c === "v") y += +T[i++]; else { const n = c === "c" ? 6 : 2; x += +T[i + n - 2]; y += +T[i + n - 1]; i += n; if (c === "m") { sx = x; sy = y; c = "l"; } }
    if (x < a) a = x; if (x > A) A = x; if (y < b) b = y; if (y > B) B = y;
  }
  const X = [a * m[0] + m[4], A * m[0] + m[4]], Y = [b * m[3] + m[5], B * m[3] + m[5]];
  return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
}
const textCentre = p => p < 3 ? 255 : p % 2 ? 224.5 : 286.5, TEXT_HALF = 165.5;
const bareParts = new WeakMap();
function sortParts(data, shared, page) {
  if (bareParts.has(data)) return bareParts.get(data);
  const c = textCentre(page), body = [], head = [], foot = [], side = []; let border = null;
  for (const it of data.i) {
    const d = typeof it[3] === "number" ? shared[it[3]] : it[3];
    if (d.length > 80000) { body.push(it); continue; } // the script itself
    const b = it[4] = extent(d, it[2]), mid = (b[0] + b[2]) / 2;
    if (it[0] === 1 && b[2] - b[0] > (page < 3 ? 200 : 360)) { border = it; continue; }
    if (page < 3) { if (it[0] !== 2) body.push(it); continue; }
    if (it[0] === 0 && b[3] < 75) head.push([it, b]); else if (it[0] === 0 && b[1] > 650) foot.push([it, b]);
    else if (Math.abs(mid - c) < TEXT_HALF + 4) body.push(it);
    else side.push(it); // a margin medallion or its label
  }
  const R = { body, head, foot, side, border }; bareParts.set(data, R); return R;
}
function paintBare(g, data, shared, view, col, page, A) {
  const P = sortParts(data, shared, page), c = textCentre(page);
  const put = ([k, eo, m, d], s = 1, x = 0, y = 0) => { g.setTransform(view.s, 0, 0, view.s, view.x, view.y); g.transform(s, 0, 0, s, x, y); g.transform(...m); g.fillStyle = col[k]; g.fill(outline(d, shared), eo ? "evenodd" : "nonzero"); };
  paintBody(g, P, shared, view, col, page, A);
  if (P.head.length) { const l = Math.min(...P.head.map(h => h[1][0])), r = Math.max(...P.head.map(h => h[1][2])), b = Math.max(...P.head.map(h => h[1][3])), s = Math.min(1, TEXT_HALF * 2 / (r - l)); P.head.forEach(h => put(h[0], s, c - (l + r) / 2 * s, 86 - b * s)); }
  if (P.foot.length) { const t = Math.min(...P.foot.map(h => h[1][1])); P.foot.forEach(h => put(h[0], 1, 0, 644 - t)); }
  g.setTransform(1, 0, 0, 1, 0, 0);
}

// ---- illumination -----------------------------------------------------------
// The border, surah banner and margin markers are the reader's own pictures. Everything written on
// them, and everything inside the border, is the Complex's outline as given.
const pictures = {}, shown = {}; // shown[name]: [for light paper, dimmed for night]
const picture = name => pictures[name] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { shown[name] = [i]; ok(i); }; i.onerror = () => { delete pictures[name]; no(Error(name)); }; i.src = decorPath(`art-${name}.webp`); });
function pict(name, A) {
  const p = shown[name]; if (!p) return null; if (!A.dim) return p[0];
  if (!p[1]) { const c = p[1] = document.createElement("canvas"), i = p[0]; c.width = i.width; c.height = i.height; const q = c.getContext("2d"); q.drawImage(i, 0, 0); q.globalCompositeOperation = "source-atop"; q.fillStyle = "rgba(12,20,16,.30)"; q.fillRect(0, 0, c.width, c.height); }
  return p[1];
}
// the middle of the surah banner and of the opening pages' nameplate, in their pictures' own pixels, filled with a pale green
const PLATES = { banner: [483,95,483,102,491,107,501,120,512,129,512,138,515,146,524,157,538,164,549,165,556,176,563,180,572,182,1335,182,1350,177,1359,165,1373,163,1383,157,1390,150,1395,141,1397,128,1401,126,1410,115,1426,101,1426,95,1419,91,1412,84,1406,74,1396,67,1394,53,1383,39,1369,32,1358,31,1352,21,1343,16,1333,14,568,15,558,19,552,25,550,31,539,32,526,38,518,46,514,53,512,68,506,71,496,84], opening: [489,396,489,403,499,411,512,428,520,433,525,450,534,460,550,468,567,469,569,471,575,493,1119,493,1126,470,1143,468,1158,461,1169,448,1173,433,1182,427,1194,411,1204,402,1204,396,1191,384,1181,371,1173,366,1172,358,1162,342,1143,332,1126,331,1120,308,575,308,569,329,567,331,547,333,535,339,525,350,520,366,512,371,501,385] };
function plate(g, name, i, x, y, w, A) {
  const p = PLATES[name], s = w / i.width; g.beginPath(); for (let k = 0; k < p.length; k += 2) g.lineTo(x + p[k] * s, y + p[k + 1] * s);
  g.closePath(); g.fillStyle = A.plate; g.fill();
}
const FRAME = 41.58; // the border's depth, in page units
function frame(g, c, A) { const i = pict("border", A); if (i) g.drawImage(i, c - 168.4 - FRAME, 92.8 - FRAME, 336.8 + 2 * FRAME, 543.8 + 2 * FRAME); return !!i; }
function banner(g, b, A) { const i = pict("banner", A), w = b[2] - b[0]; if (i) { const h = w * i.height / i.width, y = (b[1] + b[3]) / 2 - h / 2; plate(g, "banner", i, b[0], y, w, A); g.drawImage(i, b[0], y, w, h); } return !!i; }
// a margin marker, as tall as its words need: the ornament, plain sides drawn out to length, then the foot or the ornament again.
// Its window is see-through in the picture and takes the same pale green as the surah banner.
function marker(g, cx, t, b, long, A) {
  const i = pict("marker", A); if (!i) return false; const w = 42, s = w / i.width, TOP = 1100, FOOT = 1740, x = cx - w / 2, y0 = t - 2.6 - 1049 * s, y1 = b + 4.2 + (i.height - 1770) * s, e = .15;
  const put = (sy, sh, y, h) => g.drawImage(i, 0, sy, i.width, sh, x, y, w, h), a = y0 + TOP * s, z = long ? t + b - a : y1 - (i.height - FOOT) * s, ends = y0 + 1010 * s;
  g.fillStyle = A.plate; g.fillRect(x + 36 * s, ends, w - 72 * s, (long ? t + b - ends : y1 - 34 * s) - ends);
  if (z > a) put(TOP + 10, FOOT - TOP - 20, a - e, z - a + 2 * e); put(0, TOP, y0, TOP * s);
  if (long) { g.save(); g.translate(0, t + b); g.scale(1, -1); put(0, TOP, y0, TOP * s); g.restore(); } else put(FOOT, i.height - FOOT, z, (i.height - FOOT) * s);
  return true;
}
function petal(g, x, y, a, l, w) { const c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + c * u - s * v, y + s * u + c * v]; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(...p(l * .25, w), ...p(l * .62, w), ...p(l, 0)); g.bezierCurveTo(...p(l * .62, -w), ...p(l * .25, -w), x, y); g.fill(); }
// an ayah marker in the manner of the border: a slim ring round a clear centre, a small flower at its head and foot
function ayahMark(g, it, shared, A) {
  const e = it[4], z = (e[2] - e[0]) / 17.2, x = (e[0] + e[2]) / 2, y = (e[1] + e[3]) / 2 + .55 * z, U = Math.PI / 2;
  g.save(); g.translate(x, y); g.scale(z, z); g.lineJoin = "round";
  const shape = new Path2D(); for (const [u, a] of [[-1, -U], [1, U]]) { // ring and pointed tips in one outline
    const A0 = a - .8, A1 = a + .8, r = 8.8, p = q => [Math.cos(q) * r, Math.sin(q) * r], T = u * 12.5; shape[u < 0 ? "moveTo" : "lineTo"](...p(A0));
    const [ax, ay] = p(A0), [bx, by] = p(A1); shape.bezierCurveTo(ax * .86, ay + u * 1.7, ax * .42, u * 10.2, ax * .3, u * 10.8); shape.quadraticCurveTo(ax * .12, u * 11.4, 0, T); shape.quadraticCurveTo(bx * .12, u * 11.4, bx * .3, u * 10.8); shape.bezierCurveTo(bx * .42, u * 10.2, bx * .86, by + u * 1.7, bx, by); shape.arc(0, 0, r, A1, A1 + Math.PI - 1.6);
  }
  shape.closePath();
  g.save(); const hole = new Path2D(); hole.rect(-26, -28, 52, 56); hole.arc(0, 0, 7.1, 0, TAU, true); g.clip(hole, "evenodd"); // the centre keeps its pale green
  const tag = self.tagOf?.(e); if (tag?.gold) { const k = Math.hypot(g.getTransform().a, g.getTransform().b); g.save(); g.shadowColor = tag.glow; g.strokeStyle = tag.gold; g.lineWidth = 2.6; for (const b of [7, 3.5]) { g.shadowBlur = b * k; g.stroke(shape); } g.restore(); } // a saved ayah: a gold edge with a soft glow round it
  g.fillStyle = A.deep; g.fill(shape); g.strokeStyle = A.gold; g.lineWidth = .42; g.stroke(shape);
  for (const u of [-1, 1]) {
    const a = u * U, b = u * 7.75; g.fillStyle = A.leaf; for (const f of [-1, 1]) petal(g, f * .9, b + u * .3, a - f * u * 1.2, 3.2, .5);
    g.fillStyle = A.petal; for (const f of [-1, 1]) petal(g, f * .2, b, a - f * u * .66, 2.5, .72); petal(g, 0, b - u * .1, a, 3.2, .85); g.fillStyle = A.core; petal(g, 0, b, a, 1.8, .42);
  }
  g.restore(); g.strokeStyle = A.petal; g.lineWidth = .4; g.beginPath(); g.arc(0, 0, 7.32, 0, TAU); g.stroke(); g.strokeStyle = A.gold; g.lineWidth = .3; g.beginPath(); g.arc(0, 0, 7.03, 0, TAU); g.stroke(); g.restore();
}
const OPEN = { x: 85.2, y: 125.4, w: 339.8, name: [255, 196, 205.5, 1.22] }; // the panel of the two opening pages, its circle set exactly round the script; the surah's name moves to its plate, a little larger
// a corner of a page in one paper's colours, for settings: border, banner and plain paper, with no script to cut through
async function paintSample(g, T, w, h) {
  g.fillStyle = T.paper; g.fillRect(0, 0, w, h); await Promise.all([picture("border"), picture("banner")]).catch(() => {}); const s = w / 100; g.imageSmoothingQuality = "high"; g.setTransform(s, 0, 0, s, -400 * s, -46 * s);
  if (!frame(g, 286.5, T.art)) { g.fillStyle = T.art.band; g.fillRect(400, 52, 92, 38); g.fillRect(456, 52, 36, 600); } banner(g, [120.2, 98, 452.1, 135], T.art);
}
function paintBody(g, P, shared, view, col, page, A) { // the script, its ayah markers and any surah banner
  const base = () => g.setTransform(view.s, 0, 0, view.s, view.x, view.y); g.imageSmoothingQuality = "high";
  if (page < 3) { base(); const i = pict("opening", A); if (i) plate(g, "opening", i, OPEN.x, OPEN.y, OPEN.w, A), g.drawImage(i, OPEN.x, OPEN.y, OPEN.w, OPEN.w * i.height / i.width); }
  base(); for (const [k, , , , e] of P.body) if (k === 1 && e && e[2] - e[0] <= 300 && e[2] - e[0] > 13) { const z = (e[2] - e[0]) / 17.2; g.fillStyle = self.tagOf?.(e)?.fill || A.plate; g.beginPath(); g.arc((e[0] + e[2]) / 2, (e[1] + e[3]) / 2 + .55 * z, 7.25 * z, 0, TAU); g.fill(); } // pale green inside each ayah circle, laid down before the script
  for (const it of P.body) {
    const [k, eo, m, d, b] = it, wide = k === 1 && b && b[2] - b[0] > 300; base();
    if (k === 1 && !wide) { if (b[2] - b[0] > 13) ayahMark(g, it, shared, A); continue; } // the files hold a few spare scraps under the numbers: no marker for those
    if (wide && banner(g, b, A)) continue;
    g.save(); if (page < 3 && b && b[3] < 210) { const [x, y, to, q] = OPEN.name; g.translate(x, to); g.scale(q, q); g.translate(-(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2); }
    g.transform(...m); g.fillStyle = k === 1 ? A.leaf : col[k]; g.fill(outline(d, shared), eo ? "evenodd" : "nonzero"); g.restore();
  }
}
// tight: the sides run off the screen to leave room for the script
function paintSoft(g, data, shared, view, col, page, A, tight) {
  const P = sortParts(data, shared, page), c = textCentre(page), base = (x = 0) => g.setTransform(view.s, 0, 0, view.s, view.x + x * view.s, view.y);
  const put = ([, eo, m, d], fill, q = 1, x = 0, y = 0) => { base(); g.transform(q, 0, 0, q, x, y); g.transform(...m); g.fillStyle = fill; g.fill(outline(d, shared), eo ? "evenodd" : "nonzero"); };
  base(); g.imageSmoothingQuality = "high"; if (P.border && !frame(g, c, A)) put(P.border, A.band);
  if (!tight) { // markers stand a little further out, clear of the border, each with its own label
    let pale = true; const off = page % 2 ? 6 : -6, text = P.side.filter(it => it[0] !== 1);
    for (const it of P.side) if (it[0] === 1) { const e = it[4], L = text.map(l => l[4]).filter(l => l[1] >= e[1] - 2 && l[3] <= e[3] + 2); base(off); if (!L.length || !marker(g, (e[0] + e[2]) / 2, Math.min(...L.map(l => l[1])), Math.max(...L.map(l => l[3])), e[3] - e[1] > 130, A)) { pale = false; put(it, A.band, 1, off); } }
    text.forEach(it => put(it, pale ? col[0] : A.say, 1, off));
  }
  paintBody(g, P, shared, view, col, page, A);
  const H = P.head, l = Math.min(...H.map(h => h[1][0])), r = Math.max(...H.map(h => h[1][2])), b = Math.max(...H.map(h => h[1][3])), q = tight && H.length ? Math.min(1, TEXT_HALF * 2 / (r - l)) : 1; // heading and page number make room for the border
  H.forEach(h => tight ? put(h[0], col[0], q, c - (l + r) / 2 * q, b - b * q - 9) : put(h[0], col[0], 1, 0, -9)); P.foot.forEach(h => put(h[0], col[0], 1, 0, 8));
  g.setTransform(1, 0, 0, 1, 0, 0);
}
