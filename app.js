"use strict";
(async () => {
const $ = s => document.querySelector(s), LAST = 604;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const book = $("#book"), scroller = $("#scroll"), bar = $("#bar"), menu = $("#menu"), veil = $("#veil");

// ---- saved state -----------------------------------------------------------
const KEY = "mushaf.v1";
let st = { page: 1, pin: null, marks: [], set: { lang: /^ar/i.test(navigator.language || "") ? "ar" : "en", paper: "cream", turn: "paper", layout: "auto", fit: "close" }, u: 0 };
const adopt = o => { if (o && typeof o === "object") st = { ...st, ...o, page: clamp(o.page | 0 || 1, 1, LAST), marks: Array.isArray(o.marks) ? o.marks : [], set: { ...st.set, ...(o.set || {}) } }; if (!THEMES[st.set.paper]) st.set.paper = "cream"; if (!STR[st.set.lang]) st.set.lang = "en"; if (st.set.fit === "full") st.set.fit = "border"; else if (st.set.fit !== "border") st.set.fit = "close"; };
try { adopt(JSON.parse(localStorage.getItem(KEY))); } catch {}
const L = () => STR[st.set.lang], isAr = () => st.set.lang === "ar";
const num = n => isAr() ? String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n); // numerals follow the language
const sName = s => isAr() ? s.ar : s.en;
function speak() { // dress the fixed parts of the screen in the chosen language
  document.documentElement.lang = st.set.lang; document.title = L().app;
  for (const id of ["chips", "list", "num", "ayah", "menu", "say"]) $("#" + id).dir = L().dir;
  scroller.setAttribute("aria-label", L().app); bar.setAttribute("aria-label", L().nav); menu.setAttribute("aria-label", L().menu); $("#more").setAttribute("aria-label", L().menu); $("#ayah").setAttribute("aria-label", L().ayahOpts);
  $("#num .go").textContent = L().go; $("#list").textContent = ""; document.querySelectorAll("#chips button").forEach(b => b.firstChild.data = L()[b.dataset.k] + " ");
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
const hizbAt = p => partOf(p, 4), juzAt = p => partOf(p, 8);
const surahAt = p => S[unId(meta.p[p - 1])[0] - 1];
const surahShown = p => { const f = S.find(s => s.page === p && s.id + 1 === meta.p[p - 1]); return f || surahAt(p); };
const ayahName = (s, a) => isAr() ? `${S[s - 1].ar}، الآية ${num(a)}` : `${S[s - 1].en} ${s}:${a}`;

// ---- geometry --------------------------------------------------------------
let G, theme, cur = st.page, closed = true, dpr = 1;
// the part of the printed page that is shown, in page units
const SOFT = [357, 656], SNUG = [482, 662]; // border trimmed at the sides; page with its empty outer edge trimmed
function crop(p) {
  if (G.bare) { const w = BARE[0] + (G.two ? 12 : 0); return p < 3 ? [126, 137.5, 258, 454] : [textCentre(p) - w / 2, 58, w, BARE[1]]; }
  if (G.close) return p < 3 ? [122, 120, 266, 489] : [textCentre(p) - SOFT[0] / 2, 34, ...SOFT];
  return p < 3 ? [14, 33, ...SNUG] : [p % 2 ? 10 : 18, 30, ...SNUG];
}
const BARE = [341, 600]; // the text block with its heading and page number, and no border
function measure() {
  const W = innerWidth, H = innerHeight, wide = W / H, short = H < 560, s = st.set;
  const two = s.layout === "two" || (s.layout === "auto" && wide > 1.15 && !short && W > 800);
  const tight = W < 700 || short, close = s.fit === "close" || tight, bare = s.fit === "close", ratio = bare ? (BARE[0] + (two ? 12 : 0)) / BARE[1] : close ? SOFT[0] / SOFT[1] : SNUG[0] / SNUG[1];
  G = { W, H, two, close, bare, tall: false, full: false, edge: 0 };
  const css = getComputedStyle(document.documentElement);
  if (two) {
    const m = short ? 6 : Math.max(18, H * .035), e = G.edge = short ? 3 : 9;
    G.h = Math.min(H - 2 * m, (W - 2 * (m + e)) / 2 / ratio); G.w = G.h * ratio; G.x = W / 2 - G.w; G.y = (H - G.h) / 2;
  } else if (short && wide > 1.15) { // sideways phone: full width, scroll down the page
    G.tall = true; G.w = Math.min(W, 860); G.h = G.w / ratio; G.x = (W - G.w) / 2; G.y = 0;
  } else if (wide < .82) { G.full = true; G.w = W; G.h = H; G.x = G.y = 0; }
  else { const m = Math.max(16, H * .03); G.edge = 8; G.h = Math.min(H - 2 * m, (W - 2 * m) / ratio); G.w = G.h * ratio; G.x = (W - G.w) / 2; G.y = (H - G.h) / 2; }
  // the closed book: whole and centred, or filling an upright phone
  if (G.full) G.c = { x: 0, y: 0, w: W, h: H };
  else { const h = G.tall ? H - 20 : G.h, w = h * .7; G.c = { w, h, x: (W - w) / 2, y: (H - h) / 2 }; }
  dpr = Math.min(devicePixelRatio || 1, 3); dpr = Math.min(dpr, 4000 / Math.max(G.w, G.h), Math.sqrt(9e6 / (G.w * G.h)));
}
// where the official artwork sits inside a page box, in css pixels
function art(p) {
  const [cx, cy, cw, ch] = crop(p), top = G.full ? safe("top") : 0, bot = G.full ? safe("bottom") : 0;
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
const ribbon = (g, x, y, w, h, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.lineTo(x, y + h - w * .45); g.lineTo(x - w / 2, y + h); g.fill(); };
const pinShape = (g, x, y, r, color, hole) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, Math.PI * .85, Math.PI * .15); g.quadraticCurveTo(x + r * .55, y + r * 1.1, x, y + r * 2.1); g.quadraticCurveTo(x - r * .55, y + r * 1.1, x - r * Math.cos(Math.PI * .15), y + r * Math.sin(Math.PI * .15)); g.fill(); g.fillStyle = hole; g.beginPath(); g.arc(x, y, r * .38, 0, TAU); g.fill(); };
async function sheet(p) { // a finished page image at the current size
  if (sheets.has(p)) { const v = sheets.get(p); sheets.delete(p); sheets.set(p, v); return v; }
  const g0 = G, d = await load(p); if (g0 !== G) return sheet(p);
  if (sheets.has(p)) return sheets.get(p);
  const c = el("canvas"); c.width = Math.round(G.w * dpr); c.height = Math.round(G.h * dpr);
  const g = c.getContext("2d"), T = theme, v = art(p);
  paperBase(g, c.width, c.height, dpr, T, p % 2 ? -1 : 1);
  const view = { s: v.s * dpr, x: v.x * dpr, y: v.y * dpr };
  const inks = [T.ink, T.tint, T.paper]; G.bare && p > 2 ? paintBare(g, d, shared, view, inks, p) : paintSoft(g, d, shared, view, inks, p, T.orn, G.close); // the two opening pages keep their decorated panel in every view
  // reader's own markers: a wash behind the pinned ayah, and a pin or ribbon on the border beside it
  const css = getComputedStyle(document.documentElement), pinC = css.getPropertyValue("--pin"), mk = css.getPropertyValue("--mark");
  g.setTransform(view.s, 0, 0, view.s, view.x, view.y);
  const bx = p < 3 ? 385 : p % 2 ? 404 : 464, spot = (s, a) => { const y = d.a.find(q => q[0] === s && q[1] === a); return y && Math.min(...y[2][0].filter((_, i) => i % 2)); };
  if (st.pin) { const y = d.a.find(q => q[0] === st.pin.s && q[1] === st.pin.a); if (y) { g.save(); g.globalAlpha = .13; g.fillStyle = pinC; g.beginPath(); trace(g, y[2]); g.fill(); g.restore(); } }
  if (G.bare || G.close) { // little or no border to hang them on: slim tabs at the edge of the text
    const x = p < 3 ? (G.bare ? 379.6 : 382.6) : textCentre(p) + (G.bare ? TEXT_HALF + 1.2 : 171.6), w = G.bare ? p < 3 ? 4 : 3.4 : 4.6, tab = (y, h, k) => { g.fillStyle = k; g.beginPath(); g.roundRect(x, y, w, h, 1.5); g.fill(); };
    const at = st.pin && spot(st.pin.s, st.pin.a), both = st.pin && st.marks.some(m => m.s === st.pin.s && m.a === st.pin.a);
    for (const m of st.marks) { const y = spot(m.s, m.a); if (y != null) tab(y + 5, both && y === at ? 12 : 26, mk); }
    if (at != null) tab(at + (both ? 19 : 5), both ? 12 : 26, pinC);
  } else { for (const m of st.marks) { const y = spot(m.s, m.a); if (y != null) ribbon(g, bx, y + 5, 9, 25, mk); }
  if (st.pin) { const y = spot(st.pin.s, st.pin.a); if (y != null) pinShape(g, bx - (st.marks.some(m => m.s === st.pin.s && m.a === st.pin.a) ? 11 : 0), y + 14, 6.2, pinC, theme.paper); } }
  c.page = p; sheets.set(p, c);
  while (sheets.size > (G.two ? 8 : 5)) { const k = sheets.keys().next().value; gl.drop(sheets.get(k)); sheets.delete(k); }
  return c;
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
function endpaper() { if (!endp || endp.width !== Math.round(G.w * dpr) || endp.t !== theme) { endp = el("canvas"); endp.width = Math.round(G.w * dpr); endp.height = Math.round(G.h * dpr); endp.t = theme; paperBase(endp.getContext("2d"), endp.width, endp.height, dpr, theme, -1); } return endp; }

// ---- views: what lies open -------------------------------------------------
const norm = p => G.two ? (p % 2 ? p : p - 1) : p;     // right-hand page of the opening
const step = () => G.two ? 2 : 1;
const faces = p => G.two ? [norm(p), norm(p) + 1] : [p]; // [right, left] or [single]
async function show() { // lay the current opening on the desk
  const mine = show.n = (show.n || 0) + 1;
  let cs; if (closed) cs = [await coverSheet()];
  else try { cs = await Promise.all(faces(cur).map(sheet)); } catch { if (mine === show.n) say(L().noPage, 5000); return; }
  if (mine !== show.n) return;
  book.textContent = ""; scroller.classList.toggle("tall", G.tall && !closed); $("#sel")?.remove();
  book.style.cssText = `width:${G.W}px;height:${G.tall && !closed ? G.h : G.H}px`;
  const boxed = !G.full && (closed || !G.tall), B = closed ? G.c : G, left = B.x, wide = closed || !G.two ? B.w : G.w * 2;
  if (boxed) {
    const r = el("div"); r.id = "rim"; const e = closed ? 0 : G.edge, b = closed ? 0 : G.edge > 5 ? 7 : 2;
    r.style.cssText = `left:${left - e - (G.two ? b : 0)}px;top:${B.y - b}px;width:${wide + (G.two && !closed ? 2 : 1) * e + (G.two ? 2 * b : b)}px;height:${B.h + 2 * b}px`; book.append(r);
    if (!closed) { // the remaining leaves, thick or thin on each side
      const done = cur / LAST, L = e * (1 - done * .85), R = e * (.15 + done * .85);
      const mk = (x, w) => { const d = el("div", "edge"); d.style.cssText = `left:${x}px;top:${G.y + 1}px;width:${w}px;height:${G.h - 2}px`; book.append(d); };
      mk(left - L, L); if (G.two) mk(left + wide, R);
    }
  }
  cs.forEach((c, i) => { c.style.cssText = `left:${G.two && !closed ? G.x + (i ? 0 : G.w) : left}px;top:${B.y}px;width:${B.w}px;height:${B.h}px`; c.setAttribute("role", "img"); c.setAttribute("aria-label", closed ? (side === "back" ? L().backLabel : L().coverLabel) : L().pageLabel(num(c.page), sName(surahAt(c.page)))); book.append(c); });
  if (!closed && cur > LAST - 6) pic(G.full && G.W / G.H < .55 ? "backTall" : "backBook").catch(() => {});
  if (!closed) { label(); setTimeout(() => { if (mine === show.n) for (const p of [cur + step(), cur - step()]) if (p >= 1 && p <= LAST) faces(p).forEach(q => sheet(q).then(c => gl.ok && gl.tex(c)).catch(() => {})); }, 120); }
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

let arrive = null; // finishes the current movement at once if the screen changes under it
const landed = () => { const f = arrive; arrive = null; turning = null; $("#gl").style.visibility = "hidden"; book.style.visibility = ""; if (f) f(); };
let turning = null; // {t, dir, draw, finish}
async function prepare(dir, target) { // dir +1 onward, -1 back
  const to = norm(target), from = norm(cur), y0 = -scroller.scrollTop, now = await Promise.all(faces(from).map(sheet)), next = await Promise.all(faces(to).map(sheet));
  const { w, h, y } = G, hx = G.two ? G.W / 2 : G.x + w, slide = st.set.turn === "slide";
  const grab = { v: 1 };
  const draw = t => {
    gl.begin();
    if (slide) {
      const sh = { tip: 0, hinge: 0, lift: 0 }, W = G.W, d = dir * t * W;
      now.forEach((c, i) => gl.flat(c, G.x + (G.two && !i ? w : 0) + d, y + y0, w, h, sh)); next.forEach((c, i) => gl.flat(c, G.x + (G.two && !i ? w : 0) + d - dir * W, y, w, h, sh)); return;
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
  const ok = await run(T, go ? 1 : 0, ms, fn); if (!ok) return;
  arrive = null;
  if (go) { cur = T.to; st.page = cur; save(); scroller.scrollTop = 0; await show(); }
  requestAnimationFrame(() => requestAnimationFrame(() => { if (turning === T) { $("#gl").style.visibility = "hidden"; turning = null; } }));
}
const still = () => st.set.turn === "none" || calm.matches || !gl.ok;
async function goTo(p) { // travel to any page with a single turn
  p = clamp(p, 1, LAST); if (turning) return;
  if (closed) { cur = p; st.page = p; save(); return open(); }
  if (norm(p) === norm(cur)) { cur = p; st.page = p; save(); label(); return; }
  if (still()) { cur = p; st.page = p; save(); scroller.scrollTop = 0; return show(); }
  const hold = turning = { t: 0 }; arrive = () => { cur = p; st.page = p; save(); };
  const slow = setTimeout(() => turning === hold && say(L().opening(num(p)), 4000), 500);
  try { const T = await prepare(norm(p) > norm(cur) ? 1 : -1, p); clearTimeout(slow); if (turning !== hold) return; if ($("#say").textContent === L().opening(num(p))) $("#say").classList.remove("on"); T.to = p; turning = T; T.draw(0); $("#gl").style.visibility = "visible"; await settle(T, true, st.set.turn === "slide" ? 420 : 820, ease); }
  catch { clearTimeout(slow); if (turning === hold) { turning = arrive = null; say(L().noPage, 4000); } }
}
function flip(dir) {
  if (closed) return dir > 0 === (side === "front") ? open() : 0;
  const p = norm(cur) + dir * step();
  if (p < 1) return shut(); if (p > LAST) return shutBack();
  return goTo(p);
}
// the cover
async function board(opening) {
  if (turning) return; const hold = turning = { t: 0 };
  let cs; try { cs = await Promise.all(faces(cur).map(sheet)); } catch { turning = null; return say(L().noPage, 4000); }
  if (turning !== hold) return; hide();
  if (still()) { turning = null; closed = !opening; scroller.scrollTop = 0; return show(); }
  const { two } = G, atBack = side === "back"; let cv, opp;
  try { cv = await coverSheet(); if (atBack) opp = two ? cs[0] : await sheet(LAST - 1); } catch { turning = null; return say(L().noPage, 4000); }
  if (turning !== hold) return;
  const home = two ? G.W / 2 : G.x + G.w, y0 = opening ? 0 : -scroller.scrollTop;
  const T = { t: 0, draw(t) {
    if (atBack) { // the last leaf and its board swing over to the right, and the book settles face down
      const k = opening ? 1 - t : t, e = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * e, C = G.c, w = mix(G.w, C.w), h = mix(G.h, C.h), y = mix(G.y, C.y), hx = mix(home, C.x), up = y + y0 * (1 - e); gl.begin();
      const o = { stiff: true, grab: 0 }, tip = gl.leaf(0, 0, hx, 0, w, h, k, { ...o, measure: true }), sh = { tip, hinge: hx, lift: k > .995 ? 0 : Math.sin(Math.PI * Math.max(0, k - .12)) };
      gl.flat(opp, hx, up, w, h, sh); gl.leaf(two ? cs[1] : cs[0], cv, hx, up, w, h, k, o); return;
    }
    const k = opening ? t : 1 - t, e = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * e, C = G.c, w = mix(C.w, G.w), h = mix(C.h, G.h), y = mix(C.y, G.y), hx = mix(C.x + C.w, home); gl.begin(); // the book grows to reading size as it opens
    const o = { stiff: true, grab: 0 }, tip = gl.leaf(0, 0, hx, 0, w, h, k, { ...o, measure: true }), sh = { tip, hinge: hx, lift: Math.sin(Math.PI * Math.min(1, k + .12)) * (k > .995 ? 0 : 1) };
    gl.flat(two ? cs[1] : cs[0], hx - w, y + y0 * e, w, h, sh); gl.leaf(cv, two ? cs[0] : endpaper(), hx, y, w, h, k, o);
  } };
  arrive = () => { closed = !opening; };
  turning = T; T.draw(0); $("#gl").style.visibility = "visible"; book.style.visibility = "hidden";
  if (!await run(T, 1, opening ? 1250 : 1000, ease)) { book.style.visibility = ""; return; }
  arrive = null; closed = !opening; scroller.scrollTop = 0; await show(); book.style.visibility = "";
  requestAnimationFrame(() => requestAnimationFrame(() => { if (turning === T) { $("#gl").style.visibility = "hidden"; turning = null; } }));
}
const open = () => { if (!turning && side === "back") cur = st.page = LAST; return board(true); };
const shut = () => { if (turning) return; side = "front"; return board(false); }, shutBack = () => { if (turning) return; side = "back"; return board(false); };

// ---- touch -----------------------------------------------------------------
let down = null;
scroller.addEventListener("pointerdown", e => {
  if (e.button || (down && !e.isPrimary)) return; clearSel();
  down = { x: e.clientX, y: e.clientY, t: performance.now(), px: e.clientX, id: e.pointerId, hadPop: closePops() };
  if (!closed) down.timer = setTimeout(() => { if (down && !down.drag && !turning) { const d = down; d.held = true; hold(d.x, d.y); } }, 460);
});
addEventListener("pointermove", e => {
  const d = down; if (!d || e.pointerId !== d.id || d.held) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (!d.drag) {
    if (Math.hypot(dx, dy) > 9) { clearTimeout(d.timer); d.moved = true; }
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15 && !d.dead) {
      d.drag = dx > 0 ? 1 : -1; try { scroller.setPointerCapture(e.pointerId); } catch {}
      const p = norm(cur) + d.drag * step(); d.plain = closed || still() || p < 1 || p > LAST || turning;
      if (!d.plain) { const hold = turning = { t: 0 }; hide(); prepare(d.drag, p).then(T => { if (turning !== hold) return; turning = T; T.grab.v = ((d.y / G.H) - .5) * 4; d.T = T; move(d); $("#gl").style.visibility = "visible"; if (d.end) release(d); }).catch(() => { turning = null; }); }
    } else if (Math.abs(dy) > 14) d.dead = true;
  }
  if (d.drag) { const now = performance.now(); d.v = .7 * (d.v || 0) + .3 * (e.clientX - d.px) / Math.max(1, now - (d.pt || now - 16)); d.px = e.clientX; d.pt = now; if (d.T) move(d); }
});
function move(d) { const q = clamp((d.px - d.x) * d.drag, 0, 1e4); d.T.t = st.set.turn === "slide" ? clamp(q / G.W, 0, 1) : Math.acos(clamp(1 - q / G.w, -1, 1)) / Math.PI; d.T.draw(d.T.t); }
function release(d) { const go = d.v * d.drag > .25 || (d.T.t > .36 && d.v * d.drag > -.2), left = go ? 1 - d.T.t : d.T.t; settle(d.T, go, 200 + 480 * left, easeOut); }
function up(e) {
  const d = down; if (!d || e.pointerId !== d.id) return; down = null; clearTimeout(d.timer);
  if (d.held) return;
  if (d.drag) { d.end = true; if (d.T) release(d); else if (d.plain && !turning && e.type === "pointerup" && Math.abs(d.px - d.x) > 40) flip(d.drag); return; }
  if (e.type === "pointercancel" || d.moved || turning) return;
  if (closed) return open(); if (d.hadPop) return; bar.classList.contains("on") ? hide() : reveal();
}
addEventListener("pointerup", up); addEventListener("pointercancel", up);
scroller.addEventListener("contextmenu", e => e.preventDefault());
let wheelT = 0; scroller.addEventListener("wheel", e => { if (Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY) || performance.now() - wheelT < 900) return; wheelT = performance.now(); flip(e.deltaX < 0 ? 1 : -1); }, { passive: true });
addEventListener("keydown", e => {
  if (e.key === "Escape") { if (closePops()) return; if (menu.classList.contains("on")) return shutMenu(); clearSel(); return hide(); }
  if (e.target.matches("input") || menu.classList.contains("on")) return;
  if (e.key === "ArrowLeft" || e.key === "PageDown") { e.preventDefault(); flip(1); } else if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); flip(-1); }
  else if ((e.key === "Enter" || e.key === " ") && e.target === scroller) { e.preventDefault(); closed ? open() : bar.classList.contains("on") ? hide() : reveal(); }
});

// ---- navigation bar --------------------------------------------------------
const chip = k => $(`#chips [data-k=${k}]`);
let focusAyah = null; // set when travelling to an ayah, so the bar names it
function label() {
  const s = focusAyah && faces(cur).includes(focusAyah.p) ? S[focusAyah.s - 1] : surahShown(cur);
  $("#surah .ar").textContent = s.ar; $("#surah .en").textContent = isAr() ? "" : s.en; $("#surah").setAttribute("aria-label", L().pickSurah(sName(s)));
  chip("page").lastChild.textContent = num(cur); chip("juz").lastChild.textContent = num(juzAt(cur)); chip("hizb").lastChild.textContent = num(hizbAt(cur));
  const a = focusAyah && faces(cur).includes(focusAyah.p) ? focusAyah.a : s.page === cur ? 1 : unId(meta.p[cur - 1])[1]; chip("ayah").lastChild.textContent = num(a); label.s = s;
}
const reveal = () => { label(); bar.classList.add("on"); }, hide = () => { closePops(); bar.classList.remove("on"); };
const place = (pop, btn) => { const r = btn.getBoundingClientRect(); pop.hidden = false; const w = pop.offsetWidth; pop.style.left = clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10) + "px"; pop.style.top = r.bottom + 8 + "px"; btn.setAttribute("aria-expanded", "true"); };
function closePops() { let n = false; for (const p of [$("#list"), $("#num"), $("#ayah")]) if (!p.hidden) { p.hidden = true; n = true; } document.querySelectorAll("#bar [aria-expanded=true]").forEach(b => b.setAttribute("aria-expanded", "false")); clearSel(); return n; }

