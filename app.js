"use strict";
(async () => {
const $ = s => document.querySelector(s), LAST = 604;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const book = $("#book"), scroller = $("#scroll"), bar = $("#bar"), menu = $("#menu"), veil = $("#veil");

// ---- saved state -----------------------------------------------------------
const KEY = "mushaf.v1";
// pins: the movable bookmarks, one per reading session. marks: saved ayat. lights: highlighted ayat.
let st = { page: 1, pins: [], marks: [], lights: [], set: { lang: /^ar/i.test(navigator.language || "") ? "ar" : "en", paper: "ivory", turn: "paper", layout: "auto", fit: "close", sound: "off", awake: "on", buzz: "off", decor: "green", trans: "sahih", trOpen: "off", reciter: "husary" }, u: 0 };
const RECITERS = { husary: "Husary_128kbps", husaryT: "Husary_Muallim_128kbps", basit: "Abdul_Basit_Murattal_192kbps", matroud: "Abdullah_Matroud_128kbps", hudhaify: "Hudhaify_128kbps", muaiqly: "MaherAlMuaiqly128kbps", ayyoub: "Muhammad_Ayyoub_128kbps", minshawi: "Minshawy_Murattal_128kbps", ghamdi: "Ghamadi_40kbps", shuraym: "Saood_ash-Shuraym_128kbps", basfar: "Abdullah_Basfar_192kbps", abbad: "Fares_Abbad_64kbps" }; // EveryAyah folders
const SHADES = [["#23876a", "#5fcba3"], ["#c2402f", "#f2897a"], ["#2a6fc0", "#79b4f2"], ["#8a4a9c", "#cf94e0"], ["#c48a0e", "#f3c64e"], ["#c4487f", "#f297bf"], ["#d06a1c", "#f5a463"]]; // jade, madder red, lapis, plum, gold, rose, saffron: bright, and at home beside the green and gold
const shade = c => (SHADES[c] || SHADES[0])[THEMES[st.set.paper].dark ? 1 : 0];
const LIGHTS = [["255,200,30,.4", "255,206,70,.34"], ["80,190,130,.33", "110,215,155,.3"], ["70,160,240,.32", "110,185,250,.32"], ["245,105,135,.32", "250,130,160,.32"], ["160,110,235,.3", "185,145,250,.33"]]; // on light paper, on dark paper
const light = (c, swatch) => { const v = LIGHTS[c][THEMES[st.set.paper].dark ? 1 : 0].split(","); if (swatch) v[3] = v[3] * 2.2; return `rgba(${v})`; };
function carryPin(o) { // the single pin of earlier versions becomes the first bookmark
  st.pins = Array.isArray(st.pins) ? st.pins.filter(k => k && k.s && k.a) : [];
  if (o && o.pin && !Array.isArray(o.pins)) st.pins = [{ id: 1, n: STR[o.set?.lang === "ar" ? "ar" : "en"].names[0], c: 0, s: o.pin.s, a: o.pin.a, p: o.pin.p }];
  delete st.pin;
}
const adopt = o => { if (o && typeof o === "object") st = { ...st, ...o, page: clamp(o.page | 0 || 1, 1, LAST), marks: Array.isArray(o.marks) ? o.marks : [], lights: Array.isArray(o.lights) ? o.lights.filter(k => k && k.s && k.a && LIGHTS[k.c]) : [], set: { ...st.set, ...(o.set || {}) } }; carryPin(o); if (!THEMES[st.set.paper]) st.set.paper = "ivory"; if (!STR[st.set.lang]) st.set.lang = "en"; if (!["sahih", "hilali", "none"].includes(st.set.trans)) st.set.trans = "sahih"; if (!RECITERS[st.set.reciter]) st.set.reciter = "husary"; if (!DECORS[st.set.decor]) st.set.decor = "green"; if (st.set.fit === "full") st.set.fit = "border"; else if (st.set.fit !== "border") st.set.fit = "close"; };
try { adopt(JSON.parse(localStorage.getItem(KEY))); } catch {}
const L = () => STR[st.set.lang], isAr = () => st.set.lang === "ar";
const num = n => isAr() ? String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n); // numerals follow the language
const sName = s => isAr() ? s.ar : s.en;
function speak() { // dress the fixed parts of the screen in the chosen language
  document.documentElement.lang = st.set.lang; document.title = L().app;
  for (const id of ["list", "pins", "stars", "recite", "ayah", "menu", "say", "audio"]) $("#" + id).dir = L().dir;
  scroller.setAttribute("aria-label", L().app); bar.setAttribute("aria-label", L().nav); menu.setAttribute("aria-label", L().settings); $("#more").setAttribute("aria-label", L().settings); $("#saved").setAttribute("aria-label", L().marks); $("#stars").setAttribute("aria-label", L().marks); $("#ayah").setAttribute("aria-label", L().ayahOpts);
  $("#marks").setAttribute("aria-label", L().pinHead); $("#play").setAttribute("aria-label", L().recite); $("#recite").setAttribute("aria-label", L().recite); $("#pins").setAttribute("aria-label", L().pinHead); $("#scrub input").setAttribute("aria-label", L().scrub); $("#scrub output").dir = L().dir; $("#list").textContent = "";
}
let cloud = null, saveT;
function save() {
  st.u = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
  if (cloud) { clearTimeout(saveT); saveT = setTimeout(() => cloud.set(JSON.parse(JSON.stringify(st))).catch(() => {}), 1200); }
}

// ---- index -----------------------------------------------------------------
let meta, shared;
try { [meta, shared] = await Promise.all(["meta.json", "shared.json"].map(u => fetch(u).then(r => { if (!r.ok) throw r; return r.json(); }))); }
catch { speak(); $("#say").textContent = L().noLoad; $("#say").classList.add("on"); return; }
const S = meta.s.map(([ar, en, n, page], i) => ({ i: i + 1, ar, en, n, page })); let acc = 0; S.forEach(s => { s.id = acc; acc += s.n; });
const idOf = (s, a) => S[s - 1].id + a;
const unId = id => { let s = S.length; while (S[s - 1].id >= id) s--; return [s, id - S[s - 1].id]; };
const pageOf = id => { let a = 0, b = LAST - 1; while (a < b) { const m = (a + b + 1) >> 1; meta.p[m] <= id ? a = m : b = m - 1; } return a + 1; };
const lastId = p => p < LAST ? meta.p[p] - 1 : 6236;
const quarter = p => { const e = lastId(p); let i = 0; while (i < 240 && meta.q[i] <= e) i++; return i - 1; };
// the part that begins on a page is named over the part that ends there
const partOf = (p, size) => { const q = quarter(p), n = Math.floor(q / size); return n + 1; };
const juzAt = p => partOf(p, 8);
const surahAt = p => S[unId(meta.p[p - 1])[0] - 1];
const surahShown = p => { const f = S.find(s => s.page === p && s.id + 1 === meta.p[p - 1]); return f || surahAt(p); };
const ayahName = (s, a) => isAr() ? `${S[s - 1].ar}، الآية ${num(a)}` : `${S[s - 1].en} ${s}:${a}`;

// ---- geometry --------------------------------------------------------------
let G, theme, cur = st.page, closed = true, dpr = 1;
// the part of the printed page that is shown, in page units
const SOFT = [430, 674], SNUG = [482, 678]; // the whole border on a small screen (borderless gives larger script); page with its empty outer edge trimmed
function crop(p) {
  if (G.bare) { const w = BARE[0] + (G.two ? 12 : 0); return p < 3 ? [82.5, 116, 345, 490] : [textCentre(p) - w / 2, 58, w, BARE[1]]; }
  if (G.close) return p < 3 ? [82.5, 116, 345, 490] : [textCentre(p) - SOFT[0] / 2, 26, ...SOFT];
  return p < 3 ? [65, 96, 380, 530] : [p % 2 ? 10 : 18, 24, ...SNUG];
}
const BARE = [345, 600]; // the text block with its heading and page number, and no border
function measure() {
  const W = innerWidth, H = innerHeight, wide = W / H, short = H < 560, s = st.set;
  const two = s.layout === "two" || (s.layout === "auto" && wide > 1.15 && !short && W > 800);
  const tight = W < 700 || short, close = s.fit === "close" || tight, bare = s.fit === "close", ratio = bare ? (BARE[0] + (two ? 12 : 0)) / BARE[1] : close ? SOFT[0] / SOFT[1] : SNUG[0] / SNUG[1];
  G = { W, H, two, close, bare, tall: false, full: false, edge: 0 };
  const css = getComputedStyle(document.documentElement);
  if (two) {
    const m = short ? 6 : Math.max(18, H * .035), e = G.edge = short ? 3 : 9, mv = 0; // the pages run from the top of the screen to the bottom, as large as they can be
    G.h = Math.min(H - 2 * mv, (W - 2 * (m + e)) / 2 / ratio); G.w = G.h * ratio; G.x = W / 2 - G.w; G.y = (H - G.h) / 2;
  } else if (wide > 1) { // one page sideways: the script fills the width, and the page scrolls
    G.tall = true; G.w = W; G.roomy = W >= 1600; G.h = Math.min(G.roomy ? W - 2 * 404 : W, Math.max(960, H * 1.75)) / ratio; G.x = G.y = 0; // a wide screen keeps room beside the page for the menus
  } else { G.full = wide < .82; G.w = W; G.h = H; G.x = G.y = 0; if (!G.full) G.pad = Math.max(14, H * .025); } // one page: plain paper from edge to edge
  document.documentElement.classList.toggle("roomy", !!G.roomy);
  // the closed book: whole and centred, or filling an upright phone
  if (G.full) G.c = { x: 0, y: 0, w: W, h: H };
  else { const h = G.tall ? H - 20 : two ? G.h : H - 2 * Math.max(16, H * .03), w = h * .7; G.c = { w, h, x: (W - w) / 2, y: (H - h) / 2 }; }
  dpr = Math.min(devicePixelRatio || 1, 3); dpr = Math.min(dpr, 4000 / Math.max(G.w, G.h), Math.sqrt(9e6 / (G.w * G.h)));
}
// where the official artwork sits inside a page box, in css pixels
function art(p) {
  const [cx, cy, cw, ch] = crop(p), top = G.full ? safe("top") : G.pad || 0, bot = G.full ? safe("bottom") : G.pad || 0;
  const s = Math.min(G.w / cw, (G.h - top - bot) / ch);
  return { s, x: (G.w - cw * s) / 2 - cx * s, y: top + (G.h - top - bot - ch * s) / 2 - cy * s };
}
const probe = el("div"); probe.style.cssText = "position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)"; document.body.append(probe);
const safe = k => parseFloat(getComputedStyle(probe)[k === "top" ? "paddingTop" : "paddingBottom"]) || 0;

// ---- pages -----------------------------------------------------------------
const raw = new Map(), sheets = new Map();
function load(p) { // pages travel in bundles of four
  const b = Math.ceil(p / 4), at = (p - 1) % 4;
  if (!raw.has(b)) {
    const go = n => fetch(`q/${b}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).catch(e => n ? new Promise(r => setTimeout(r, 700)).then(() => go(n - 1)) : Promise.reject(e));
    const q = go(2); raw.set(b, q); q.catch(() => raw.delete(b));
    if (raw.size > 6) raw.delete(raw.keys().next().value);
  }
  return raw.get(b).then(a => a[at]);
}
const starShape = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
async function sheet(p) { // a finished page image at the current size
  if (sheets.has(p)) { const v = sheets.get(p); sheets.delete(p); sheets.set(p, v); return v; }
  const g0 = G, [d] = await Promise.all([load(p), ...(p < 3 ? ["opening"] : G.bare ? ["banner"] : ["banner", "border", "marker"]).map(n => picture(n).catch(() => {}))]); if (g0 !== G) return sheet(p);
  if (sheets.has(p)) return sheets.get(p);
  const c = el("canvas"); c.width = Math.round(G.w * dpr); c.height = Math.round(G.h * dpr);
  const g = c.getContext("2d"), T = theme, v = art(p);
  paperBase(g, c.width, c.height, dpr, T, G.two ? p % 2 ? -1 : 1 : 0, p % 2 === 1);
  const view = { s: v.s * dpr, x: v.x * dpr, y: v.y * dpr };
  if (st.lights.length) { // highlights go under the script, one wash per colour
    g.setTransform(view.s, 0, 0, view.s, view.x, view.y); const on = new Map(st.lights.map(k => [idOf(k.s, k.a), k.c]));
    LIGHTS.forEach((_, c) => { const set = d.a.filter(q => on.get(idOf(q[0], q[1])) === c); if (!set.length) return; g.beginPath(); set.forEach(q => trace(g, q[2])); g.fillStyle = light(c); g.fill(); });
  }
  self.tagOf = null;
  if (st.pins.length || st.marks.length) { // on the ayah's own marker: a bookmark colours its centre, a star gives it a gold edge; nothing else on the page
    const inside = (x, y, f) => { let c = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if ((f[i + 1] > y) !== (f[j + 1] > y) && x < (f[j] - f[i]) * (y - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) c = !c; return c; };
    const want = new Map(); for (const k of st.marks) want.set(idOf(k.s, k.a), { gold: T.dark ? "#e2c068" : "#c9a032", glow: T.dark ? "rgba(240,200,90,.85)" : "rgba(222,170,40,.9)" }); for (const k of st.pins) want.set(idOf(k.s, k.a), { ...want.get(idOf(k.s, k.a)), fill: (SHADES[k.c] || SHADES[0])[T.dark ? 0 : 1] });
    const own = d.a.filter(q => want.has(idOf(q[0], q[1]))), memo = new Map();
    self.tagOf = e => { const key = e.join(); if (memo.has(key)) return memo.get(key); const x = (e[0] + e[2]) / 2, y = (e[1] + e[3]) / 2; let r = null; for (const q of own) if (q[2].some(f => inside(x, y, f))) { r = want.get(idOf(q[0], q[1])); break; } if (!r) { let best = 1e9; for (const q of own) { const f = q[2][q[2].length - 1]; for (let i = 0; i < f.length; i += 2) { const dd = Math.hypot(f[i] - x, f[i + 1] - y); if (dd < best) { best = dd; if (dd < 12) r = want.get(idOf(q[0], q[1])); } } } } memo.set(key, r); return r; };
  }
  const inks = [T.ink, T.tint, T.paper]; G.bare || p < 3 ? paintBare(g, d, shared, view, inks, p, T.art) : paintSoft(g, d, shared, view, inks, p, T.art, G.close); // the two opening pages have no border
  c.page = p; sheets.set(p, c);
  while (sheets.size > (G.two ? 12 : 7)) { const k = sheets.keys().next().value; gl.drop(sheets.get(k)); sheets.delete(k); }
  return c;
}
function linesOf(polys, p) { // the printed lines an ayah runs through, as left, right and bottom
  return polys.flatMap(q => {
    const ys = q.filter((_, i) => i % 2), t = Math.min(...ys), h = Math.max(...ys) - t, n = Math.max(1, Math.round(h / (p < 3 ? 28 : 36.6)));
    return Array.from({ length: n }, (_, i) => {
      const m = t + h * (i + .5) / n, xs = []; for (let a = 0, b = q.length - 2; a < q.length; b = a, a += 2) if ((q[a + 1] > m) !== (q[b + 1] > m)) xs.push(q[a] + (q[b] - q[a]) * (m - q[a + 1]) / (q[b + 1] - q[a + 1]));
      return [Math.min(...xs), Math.max(...xs), t + h * (i + 1) / n];
    });
  });
}
const trace = (g, polys) => polys.forEach(q => { for (let i = 0; i < q.length; i += 2) i ? g.lineTo(q[i], q[i + 1]) : g.moveTo(q[i], q[i + 1]); g.closePath(); });
const flush = () => { sheets.forEach(c => gl.drop(c)); sheets.clear(); cover = {}; };
let cover = {}, side = "front"; // which board faces up while the mushaf is closed
async function coverSheet() {
  const f = side; if (cover[f]) return cover[f];
  const g0 = G, d = Math.min(devicePixelRatio || 1, 3), w = Math.round(G.c.w * d), h = Math.round(G.c.h * d); let c;
  if (f === "back") c = await backCover(w, h, d, G.full);
  else try { c = await pictureCover(w, h, d, G.full, "Hafs"); } catch { c = paintCover(w, h, d, G.full ? 0 : 9 * d, "Hafs"); } // drawn cover if the picture can't load
  return g0 === G && f === side ? cover[f] = c : coverSheet();
}
let endp = null;
function endpaper() { if (!endp || endp.width !== Math.round(G.w * dpr) || endp.t !== theme) { endp = el("canvas"); endp.width = Math.round(G.w * dpr); endp.height = Math.round(G.h * dpr); endp.t = theme; paperBase(endp.getContext("2d"), endp.width, endp.height, dpr, theme, 0); } return endp; }

// ---- views: what lies open -------------------------------------------------
const norm = p => G.two ? (p % 2 ? p : p - 1) : p;     // right-hand page of the opening
const step = () => G.two ? 2 : 1;
const faces = p => G.two ? [norm(p), norm(p) + 1] : [p]; // [right, left] or [single]
async function show() { // lay the current opening on the desk
  const mine = show.n = (show.n || 0) + 1;
  let cs; if (closed) cs = [await coverSheet()];
  else try { cs = await Promise.all(faces(cur).map(sheet)); } catch { if (mine === show.n) say(L().noPage, 5000); return; }
  if (mine !== show.n) return;
  if (Z.s > 1 || Z.k > 1) { const k = Z.k; Z.s = 1; Z.x = Z.y = 0; scroller.classList.remove("zoomed"); if (k > 1) { Z.k = 1; measure(); sheets.forEach(c => gl.drop(c)); sheets.clear(); cs = closed ? cs : await Promise.all(faces(cur).map(sheet)).catch(() => cs); if (mine !== show.n) return; } }
  $("#book2")?.remove(); scroller.classList.toggle("tall", G.tall && !closed); $("#sel")?.remove(); lay(book, cs, cur);
  if (!closed && cur > LAST - 6) pic(G.full && G.W / G.H < .55 ? "backTall" : "backBook").catch(() => {});
  if (!closed) { label(); ahead(mine); }
}
function ahead(mine) { // the openings either side made ready while the reader reads, one at a time so the page never stalls
  const want = [cur + step(), cur - step(), cur + 2 * step(), cur + 3 * step(), cur - 2 * step()].filter(p => p >= 1 && p <= LAST).flatMap(faces);
  const idle = self.requestIdleCallback || (f => setTimeout(f, 60));
  (function one() { if (mine !== show.n || turning || !want.length) return; const q = want.shift(); idle(() => sheet(q).then(c => { if (gl.ok) gl.tex(c); one(); }).catch(one), { timeout: 400 }); })();
}
function lay(into, cs, at) { // the book as it lies on the desk: its board, the edges of its leaves, and the open pages
  into.textContent = ""; into.style.cssText = `width:${G.W}px;height:${G.tall && !closed ? G.h : G.H}px`;
  const boxed = closed ? !G.full : G.two, B = closed ? G.c : G, left = B.x, wide = closed || !G.two ? B.w : G.w * 2;
  if (boxed) {
    const r = el("div"); r.id = into === book ? "rim" : ""; r.className = "rim"; const e = closed ? 0 : G.edge, b = closed ? 0 : G.edge > 5 ? 7 : 2;
    r.style.cssText = `left:${left - e - (G.two ? b : 0)}px;top:${B.y - b}px;width:${wide + (G.two && !closed ? 2 : 1) * e + (G.two ? 2 * b : b)}px;height:${B.h + 2 * b}px`; into.append(r);
    if (!closed) { // the remaining leaves, thick or thin on each side
      const done = at / LAST, L = e * (1 - done * .85), R = e * (.15 + done * .85);
      const mk = (x, w) => { const d = el("div", "edge"); d.style.cssText = `left:${x}px;top:${G.y + 1}px;width:${w}px;height:${G.h - 2}px`; into.append(d); };
      mk(left - L, L); if (G.two) mk(left + wide, R);
    }
  }
  cs.forEach((c, i) => { c.style.cssText = `left:${G.two && !closed ? G.x + (i ? 0 : G.w) : left}px;top:${B.y}px;width:${B.w}px;height:${B.h}px`; c.setAttribute("role", "img"); c.setAttribute("aria-label", closed ? (side === "back" ? L().backLabel : L().coverLabel) : L().pageLabel(num(c.page), sName(surahAt(c.page)))); into.append(c); });
}

// ---- the turning leaf (WebGL) ----------------------------------------------
const gl = (() => {
  const c = $("#gl"), x = c.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  const no = { ok: false, drop() {}, tex() {} }; if (!x) return no;
  const sh = (t, s) => { const o = x.createShader(t); x.shaderSource(o, s); x.compileShader(o); return o; }, P = x.createProgram();
  x.attachShader(P, sh(x.VERTEX_SHADER, `attribute vec3 p;attribute vec2 t;attribute float f;uniform vec2 V,C;uniform float D;varying vec2 T;varying float F,X;
    void main(){float w=(D-p.z)/D;vec2 q=C+(p.xy-C);vec2 n=(q-C)/(V*.5);vec2 c=(C/(V*.5)-1.);gl_Position=vec4((n.x+c.x*w),-(n.y+c.y*w),-p.z/D*.9*w,w);T=t;F=f;X=p.x;}`));
  x.attachShader(P, sh(x.FRAGMENT_SHADER, `precision highp float;varying vec2 T;varying float F,X;uniform sampler2D A,B;uniform float leaf,tip,hinge,lift,W,stiff;
    void main(){if(leaf>.5){float c=cos(F),s=sin(F);vec4 k;float b;
      if(c>0.){k=texture2D(A,T);b=1.-.20*s*s-.10*s*(1.-c)+.05*s*c*(1.-stiff);}else{k=texture2D(B,vec2(1.-T.x,T.y));b=1.-.26*s*s-.06*s;}
      gl_FragColor=vec4(k.rgb*b,k.a);}
     else{vec4 k=texture2D(A,T);float lo=min(tip,hinge),hi=max(tip,hinge),d=X<lo?lo-X:X>hi?X-hi:0.;float o=lift*.42*exp(-d/(W*.16));gl_FragColor=vec4(k.rgb*(1.-o),k.a);}}`));
  x.linkProgram(P); if (!x.getProgramParameter(P, x.LINK_STATUS)) return no; x.useProgram(P);
  const U = n => x.getUniformLocation(P, n), u = {}; ["V", "C", "D", "A", "B", "leaf", "tip", "hinge", "lift", "W", "stiff"].forEach(n => u[n] = U(n));
  const buf = x.createBuffer(), ib = x.createBuffer(); x.bindBuffer(x.ARRAY_BUFFER, buf); x.bindBuffer(x.ELEMENT_ARRAY_BUFFER, ib);
  [["p", 3, 0], ["t", 2, 12], ["f", 1, 20]].forEach(([n, k, o]) => { const l = x.getAttribLocation(P, n); x.enableVertexAttribArray(l); x.vertexAttribPointer(l, k, x.FLOAT, false, 24, o); });
  const NX = 44, NY = 14, idx = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  x.bufferData(x.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), x.STATIC_DRAW); const V = new Float32Array((NX + 1) * (NY + 1) * 6);
  x.uniform1i(u.A, 0); x.uniform1i(u.B, 1); x.enable(x.BLEND); x.blendFunc(x.ONE, x.ONE_MINUS_SRC_ALPHA); x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tx = new Map(), api = {
    ok: true,
    tex(cv) {
      if (tx.has(cv)) return tx.get(cv);
      const t = x.createTexture(); x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, t); x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, x.RGBA, x.UNSIGNED_BYTE, cv);
      [[x.TEXTURE_WRAP_S, x.CLAMP_TO_EDGE], [x.TEXTURE_WRAP_T, x.CLAMP_TO_EDGE], [x.TEXTURE_MIN_FILTER, x.LINEAR], [x.TEXTURE_MAG_FILTER, x.LINEAR]].forEach(q => x.texParameteri(x.TEXTURE_2D, ...q));
      tx.set(cv, t); return t;
    },
    drop(cv) { const t = tx.get(cv); if (t) { x.deleteTexture(t); tx.delete(cv); } },
    begin() { const r = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(innerWidth * r), h = Math.round(innerHeight * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } x.viewport(0, 0, w, h); x.clearColor(0, 0, 0, 0); x.clear(x.COLOR_BUFFER_BIT | x.DEPTH_BUFFER_BIT); x.uniform2f(u.V, innerWidth, innerHeight); x.uniform2f(u.C, innerWidth / 2, innerHeight / 2); x.uniform1f(u.D, Math.max(innerWidth, innerHeight) * 2.1); },
    bind(a, b) { const A = api.tex(a), B = api.tex(b || a); x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, A); x.activeTexture(x.TEXTURE1); x.bindTexture(x.TEXTURE_2D, B); x.activeTexture(x.TEXTURE0); },
    flat(cv, X, Y, w, h, sh) { // a page lying still
      api.bind(cv); x.uniform1f(u.leaf, 0); x.uniform1f(u.tip, sh.tip); x.uniform1f(u.hinge, sh.hinge); x.uniform1f(u.lift, sh.lift); x.uniform1f(u.W, w); x.disable(x.DEPTH_TEST);
      x.bufferData(x.ARRAY_BUFFER, new Float32Array([X, Y, 0, 0, 0, 0, X + w, Y, 0, 1, 0, 0, X, Y + h, 0, 0, 1, 0, X + w, Y + h, 0, 1, 1, 0]), x.DYNAMIC_DRAW); x.drawArrays(x.TRIANGLE_STRIP, 0, 4);
    },
    leaf(a, b, hx, Y, w, h, t, o) { // t 0 lying left of the hinge, 1 lying right of it
      const env = Math.sin(Math.PI * t), bend = o.stiff ? 0 : .5 * Math.sin(TAU * t), N = NX; let k = 0, tipX = hx;
      for (let j = 0; j <= NY; j++) {
        const v = j / NY; let X = hx, Z = 0, skew = o.stiff ? 0 : (v - .5) * o.grab * .2 * env;
        for (let i = 0; i <= N; i++) {
          const s = i / N, f = Math.PI * clamp(t + (bend * (s - .42) + skew * s), 0, 1);
          if (i) { X -= Math.cos(f) * w / N; Z += Math.sin(f) * w / N; }
          V[k++] = X; V[k++] = Y + v * h; V[k++] = Z; V[k++] = 1 - s; V[k++] = v; V[k++] = f;
        }
        if (j === NY >> 1) tipX = X;
      }
      if (o.measure) return tipX;
      api.bind(a, b); x.uniform1f(u.leaf, 1); x.uniform1f(u.stiff, o.stiff ? 1 : 0); x.enable(x.DEPTH_TEST);
      x.bufferData(x.ARRAY_BUFFER, V, x.DYNAMIC_DRAW); x.drawElements(x.TRIANGLES, idx.length, x.UNSIGNED_SHORT, 0);
    },
  };
  c.addEventListener("webglcontextlost", e => { e.preventDefault(); api.ok = false; landed(); show(); });
  return api;
})();

// ---- the sound of a page (off unless chosen in settings) -------------------
const sound = { ac: null, buf: null, async ready() { // phones only allow sound that begins with a touch, so this is called from one
  if (st.set.sound !== "on") return; const A = self.AudioContext || self.webkitAudioContext; if (!A) return;
  if (!this.ac) { try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch {} this.ac = new A(); } // ambient: never stops the reader's own audio
  if (this.ac.state !== "running") this.ac.resume().catch(() => {});
  this.buf ||= fetch("page-turn.mp3").then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => this.ac.decodeAudioData(b, ok, no))).catch(() => this.buf = null);
  return this.buf;
}, async play() {
  if (st.set.sound !== "on" || document.hidden) return; const t = performance.now(), b = await this.ready(); if (!b || performance.now() - t > 400) return;
  const s = this.ac.createBufferSource(), v = this.ac.createGain(); s.buffer = b; s.playbackRate.value = .94 + Math.random() * .12; v.gain.value = .46 + Math.random() * .1; s.connect(v).connect(this.ac.destination); s.start(); sound.n = (sound.n || 0) + 1; // no two turns quite alike
} };
for (const e of ["pointerdown", "pointerup", "touchend", "keydown"]) addEventListener(e, () => sound.ready(), { passive: true, capture: true });

let arrive = null; // finishes the current movement at once if the screen changes under it
const unslide = () => { book.style.transform = ""; $("#book2")?.remove(); };
const landed = () => { unslide(); const f = arrive; arrive = null; turning = null; $("#gl").style.visibility = "hidden"; book.style.visibility = ""; if (f) f(); };
let turning = null; // {t, dir, draw, finish}
function hurry() { // a new turn while the last page is still falling: count that page as turned and go on
  if (!turning || !turning.going) return; const f = arrive; arrive = turning = null; if (f) f(); show();
}
async function prepare(dir, target) { // dir +1 onward, -1 back
  const to = norm(target), from = norm(cur), y0 = -scroller.scrollTop, now = await Promise.all(faces(from).map(sheet)), next = await Promise.all(faces(to).map(sheet));
  const { w, h, y } = G, hx = G.two ? G.W / 2 : G.x + w, slide = st.set.turn === "slide";
  const grab = { v: 1 }; let shelf = null;
  if (slide) { $("#book2")?.remove(); shelf = el("div"); shelf.id = "book2"; lay(shelf, next, to); shelf.style.top = scroller.scrollTop + "px"; shelf.style.transform = `translateX(${-dir * G.W}px)`; book.after(shelf); }
  const draw = t => {
    gl.begin();
    if (slide) { // the whole book slides away and the next opening slides in after it; only the desk shows between
      const d = dir * t * G.W; book.style.transform = `translateX(${d}px)`; shelf.style.transform = `translateX(${d - dir * G.W}px)`; return;
    }
    const k = dir > 0 ? t : 1 - t, lift = Math.sin(Math.PI * k), opt = { grab: grab.v }, tip = gl.leaf(0, 0, hx, 0, w, h, k, { ...opt, measure: true }), sh = { tip, hinge: hx, lift };
    if (G.two) {
      const [nr, nl] = now, [xr, xl] = next;
      gl.flat(dir > 0 ? xl : nl, G.x, y, w, h, sh); gl.flat(dir > 0 ? nr : xr, G.x + w, y, w, h, sh);
      gl.leaf(dir > 0 ? nl : xl, dir > 0 ? xr : nr, hx, y, w, h, k, opt);
    } else {
      const under = dir > 0 ? next[0] : now[0], over = dir > 0 ? now[0] : next[0];
      gl.flat(under, G.x, y + (dir > 0 ? 0 : y0), w, h, sh); gl.leaf(over, endpaper(), hx, y + (dir > 0 ? y0 : 0), w, h, k, opt);
    }
  };
  return { dir, to, draw, grab, t: 0 };
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, easeOut = t => 1 - (1 - t) ** 3;
function run(T, goal, ms, fn) {
  return new Promise(done => { const a = T.t, t0 = performance.now(); (function f(n) { if (turning !== T) return done(false); const k = clamp((n - t0) / ms, 0, 1); T.t = a + (goal - a) * fn(k); T.draw(T.t); k < 1 ? requestAnimationFrame(f) : done(true); })(t0); });
}
async function settle(T, go, ms, fn) {
  arrive = go ? () => { cur = T.to; st.page = cur; save(); } : null;
  T.going = go; if (go) sound.play(); const ok = await run(T, go ? 1 : 0, ms, fn); if (!ok) return;
  arrive = null;
  if (go) { cur = T.to; st.page = cur; save(); scroller.scrollTop = 0; if (st.set.buzz === "on") navigator.vibrate?.(8); await show(); }
  unslide();
  requestAnimationFrame(() => requestAnimationFrame(() => { if (turning === T) { $("#gl").style.visibility = "hidden"; turning = null; } }));
}
const still = () => st.set.turn === "none" || calm.matches || !gl.ok;
async function goTo(p) { // travel to any page with a single turn
  p = clamp(p, 1, LAST); if (turning) return;
  if (closed) { cur = p; st.page = p; save(); return open(); }
  if (norm(p) === norm(cur)) { cur = p; st.page = p; save(); label(); return; }
  if (still()) { cur = p; st.page = p; save(); sound.play(); scroller.scrollTop = 0; return show(); }
  const hold = turning = { t: 0 }; arrive = () => { cur = p; st.page = p; save(); };
  const slow = setTimeout(() => turning === hold && say(L().opening(num(p)), 4000), 500);
  try { const T = await prepare(norm(p) > norm(cur) ? 1 : -1, p); clearTimeout(slow); if (turning !== hold) return; if ($("#say").textContent === L().opening(num(p))) $("#say").classList.remove("on"); T.to = p; turning = T; T.draw(0); $("#gl").style.visibility = "visible"; await settle(T, true, st.set.turn === "slide" ? 260 : 460, ease); }
  catch { clearTimeout(slow); if (turning === hold) { turning = arrive = null; say(L().noPage, 4000); } }
}
function flip(dir) {
  hurry();
  if (closed) return dir > 0 === (side === "front") ? open() : 0;
  const p = norm(cur) + dir * step();
  if (p < 1) return shut(); if (p > LAST) return shutBack();
  return goTo(p);
}
// the cover
// On Android, Android's own bars step aside while the book is open, and come back when it closes.
// The phone only allows this straight after a tap, so a tap on the page asks again after they've been swiped back.
const android = /Android/i.test(navigator.userAgent), de = document.documentElement;
function full(on) {
  if (!android || !de.requestFullscreen) return;
  try { if (on && !document.fullscreenElement) de.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {}
}
addEventListener("pointerup", () => { if (!closed && !turning) full(true); }, true);
// The screen stays on while the book is open (if the setting allows), and may sleep again once it closes.
// The phone drops the lock whenever the app is put away, so it is asked for again on coming back.
let lock = null;
async function awake() {
  const want = !closed && st.set.awake === "on" && !document.hidden && "wakeLock" in navigator;
  if (want && !lock) { try { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } catch { lock = null; } }
  else if (!want && lock) { const l = lock; lock = null; l.release().catch(() => {}); }
}
document.addEventListener("visibilitychange", awake);
async function board(opening) {
  if (turning) return; if (opening) st.seen = true; st.shut = !opening; save(); full(opening); const hold = turning = { t: 0 };
  let cs; try { cs = await Promise.all(faces(cur).map(sheet)); } catch { turning = null; return say(L().noPage, 4000); }
  if (turning !== hold) return; hide();
  if (still()) { turning = null; closed = !opening, awake(); scroller.scrollTop = 0; return show(); }
  const { two } = G, atBack = side === "back"; let cv, opp;
  try { cv = await coverSheet(); if (atBack) opp = two ? cs[0] : await sheet(LAST - 1); } catch { turning = null; return say(L().noPage, 4000); }
  if (turning !== hold) return;
  const home = two ? G.W / 2 : G.x + G.w, y0 = opening ? 0 : -scroller.scrollTop;
  const T = { t: 0, draw(t) {
    if (atBack) { // the last leaf and its board swing over to the right, and the book settles face down
      const k = opening ? 1 - t : t, e = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * e, C = G.c, w = mix(G.w, C.w), h = mix(G.h, C.h), y = mix(G.y, C.y), hx = mix(home, C.x), up = y + y0 * (1 - e); gl.begin();
      const o = { stiff: true, grab: 0 }, tip = gl.leaf(0, 0, hx, 0, w, h, k, { ...o, measure: true }), sh = { tip, hinge: hx, lift: k > .995 ? 0 : Math.sin(Math.PI * Math.max(0, k - .12)) };
      const n = G.full ? 0 : 3.4 * (1 - e); gl.flat(opp, hx, up + n, w - n, h - 2 * n, sh); gl.leaf(two ? cs[1] : cs[0], cv, hx, up, w, h, k, o); return; // the page waits just inside the board's rounded corners
    }
    const k = opening ? t : 1 - t, e = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * e, C = G.c, w = mix(C.w, G.w), h = mix(C.h, G.h), y = mix(C.y, G.y), hx = mix(C.x + C.w, home); gl.begin(); // the book grows to reading size as it opens
    const o = { stiff: true, grab: 0 }, tip = gl.leaf(0, 0, hx, 0, w, h, k, { ...o, measure: true }), sh = { tip, hinge: hx, lift: Math.sin(Math.PI * Math.min(1, k + .12)) * (k > .995 ? 0 : 1) };
    const n = G.full ? 0 : 3.4 * (1 - e); gl.flat(two ? cs[1] : cs[0], hx - w + n, y + y0 * e + n, w - n, h - 2 * n, sh); gl.leaf(cv, two ? cs[0] : endpaper(), hx, y, w, h, k, o); // the page waits just inside the board's rounded corners, so none of it shows past them
  } };
  arrive = () => { closed = !opening, awake(); };
  turning = T; T.draw(0); $("#gl").style.visibility = "visible"; book.style.visibility = "hidden";
  if (!await run(T, 1, opening ? 1250 : 1000, ease)) { book.style.visibility = ""; return; }
  arrive = null; closed = !opening, awake(); scroller.scrollTop = 0; await show(); book.style.visibility = "";
  requestAnimationFrame(() => requestAnimationFrame(() => { if (turning === T) { $("#gl").style.visibility = "hidden"; turning = null; } }));
}
const open = () => { if (!turning && side === "back") cur = st.page = LAST; return board(true); };
const shut = () => { if (turning) return; side = "front"; return board(false); }, shutBack = () => { if (turning) return; side = "back"; return board(false); };

// ---- touch -----------------------------------------------------------------
// ---- pinch to zoom: two fingers enlarge the page; while enlarged one finger moves it, and a double tap brings it back
const Z = { s: 1, x: 0, y: 0, k: 1, end: 0 }, fingers = new Map(); let pinch = null, pan = null, lastTap = 0;
const calmHands = () => fingers.size < 2 && !pinch && performance.now() - Z.end > 600; // no ayah menu during or just after a pinch
function zoomTo(s, x, y) {
  const bw = book.offsetWidth, bh = book.offsetHeight; Z.s = clamp(s, 1, 4);
  if (Z.s < 1.02) { Z.s = 1; Z.x = Z.y = 0; } else { Z.x = clamp(x, bw - bw * Z.s, 0); Z.y = clamp(y, bh - bh * Z.s, 0); }
  book.style.transformOrigin = "0 0"; book.style.transform = Z.s > 1 ? `translate(${Z.x}px,${Z.y}px) scale(${Z.s})` : ""; scroller.classList.toggle("zoomed", Z.s > 1);
}
function unzoom() { Z.s = 1; Z.x = Z.y = 0; scroller.classList.remove("zoomed"); if (Z.k > 1) { Z.k = 1; measure(); sheets.forEach(c => gl.drop(c)); sheets.clear(); } }
async function sharpen() { // redraw the open pages finely enough for the size they're shown at
  const k = Math.min(Z.s, 3); if (k < Z.k + .25) return; Z.k = k; const was = dpr; measure(); dpr = Math.min(dpr * k, 5600 / Math.max(G.w, G.h), Math.sqrt(2.2e7 / (G.w * G.h))); if (dpr <= was + .1) { dpr = was; return; }
  sheets.forEach(c => gl.drop(c)); sheets.clear(); const ps = faces(cur), cs = await Promise.all(ps.map(sheet)).catch(() => null); if (!cs || Z.s === 1) return;
  for (const c of cs) { const o = [...book.querySelectorAll("canvas")].find(q => q.page === c.page && q !== c); if (o) { c.style.cssText = o.style.cssText; c.setAttribute("role", "img"); c.setAttribute("aria-label", o.getAttribute("aria-label")); o.replaceWith(c); } }
}
const at = e => ({ x: e.clientX, y: e.clientY + scroller.scrollTop });
scroller.addEventListener("pointerdown", e => {
  if (closed) return;
  if (e.pointerType === "mouse") { if (Z.s > 1 && e.button === 0) { pan = { x: e.clientX, y: e.clientY, ox: Z.x, oy: Z.y, moved: false, id: e.pointerId }; scroller.classList.add("grabbing"); e.stopImmediatePropagation(); } return; } // a mouse drags the enlarged page
  fingers.set(e.pointerId, at(e));
  if (fingers.size === 2 && !turning) { // a second finger: whatever the first began becomes a pinch
    if (down) { clearTimeout(down.timer); down = null; } if (!$("#ayah").hidden) closePops(); clearSel(true); if (pan) clearTimeout(pan.timer); pan = null;
    const [a, b] = [...fingers.values()], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: Z.s, px: (m.x - Z.x) / Z.s, py: (m.y - Z.y) / Z.s };
    e.stopImmediatePropagation(); return;
  }
  if (fingers.size === 1 && Z.s > 1) { // zoomed in: one finger moves the view, or held still it opens the ayah menu
    const P = pan = { x: e.clientX, y: e.clientY, ox: Z.x, oy: Z.y, moved: false, id: e.pointerId, t: performance.now() }; e.stopImmediatePropagation(); closePops();
    P.timer = setTimeout(() => { if (pan !== P || P.moved || !calmHands() || closed || turning) return; pan = null;
      const sx = P.x, sy = P.y, st0 = scroller.scrollTop, d = { x: (sx - Z.x) / Z.s, y: (sy + st0 - Z.y) / Z.s - st0, sx, sy, id: P.id, held: true, zoomed: true, t: P.t, px: sx }; down = d; hold(d); }, 460);
  }
}, true);
addEventListener("pointermove", e => {
  if (pan && e.pointerId === pan.id && !fingers.has(e.pointerId)) { const dx = e.clientX - pan.x, dy = e.clientY - pan.y; if (Math.hypot(dx, dy) > 4) pan.moved = true; zoomTo(Z.s, pan.ox + dx, pan.oy + dy); e.stopImmediatePropagation(); return; }
  if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, at(e));
  if (pinch && fingers.size >= 2) { const [a, b] = [...fingers.values()], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, r = Math.hypot(a.x - b.x, a.y - b.y) / pinch.d; if (Math.abs(r - 1) > .08) pinch.grow = true; const s = pinch.grow ? pinch.s * r : pinch.s; /* fingers moving together move the view; only spreading them resizes it */ zoomTo(s, m.x - pinch.px * clamp(s, 1, 4), m.y - pinch.py * clamp(s, 1, 4)); e.stopImmediatePropagation(); return; }
  if (down && down.zoomed && e.pointerId === down.id) { e.stopImmediatePropagation(); return; }
  if (pan && e.pointerId === pan.id) { const dx = e.clientX - pan.x, dy = e.clientY - pan.y; if (Math.hypot(dx, dy) > 10) { pan.moved = true; clearTimeout(pan.timer); } zoomTo(Z.s, pan.ox + dx, pan.oy + dy); e.stopImmediatePropagation(); }
}, true);
const lift = e => {
  if (pan && e.pointerId === pan.id && e.pointerType === "mouse") { scroller.classList.remove("grabbing"); e.stopImmediatePropagation(); const tap = !pan.moved; pan = null; if (tap) { const now = performance.now(); if (now - lastTap < 320) { lastTap = 0; zoomTo(1); unzoom(); return show(); } lastTap = now; } return; }
  if (!fingers.has(e.pointerId)) return; fingers.delete(e.pointerId);
  if (pinch) { e.stopImmediatePropagation(); if (fingers.size < 2) { pinch = null; Z.end = performance.now(); if (Z.s > 1) sharpen(); const [r] = [...fingers.entries()]; if (r && Z.s > 1) { const v = r[1]; pan = { x: v.x, y: v.y - scroller.scrollTop, ox: Z.x, oy: Z.y, moved: true, id: r[0] }; } } return; }
  if (pan && e.pointerId === pan.id) {
    e.stopImmediatePropagation(); clearTimeout(pan.timer); const tap = !pan.moved && performance.now() - (pan.t || 0) < 250; pan = null; if (!tap || e.type === "pointercancel") return;
    const now = performance.now(); if (now - lastTap < 320) { lastTap = 0; zoomTo(1); unzoom(); return show(); } lastTap = now; // a double tap: back to the whole page
    bar.classList.contains("on") ? hide() : reveal();
  }
};
addEventListener("pointerup", lift, true); addEventListener("pointercancel", lift, true);
scroller.addEventListener("wheel", e => { // a trackpad pinch or ctrl+wheel on a computer
  if (!e.ctrlKey || closed || turning) return; e.preventDefault(); e.stopImmediatePropagation(); const p = at(e), px = (p.x - Z.x) / Z.s, py = (p.y - Z.y) / Z.s, s = clamp(Z.s * Math.exp(-e.deltaY / 300), 1, 4);
  zoomTo(s, p.x - px * s, p.y - py * s); clearTimeout(Z.t); Z.t = setTimeout(() => Z.s > 1 ? sharpen() : unzoom(), 220);
}, { passive: false, capture: true });

let down = null;
scroller.addEventListener("pointerdown", e => {
  if (e.button || (down && !e.isPrimary)) return; clearSel();
  down = { x: e.clientX, y: e.clientY, t: performance.now(), px: e.clientX, id: e.pointerId, hadPop: closePops() };
  if (!closed) down.timer = setTimeout(() => { if (down && !down.drag && !turning && calmHands()) { const d = down; d.held = true; hold(d); } }, 460);
});
addEventListener("pointermove", e => {
  const d = down; if (!d || e.pointerId !== d.id) return; if (d.held) return stretch(d, e.clientX, e.clientY); const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (!d.drag) {
    if (Math.hypot(dx, dy) > 9) { clearTimeout(d.timer); d.moved = true; }
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15 && !d.dead) {
      d.drag = dx > 0 ? 1 : -1; try { scroller.setPointerCapture(e.pointerId); } catch {}
      hurry(); const p = norm(cur) + d.drag * step(); d.plain = closed || still() || p < 1 || p > LAST || turning;
      if (!d.plain) { const hold = turning = { t: 0 }; hide(); prepare(d.drag, p).then(T => { if (turning !== hold) return; turning = T; T.grab.v = ((d.y / G.H) - .5) * 4; d.T = T; move(d); $("#gl").style.visibility = "visible"; if (d.end) release(d); }).catch(() => { turning = null; }); }
    } else if (Math.abs(dy) > 14) d.dead = true;
  }
  if (d.drag) { const now = performance.now(); d.v = .7 * (d.v || 0) + .3 * (e.clientX - d.px) / Math.max(1, now - (d.pt || now - 16)); d.px = e.clientX; d.pt = now; if (d.T) move(d); }
});
function move(d) { const q = clamp((d.px - d.x) * d.drag, 0, 1e4); d.T.t = st.set.turn === "slide" ? clamp(q / G.W, 0, 1) : Math.acos(clamp(1 - q / G.w, -1, 1)) / Math.PI; d.T.draw(d.T.t); }
function release(d) { // the page keeps the speed of the finger: a flick finishes quickly, a slow drag settles slowly
  const go = d.v * d.drag > .25 || (d.T.t > .36 && d.v * d.drag > -.2), left = go ? 1 - d.T.t : d.T.t, far = left * (st.set.turn === "slide" ? G.W : G.w * 1.6), v = Math.abs(d.v || 0);
  settle(d.T, go, clamp(far / Math.max(v, .9) * 1.6, 120, 420), easeOut);
}
function up(e) {
  const d = down; if (!d || e.pointerId !== d.id) return; down = null; clearTimeout(d.timer);
  if (d.held) { if (d.wide) ayahCard(d.from, d.to, e.clientX || d.px, e.clientY || d.y); return; }
  if (d.drag) { d.end = true; if (d.T) release(d); else if (d.plain && !turning && e.type === "pointerup" && Math.abs(d.px - d.x) > 40) closed ? open() : flip(d.drag); return; }
  if (e.type === "pointercancel" || d.moved || turning) return;
  if (d.hadPop) return; bar.classList.contains("on") ? hide() : reveal(); // on the cover too: a tap shows the bars, a swipe opens the book
}
addEventListener("pointerup", up); addEventListener("pointercancel", up);
scroller.addEventListener("touchmove", e => { if (down && down.held) e.preventDefault(); }, { passive: false }); // choosing ayat, not scrolling
scroller.addEventListener("contextmenu", e => e.preventDefault());
let wheelT = 0; scroller.addEventListener("wheel", e => { if (Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY) || performance.now() - wheelT < 900) return; wheelT = performance.now(); flip(e.deltaX < 0 ? 1 : -1); }, { passive: true });
addEventListener("keydown", e => {
  if (e.key === "Escape") { if (closePops()) return; if (menu.classList.contains("on")) return shutMenu(); clearSel(); return hide(); }
  if (e.target.matches("input") || menu.classList.contains("on")) return;
  if (G.tall && !closed && (e.key === "PageDown" || e.key === "PageUp")) { // read down the page first, then turn it
    const d = e.key === "PageDown" ? 1 : -1, t = scroller.scrollTop, end = scroller.scrollHeight - scroller.clientHeight; if (d > 0 ? t < end - 4 : t > 4) { e.preventDefault(); return scroller.scrollBy({ top: d * G.H * .85, behavior: calm.matches ? "auto" : "smooth" }); }
  }
  if (e.key === "ArrowLeft" || e.key === "PageDown") { e.preventDefault(); flip(1); } else if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); flip(-1); }
  else if ((e.key === "Enter" || e.key === " ") && e.target === scroller) { e.preventDefault(); closed ? open() : bar.classList.contains("on") ? hide() : reveal(); }
});

// ---- navigation bar --------------------------------------------------------
let focusAyah = null; // set when travelling to an ayah, so the bar names it
function label() {
  const s = focusAyah && faces(cur).includes(focusAyah.p) ? S[focusAyah.s - 1] : surahShown(cur);
  const f = faces(cur).slice().sort((a, b) => a - b); $("#pg").textContent = f.map(num).join("–"); $("#pg").setAttribute("aria-label", L().goPage(f.map(num).join("–")));
  const n = num(S.indexOf(s) + 1); $("#surah .ar").textContent = s.ar; const no = $("#surah .no"); no.textContent = n + "."; no.dir = isAr() ? "rtl" : "ltr"; $("#surah .en").textContent = isAr() ? "" : `${n}. ${s.en}`; // the number with a dot, in the same type as the name beside it $("#surah").setAttribute("aria-label", L().pickSurah(sName(s)));
  label.s = s;
  if (!scrubbing) track(cur);
}
let trip = 0;
async function travel(go) { const t = ++trip; while (turning) { await new Promise(r => setTimeout(r, 50)); if (t !== trip) return; } go(); } // after any turn under way; the latest wish wins
// the slider along the bottom
let scrubbing = false;
const rail = $("#scrub input"), tip = $("#scrub output");
const track = p => { rail.value = p; rail.style.setProperty("--f", `calc(${(p - 1) / (LAST - 1)} * (100% - 20px) + 10px)`); rail.setAttribute("aria-valuetext", L().pageLabel(num(p), sName(surahShown(p)))); };
rail.oninput = () => { const p = +rail.value; scrubbing = true; track(p); tip.textContent = `${L().page} ${num(p)} · ${sName(surahShown(p))} · ${L().juz} ${num(juzAt(p))}`; tip.hidden = false; };
const letGo = () => { scrubbing = false; tip.hidden = true; };
rail.onchange = () => { const p = +rail.value; letGo(); closePops(); focusAyah = null; travel(() => goTo(p)); };
for (const e of ["pointerup", "pointercancel", "blur"]) rail.addEventListener(e, () => setTimeout(() => { if (scrubbing) { letGo(); track(cur); } }, 60));
const reveal = () => { label(); bar.classList.add("on"); }, hide = () => { closePops(); bar.classList.remove("on"); };
const place = (pop, btn) => { pop.style.top = bar.offsetHeight + "px"; pop.hidden = false; btn.setAttribute("aria-expanded", "true"); $("#dim").style.top = bar.offsetHeight + "px"; $("#dim").classList.add("on"); };
$("#dim").onclick = () => closePops();
const head = (m, t) => { const h = el("div", "phead"), x = el("button"); x.innerHTML = ICON.x; x.setAttribute("aria-label", L().closeMenu); x.onclick = () => closePops(); h.append(el("h3", "", t), x); m.append(h); }; // a title and a way out on every drop-down // drops straight from the bar, flush with its side
function closePops() { $("#dim").classList.remove("on"); let n = false; for (const p of [$("#list"), $("#pins"), $("#stars"), $("#recite"), $("#ayah")]) if (!p.hidden) { fadeAway(p); p.hidden = true; n = true; } document.querySelectorAll("#bar [aria-expanded=true]").forEach(b => b.setAttribute("aria-expanded", "false")); clearSel(); return n; }

$("#surah").onclick = () => { const was = !$("#list").hidden; closePops(); if (was) return; fillList.q = ""; place($("#list"), $("#surah")); fillList("surah"); }; // each visit starts fresh: the surah list, not the last search
$("#pg").onclick = () => { const was = !$("#list").hidden; closePops(); if (was) return; fillList.q = ""; place($("#list"), $("#pg")); fillList("page"); }; // the page number opens the same menu, at the pages
function fillList(by) { // one menu, three ways to find a place
  const D = $("#list"), tabs = el("div", "tabs"), R = el("div", "rows"), here = label.s, f = el("form", "find"), q = el("input"); D.textContent = ""; D.append(f, tabs, R);
  q.type = "search"; q.dir = "auto"; q.placeholder = L().find; q.setAttribute("aria-label", L().find); q.autocomplete = "off"; q.enterKeyHint = "search"; q.value = fillList.q || ""; f.innerHTML = ICON.search; f.append(q); f.onsubmit = e => { e.preventDefault(); remember(q.value); q.blur(); };
  q.onfocus = () => { if (!q.value.trim() && recentInto(R, q, by)) tabs.hidden = true; }; q.onblur = () => setTimeout(() => { if (!q.value.trim() && R.querySelector(".past") && !D.contains(document.activeElement)) fillList(by); }, 150);
  let t; q.oninput = () => { clearTimeout(t); t = setTimeout(() => { fillList.q = q.value; if (q.value.trim()) { tabs.hidden = true; findInto(R, q.value); } else if (!recentInto(R, q, by)) { tabs.hidden = false; fillList(by); $("#list .find input")?.focus(); } }, 160); };
  if (q.value.trim()) { tabs.hidden = true; return findInto(R, q.value); } tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", L().goBy);
  for (const k of ["surah", "verse", "page"]) { const b = el("button", "", L()[k]); b.dataset.by = k; b.setAttribute("aria-pressed", k === by); b.onclick = () => { fillList(k); $(`#list [data-by="${k}"]`).focus({ focusVisible: false }); }; tabs.append(b); }
  const row = (text, note, on, fn) => { const b = el("button", "line"); b.append(el("span", "", text), el("small", "", note)); if (on) b.setAttribute("aria-current", "true"); b.onclick = () => { hide(); travel(fn); }; R.append(b); };
  if (by === "surah") { // each juz is a quiet heading where it begins, among the surahs
    const juz = meta.q.slice(0, 240).filter((_, i) => i % 8 === 0); let n = 0;
    const part = s => { const id = juz[n++], at = id - s.id, b = el("button", "juz"), t = el("span", "", `${L().juz} ${num(n)}`); if (at > 1) t.append(el("small", "", L().fromAyah(num(at)))); b.append(t); b.onclick = () => { hide(); travel(() => toId(id)); }; R.append(b); };
    for (const s of S) {
      while (juz[n] === s.id + 1) part(s);
      const b = el("button"); b.dataset.s = s.i; b.append(el("i", "", num(s.i)), el("span", "", isAr() ? "" : s.en)); const a = el("span", "ar", s.ar); a.lang = "ar"; b.append(a); if (s === here) b.setAttribute("aria-current", "true"); b.onclick = () => { hide(); travel(() => toAyah(s.i, 1)); }; R.append(b);
      while (juz[n] <= s.id + s.n) part(s);
    }
  } else if (by === "verse") {
    const top = unId(meta.p[cur - 1]), now = focusAyah && focusAyah.s === here.i && faces(cur).includes(focusAyah.p) ? focusAyah.a : top[0] === here.i ? top[1] : 1;
    for (let a = 1; a <= here.n; a++) row(`${L().verse} ${num(a)}`, `${L().page} ${num(pageOf(here.id + a))}`, a === now, () => toAyah(here.i, a));
  } else for (let p = 1; p <= LAST; p++) row(`${L().page} ${num(p)}`, sName(surahShown(p)), p === cur, () => { focusAyah = null; goTo(p); });
  const c = R.querySelector("[aria-current]"); if (c) R.scrollTop = c.offsetTop - R.clientHeight / 2 + c.offsetHeight / 2;
}
// ---- search: a surah's name, or any word or phrase of the Arabic (no marks needed) or of the English translation
const plainAr = t => t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/\s+/g, " ").trim();
const plainEn = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’‘'`]/g, "").replace(/\s+/g, " ").trim();
let arText = null; const getAr = () => arText ||= fetch("quran-simple-clean.txt").then(r => r.ok ? r.text() : Promise.reject()).then(t => { const a = t.split("\n").filter(l => /^\d+\|/.test(l)).map(l => l.split("|")[2]); return { raw: a, plain: a.map(plainAr) }; }).catch(() => { arText = null; return null; });
const getTr = k => (trData[k] ||= fetch(TR[k]).then(r => r.ok ? r.json() : Promise.reject()).catch(() => { delete trData[k]; return null; }));
const enPlain = {};
function rawSpan(raw, i, n) { // the stretch of the original wording that a match in its plain form covers
  const pl = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’‘'`]/g, "").replace(/\s+/g, " ").replace(/^\s+/, "");
  let a = 0, b = raw.length; for (let k = 0; k < raw.length; k++) if (pl(raw.slice(0, k + 1)).length > i) { a = k; break; }
  for (let k = a; k <= raw.length; k++) if (pl(raw.slice(0, k)).length >= i + n) { b = k; break; } return [a, b];
}
function remember(q) { q = q.trim(); if (!q) return; st.recent = [q, ...(st.recent || []).filter(x => x !== q)].slice(0, 8); save(); }
function recentInto(R, q, by) { // earlier searches, each with a cross to forget it
  R.textContent = ""; const list = st.recent || []; if (!list.length) return false; R.append(el("p", "note recent", L().recent));
  for (const x of list) { const d = el("div", "past"), b = el("button", "", x), del = el("button", "x"); b.dir = "auto"; del.innerHTML = ICON.x; del.setAttribute("aria-label", L().forget(x));
    b.onpointerdown = del.onpointerdown = e => e.preventDefault(); b.onclick = () => { q.value = x; q.dispatchEvent(new Event("input")); };
    del.onclick = () => { st.recent = st.recent.filter(y => y !== x); save(); if (!recentInto(R, q, by)) fillList(by); }; d.append(b, del); R.append(d); }
  return true;
}
async function findInto(R, query) { // matches listed under the box: surahs first, then ayat
  const mine = findInto.n = (findInto.n || 0) + 1, ar = /[\u0600-\u06FF]/.test(query), qa = plainAr(query), qe = plainEn(query); R.textContent = ""; R.append(el("p", "note", L().finding));
  const k = st.set.trans === "none" ? "sahih" : st.set.trans, [A, E] = await Promise.all([ar ? getAr() : null, ar ? null : getTr(k)]); if (mine !== findInto.n) return; R.textContent = "";
  const hit = (title, sub, fn, lang, mark) => { const b = el("button", "hit"), x = el("small"); if (mark) { const [a, m, z] = mark; x.append(a, el("b", "", m), z); } else x.textContent = sub; if (lang) { x.lang = lang; x.dir = lang === "ar" ? "rtl" : "ltr"; } b.append(el("span", "", title), x); b.onclick = () => { remember(query); hide(); travel(fn); }; R.append(b); };
  const ref = query.match(/^\s*(\d{1,3})\s*[:.]\s*(\d{1,3})\s*$/); if (ref && S[ref[1] - 1] && +ref[2] >= 1 && +ref[2] <= S[ref[1] - 1].n) hit(ayahName(+ref[1], +ref[2]), `${L().page} ${num(pageOf(idOf(+ref[1], +ref[2])))}`, () => toAyah(+ref[1], +ref[2]));
  { // a number is a page: "100", "page 100", "p100", "صفحة ١٠٠" (surahs are found by name)
    const d = query.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776), m = d.match(/^\s*(?:(page|pg|p|صفحة|صفحه|ص)\.?\s*)?(\d{1,3})\s*$/i), pg = m && +m[2];
    if (pg >= 1 && pg <= 604) { const on = S.filter(x => x.page <= pg).pop(), go = () => goTo(pg); findInto.page = { pg, on, go, first: !!m[1] }; } else findInto.page = null;
  }
  const pageHit = () => { const f = findInto.page; if (f) hit(`${L().page} ${num(f.pg)}`, sName(f.on), f.go, ""); };
  pageHit();
  for (const x of S) { const n = String(x.i), en = plainEn(x.en).replace(/^al-?\s?|^an-|^ar-|^as-|^ash-|^at-|^ad-|^az-|^adh-/, ""); if ((qa && plainAr(x.ar).includes(qa)) || (!ar && (en.includes(qe.replace(/^al-?\s?/, "")) || plainEn(x.en).includes(qe)))) hit(`${num(x.i)}. ${sName(x)}`, `${L().page} ${num(x.page)}`, () => goTo(x.page), ""); }
  const cut = (t, i, n) => { let a = Math.max(0, i - 40), e = Math.min(t.length, i + n + 60); if (a > 0) { const sp = t.indexOf(" ", a); if (sp > -1 && sp < i) a = sp + 1; } if (e < t.length) { const sp = t.lastIndexOf(" ", e); if (sp > i + n) e = sp; } return [(a > 0 ? "…" : "") + t.slice(a, i), t.slice(i, i + n), t.slice(i + n, e) + (e < t.length ? "…" : "")]; }; // whole words before, the match in bold, whole words after
  let count = 0; const MAX = 120;
  if (ar && A && qa.length >= 2) for (let i = 0; i < A.plain.length && count < MAX; i++) { const j = A.plain[i].indexOf(qa); if (j >= 0) { count++; const [s, a] = unId(i + 1); hit(ayahName(s, a), "", () => toAyah(s, a), "ar", cut(A.plain[i], j, qa.length)); } }
  if (!ar && E && qe.length >= 3) { const P = enPlain[k] ||= E.map(t => plainEn(Array.isArray(t) ? t[0] : t)); for (let i = 0; i < P.length && count < MAX; i++) { const j = P[i].indexOf(qe); if (j >= 0) { count++; const [s, a] = unId(i + 1), raw = Array.isArray(E[i]) ? E[i][0] : E[i], [r0, r1] = rawSpan(raw, j, qe.length); hit(ayahName(s, a), "", () => toAyah(s, a), "en", cut(raw, r0, r1 - r0)); } } }
  if (!R.children.length) R.append(el("p", "note", L().noFind)); else if (count >= MAX) R.append(el("p", "note", L().moreFind));
}
$("#marks").onclick = () => { const was = !$("#pins").hidden; closePops(); if (was) return; pinList(); place($("#pins"), $("#marks")); };
function pinList() { // every bookmark: tap to go there, or edit it
  const m = $("#pins"); m.textContent = ""; head(m, L().pinHead);
  if (!st.pins.length) m.append(el("p", "", L().pinHint));
  for (const k of [...st.pins].sort((a, b) => a.p - b.p || a.a - b.a)) {
    const d = el("div", "item"), b = el("button", "row"), t = el("span", "", k.n), x = el("button", "x"); t.append(el("small", "", L().pinAt(ayahName(k.s, k.a), num(k.p)))); b.innerHTML = ICON.pin(k.c); b.append(t);
    b.onclick = () => travel(() => { hide(); toAyah(k.s, k.a); }); x.innerHTML = ICON.edit; x.setAttribute("aria-label", `${L().editPin}: ${k.n}`); x.onclick = () => pinEdit(k); d.append(b, x); m.append(d);
  }
}
$("#saved").onclick = () => { const was = !$("#stars").hidden; closePops(); if (was) return; starList(); place($("#stars"), $("#saved")); };
function starList() { // every saved ayah: tap to go there, or take it off the list
  const m = $("#stars"); m.textContent = ""; head(m, L().marks); if (!st.marks.length) m.append(el("p", "", L().emptyMarks));
  st.marks.forEach((k, i) => {
    const d = el("div", "item"), b = el("button", "row"), t = el("span", "", ayahName(k.s, k.a)), x = el("button", "x"); t.append(el("small", "", `${L().page} ${num(k.p)}`)); b.innerHTML = ICON.starOn; b.append(t); b.onclick = () => travel(() => { hide(); toAyah(k.s, k.a); });
    x.innerHTML = ICON.x; x.setAttribute("aria-label", L().unmarkOne(ayahName(k.s, k.a))); x.onclick = () => { st.marks.splice(st.marks.indexOf(k), 1); save(); refresh(); starList(); say(L().unstarred, 5000, () => { st.marks.splice(i, 0, k); save(); refresh(); if (!m.hidden) starList(); }); }; d.append(b, x); m.append(d);
  });
}
function swatches(w, now, pick) {
  SHADES.forEach((_, c) => { const b = el("button"); b.type = "button"; b.innerHTML = ICON.pin(c); b.setAttribute("aria-label", L().shade[c]); b.setAttribute("aria-pressed", c === now); b.onpointerdown = e => e.preventDefault(); // the keyboard stays as it is
    b.onclick = () => { w.querySelector("[aria-pressed=true]")?.setAttribute("aria-pressed", false); b.setAttribute("aria-pressed", true); pick(c); }; w.append(b); });
}
function pinEdit(k) {
  const m = $("#pins"), h = el("header"), back = el("button", "x"), i = el("input"), w = el("div", "swatches"), x = el("button", "row"); m.textContent = "";
  back.innerHTML = ICON.back; back.dataset.back = ""; back.setAttribute("aria-label", L().back); back.onclick = pinList;
  i.type = "text"; i.maxLength = 24; i.value = k.n; i.autocomplete = "off"; i.setAttribute("aria-label", L().nameLabel); i.oninput = () => { if (i.value.trim()) { k.n = i.value.trim(); save(); } }; i.onkeydown = e => e.key === "Enter" && i.blur(); h.className = "name"; h.append(back, i);
  swatches(w, k.c, c => { k.c = c; save(); refresh(); });
  x.append(el("span", "", L().deletePin)); x.style.color = "var(--mark)"; x.onclick = () => askDrop(m, k, () => pinEdit(k)); m.append(h, w, x);
}
let typing = false;
async function keyboardGone() { // let the on-screen keyboard fold away first, so the page turns on a whole screen
  const v = self.visualViewport, t0 = performance.now(), open = () => innerHeight < G.H - 2 || (v && v.height * v.scale < innerHeight * .85);
  while (open() && performance.now() - t0 < 900) await new Promise(r => setTimeout(r, 40));
  scrollTo(0, 0); if (innerWidth !== G.W || innerHeight !== G.H) { measure(); flush(); }
}
const toId = id => toAyah(...unId(id));
async function toAyah(s, a) { const p = pageOf(idOf(s, a)); focusAyah = { s, a, p }; await goTo(p); if (a > 1 && !closed && cur === p) glow(s, a); }

// ---- ayah ------------------------------------------------------------------
function fadeAway(p) { // a closing menu leaves a copy of itself that fades, so nothing simply blinks out
  if (calm.matches) return; const g = p.cloneNode(true); g.removeAttribute("id"); g.querySelectorAll("[id]").forEach(e => e.removeAttribute("id")); g.className = p.className + " ghost"; g.style.cssText = p.style.cssText + `;left:${p.offsetLeft}px;top:${p.offsetTop}px;width:${p.offsetWidth}px;height:${p.offsetHeight}px;right:auto`;
  g.setAttribute("aria-hidden", "true"); g.inert = true; g.scrollTop = p.scrollTop; document.body.append(g); setTimeout(() => g.remove(), 160);
}
function clearSel(all) { const e = $("#sel"); if (e && (all || !e.classList.contains("reading"))) { e.removeAttribute("id"); e.style.animation = "fadeout .16s ease-in forwards"; setTimeout(() => e.remove(), 170); } } // the wash of the ayah being recited stays until it moves on
async function outlineAyat(from, to) { // wash over a run of ayat, wherever they lie on the open pages
  const turn = outlineAyat.n = (outlineAyat.n || 0) + 1, open = faces(cur), ds = await Promise.all(open.map(load)); if (closed || turn !== outlineAyat.n) return null; clearSel(true);
  const N = "http://www.w3.org/2000/svg", svg = document.createElementNS(N, "svg"), ys = []; svg.id = "sel"; svg.classList.add("sel"); svg.setAttribute("width", G.W); svg.setAttribute("height", G.tall ? G.h : G.H);
  open.forEach((p, i) => {
    const v = art(p), left = G.two ? G.x + (p % 2 ? G.w : 0) : G.x, y = ds[i].a.filter(q => { const id = idOf(q[0], q[1]); return id >= from && id <= to; }).flatMap(q => q[2]); if (!y.length) return;
    const path = document.createElementNS(N, "path"); path.setAttribute("d", y.map(q => "M" + q.join(" ") + "Z").join("")); path.setAttribute("transform", `translate(${left + v.x} ${G.y + v.y}) scale(${v.s})`); svg.append(path);
    for (const q of y) for (let k = 1; k < q.length; k += 2) ys.push(G.y + v.y + q[k] * v.s);
  });
  if (!ys.length) return null; book.append(svg); return { top: Math.min(...ys), bottom: Math.max(...ys) };
}
async function glow(s, a) { const id = idOf(s, a), r = await outlineAyat(id, id); if (!r) return; if (G.tall) scroller.scrollTo({ top: r.top - G.H * .25, behavior: calm.matches ? "auto" : "smooth" }); const e = $("#sel"); setTimeout(() => e.isConnected && e.remove(), 2600); }
const inside = (q, x, y) => { let r = false; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y) && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) r = !r; return r; };
async function ayahUnder(cx, cy) { // its running number, or 0
  const p = G.two ? norm(cur) + (cx < G.W / 2 ? 1 : 0) : cur, v = art(p), left = G.two ? G.x + (p % 2 ? G.w : 0) : G.x;
  const x = (cx - left - v.x) / v.s, y = (cy + scroller.scrollTop - G.y - v.y) / v.s, hit = (await load(p)).a.find(q => q[2].some(r => inside(r, x, y))); return hit ? idOf(hit[0], hit[1]) : 0;
}
async function hold(d) {
  const id = await ayahUnder(d.x, d.y); if (!id || closed || down !== d || !calmHands()) return; d.anchor = d.from = d.to = id; navigator.vibrate?.(8); bar.classList.remove("on"); if (!d.wide) ayahCard(id, id, d.sx ?? d.x, d.sy ?? d.y);
}
async function stretch(d, x, y) { // still holding: slide over more ayat to take them in
  d.px = x; d.py = y; if (!d.anchor || (!d.wide && Math.hypot(x - d.x, y - d.y) < 14)) return;
  if (!d.wide) { d.wide = true; $("#ayah").hidden = true; creep(d); }
  const id = await ayahUnder(x, y); if (!id || down !== d) return; const from = Math.min(id, d.anchor), to = Math.max(id, d.anchor);
  if (from !== d.from || to !== d.to || !$("#sel")) { d.from = from; d.to = to; await outlineAyat(from, to); }
}
function creep(d) { // sideways phones: the page follows a finger held near the top or bottom
  if (!G.tall) return; (function f() { if (down !== d) return; const v = d.py > G.H - 56 ? 5 : d.py < 56 ? -5 : 0, t = scroller.scrollTop; if (v) { scroller.scrollTop += v; if (scroller.scrollTop !== t) stretch(d, d.px, d.py); } requestAnimationFrame(f); })();
}
function setLight(from, to, c) { // c: a colour, or -1 for none
  const was = st.lights; st.lights = was.filter(k => { const id = idOf(k.s, k.a); return id < from || id > to; });
  if (c >= 0) for (let id = from; id <= to; id++) { const [s, a] = unId(id); st.lights.push({ s, a, c }); }
  closePops(); save(); refresh(); if (c < 0) say(L().unlit, 5000, () => { st.lights = was; save(); refresh(); });
}
const TR = { sahih: "tr-sahih.json", hilali: "tr-hilali.json" }, trData = {}; // loaded once, for the ayah menu and for search
function fitPop(pop) { const h = pop.offsetHeight, t = parseFloat(pop.style.top) || 10; if (t + h > G.H - 10) pop.style.top = Math.max(10, G.H - 10 - h) + "px"; }
async function trans(box, from) { // the chosen English translation, exactly as published; a sideways swipe shows the next or previous ayah's, and the page stays put
  const k = st.set.trans; trData[k] ||= fetch(TR[k]).then(r => r.ok ? r.json() : Promise.reject()).catch(() => { delete trData[k]; return null; });
  const all = await trData[k]; if (!all || !box.isConnected) return; let at = from;
  const show = dir => {
    const t = all[at - 1], [text, notes] = Array.isArray(t) ? t : [t], [s, a] = unId(at), h = el("b", "at", ayahName(s, a)), q = el("p", "", text);
    box.textContent = ""; h.hidden = at === from; q.lang = "en"; q.dir = "ltr"; box.append(h, q);
    if (notes) { const n = el("details"), sm = el("summary", "", L().notes), b = el("p", "", notes); b.lang = "en"; b.dir = "ltr"; n.append(sm, b); n.ontoggle = () => fitPop(box.closest(".pop")); box.append(n); }
    if (dir) box.animate([{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: "none" }], { duration: 180, easing: "ease-out" });
    fitPop(box.closest(".pop"));
  };
  const go = d => { const n = clamp(at + d, 1, S[S.length - 1].id + S[S.length - 1].n); if (n !== at) { at = n; show(d); } };
  let sw = null; // like the pages: a swipe to the right goes on, to the left goes back
  box.onpointerdown = e => { sw = { x: e.clientX, y: e.clientY, id: e.pointerId }; };
  box.onpointerup = box.onpointercancel = e => { if (!sw || e.pointerId !== sw.id) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx > 0 ? 1 : -1); };
  box.tabIndex = 0; box.onkeydown = e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go((e.key === "ArrowRight") === (L().dir === "ltr") ? 1 : -1); } };
  show(0);
}
async function ayahCard(from, to, cx, cy) {
  const box = await outlineAyat(from, to), pop = $("#ayah"); if (!box) return;
  const [s, a] = unId(from), [s2, a2] = unId(to), p = pageOf(from), one = from === to; pop.textContent = ""; pop.append(el("p", "", one ? ayahName(s, a) : s === s2 ? L().ayat(sName(S[s - 1]), num(s), num(a), num(a2)) : `${ayahName(s, a)} – ${ayahName(s2, a2)}`));
  const again = () => { save(); refresh(); };
  const add = (icon, text, sub, fn) => { const b = el("button", "act"), t = el("span", "", text); b.innerHTML = icon; if (sub) t.append(el("small", "", sub)); b.append(t); b.onclick = fn; pop.append(b); return b; };
  // highlighting
  const row = el("div", "lights"), lit = st.lights.filter(k => { const id = idOf(k.s, k.a); return id >= from && id <= to; }), all = lit.length === to - from + 1 && lit.every(k => k.c === lit[0].c) ? lit[0].c : -1; row.setAttribute("role", "group"); row.setAttribute("aria-label", L().light);
  LIGHTS.forEach((_, c) => { const b = el("button"), i = el("i"); i.style.background = light(c, true); b.append(i); b.setAttribute("aria-label", `${L().light}: ${L().lights[c]}`); b.setAttribute("aria-pressed", c === all); b.onclick = () => setLight(from, to, c === all ? -1 : c); row.append(b); });
  if (lit.length) { const b = el("button", "none"); b.innerHTML = ICON.x; b.setAttribute("aria-label", L().unlight); b.onclick = () => setLight(from, to, -1); row.append(b); }
  if (one) ayahActs(pop, s, a, p, add, again, row, all); else pop.append(row);
  pop.hidden = false; const h = pop.offsetHeight, w = pop.offsetWidth, t = Z.y + box.top * Z.s - scroller.scrollTop, b = Z.y + box.bottom * Z.s - scroller.scrollTop; // where the ayah is on the screen, zoomed or not
  pop.style.left = clamp(cx - w / 2, 10, G.W - w - 10) + "px"; pop.style.top = (b + h + 14 < G.H ? b + 8 : t - h - 8 > 8 ? t - h - 8 : clamp(cy + 24, 10, G.H - h - 10)) + "px";
}
function ayahActs(pop, s, a, p, add, again, lights, lit) { // bookmark, save and highlight as three icons; the translation beneath
  const bar = el("div", "tools"), panel = el("div", "fold"); panel.hidden = true; let shown = "";
  const tool = (k, icon, label, fill) => {
    const b = el("button"); b.innerHTML = icon; b.setAttribute("aria-label", label); bar.append(b); if (!fill) return b;
    b.setAttribute("aria-expanded", false);
    b.onclick = () => { const o = shown !== k; shown = o ? k : ""; bar.querySelectorAll("[aria-expanded]").forEach(x => x.setAttribute("aria-expanded", x === b && o)); panel.textContent = ""; panel.hidden = !o; if (o) fill(panel); fitPop(pop); };
    return b;
  };
  const mine = st.pins.find(k => k.s === s && k.a === a), moveOne = k => () => { closePops(); const was = { s: k.s, a: k.a, p: k.p }; Object.assign(k, { s, a, p }); again(); say(L().moved(k.n), 5000, () => { Object.assign(k, was); again(); }); };
  tool("pin", mine ? ICON.pin(mine.c) : ICON.pinLine, L().pinHead, w => {
    const sub = (icon, text, small, fn) => { const b = el("button", "act"), t = el("span", "", text); b.innerHTML = icon; if (small) t.append(el("small", "", small)); b.append(t); b.onclick = fn; w.append(b); };
    for (const k of st.pins) k === mine ? sub(ICON.pin(k.c), L().takeOff(k.n), "", () => askDrop(pop, k, closePops)) : sub(ICON.pin(k.c), L().moveTo(k.n), L().pinAt(ayahName(k.s, k.a), num(k.p)), moveOne(k));
    if (st.pins.length < SHADES.length) sub(ICON.plus, st.pins.length ? L().newPin : L().place, "", () => namePin(pop, s, a, p));
  });
  const marked = st.marks.findIndex(m => m.s === s && m.a === a);
  tool("star", marked < 0 ? ICON.star : ICON.starOn, marked < 0 ? L().star : L().unstar).onclick = () => { closePops(); marked < 0 ? st.marks.unshift({ s, a, p, t: Date.now() }) : st.marks.splice(marked, 1); again(); say(marked < 0 ? L().starred : L().unstarred); };
  tool("light", ICON.marker(lit >= 0 ? light(lit, true) : "none"), L().light, w => w.append(lights));
  tool("play", ICON.play, L().playAyah).onclick = () => { closePops(); recite(idOf(s, a), idOf(s, a)); };
  pop.append(bar, panel);
  if (st.set.trans !== "none") {
    pop.append(el("hr")); const b = add(ICON.book, L().trShow, "", () => { const o = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", o); w.hidden = !o; w.textContent = ""; if (o) fill(); st.set.trOpen = o ? "on" : "off"; save(); fitPop(pop); }), w = el("div", "fold"), open = st.set.trOpen === "on";
    const fill = () => { const t = el("div", "tr"); w.append(t); trans(t, idOf(s, a)); };
    b.classList.add("opens"); b.insertAdjacentHTML("beforeend", ICON.more); b.setAttribute("aria-expanded", open); w.hidden = !open; b.after(w); if (open) fill();
  }
}
function askDrop(pop, k, keep) { // asked in the same menu, so a slip of the finger costs nothing
  const d = el("div", "ask"), q = el("p", "", L().sure(k.n)), r = el("div"), no = el("button", "", L().keep), yes = el("button", "yes", L().remove); no.onclick = keep; yes.onclick = () => { closePops(); dropPin(k); };
  d.setAttribute("role", "alertdialog"); d.setAttribute("aria-label", L().sure(k.n)); r.append(no, yes); d.append(q, r); pop.textContent = ""; pop.append(d); no.focus({ preventScroll: true, focusVisible: false });
}
function dropPin(k) { const i = st.pins.indexOf(k); st.pins.splice(i, 1); save(); refresh(); say(L().removed(k.n), 5000, () => { st.pins.splice(i, 0, k); save(); refresh(); }); }
function namePin(pop, s, a, p) { // a name, a colour and Add
  let c = Math.max(0, SHADES.findIndex((_, c) => !st.pins.some(k => k.c === c))); const w = el("div", "swatches");
  const f = el("form", "name"), i = el("input"), go = el("button", "go", L().add);
  const make = async n => {
    typing = document.activeElement === i; i.blur(); closePops(); if (typing) { await keyboardGone(); typing = false; }
    st.pins.push({ id: Date.now(), n, c, s, a, p }); save(); refresh(); say(L().placed(n));
  };
  i.type = "text"; i.maxLength = 24; i.autocomplete = "off"; i.placeholder = L().nameLabel; i.setAttribute("aria-label", L().nameLabel);
  i.onfocus = () => { pop.style.top = Math.min(parseFloat(pop.style.top), Math.max(8, Math.min(64, innerHeight * .1))) + "px"; }; // clear of the keyboard
  f.onsubmit = e => { e.preventDefault(); let k = 1; while (st.pins.some(q => q.n === L().unnamed(num(k)))) k++; make(i.value.trim() || L().unnamed(num(k))); };
  f.append(i, go); swatches(w, c, n => c = n); pop.textContent = ""; pop.append(f, w); i.focus({ preventScroll: true });
}
const ICON = {
  pin: c => `<svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true"><path d="M4.5 1.5h11V20L10 15.4 4.5 20z" fill="${shade(c)}" stroke="#d8bd80" stroke-width=".7" stroke-linejoin="round"/></svg>`,
  plus: '<svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4.5 1.5h11V20L10 15.4 4.5 20zM10 5.2v6M7 8.2h6"/></svg>',
  star: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="var(--star)" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8L6 11.8l-4.3-4 5.8-.7z"/></svg>',
  starOn: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.2l2.7 5.7 6.2.8-4.6 4.3 1.2 6.1L10 15.1l-5.5 3 1.2-6.1L1.1 7.7l6.2-.8z" fill="var(--star)"/></svg>',
  edit: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12.2 2.6l3.2 3.2L6 15.2l-4 .8.8-4z"/></svg>',
  back: '<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg>',
  more: '<svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1l6 6-6 6"/></svg>',
  pinLine: '<svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 1.5h11V20L10 15.4 4.5 20z"/></svg>',
  marker: c => `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M3 19.5h8" stroke-linecap="round" stroke="${c === "none" ? "currentColor" : c}" stroke-width="${c === "none" ? 1.5 : 3.2}"/><path d="M14.6 2.8l4.6 4.6-8.4 8.4H6.2v-4.6z"/><path d="M12.4 5l4.6 4.6"/><path d="M6.2 15.8l-1.8 1.8" stroke-linecap="round"/></svg>`,
  play: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.8v14.4L18 11z"/></svg>',
  prev: '<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><path d="M5 4h2.2v14H5zM18 4v14L8.4 11z"/></svg>',
  next: '<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><path d="M17 4h-2.2v14H17zM4 4v14l9.6-7z"/></svg>',
  pause: '<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><path d="M6 4h3.6v14H6zM12.4 4H16v14h-3.6z"/></svg>',
  loop: '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10V8.5A3.5 3.5 0 0 1 7.5 5H17M14.5 2.5 17 5l-2.5 2.5M18 12v1.5a3.5 3.5 0 0 1-3.5 3.5H5M7.5 19.5 5 17l2.5-2.5"/></svg>',
  lang: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 5h10M8 3v2M5 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8M13 21l4-10 4 10M14.5 17.5h5"/></svg>',
  globe: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  exit: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14v16H5zM9 12h7M13 9l3 3-3 3"/></svg>',
  info: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.1" stroke-width="2"/></svg>',
  share: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 12v8h14v-8"/></svg>',
  down: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 11l4 4 4-4M5 19h14"/></svg>',
  plus2: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16"/><path d="M12 8v8M8 12h8"/></svg>',
  tick: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg>',
  closed: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M6 3.5h12.5v17H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5z"/><path d="M4.5 17.5A1.5 1.5 0 0 1 6 16h12.5"/><circle cx="12" cy="9.2" r="2.3"/></svg>',
  book: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M10 4.6C8.2 3.4 5.6 3 2.5 3.3v12.2c3.1-.3 5.7.1 7.5 1.3 1.8-1.2 4.4-1.6 7.5-1.3V3.3C14.4 3 11.8 3.4 10 4.6zM10 4.6v12.2"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>',
};
function refresh() { flush(); if (!closed) show(); }
let sayT; function say(t, ms = 1800, undo) {
  const e = $("#say"); e.textContent = t; if (undo) { const b = el("button", "", L().undo); b.onclick = () => { e.classList.remove("on"); undo(); }; e.append(b); }
  e.classList.add("on"); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove("on"), ms);
}

// ---- recitation: ayah by ayah from EveryAyah, streamed ------------------------
const RATES = [1, 1.25, 1.5, .75], TOTAL = 6236;
const au = { two: [new Audio(), new Audio()], k: 0, q: [], i: 0, reps: 1, round: 0, rate: 1, live: false, get el() { return this.two[this.k]; }, get nx() { return this.two[1 - this.k]; } }; // one plays while the other already holds the next ayah
const mp3 = (s, a) => `https://everyayah.com/data/${RECITERS[st.set.reciter]}/${String(s).padStart(3, "0")}${String(a).padStart(3, "0")}.mp3`;
const pageSpan = p => [meta.p[p - 1], p < LAST ? meta.p[p] - 1 : TOTAL];
function recite(from, to) { // a bismillah goes before the first ayah of each surah but al-Fatihah and at-Tawbah
  au.q = []; au.round = 0; for (let id = from; id <= to; id++) { const [s, a] = unId(id); if (a === 1 && s !== 1 && s !== 9) au.q.push(-id); au.q.push(id); }
  au.i = 0; au.live = true; $("#scrub").classList.add("playing"); audioBar(); sing(); reveal();
}
async function sing() {
  const url = q => { const [s, a] = unId(Math.abs(q)); return q < 0 ? mp3(1, 1) : mp3(s, a); }, it = au.q[au.i], id = Math.abs(it), [s, a] = unId(id), u = url(it);
  if (au.nx.dataset.u === u) au.k = 1 - au.k; else if (au.el.dataset.u !== u) { au.el.src = u; au.el.dataset.u = u; } // the next ayah is usually waiting already
  au.nx.pause(); au.el.currentTime = 0; au.el.playbackRate = au.rate; au.el.preservesPitch = true; au.ahead = false;
  au.el.play().then(() => audioBar()).catch(e => { if (e.name !== "AbortError") { say(L().noAudio, 4000); stopReciting(); } });
  const n = au.q[au.i + 1] ?? (au.round + 1 < au.reps ? au.q[0] : null); if (n) { const v = url(n); if (au.nx.dataset.u !== v) { au.nx.src = v; au.nx.dataset.u = v; au.nx.preload = "auto"; au.nx.load(); } }
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: ayahName(s, a), artist: L().reciters[st.set.reciter], album: L().app });
  audioBar(); follow(id);
}
async function follow(id) { // the page goes where the recitation goes, and the ayah is washed while it's read
  const p = pageOf(id); if (closed) return;
  if (!faces(cur).includes(p)) { await goTo(p); while (turning) await new Promise(r => setTimeout(r, 80)); }
  if (!au.live || Math.abs(au.q[au.i]) !== id || !$("#ayah").hidden) return; const r = await outlineAyat(id, id); if (!r) return; $("#sel")?.classList.add("reading");
  if (G.tall && (r.top - scroller.scrollTop < 60 || r.bottom - scroller.scrollTop > G.H - 160)) scroller.scrollTo({ top: r.top - G.H * .25, behavior: calm.matches ? "auto" : "smooth" });
}
function skip(d) { // to the next or previous ayah; a bismillah counts with the ayah it opens
  if (!au.live) return; const q = au.q, at = q[au.i] < 0 ? au.i + 1 : au.i, start = k => q[k - 1] < 0 ? k - 1 : k; let k = at + d;
  while (k >= 0 && k < q.length && q[k] < 0) k += d;
  if (k >= q.length) { if (au.round + 1 >= au.reps) return stopReciting(); au.round++; k = q[0] < 0 ? 1 : 0; }
  if (k < 0) k = at; au.i = start(k); sing();
}
for (const p of au.two) {
  p.onended = () => { if (p !== au.el) return; au.i++; if (au.i >= au.q.length) { if (au.round + 1 >= au.reps) return stopReciting(); au.round++; au.i = 0; } sing(); };
  p.onerror = () => { if (p === au.el && au.live && p.src) { say(L().noAudio, 4000); stopReciting(); } };
  p.onpause = p.onplay = () => { if (p === au.el) audioBar(); };
  p.ontimeupdate = () => { // the page starts to turn as the last ayah on it ends, so the next one begins on its own page
    if (p !== au.el || au.ahead || !au.live || closed || turning || !(p.duration - p.currentTime < .5)) return; const n = au.q[au.i + 1]; if (!n) return;
    const pg = pageOf(Math.abs(n)); if (!faces(cur).includes(pg)) { au.ahead = true; goTo(pg); }
  };
}
function stopReciting() { au.live = false; for (const p of au.two) { p.pause(); p.removeAttribute("src"); delete p.dataset.u; } $("#scrub").classList.remove("playing"); $("#audio").hidden = true; if ($("#sel")?.classList.contains("reading")) clearSel(true); }
function audioBar() { // play or pause, repeat, speed, and stop, above the page slider
  const w = $("#audio"); if (!au.live) { w.hidden = true; return; } w.hidden = false; w.textContent = ""; const id = Math.abs(au.q[au.i] || 0), [s, a] = unId(id || 1);
  const btn = (html, label, fn, cls) => { const b = el("button", cls || ""); b.innerHTML = html; b.setAttribute("aria-label", label); b.onclick = fn; w.append(b); return b; };
  btn(ICON.prev, L().prevAyah, () => skip(-1), "skip");
  btn(au.el.paused ? ICON.play : ICON.pause, au.el.paused ? L().resume : L().pause, () => { au.el.paused ? au.el.play() : au.el.pause(); audioBar(); });
  btn(ICON.next, L().nextAyah, () => skip(1), "skip");
  { // repeat: off, then the whole selection twice, three times, then on and on. The count sits in a little circle on the icon, never with ×, so it can't be mistaken for the speed
    const REPS = [1, 2, 3, Infinity], mark = n => n === Infinity ? "∞" : num(n), b = btn(ICON.loop + (au.reps > 1 ? `<b class="times">${mark(au.reps)}</b>` : ""), L().repeatIs(au.reps), () => { au.reps = REPS[(REPS.indexOf(au.reps) + 1) % REPS.length]; if (au.round >= au.reps) au.round = au.reps - 1; say(L().repeatIs(au.reps)); audioBar(); }, "loop"); b.setAttribute("aria-pressed", au.reps > 1); }
  const now = el("span", "now"), run = el("span", "", `${L().short[st.set.reciter]} · ${ayahName(s, a)}`); now.append(run); w.append(now);
  requestAnimationFrame(() => { const d = run.scrollWidth - now.clientWidth; now.classList.toggle("long", d > 2); if (d > 2) { now.style.setProperty("--d", (isAr() ? d : -d) + "px"); now.style.setProperty("--t", Math.max(6, d / 12 + 4) + "s"); } }); // too long to fit: it drifts slowly to its end and back
  btn(num(au.rate) + "×", L().speed, () => { au.rate = RATES[(RATES.indexOf(au.rate) + 1) % RATES.length]; for (const p of au.two) p.playbackRate = au.rate; audioBar(); }, "rate").textContent = (isAr() ? num(au.rate).replace(".", "٫") : au.rate) + "×";
  btn(ICON.x, L().stop, stopReciting);
}
if ("mediaSession" in navigator) { const ms = navigator.mediaSession; ms.setActionHandler("play", () => au.el.play()); ms.setActionHandler("pause", () => au.el.pause()); ms.setActionHandler("stop", stopReciting); ms.setActionHandler("nexttrack", () => skip(1)); ms.setActionHandler("previoustrack", () => skip(-1)); }
$("#play").onclick = () => { const was = !$("#recite").hidden; closePops(); if (was) return; reciteMenu(); place($("#recite"), $("#play")); };
function reciteMenu() { // who recites, and how much: this page, this surah, or chosen ayat
  const m = $("#recite"); m.textContent = ""; head(m, L().recite); m.append(el("h4", "", L().reciter));
  const who = el("select", "who"); who.setAttribute("aria-label", L().reciter); // one choice, kept for every recitation until changed
  for (const k of Object.keys(RECITERS).sort((a, b) => L().reciters[a].localeCompare(L().reciters[b], st.set.lang))) { const o = el("option", "", L().reciters[k]); o.value = k; who.append(o); }
  who.value = st.set.reciter; who.onchange = () => { st.set.reciter = who.value; save(); audioBar(); }; m.append(who);
  const row = (t, sub, fn) => { const b = el("button", "row"), x = el("span", "", t); if (sub) x.append(el("small", "", sub)); b.innerHTML = ICON.play; b.append(x); b.onclick = fn; m.append(b); return b; };
  const f = faces(cur).slice().sort((a, b) => a - b), from = pageSpan(f[0])[0], to = pageSpan(f[f.length - 1])[1], s = S.indexOf(label.s || surahShown(cur)) + 1, sf = S[s - 1].id + 1, st2 = S[s - 1].id + S[s - 1].n;
  row(f.length > 1 ? L().thesePages : L().thisPage, `${L().page} ${f.map(num).join("–")}`, () => { closePops(); recite(from, to); });
  row(`${L().surah} ${sName(S[s - 1])}`, L().ayatCount(num(S[s - 1].n)), () => { closePops(); recite(sf, st2); });
  const open = el("button", "row"), ox = el("span", "", L().choose); open.innerHTML = ICON.more; open.append(ox); open.setAttribute("aria-expanded", "false"); m.append(open);
  const pick = el("div", "pick"); pick.hidden = true; m.append(pick);
  open.onclick = () => { const o = pick.hidden; pick.hidden = !o; open.setAttribute("aria-expanded", o); };
  const sel = (label, opts, v) => { const l = el("label", "", label), x = el("select"); for (const [k, t] of opts) { const o = el("option", "", t); o.value = k; x.append(o); } x.value = v; l.htmlFor = x.id = "rc" + label.length + Math.random().toString(36).slice(2, 6); pick.append(l, x); return x; };
  const su = sel(L().surah, S.map((q, i) => [i + 1, `${num(i + 1)}. ${sName(q)}`]), s);
  let a1, a2; const ayat = () => { const n = S[su.value - 1].n, o = Array.from({ length: n }, (_, i) => [i + 1, num(i + 1)]); a1?.remove(); a2?.remove(); pick.querySelectorAll(".ay").forEach(e => e.remove()); a1 = sel(L().fromA, o, 1); a2 = sel(L().toA, o, n); [a1, a2].forEach(x => x.previousSibling.classList.add("ay")); a1.onchange = () => { if (+a2.value < +a1.value) a2.value = a1.value; }; a2.onchange = () => { if (+a2.value < +a1.value) a1.value = a2.value; }; pick.append(go); };
  const go = el("button", "go", L().playSel); go.onclick = () => { closePops(); const base = S[su.value - 1].id; recite(base + +a1.value, base + +a2.value); };
  su.onchange = ayat; ayat();
}

