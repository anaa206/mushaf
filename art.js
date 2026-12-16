// Drawing: paper, the binding, and the official page artwork.
// The Qur'anic outlines come from pages/NNN.json and are painted exactly as given; only colour is chosen here.
"use strict";
const THEMES = {
  cream: { name: "Cream", paper: "#f5ead0", ink: "#2a2018", tint: "#dfcb98", desk: "#a98f6b", desk2: "#8d7452", orn: "#b99a55" },
  ivory: { name: "Ivory", paper: "#faf5e7", ink: "#231f20", tint: "#c9d9b2", desk: "#b9ab8e", desk2: "#9c8d6f", orn: "#8fa873" },
  sand:  { name: "Sand",  paper: "#e9d7b4", ink: "#33241a", tint: "#cfae7c", desk: "#8d7150", desk2: "#6e5639", orn: "#a67f48" },
  night: { name: "Night", paper: "#211a13", ink: "#d9c8a6", tint: "#4b3b26", desk: "#17110b", desk2: "#0c0805", orn: "#7d6339", dark: true },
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

function paperBase(g, w, h, dpr, T, spine) { // spine: 1 right edge, -1 left edge, 0 none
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
    k.addColorStop(0, `rgba(${c},.34)`); k.addColorStop(.22, `rgba(${c},.14)`); k.addColorStop(.6, `rgba(${c},.04)`); k.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = k; g.fillRect(spine > 0 ? w - L : 0, 0, L, h);
  }
}