$("#surah").onclick = () => {
  const D = $("#list"), was = !D.hidden; closePops(); if (was) return;
  if (!D.children.length) for (const s of S) { const b = el("button"); b.append(el("i", "", num(s.i)), el("span", "", isAr() ? "" : s.en)); const a = el("span", "ar", s.ar); a.lang = "ar"; b.append(a); b.onclick = () => { hide(); toAyah(s.i, 1); }; D.append(b); }
  place(D, $("#surah")); D.style.left = Math.max(10, $("#surah").getBoundingClientRect().left - 6) + "px";
  [...D.children].forEach((b, i) => i + 1 === label.s.i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
  const c = D.children[label.s.i - 1]; D.scrollTop = c.offsetTop - D.clientHeight / 2 + 24;
};
const KIND = { page: [() => LAST, p => goTo(p)], juz: [() => 30, n => toId(meta.q[(n - 1) * 8])], hizb: [() => 60, n => toId(meta.q[(n - 1) * 4])], ayah: [() => label.s.n, n => toAyah(label.s.i, n)] };
let asking = null;
document.querySelectorAll("#chips button").forEach(b => b.onclick = () => {
  const f = $("#num"), k = b.dataset.k, was = !f.hidden && asking === k; closePops(); if (was) return; asking = k;
  f.querySelector("label").textContent = L().ask(k, num(KIND[k][0]()), sName(label.s));
  f.querySelector("p").textContent = ""; const i = $("#numin"); i.value = ""; i.placeholder = b.lastChild.textContent; place(f, b); i.focus();
});
$("#num").onsubmit = e => {
  e.preventDefault(); const raw = $("#numin").value.trim().replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15), n = +raw, max = KIND[asking][0]();
  if (!raw || !Number.isInteger(n) || n < 1 || n > max) { $("#num p").textContent = L().range(num(max)); $("#numin").select(); return; }
  const k = asking; $("#numin").blur(); hide(); focusAyah = null; typing = true;
  keyboardGone().then(() => { typing = false; KIND[k][1](n); });
};
let typing = false;
async function keyboardGone() { // let the on-screen keyboard fold away first, so the page turns on a whole screen
  const v = self.visualViewport, t0 = performance.now(), open = () => innerHeight < G.H - 2 || (v && v.height * v.scale < innerHeight * .85);
  while (open() && performance.now() - t0 < 900) await new Promise(r => setTimeout(r, 40));
  scrollTo(0, 0); if (innerWidth !== G.W || innerHeight !== G.H) { measure(); flush(); }
}
const toId = id => toAyah(...unId(id));
async function toAyah(s, a) { const p = pageOf(idOf(s, a)); focusAyah = { s, a, p }; await goTo(p); if (a > 1 && !closed && cur === p) glow(s, a); }