// ---- menu ------------------------------------------------------------------
function controls(m, here) { // switches and choices that redraw the menu page they sit on
  const set = (k, v) => { st.set[k] = v; save(); const fade = (k === "paper" || k === "decor") && document.startViewTransition && !calm.matches; fade ? document.startViewTransition(() => apply()) : apply(); awake(); view(here); if (k === "sound" && v === "on") sound.play(); $(`#menu [data-o="${k}"]`)?.focus({ focusVisible: false }); };
  const flip = (k, label, on, off) => { const b = el("button", "row"), i = el("i", "switch"); b.append(el("span", "", label), i); b.dataset.o = k; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", st.set[k] === on); b.onclick = () => set(k, st.set[k] === on ? off : on); m.append(b); };
  const pick = (k, label, opts, note) => { // a row that shows its choice, and opens to change it
    const open = unfolded === k, b = el("button", "row"), now = el("em", "", opts.find(o => o[0] === st.set[k])[1]); b.append(el("span", "", label), now); b.insertAdjacentHTML("beforeend", ICON.more); b.dataset.o = k; b.setAttribute("aria-expanded", open); b.onclick = () => { unfolded = open ? "" : k; view(here); $(`#menu [data-o="${k}"]`)?.focus({ focusVisible: false }); }; m.append(b); if (!open) return;
    const w = el("div", "seg"); w.setAttribute("role", "group"); w.setAttribute("aria-label", label); for (const [v, t] of opts) { const o = el("button", "", t); if (k === "lang") o.lang = v; o.dataset.v = v; o.setAttribute("aria-pressed", st.set[k] === v); o.onclick = () => set(k, v); w.append(o); } m.append(w); if (note) m.append(el("p", "hint", note));
  };
  return { set, flip, pick };
}
const look_ = (p, d) => look(p, d); // the settings page has its own "look" button
const sample = (theme, w, h) => { const c = el("canvas"), d = Math.min(devicePixelRatio || 1, 3); c.width = w * d; c.height = h * d; paintSample(c.getContext("2d"), theme, c.width, c.height); return c; };
const VIEW = {
  settings(m) { // four tiles for what people change most, then the app's own actions
    const tiles = el("div", "tiles"), tile = (icon, t, sub, v, art) => { const b = el("button", "tile"), w = el("span", "tic"); if (art) w.append(art); else w.innerHTML = icon; b.append(w, el("b", "", t), el("small", "", sub)); b.onclick = typeof v === "function" ? v : () => { unfolded = ""; view(v); }; tiles.append(b); };
    tile("", L().look, `${L()[st.set.paper]} · ${L().decors[st.set.decor]}`, "look", sample(look_(st.set.paper), 30, 36));
    tile(ICON.lang, L().trans, st.set.trans === "none" ? L().trNone : L().trBy[st.set.trans], "trans");
    tile(ICON.closed, L().shut, L().shutSub, () => { shutMenu(); hide(); shut(); }); // the reciter is chosen in the Recite menu
    tile(ICON.globe, L().tongue, st.set.lang === "ar" ? "العربية" : "English", "lang");
    m.append(tiles);
    const card = el("div", "card"), row = (icon, t, sub, fn, to = card, more) => { const b = el("button", "row"), s = el("span", "", t); if (sub) s.append(el("small", "", sub)); b.innerHTML = icon; b.append(s); if (more) b.insertAdjacentHTML("beforeend", ICON.more); if (fn) b.onclick = fn; to.append(b); };
    if (navigator.serviceWorker?.controller) row(ICON.down, L().offline, L().offlineSub, saveAll);
    if (onApple) row(ICON.plus2, L().addApp, "", () => view("addApp"), card, true);
    row(ICON.info, L().about, "", () => view("about"), card, true);
    if (self.claude) { const w = el("claude-share"); w.hidden = true; card.append(w); row(ICON.share, L().share, "", null, w); } else row(ICON.share, L().share, "", shareApp);
    m.append(card);
  },
  trans(m) { choose(m, "trans", [["sahih", L().trBy.sahih], ["hilali", L().trBy.hilali], ["none", L().trNone]], L().transNote); },
  reciter(m) { choose(m, "reciter", Object.keys(RECITERS).sort((a, b) => L().reciters[a].localeCompare(L().reciters[b], st.set.lang)).map(k => [k, L().reciters[k]])); },
  lang(m) { choose(m, "lang", [["en", "English"], ["ar", "العربية"]]); },
  look(m) {
    const card = el("div", "card"), { set } = controls(m, "look"), { flip, pick } = controls(card, "look");
    const g = el("div", "papers"); g.setAttribute("role", "group"); g.setAttribute("aria-label", L().paper); // each drawn with that paper's own colours
    for (const k in THEMES) { const b = el("button"); b.append(sample(look_(k), 80, 96), el("span", "", L()[k])); b.setAttribute("aria-pressed", st.set.paper === k); b.onclick = () => { set("paper", k); $("#menu .papers [aria-pressed=true]")?.focus({ focusVisible: false }); }; g.append(b); } m.append(g);
    const dc = el("div", "decors"); dc.setAttribute("role", "group"); dc.setAttribute("aria-label", L().decor); dc.append(el("span", "", L().decor)); // the decoration's colour, beside any paper
    for (const k in DECORS) { const b = el("button"), i = el("i"); i.style.background = DECORS[k].bar; b.append(i, el("span", "", L().decors[k])); b.setAttribute("aria-pressed", st.set.decor === k); b.onclick = () => set("decor", k); dc.append(b); } m.append(dc);
    flip("fit", L().border, "border", "close");
    pick("layout", L().layout, [["auto", L().auto], ["one", L().one], ["two", L().two]]);
    pick("turn", L().turn, [["paper", L().tPaper], ["slide", L().tSlide], ["none", L().tNone]], calm.matches ? L().calm : !gl.ok ? L().noGl : "");
    flip("sound", L().sound, "on", "off"); if ("vibrate" in navigator) flip("buzz", L().buzz, "on", "off"); flip("awake", L().awake, "on", "off");
    m.append(card);
  },
  addApp(m) { const d = el("div", "about card"), o = el("ol"); d.append(el("p", "", L().addWhy), o); for (const t of L().addSteps) o.append(el("li", "", t)); d.append(el("p", "", L().addMissing)); m.append(d); },
  about(m) { const d = el("div", "about card"); d.innerHTML = L().aboutText; m.append(d); },
};
function choose(m, k, opts, note) { // one choice from a short list; the tick shows the current one, and choosing goes back
  const card = el("div", "card"); card.setAttribute("role", "radiogroup");
  for (const [v, t] of opts) { const b = el("button", "row pickrow"), s = el("span", "", t); if (k === "lang") s.lang = v; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", st.set[k] === v); b.append(s); if (st.set[k] === v) b.insertAdjacentHTML("beforeend", ICON.tick); b.onclick = () => { st.set[k] = v; save(); apply(); view("settings"); }; card.append(b); }
  m.append(card); if (note) m.append(el("p", "hint", note));
}
async function shareApp() { // the device's own share sheet, or a copied link
  const url = location.origin + location.pathname;
  if (navigator.share) { try { await navigator.share({ title: L().app, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); shutMenu(); say(L().copied); } catch { say(url, 8000); }
}
let unfolded = ""; // the settings row lying open
const TITLE = { settings: "settings", look: "look", trans: "trans", reciter: "reciter", lang: "tongue", addApp: "addApp", about: "about" };
const onApple = !self.claude && !navigator.standalone && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)); // Safari never offers to install, so the menu explains how

function view(v) {
  menu.textContent = ""; const h = el("header"), t = el("h2", "", L()[TITLE[v]]);
  if (v !== "settings") { const b = el("button"); b.innerHTML = ICON.back; b.dataset.back = ""; b.setAttribute("aria-label", L().back); b.onclick = () => view("settings"); h.append(b); }
  const x = el("button"); x.innerHTML = ICON.x; x.setAttribute("aria-label", L().closeMenu); x.onclick = shutMenu; h.append(t, x); menu.append(h); VIEW[v](menu); menu.scrollTop = 0;
}
const shutMenu = () => { menu.classList.remove("on"); veil.classList.remove("on"); scroller.focus({ preventScroll: true }); };
$("#more").onclick = () => { unfolded = ""; closePops(); view("settings"); menu.classList.add("on"); veil.classList.add("on"); setTimeout(() => menu.querySelector(".row")?.focus({ preventScroll: true, focusVisible: false }), 60); };
veil.onclick = shutMenu;

let saving = false;
async function saveAll() { // installed copy only: the service worker keeps whatever is fetched
  if (saving) return; saving = true; shutMenu(); let n = 0, bad = 0, next = 1;
  await Promise.all(Array.from({ length: 6 }, async () => { while (next <= 151) { const p = next++; try { const r = await fetch(`q/${p}.json`); if (!r.ok) throw 0; await r.arrayBuffer(); } catch { bad += 4; } if (++n % 3 === 0) say(L().saving(num(n * 4), num(LAST)), 6000); } }));
  saving = false; say(bad ? L().notSaved(num(bad)) : L().saved, 4000);
}

// ---- start -----------------------------------------------------------------
function apply() {
  speak(); setDecor(st.set.decor); theme = look(st.set.paper); const r = document.documentElement, D = DECORS[st.set.decor], n = theme.dark ? 1 : 0; r.classList.toggle("night", !!theme.dark);
  for (const k of ["paper", "tint", "desk", "desk2"]) r.style.setProperty("--" + k, theme[k]);
  r.style.setProperty("--bar", D.bar); r.style.setProperty("--rim", D.rim); r.style.setProperty("--green", D.accent[n]); r.style.setProperty("--pin", D.pin[n]); r.style.setProperty("--ui", theme.paper); st.set.paper === "warm" ? r.style.setProperty("--card", "#fdf7e8") : r.style.removeProperty("--card"); // on cream paper the menus are a creamy ivory, not white
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", D.bar);
  measure(); flush(); return show();
}
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => {
  const W = innerWidth, H = innerHeight; if (W === G.W && (H === G.H || typing || document.activeElement?.type === "text")) return; // nothing new, or only the keyboard
  if (Z.s > 1 && Math.abs(W - G.W) < 40 && Math.abs(H - G.H) < 200) return; // a toolbar coming or going while zoomed in: keep the view where it is
  if (W === G.W && G.tall && H < 560 && !closed && !turning) { G.H = H; return; }                               // a toolbar sliding away: keep the reader's place
  landed(); closePops(); measure(); flush(); scroller.scrollTop = 0; show();
}, 160); });
try { await Promise.race([document.fonts.load("40px Hafs", "ٱلۡقُرۡءَانُ"), new Promise(r => setTimeout(r, 4000))]); } catch {}
if (st.seen && !st.shut) { closed = false; awake(); } // the mushaf opens where it was left; only if it was closed, or on the very first visit, does it start on the cover
apply(); [cur, cur + step()].filter(p => p <= LAST).flatMap(faces).forEach(p => sheet(p).then(c => gl.ok && gl.tex(c)).catch(() => {})); // ready under the cover
scroller.focus({ preventScroll: true });