// ---- official page artwork -------------------------------------------------
const pathOf = new Map(); // shared outlines (border, rosettes) are parsed once
function outline(d, shared) {
  if (typeof d === "number") { if (!pathOf.has(d)) pathOf.set(d, new Path2D(shared[d])); return pathOf.get(d); }
  return new Path2D(d);
}
// view: {s, x, y} maps page units to canvas pixels
function paintArtwork(g, data, shared, view, col, page, orn) {
  const base = [view.s, 0, 0, view.s, view.x, view.y]; let firstTint = true;
  for (const [c, eo, m, d] of data.i) {
    g.setTransform(...base); g.transform(...m);
    g.fillStyle = col[c]; g.fill(outline(d, shared), eo ? "evenodd" : "nonzero");
    if (c === 1 && firstTint && orn && page < 3) { firstTint = false; g.setTransform(...base); openingOrnament(g, orn); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
}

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
function openingOrnament(g, color) { // decoration for the tinted panel of the two opening pages only
  g.save(); g.beginPath(); g.rect(115, 167, 281, 395); g.arc(255, 364, 127, 0, TAU, true); g.clip("evenodd");
  g.strokeStyle = g.fillStyle = color; g.globalAlpha = .62;
  g.lineWidth = .9; g.strokeRect(119, 171, 273, 387); g.lineWidth = .5; g.strokeRect(122.5, 174.5, 266, 380);
  g.beginPath(); g.arc(255, 364, 123, 0, TAU); g.lineWidth = 1; g.stroke(); g.beginPath(); g.arc(255, 364, 126.6, 0, TAU); g.lineWidth = .5; g.stroke();
  const tri = [[153, 205, 25], [357, 205, 25], [153, 523, 25], [357, 523, 25]];
  tri.forEach(([x, y, r], i) => scroll(g, x, y, r, i % 2 ? Math.PI : 0, (i === 0 || i === 3) ? 1 : -1, .8, null));
  for (const [x, y, r, d] of [[200, 522, 16, 1], [310, 522, 16, -1], [141, 251, 14, -1], [369, 251, 14, 1], [141, 478, 14, 1], [369, 478, 14, -1], [232, 531, 10, -1], [278, 531, 10, 1]]) scroll(g, x, y, r, d > 0 ? 0 : Math.PI, d, .7, null);
  bloom(g, 255, 527, 11, 8);
  g.restore();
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
    const b = extent(d, it[2]), mid = (b[0] + b[2]) / 2;
    if (it[0] === 1 && b[2] - b[0] > (page < 3 ? 200 : 360)) { border = it; continue; }
    if (page < 3) { if (it[0] !== 2) body.push(it); continue; }
    if (it[0] === 0 && b[3] < 75) head.push([it, b]); else if (it[0] === 0 && b[1] > 650) foot.push([it, b]);
    else if (Math.abs(mid - c) < TEXT_HALF + 4) body.push(it);
    else side.push(it); // a margin medallion or its label
  }
  const R = { body, head, foot, side, border }; bareParts.set(data, R); return R;
}
function paintBare(g, data, shared, view, col, page) {
  const P = sortParts(data, shared, page), c = textCentre(page);
  const put = ([k, eo, m, d], s = 1, x = 0, y = 0) => { g.setTransform(view.s, 0, 0, view.s, view.x, view.y); g.transform(s, 0, 0, s, x, y); g.transform(...m); g.fillStyle = col[k]; g.fill(outline(d, shared), eo ? "evenodd" : "nonzero"); };
  P.body.forEach(it => put(it));
  if (P.head.length) { const l = Math.min(...P.head.map(h => h[1][0])), r = Math.max(...P.head.map(h => h[1][2])), b = Math.max(...P.head.map(h => h[1][3])), s = Math.min(1, TEXT_HALF * 2 / (r - l)); P.head.forEach(h => put(h[0], s, c - (l + r) / 2 * s, 86 - b * s)); }
  if (P.foot.length) { const t = Math.min(...P.foot.map(h => h[1][1])); P.foot.forEach(h => put(h[0], 1, 0, 644 - t)); }
  g.setTransform(1, 0, 0, 1, 0, 0);
}

// ---- the page with the Complex's border, softened ---------------------------
// Its outline is unchanged; the solid colour becomes a pale wash with a fine edge, and a vine runs along it.
function vine(g, x0, y0, x1, y1, B, lw) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / (B * 2.1) / 2) * 2), st = len / n;
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.lineWidth = lw; g.beginPath();
  for (let i = 0; i <= n * 14; i++) { const x = i * st / 14, y = Math.sin(x / st * Math.PI) * B * .27; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let i = 0; i < n; i++) {
    const m = (i + .5) * st, s = i % 2 ? -1 : 1; bloom(g, m, -s * B * .14, B * .21, 6);
    leaf(g, i * st + st * .1, 0, s * .9, B * .42, -B * .12 * s); leaf(g, i * st + st * .02, 0, Math.PI + s * .9, B * .36, B * .1 * s);
    leaf(g, m + B * .16, s * B * .27, -.3 * s, B * .34, B * .09 * s); leaf(g, m - B * .16, s * B * .27, Math.PI + .3 * s, B * .34, -B * .09 * s);
  }
  g.restore();
}
// tight: the sides run off the screen to leave room for the script
function paintSoft(g, data, shared, view, col, page, orn, tight) {
  const P = sortParts(data, shared, page), c = textCentre(page), base = () => g.setTransform(view.s, 0, 0, view.s, view.x, view.y);
  const put = ([k, eo, m, d], alpha = 1, q = 1, x = 0, y = 0) => { base(); g.transform(q, 0, 0, q, x, y); g.transform(...m); g.globalAlpha = alpha; g.fillStyle = col[k]; g.fill(outline(d, shared), eo ? "evenodd" : "nonzero"); g.globalAlpha = 1; };
  if (P.border) {
    put(P.border, .42); const m = P.border[2]; g.strokeStyle = orn; g.globalAlpha = .8; g.lineWidth = .55 / Math.abs(m[0]); g.stroke(outline(P.border[3], shared));
    base(); g.fillStyle = g.strokeStyle = orn;
    if (page < 3) { g.globalAlpha = 1; openingOrnament(g, orn); }
    else {
      g.globalAlpha = .62; const l = c - 183, r = c + 183, t = 78, b = 651, B = 15;
      if (tight) for (const y of [t, b]) vine(g, c - 178, y, c + 178, y, B, .55);
      else {
        vine(g, l + 8, t, r - 8, t, B, .55); vine(g, r - 8, b, l + 8, b, B, .55); vine(g, r, t + 8, r, b - 8, B, .55); vine(g, l, b - 8, l, t + 8, B, .55);
        for (const x of [l, r]) for (const y of [t, b]) bloom(g, x, y, 6, 8);
      }
      g.lineWidth = .3; g.strokeRect(c - 168.4, 92.8, 336.8, 543.8);
    }
    g.globalAlpha = 1;
  }
  if (!tight) P.side.forEach(it => put(it, it[0] === 1 ? .6 : 1));
  if (page < 3) for (const it of data.i) if (it[0] === 2) put(it); // the plates behind the text
  P.body.forEach(it => put(it, it[0] === 1 && typeof it[3] === "number" ? .8 : 1));
  const H = P.head, l = Math.min(...H.map(h => h[1][0])), r = Math.max(...H.map(h => h[1][2])), b = Math.max(...H.map(h => h[1][3])), q = tight && H.length ? Math.min(1, TEXT_HALF * 2 / (r - l)) : 1;
  H.forEach(h => tight ? put(h[0], 1, q, c - (l + r) / 2 * q, b - b * q) : put(h[0])); P.foot.forEach(h => put(h[0]));
  g.setTransform(1, 0, 0, 1, 0, 0);
}