// ---- ayah ------------------------------------------------------------------
function clearSel() { $("#sel")?.remove(); }
async function outlineAyah(p, s, a) {
  const d = await load(p), y = d.a.find(q => q[0] === s && q[1] === a); if (!y || !faces(cur).includes(p) || closed) return null; clearSel();
  const v = art(p), left = G.two ? G.x + (p % 2 ? G.w : 0) : G.x, N = "http://www.w3.org/2000/svg", svg = document.createElementNS(N, "svg"), path = document.createElementNS(N, "path");
  svg.id = "sel"; svg.setAttribute("width", G.w); svg.setAttribute("height", G.h); svg.style.left = left + "px"; svg.style.top = G.y + "px";
  path.setAttribute("d", y[2].map(q => "M" + q.join(" ") + "Z").join("")); path.setAttribute("transform", `translate(${v.x} ${v.y}) scale(${v.s})`); svg.append(path); book.append(svg);
  const ys = y[2].flat().filter((_, i) => i % 2); return { top: G.y + v.y + Math.min(...ys) * v.s, bottom: G.y + v.y + Math.max(...ys) * v.s };
}
async function glow(s, a) { const r = await outlineAyah(cur, s, a); if (!r) return; if (G.tall) scroller.scrollTo({ top: r.top - G.H * .25, behavior: calm.matches ? "auto" : "smooth" }); const e = $("#sel"); setTimeout(() => e.isConnected && e.remove(), 2600); }
const inside = (q, x, y) => { let r = false; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y) && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) r = !r; return r; };
async function hold(cx, cy) {
  const p = G.two ? norm(cur) + (cx < G.W / 2 ? 1 : 0) : cur, v = art(p), left = G.two ? G.x + (p % 2 ? G.w : 0) : G.x;
  const x = (cx - left - v.x) / v.s, y = (cy + scroller.scrollTop - G.y - v.y) / v.s, d = await load(p), hit = d.a.find(q => q[2].some(r => inside(r, x, y))); if (!hit) return;
  const [s, a] = hit, box = await outlineAyah(p, s, a), pop = $("#ayah"); if (!box) return; navigator.vibrate?.(8);
  bar.classList.remove("on"); pop.textContent = ""; pop.append(el("p", "", ayahName(s, a)));
  const marked = st.marks.findIndex(m => m.s === s && m.a === a), pinned = st.pin && st.pin.s === s && st.pin.a === a;
  const add = (icon, text, fn) => { const b = el("button"); b.innerHTML = icon; b.append(text); b.onclick = () => { closePops(); fn(); save(); refresh(); }; pop.append(b); };
  add(ICON.mark, marked < 0 ? L().mark : L().unmark, () => { marked < 0 ? st.marks.unshift({ s, a, p, t: Date.now() }) : st.marks.splice(marked, 1); say(marked < 0 ? L().marked : L().unmarked); });
  add(ICON.pin, pinned ? L().pinOff : st.pin ? L().pinMove : L().pinPlace, () => { st.pin = pinned ? null : { s, a, p }; say(pinned ? L().unpinned : L().pinned); });
  pop.hidden = false; const h = pop.offsetHeight, w = pop.offsetWidth, t = box.top - scroller.scrollTop, b = box.bottom - scroller.scrollTop;
  pop.style.left = clamp(cx - w / 2, 10, G.W - w - 10) + "px"; pop.style.top = (b + h + 14 < G.H ? b + 8 : t - h - 8 > 8 ? t - h - 8 : clamp(cy + 24, 10, G.H - h - 10)) + "px";
}
const ICON = {
  mark: '<svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true"><path d="M5 2h10v17l-5-4-5 4z" fill="var(--mark)"/></svg>',
  pin: '<svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 21C8 16 4 13 4 8a6 6 0 0 1 12 0c0 5-4 8-6 13z" fill="var(--pin)"/><circle cx="10" cy="8" r="2.3" fill="var(--paper)"/></svg>',
  back: '<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>',
};
function refresh() { flush(); if (!closed) show(); }
let sayT; function say(t, ms = 1800) { const e = $("#say"); e.textContent = t; e.classList.add("on"); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove("on"), ms); }