// bookmarks and place follow a signed-in reader to their other devices
if (self.claude?.use) (async () => {
  const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]); if (!db || !user) return;
  const id = await user.id(); if (!id) return; const ref = db.doc(`data/users/${id}/state`), snap = await ref.get(); if (snap.metadata?.fromCache && !snap.exists) return;
  const far = snap.exists ? snap.data() : null; cloud = ref;
  if (far && far.u > st.u) { adopt(JSON.parse(JSON.stringify(far))); cur = st.page; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} if (!turning) apply(); } else if (st.u) save();
})().catch(() => {});
if (!self.claude && "serviceWorker" in navigator && self.isSecureContext) {
  const sw = navigator.serviceWorker, had = !!sw.controller; let fresh = false;
  const renew = () => { if (fresh && (document.hidden || (closed && !turning && !menu.classList.contains("on")))) location.reload(); }; // a new version shows itself on the cover, or once the reader looks away: never mid-page
  sw.addEventListener("controllerchange", () => { if (had) { fresh = true; renew(); } });
  sw.register("sw.js", { updateViaCache: "none" }).then(r => document.addEventListener("visibilitychange", () => { renew(); if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
}
if (location.hash === "#test") self.T = { S, meta, st, goTo, open, shut, flip, toAyah, hold, sheet, prepare, gl, apply, load, shared, sound, get G() { return G; }, get cur() { return cur; }, get turning() { return turning; } };
})();
