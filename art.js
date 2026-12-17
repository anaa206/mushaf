// Drawing: paper, the binding, and the official page artwork.
// The Qur'anic outlines come from pages/NNN.json and are painted exactly as given; only colour is chosen here.
"use strict";
const THEMES = {
  cream: { name: "Cream", paper: "#f5ead0", ink: "#2a2018", tint: "#dfcb98", desk: "#a98f6b", desk2: "#8d7452", art: { band: "#4f7d66", deep: "#2f6049", gold: "#ecd9a0", line: "#c8a85c", leaf: "#a9cbb0", pink: "#eeb0b8", core: "#fff3d0", say: "#fdf4de" } },
  ivory: { name: "Ivory", paper: "#faf5e7", ink: "#231f20", tint: "#c9d9b2", desk: "#b9ab8e", desk2: "#9c8d6f", art: { band: "#4f7d66", deep: "#2f6049", gold: "#efdfae", line: "#c8a85c", leaf: "#b1d0b8", pink: "#f0b4bd", core: "#fff6dc", say: "#fffaec" } },
  sand:  { name: "Sand",  paper: "#e9d7b4", ink: "#33241a", tint: "#cfae7c", desk: "#8d7150", desk2: "#6e5639", art: { band: "#4a745d", deep: "#2c5943", gold: "#ecd59a", line: "#bd9a4e", leaf: "#a3c2a5", pink: "#eaa8ae", core: "#fdebc4", say: "#f9ecd0" } },
  night: { name: "Night", paper: "#211a13", ink: "#d9c8a6", tint: "#4b3b26", desk: "#17110b", desk2: "#0c0805", art: { band: "#2d5041", deep: "#264738", gold: "#bda368", line: "#8f7740", leaf: "#6f9a80", pink: "#c98a94", core: "#ecd9ac", say: "#e6d6b4" }, dark: true },
};
const PW = 510.236, PH = 729.448, TAU = Math.PI * 2;