// ---- menu ------------------------------------------------------------------
const VIEW = {
  root(m) {
    const row = (icon, t, sub, fn) => { const b = el("button", "row"), s = el("span", "", t); if (icon) b.insertAdjacentHTML("afterbegin", icon); if (sub) s.append(el("small", "", sub)); b.append(s); b.onclick = fn; m.append(b); };
    row(ICON.pin, L().goPin, st.pin ? L().pinAt(ayahName(st.pin.s, st.pin.a), num(st.pin.p)) : L().pinHint, () => { if (!st.pin) return; shutMenu(); hide(); toAyah(st.pin.s, st.pin.a); });
    row(ICON.mark, L().marks, st.marks.length ? num(st.marks.length) : L().none, () => view("marks"));
    row("", L().settings, "", () => view("settings")); row("", L().about, "", () => view("about"));
    if (navigator.serviceWorker?.controller) row("", L().offline, L().offlineSub, saveAll);
    row("", L().shut, "", () => { shutMenu(); hide(); shut(); });
    const sh = el("claude-share"); sh.style.cssText = "display:inline-block;margin-top:18px"; if (self.claude) m.append(sh);
  },
  marks(m) {
    if (!st.marks.length) m.append(el("p", "empty", L().emptyMarks));
    st.marks.forEach(k => { const d = el("div", "item"), b = el("button", "row"), t = el("span", "", ayahName(k.s, k.a)), a = isAr() ? "" : el("span", "ar", S[k.s - 1].ar), x = el("button", "x"); t.append(el("small", "", `${L().page} ${num(k.p)}`)); if (a) a.lang = "ar"; b.append(t, a); b.onclick = () => { shutMenu(); hide(); toAyah(k.s, k.a); }; x.innerHTML = ICON.x; x.setAttribute("aria-label", L().unmarkOne(ayahName(k.s, k.a))); x.onclick = () => { st.marks = st.marks.filter(q => q !== k); save(); refresh(); view("marks"); }; d.append(b, x); m.append(d); });
  },
  settings(m) {
    const set = (k, v) => { st.set[k] = v; save(); apply(); view("settings"); $(`#menu [data-o="${k}.${v}"]`)?.focus(); };
    const tongue = el("fieldset"), pick = el("div", "seg"); tongue.append(el("legend", "", "Language / اللغة"), pick); m.append(tongue);
    for (const [v, name] of [["en", "English"], ["ar", "العربية"]]) { const b = el("button", "", name); b.lang = v; b.dataset.o = "lang." + v; b.setAttribute("aria-pressed", st.set.lang === v); b.onclick = () => set("lang", v); pick.append(b); }
    const f = el("fieldset"), g = el("div", "papers"); f.append(el("legend", "", L().paper), g);
    for (const k in THEMES) { const T = THEMES[k], b = el("button", "", L()[k]); b.style.cssText = `background:linear-gradient(${T.tint} 0 26px,${T.paper} 26px);color:${T.ink}`; b.dataset.o = "paper." + k; b.setAttribute("aria-pressed", st.set.paper === k); b.onclick = () => set("paper", k); g.append(b); } m.append(f);
    const seg = (k, title, opts, hint) => { const f = el("fieldset"), s = el("div", "seg"); f.append(el("legend", "", title), s); for (const [v, t] of opts) { const b = el("button", "", t); b.dataset.o = k + "." + v; b.setAttribute("aria-pressed", st.set[k] === v); b.onclick = () => set(k, v); s.append(b); } if (hint) f.append(el("p", "hint", hint)); m.append(f); };
    seg("turn", L().turn, [["paper", L().tPaper], ["slide", L().tSlide], ["none", L().tNone]], calm.matches ? L().calm : !gl.ok ? L().noGl : "");
    seg("layout", L().layout, [["auto", L().auto], ["one", L().one], ["two", L().two]], L().layoutHint);
    seg("fit", L().fit, [["close", L().close], ["border", L().border]], L().fitHint);
  },
  about(m) { const d = el("div", "about"); d.innerHTML = L().aboutText; m.append(d); },
};
const TITLE = { root: "app", marks: "marks", settings: "settings", about: "about" };

function view(v) {
  menu.textContent = ""; const h = el("header"), t = el("h2", "", L()[TITLE[v]]);
  if (v !== "root") { const b = el("button"); b.innerHTML = ICON.back; b.dataset.back = ""; b.setAttribute("aria-label", L().back); b.onclick = () => view("root"); h.append(b); }
  const x = el("button"); x.innerHTML = ICON.x; x.setAttribute("aria-label", L().closeMenu); x.onclick = shutMenu; h.append(t, x); menu.append(h); VIEW[v](menu); menu.scrollTop = 0;
}
const shutMenu = () => { menu.classList.remove("on"); veil.classList.remove("on"); scroller.focus({ preventScroll: true }); };
$("#more").onclick = () => { closePops(); view("root"); menu.classList.add("on"); veil.classList.add("on"); setTimeout(() => menu.querySelector(".row")?.focus({ preventScroll: true, focusVisible: false }), 60); };
veil.onclick = shutMenu;

let saving = false;
async function saveAll() { // installed copy only: the service worker keeps whatever is fetched
  if (saving) return; saving = true; shutMenu(); let n = 0, bad = 0, next = 1;
  await Promise.all(Array.from({ length: 6 }, async () => { while (next <= 151) { const p = next++; try { const r = await fetch(`q/${p}.json`); if (!r.ok) throw 0; await r.arrayBuffer(); } catch { bad += 4; } if (++n % 3 === 0) say(L().saving(num(n * 4), num(LAST)), 6000); } }));
  saving = false; say(bad ? L().notSaved(num(bad)) : L().saved, 4000);
}