function rng(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

// A tile of soft fibre and grain, reused for paper and leather.
const grain = {};
function grainTile(kind) {
  if (grain[kind]) return grain[kind];
  const n = 320, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d"), r = rng(kind === "leather" ? 77 : 41);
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
  } else {
    const im = g.createImageData(n, n);
    for (let k = 0; k < n * n * 4; k += 4) { const v = r(); im.data[k] = v < .5 ? 90 : 255; im.data[k + 1] = v < .5 ? 60 : 250; im.data[k + 2] = v < .5 ? 20 : 235; im.data[k + 3] = Math.abs(v - .5) * 22; }
    g.putImageData(im, 0, 0);
    for (let i = 0; i < 130; i++) {
      const x = r() * n, y = r() * n, a = r() * TAU, l = 6 + r() * 22;
      g.strokeStyle = r() < .6 ? "rgba(110,75,25,.055)" : "rgba(255,252,240,.12)"; g.lineWidth = .5 + r() * .7;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + r() * 5, y + Math.sin(a) * l / 2 + r() * 5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  }
  return grain[kind] = c;
}

function paperBase(g, w, h, dpr, T, spine, seam) { // spine: 1 right edge, -1 left edge, 0 none
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = T.paper; g.fillRect(0, 0, w, h);
  g.save(); g.scale(dpr / 1.5, dpr / 1.5); g.globalAlpha = T.dark ? .35 : 1;
  g.fillStyle = g.createPattern(grainTile("paper"), "repeat"); g.fillRect(0, 0, w * 1.5 / dpr, h * 1.5 / dpr); g.restore();
  const v = g.createRadialGradient(w / 2, h * .45, Math.min(w, h) * .3, w / 2, h / 2, Math.hypot(w, h) * .62);
  v.addColorStop(0, "rgba(120,80,20,0)"); v.addColorStop(1, T.dark ? "rgba(0,0,0,.28)" : "rgba(120,80,20,.13)");
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  if (spine) {
    const L = Math.min(w * .13, 80 * dpr), x = spine > 0 ? w : 0, k = g.createLinearGradient(x, 0, x - spine * L, 0);
    const c = T.dark ? "0,0,0" : "85,52,12";
    k.addColorStop(0, `rgba(${c},.16)`); k.addColorStop(.22, `rgba(${c},.065)`); k.addColorStop(.6, `rgba(${c},.018)`); k.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = k; g.fillRect(spine > 0 ? w - L : 0, 0, L, h);
    if (seam) { g.fillStyle = T.dark ? "rgba(225,200,155,.3)" : "rgba(85,52,12,.42)"; g.fillRect(0, 0, Math.max(1, Math.round(dpr)), h); } // the fold of the open book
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
  bg.addColorStop(0, "#1c5a45"); bg.addColorStop(.55, "#134636"); bg.addColorStop(1, "#0a2c22"); g.fillStyle = bg; g.fillRect(0, 0, w, h);

  const deep = "#0c3327";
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
const COVERS = { tall: { src: "cover-tall.webp", w: 1056, h: 2288, oval: [530.5, 1120, 118] }, book: { src: "cover-book.webp", w: 1232, h: 1760, oval: [617.5, 884.5, 150] }, leather: { src: "cover-leather.webp" },
  backTall: { src: "cover-back-tall.webp", w: 1056, h: 2288 }, backBook: { src: "cover-back-book.webp", w: 1232, h: 1760 } };
const pics = {};
function pic(k) { return pics[k] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pics[k]; no(Error(k)); }; i.src = COVERS[k].src; }); }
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
  const [ox, oy, r] = K.oval, X = x + ox * s, Y = y + oy * s, R = r * s, gold = g.createLinearGradient(X - R, Y - R, X + R, Y + R);
  [[0, "#b98322"], [.25, "#f4cf5e"], [.45, "#cf9a2c"], [.62, "#ffe391"], [.82, "#d7a334"], [1, "#a8751b"]].forEach(([p, k]) => gold.addColorStop(p, k));
  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.direction = "rtl"; g.font = `${R * .64}px ${font}`;
  const say = () => { g.fillText("ٱلۡقُرۡءَانُ", X, Y - R * .13); g.fillText("ٱلۡكَرِيمُ", X, Y + R * .7); };
  g.save(); g.shadowColor = "rgba(0,14,6,.85)"; g.shadowBlur = R * .05; g.shadowOffsetX = R * .012; g.shadowOffsetY = R * .03; g.fillStyle = gold; say(); g.restore();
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
// The Complex's outlines for the border, banners and margin markers, coloured green, with gold
// filigree, a vine and small pink flowers drawn along them. A is the paper's palette (THEMES[..].art).
function curl(g, x, y, r, a0, dir, turns = 1.2) { // one hair-fine spiral with buds
  g.beginPath(); for (let i = 0; i <= 22; i++) { const t = i / 22, a = a0 + dir * t * turns * TAU, q = r * (1 - .8 * t); i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke();
  g.beginPath(); g.arc(x, y, r * .17, 0, TAU); g.fill();
  for (const t of [.12, .42]) { const a = a0 + dir * t * turns * TAU, q = r * (1 - .8 * t); leaf(g, x + Math.cos(a) * q, y + Math.sin(a) * q, a + dir * .7, r * .5, r * .15 * dir); }
}
function flower(g, x, y, r, A, n = 5) { g.fillStyle = A.pink; bloom(g, x, y, r, n); g.fillStyle = A.core; g.beginPath(); g.arc(x, y, r * .23, 0, TAU); g.fill(); }
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
// a vine of width B from one point to another, filigree behind it
function garland(g, x0, y0, x1, y1, B, A, lw = .6, cell = 2.1) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / (B * cell) / 2) * 2), st = len / n;
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.lineCap = "round";
  g.strokeStyle = g.fillStyle = A.gold; g.lineWidth = lw * .5; g.globalAlpha = .85;
  for (let i = 0; i < n; i++) {
    const m = (i + .5) * st, u = i % 2 ? 1 : -1; // u: the side the flower is on
    for (const f of [-1, 1]) { curl(g, m + f * B * .54, u * B * .2, B * .19, f > 0 ? Math.PI : 0, f * u); curl(g, m + f * B * .34, -u * B * .42, B * .11, f > 0 ? Math.PI : 0, -f * u, 1.1); curl(g, m + f * B * .86, u * B * .4, B * .085, f > 0 ? 0 : Math.PI, f * u, 1); dot(g, m + f * B * .17, u * B * .42, B * .022); }
    dot(g, m, u * B * .46, B * .03); dot(g, m, -u * B * .47, B * .026);
    if (i) for (const f of [-1, 1]) dot(g, i * st, f * B * .4, B * .03);
  }
  g.globalAlpha = 1; g.strokeStyle = A.gold; g.lineWidth = lw; g.beginPath();
  for (let i = 0; i <= n * 14; i++) { const x = i * st / 14, y = Math.sin(x / st * Math.PI) * B * .27; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let i = 0; i < n; i++) {
    const m = (i + .5) * st, q = i % 2 ? -1 : 1; g.fillStyle = A.leaf;
    leaf(g, i * st + st * .1, 0, q * .9, B * .36, -B * .1 * q); leaf(g, i * st + st * .02, 0, Math.PI + q * .9, B * .31, B * .085 * q);
    leaf(g, m + B * .16, q * B * .27, -.3 * q, B * .3, B * .08 * q); leaf(g, m - B * .16, q * B * .27, Math.PI + .3 * q, B * .3, -B * .08 * q);
    flower(g, m, -q * B * .13, B * .235, A);
  }
  g.restore();
}
function banner(g, b, A) { // b: its bounds. The name plate covers the middle.
  const [l, t, r, d] = b, c = (l + r) / 2, y = (t + d) / 2, h = d - t;
  g.strokeStyle = A.line; g.lineWidth = .7; g.strokeRect(l + 1.9, t + 1.9, r - l - 3.8, h - 3.8); g.strokeStyle = A.gold; g.lineWidth = .28; g.strokeRect(l + 3.4, t + 3.4, r - l - 6.8, h - 6.8);
  for (const f of [-1, 1]) { garland(g, c + f * 157.5, y, c + f * 85, y, h * .66, A, .62, 1.48); g.strokeStyle = g.fillStyle = A.gold; g.lineWidth = .3; for (const u of [-1, 1]) curl(g, c + f * 68, y + u * h * .33, 3.2, f > 0 ? 0 : Math.PI, f * u); }
}
// an ayah marker inside the Complex's own outline: a clear centre for the number, ornament above and below it
function ayahMark(g, it, shared, A) {
  const [, , m, d, e] = it, o = outline(d, shared), k = Math.abs(m[0]), x = (e[0] + e[2]) / 2, z = (e[2] - e[0]) / 17.2, y = (e[1] + e[3]) / 2 + .7 * z, r = 7.5 * z;
  g.save(); g.beginPath(); g.rect(e[0] - 2, e[1] - 2, e[2] - e[0] + 4, e[3] - e[1] + 4); g.arc(x, y, r, 0, TAU, true); g.clip("evenodd"); // nothing is drawn in the centre
  g.save(); g.transform(...m); g.fillStyle = A.deep; g.fill(o); g.strokeStyle = A.line; g.lineWidth = .5 * z / k; g.stroke(o); g.restore();
  for (const u of [-1, 1]) {
    const t = y + u * (r + 1.75 * z); g.fillStyle = A.gold;
    for (const f of [-1, 1]) { leaf(g, x + f * 1.5 * z, t + u * .2 * z, f > 0 ? -u * .5 : Math.PI + u * .5, 4.4 * z, .9 * z * f * u); dot(g, x + f * 6.5 * z, y + u * 5.2 * z, .36 * z); }
    g.fillStyle = A.pink; bloom(g, x, t, 1.65 * z, 5); g.fillStyle = A.core; dot(g, x, t, .5 * z);
  }
  g.restore(); g.strokeStyle = A.line; g.lineWidth = .55 * z; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
}
// The two opening pages carry no banner of their own, so they borrow the one used on every other page (here from page 342).
const BANNER = [[0.0013333333,0,0,-0.0013333333,336.53773,97.95187],"m0 0c247-19 827-89 1475-556 647-467 1365-1331 1884-2940 3-8 9-15 18-17 2-1 4-1 7-1 6 0 12 2 16 6 789 654 1469 1028 2069 1193 253 69 491 102 718 102 309 0 596-60 866-167 468-186 888-515 1287-920 399-405 776-886 1160-1377 3-4 6-7 9-10 615-785 1250-1594 2020-2144 582-415 1242-682 2029-682 229 0 470 23 722 71l91 18 50-77c416-636 1871-2716 4271-3802l96-43-17-104c-19-121-30-247-30-374 0-162 17-320 48-472l23-107-101-45c-2412-1084-3873-3174-4290-3810l-50-77-91 17c-252 48-493 71-722 71-787 0-1447-267-2029-682-770-550-1405-1358-2020-2143-1-2-2-3-3-4-2-2-4-5-6-7-384-490-761-971-1160-1376-399-406-819-734-1287-920-270-107-557-167-866-167-227 0-465 32-718 102-600 165-1280 540-2069 1193-4 4-10 6-16 6-3 0-5-1-7-1-9-3-15-9-18-17-519-1609-1237-2473-1884-2940-648-467-1227-538-1475-557-167-12-512-16-898-16-194 0-397 1-593 3-589 4-1118 13-1118 13h-19453-29803-21168c0 0-529-9-1117-13-197-2-400-3-594-3-386 0-731 4-897 16-248 18-828 90-1475 557-647 467-1365 1331-1884 2940-3 8-10 14-18 17-2 0-4 1-7 1-6 0-12-2-17-6-789-654-1469-1028-2068-1193-253-70-492-102-719-102-309 0-595 60-865 167-469 186-889 514-1287 920-399 405-776 886-1161 1376-2 3-4 6-6 8-617 788-1252 1596-2022 2146-583 415-1243 682-2029 682-230 0-470-23-723-71l-90-17-51 77c-416 636-1877 2726-4289 3810l-100 45 22 107c31 152 47 310 47 472 0 127-10 252-30 374l-16 104 96 43c2400 1086 3855 3167 4270 3802l51 77 90-18c253-48 493-71 723-71 786 0 1446 267 2029 682 770 550 1405 1359 2020 2144 1 1 2 2 3 3 1 2 3 5 5 7 385 491 762 972 1161 1377 398 405 818 734 1287 920 270 107 556 167 866 167 226 0 465-33 718-102 599-165 1279-539 2068-1193 5-4 11-6 17-6 3 0 5 0 7 1 8 2 15 9 18 17 519 1609 1237 2473 1884 2940 647 467 1227 537 1474 556 167 12 513 16 899 16 193 0 396-1 593-2 588-5 1117-14 1117-14h19746 30856 19824c0 0 527 9 1116 14 196 1 400 2 593 2 386 0 731-4 898-16m-162277-25767h248913v27816h-248913z"], OPEN = { s: .72, y: 232, drop: 36 };
function openingBanner(g, A) {
  const s = OPEN.s; g.save(); g.transform(s, 0, 0, s, 255 - 286.15 * s, OPEN.y - 113.75 * s); g.save(); g.transform(...BANNER[0]); g.fillStyle = A.deep; g.fill(new Path2D(BANNER[1]), "evenodd"); g.restore(); banner(g, [120.2, 95.2, 452.1, 132.3], A); g.restore();
}
function paintBody(g, P, shared, view, col, page, A) { // the script, its ayah markers and any surah banner
  const base = () => g.setTransform(view.s, 0, 0, view.s, view.x, view.y);
  if (page < 3) { base(); openingBanner(g, A); }
  for (const it of P.body) {
    const [k, eo, m, d, b] = it, wide = k === 1 && b && b[2] - b[0] > 300; base();
    if (k === 1 && !wide) { ayahMark(g, it, shared, A); continue; }
    g.save(); if (page < 3 && b && b[3] < 210) g.translate(0, OPEN.drop); // the surah's name, set into its banner
    g.transform(...m); g.fillStyle = k === 1 ? A.deep : col[k]; g.fill(outline(d, shared), eo ? "evenodd" : "nonzero"); g.restore();
    if (wide) banner(g, b, A);
  }
}
function marker(g, it, shared, A) { // a hizb, juz or sajdah marker in the margin
  const [, , m, d, e] = it, o = outline(d, shared), x = (e[0] + e[2]) / 2, h = e[3] - e[1], k = Math.abs(m[0]);
  g.save(); g.transform(...m); g.fillStyle = A.deep; g.fill(o); g.strokeStyle = A.line; g.lineWidth = 1 / k; g.stroke(o); g.clip(o); g.transform(1 / m[0], 0, 0, 1 / m[3], -m[4] / m[0], -m[5] / m[3]);
  const both = h > 96, ys = h > 130 ? [e[1] + 42, e[3] - 42] : both ? [e[1] + 21, e[3] - 21] : [e[1] + (h < 90 ? 38 : 39)], z = h > 130 || !both ? 1 : .7;
  ys.forEach((y, i) => {
    const u = i ? -1 : 1; g.strokeStyle = g.fillStyle = A.gold; g.lineWidth = .32;
    for (const f of [-1, 1]) { curl(g, x + f * 11 * z, y + u * 7 * z, 4 * z, f > 0 ? Math.PI : 0, f * u); curl(g, x + f * 7 * z, y - u * 9 * z, 3 * z, f > 0 ? Math.PI : 0, -f * u); dot(g, x + f * 16 * z, y, .5); }
    dot(g, x, y - u * 15 * z, .6); g.fillStyle = A.leaf; for (const f of [-1, 1]) { leaf(g, x + f * 5 * z, y, f > 0 ? 0 : Math.PI, 8.5 * z, 2 * f); leaf(g, x + f * 2.5 * z, y - u * 4.5 * z, -u * (Math.PI / 2 - f * .5 * u), 7 * z, 1.7 * f); }
    flower(g, x, y, 5.8 * z, A, 8);
  });
  g.restore();
}
// tight: the sides run off the screen to leave room for the script
function paintSoft(g, data, shared, view, col, page, A, tight) {
  const P = sortParts(data, shared, page), c = textCentre(page), base = () => g.setTransform(view.s, 0, 0, view.s, view.x, view.y);
  const put = ([, eo, m, d], fill, q = 1, x = 0, y = 0) => { base(); g.transform(q, 0, 0, q, x, y); g.transform(...m); g.fillStyle = fill; g.fill(outline(d, shared), eo ? "evenodd" : "nonzero"); };
  if (P.border) {
    put(P.border, A.band); g.strokeStyle = A.line; g.lineWidth = .8 / Math.abs(P.border[2][0]); g.stroke(outline(P.border[3], shared)); base();
    {
      const l = c - 181, r = c + 181, t = 80, b = 649, B = 17;
      if (tight) for (const y of [t, b]) garland(g, c - 178, y, c + 178, y, B, A);
      else {
        garland(g, l + 7, t, r - 7, t, B, A); garland(g, r - 7, b, l + 7, b, B, A); garland(g, r, t + 7, r, b - 7, B, A); garland(g, l, b - 7, l, t + 7, B, A);
        for (const x of [l, r]) for (const y of [t, b]) flower(g, x, y, 6, A, 8);
      }
      g.strokeStyle = A.gold; g.lineWidth = .35; g.strokeRect(c - 172.2, 88.6, 344.4, 552); g.strokeStyle = A.line; g.lineWidth = .5; g.strokeRect(c - 168.4, 92.8, 336.8, 543.8);
    }
  }
  if (!tight) { P.side.forEach(it => { if (it[0] === 1) { base(); marker(g, it, shared, A); } }); P.side.forEach(it => it[0] === 1 || put(it, A.say)); }
  paintBody(g, P, shared, view, col, page, A);
  const H = P.head, l = Math.min(...H.map(h => h[1][0])), r = Math.max(...H.map(h => h[1][2])), b = Math.max(...H.map(h => h[1][3])), q = tight && H.length ? Math.min(1, TEXT_HALF * 2 / (r - l)) : 1;
  H.forEach(h => tight ? put(h[0], col[0], q, c - (l + r) / 2 * q, b - b * q) : put(h[0], col[0])); P.foot.forEach(h => put(h[0], col[0]));
  g.setTransform(1, 0, 0, 1, 0, 0);
}