// ---- start -----------------------------------------------------------------
function apply() {
  speak(); theme = THEMES[st.set.paper]; const r = document.documentElement; r.classList.toggle("night", !!theme.dark);
  for (const k of ["paper", "ink", "tint", "desk", "desk2"]) r.style.setProperty("--" + k, theme[k]);
  $("meta[name=theme-color]").content = closed ? "#134636" : theme.paper; measure(); flush(); return show();
}
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => {
  const W = innerWidth, H = innerHeight; if (W === G.W && (H === G.H || !$("#num").hidden || typing)) return; // nothing new, or only the keyboard
  if (W === G.W && G.tall && H < 560 && !closed && !turning) { G.H = H; return; }                               // a toolbar sliding away: keep the reader's place
  landed(); closePops(); measure(); flush(); scroller.scrollTop = 0; show();
}, 160); });
try { await Promise.race([document.fonts.load("40px Hafs", "ٱلۡقُرۡءَانُ"), new Promise(r => setTimeout(r, 4000))]); } catch {}
apply(); faces(cur).forEach(p => sheet(p).catch(() => {})); // ready under the cover
scroller.focus({ preventScroll: true });

// bookmarks and place follow a signed-in reader to their other devices
if (self.claude?.use) (async () => {
  const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]); if (!db || !user) return;
  const id = await user.id(); if (!id) return; const ref = db.doc(`data/users/${id}/state`), snap = await ref.get(); if (snap.metadata?.fromCache && !snap.exists) return;
  const far = snap.exists ? snap.data() : null; cloud = ref;
  if (far && far.u > st.u) { adopt(JSON.parse(JSON.stringify(far))); cur = st.page; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} if (!turning) apply(); } else if (st.u) save();
})().catch(() => {});
if (!self.claude && "serviceWorker" in navigator && self.isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
if (location.hash === "#test") self.T = { S, meta, st, goTo, open, shut, flip, toAyah, hold, sheet, prepare, gl, apply, load, shared, get G() { return G; }, get cur() { return cur; }, get turning() { return turning; } };
})();
