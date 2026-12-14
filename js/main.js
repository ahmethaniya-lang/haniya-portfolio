/* ============ CONTENT — edit this part ============ */
const CONFIG = {
  name: "AHMED HANIYA",
  email: "hello@yourname.com",
  socials: [["Instagram", "https://instagram.com/"], ["Behance", "https://behance.net/"], ["LinkedIn", "https://linkedin.com/"]],
  frames: 241, framePath: "frames/f_", // f_001.webp ...
  // where each logo is clearest in the video (0 = start, 1 = end). Tune these to taste.
  centers: [0, 0.175, 0.42, 0.67, 0.93], // intro, Ps, Ai, Id, Ae
  intro: { title: "Portfolio", sub: "Graphic & Motion Designer" },
  about: { img: "", lead: "Art director and graphic & motion designer.", text: "I turn ideas into social campaigns, logos, company profiles and videos that are clear, bold and built to be remembered." },  // About page text (a DB setting named "about" overrides the paragraph)
  whatsapp: "", phone: "",   // fallback wa.me link for the floating button (normally comes from the admin panel)
  stages: [
    { tag: "Ps", lines: ["Social", "Media"],     desc: "Campaigns, posts and ad creatives that stop the scroll." },
    { tag: "Ai", lines: ["Logo", "Identity"],    desc: "Marks and brand systems built to last." },
    { tag: "Id", lines: ["Print &", "Layout"],   desc: "Editorial, brochures and packaging with clear hierarchy." },
    { tag: "Ae", lines: ["Motion", "Graphics"],  desc: "Titles, reels and animated identities that move people." }
  ],
  // Your work: file names inside workDir (or a full path). Order = Social, Logo, Print, Motion. .mp4/.webm play as looping video.
  repo: "",          // "username/repo" — leave empty to auto-detect on github.io
  autoScan: false,    // find every image/video you uploaded to the repo automatically
  workDir: "assets/work/",
  works: [
    [],  // Social Media   e.g. "social-1.jpg", "social-2.jpg"
    [],  // Logo & Identity
    [],  // Print & Layout
    []   // Motion Graphics e.g. "reel.mp4"
  ]
};
/* ================================================== */
// Supabase (same project as the admin panel). Projects, categories and settings are loaded from here.
const SB = "https://kyumgelhzkblgtbxuyou.supabase.co", KEY = "sb_publishable_uKfIMfgpk28ReR6wDlI78A_fS1axIZq";
const $ = s => document.querySelector(s), S = CONFIG.stages.length, M = S + 1, SP = 40;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lenis = new Lenis({ smoothWheel: !rm, lerp: .09 });

// ---- static content (defaults from CONFIG, then overwritten with Supabase data)
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function applyStatic() {
  $("#fname").textContent = CONFIG.name; $("#brand").setAttribute("aria-label", CONFIG.name + " — Home"); $("#yr").textContent = new Date().getFullYear();
  $("#mail").textContent = CONFIG.email; $("#mail").href = "mailto:" + CONFIG.email;
  const wl = (CONFIG.socials.find(s => s[0] === "WhatsApp") || [])[1] || CONFIG.whatsapp, wa = $("#wa"); wa.hidden = !wl; if (wl) wa.href = wl;
  $("#social").innerHTML = CONFIG.socials.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join("");
}
const R = 300, CX = R - 120; let stages = [], wn = [];
function buildStages() {
  $("#stages").innerHTML = `<div class="stage intro on"><h1 class="gel" data-t="${esc(CONFIG.intro.title)}">${esc(CONFIG.intro.title)}</h1><p class="sub">${esc(CONFIG.intro.sub)}</p></div>` + CONFIG.stages.map((s, i) => `<div class="stage future" aria-hidden="true">
  <div class="idx"><span>0${i + 1} / 0${S} — ${s.tag}</span></div>
  <h2>${s.lines.map((l, k) => `<span class="ln"><span style="--i:${k + 1}">${esc(l)}</span></span>`).join("")}</h2>
  <p class="desc"><span style="--i:3">${esc(s.desc)}</span></p>
  <div class="cta"><span style="--i:4"><button data-open="${i}">Explore work <b>→</b></button></span></div></div>`).join("");
  stages = [...document.querySelectorAll(".stage")];
  $("#dots").innerHTML = CONFIG.stages.map((s, i) => `<button data-go="${i + 1}" aria-label="${esc(s.lines.join(" "))}">${s.tag}</button>`).join("");
  $("#wheel").innerHTML = `<svg width="${2 * R}" height="${2 * R}"><circle cx="${R}" cy="${R}" r="${R - 1}" fill="none" stroke="rgba(255,255,255,.2)"/></svg>` +
    CONFIG.stages.map((s, i) => `<button class="wn" data-go="${i + 1}" aria-label="${esc(s.lines.join(" "))}" style="width:56px;height:56px">${s.tag}</button>`).join("");
  wn = [...document.querySelectorAll(".wn")];
  act = -1; lastKey = "";
}

// ---- frames
const frames = []; let loaded = 0;
for (let i = 1; i <= CONFIG.frames; i++) {
  const im = new Image(), k = i - 1; im.src = `${CONFIG.framePath}${String(i).padStart(3, "0")}.webp`;
  im.onload = im.onerror = () => { if (im.width) createImageBitmap(im).then(b => frames[k] = b).catch(() => {}); $("#pct").textContent = Math.round(++loaded / CONFIG.frames * 100);
    if (loaded === CONFIG.frames) { setTimeout(() => $("#loader").classList.add("done"), 250); lastKey = ""; } };
  frames.push(im);
}
const cv = $("#cv"), ctx = cv.getContext("2d"); let W, H, lastKey = "";
function size() { const d = Math.min(devicePixelRatio || 1, 1.25); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; lastKey = ""; }
function draw(vp) {
  const f = vp * (CONFIG.frames - 1), i0 = Math.floor(f), t = f - i0, A = frames[i0], B = frames[Math.min(i0 + 1, CONFIG.frames - 1)]; if (!A || !A.width) return;
  const s = Math.max(W / A.width, H / A.height), dw = A.width * s, dh = A.height * s, mob = innerWidth <= 800;
  const dx = W / dw < 1 ? clamp(W / 2 - .74 * dw, W - dw, 0) : (W - dw) / 2, dy = (H - dh) / 2 - (mob ? .1 * H : 0);
  ctx.globalAlpha = 1; ctx.fillStyle = "#100e22"; ctx.fillRect(0, 0, W, H); ctx.drawImage(A, dx, dy, dw, dh);
  if (t > .01 && B && B.width) { ctx.globalAlpha = t; ctx.drawImage(B, dx, dy, dw, dh); ctx.globalAlpha = 1; } // cross-fade between frames = smooth morph
}


// ---- liquid glass bubble: pinches off the logo and carries the tool icon (Ps brush, Ai pen, Id layout, Ae video)
const bub = $("#bub"), bBl = [...bub.querySelectorAll(".bl")], bGl = bub.querySelector(".glass:not(.e)"), bGl2 = bub.querySelector(".glass.e"), bIc = [...bub.querySelectorAll(".glass svg")];
let bubOn = 0, bubIc = -1;
const ez = t => t * t * (3 - 2 * t);
let lay = null;
// random spots above the logo, close together (never over the letters, the text block, the nav or the section wheel); new spots every time a section is reached
function pickLayout(a, lx, ly, L, D, D2, mob, iw, ih) {
  const ax = .58 * L, ay = .41 * L, st = stages[a] ? stages[a].getBoundingClientRect() : null, rnd = Math.random;
  const zx0 = 12, zx1 = iw - (mob ? 12 : 110), zy0 = 76, zy1 = ih - (mob ? 110 : 70);
  const k1 = .9 + rnd() * .25, k2 = .8 + rnd() * .45, r1 = D * k1 / 2, r2 = D2 * k2 / 2;
  const ok = (x, y, r) => x - r >= zx0 && x + r <= zx1 && y - r >= zy0 && y + r <= zy1
    && Math.hypot(Math.max(Math.abs(x - lx) - ax, 0), Math.max(Math.abs(y - ly) - ay, 0)) >= r + .05 * L
    && (!st || Math.hypot(Math.max(st.left - 12 - x, 0, x - st.right - 12), Math.max(st.top - 12 - y, 0, y - st.bottom - 12)) >= r);
  const pt = r => { for (let i = 0; i < 70; i++) { const th = -(.61 + rnd() * 1.32), g = r + L * (.05 + rnd() * .16), c = Math.cos(th), s = Math.sin(th),
      t = Math.min((ax + g) / (Math.abs(c) || 1e-6), (ay + g) / (Math.abs(s) || 1e-6)), x = lx + c * t, y = ly + s * t; if (ok(x, y, r)) return [x, y]; } return null; };
  let q1 = pt(r1) || [Math.max(lx - L * .42, r1 + 14), Math.max(ly - L * .66, r1 + 76)], q2 = null;
  for (let i = 0; i < 40 && !q2; i++) { const q = pt(r2); if (q && (d => d >= r1 + r2 + .05 * L && d <= 1.05 * L)(Math.hypot(q[0] - q1[0], q[1] - q1[1]))) q2 = q; }
  q2 = q2 || [Math.min(lx + L * .36, iw - r2 - 14), Math.max(ly - L * .6, r2 + 76)];
  return { k1, k2, t1: [(q1[0] - lx) / L, (q1[1] - ly) / L], t2: [(q2[0] - lx) / L, (q2[1] - ly) / L] };
}
function bubble(u) {
  const a = Math.round(u), p = a >= 1 && a <= bIc.length ? clamp(1 - Math.abs(u - a) / .5) : 0;
  if (p < .004) { if (bubOn) { bub.style.visibility = "hidden"; bubOn = 0; lay = null; bubIc = -1; bIc.forEach(s => s.classList.remove("on")); } return; }
  const iw = innerWidth, ih = innerHeight, mob = iw <= 800, sc = Math.max(iw / 1280, ih / 720), dw = 1280 * sc, dh = 720 * sc;
  const dx = iw / dw < 1 ? clamp(iw / 2 - .74 * dw, iw - dw, 0) : (iw - dw) / 2, dy = (ih - dh) / 2 - (mob ? .1 * ih : 0);
  const L = .225 * dw, lx = dx + .75 * dw, ly = dy + .495 * dh, D = L * (mob ? .3 : .3), D2 = L * (mob ? .15 : .17), r2 = D2 / D;   // icon bubble + small empty bubble
  const key = a + ":" + iw + "x" + ih; if (!lay || lay.key !== key) { lay = pickLayout(a, lx, ly, L, D, D2, mob, iw, ih); lay.key = key; }
  const T1 = [lx + lay.t1[0] * L, ly + lay.t1[1] * L], T2 = [lx + lay.t2[0] * L, ly + lay.t2[1] * L];
  const mk = T => { const vx = T[0] - lx, vy = T[1] - ly, len = Math.hypot(vx, vy) || 1, nx = vx / len, ny = vy / len, S0 = [lx + nx * L * .1, ly + ny * L * .1];
    const C = [(S0[0] + T[0]) / 2 + ny * len * .18, (S0[1] + T[1]) / 2 - nx * len * .18];
    return { S0, bz: (t, o = 0) => { const k = 1 - t; return [k * k * S0[0] + 2 * k * t * C[0] + t * t * T[0] + ny * o, k * k * S0[1] + 2 * k * t * C[1] + t * t * T[1] - nx * o]; } }; };
  const A1 = mk(T1), A2 = mk(T2), pad = D * 1.1 + 20;
  const x0 = Math.min(A1.S0[0], A2.S0[0], T1[0], T2[0]) - pad, y0 = Math.min(A1.S0[1], A2.S0[1], T1[1], T2[1]) - pad;
  const x1 = Math.max(A1.S0[0], A2.S0[0], T1[0], T2[0]) + pad, y1 = Math.max(A1.S0[1], A2.S0[1], T1[1], T2[1]) + pad;
  bub.style.cssText = `visibility:visible;left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;font-size:${D}px`; bubOn = 1;
  const put = (el, pt, s) => el.style.transform = `translate(${pt[0] - x0}px,${pt[1] - y0}px) translate(-50%,-50%) scale(${s})`;
  const tm = ez(clamp((p - .1) / .9)), sm = .12 + .88 * ez(clamp((p - .05) / .75)), pm = A1.bz(tm);
  put(bBl[0], pm, sm * lay.k1); put(bGl, pm, sm * lay.k1); bGl.style.opacity = ez(clamp((p - .3) / .5));
  for (let k = 1; k <= 3; k++) put(bBl[k], A1.bz(clamp(tm - .3 * k * (1 - ez(p))), (k % 2 ? 1 : -1) * L * .04 * Math.sin(Math.PI * p)), (.4 - .08 * k) * Math.sin(Math.PI * p));
  const tq = ez(clamp((p - .22) / .78)), sq = (.12 + .88 * ez(clamp((p - .18) / .7))) * r2 * lay.k2, pq = A2.bz(tq);   // empty bubble pops a little later
  put(bBl[4], pq, sq); put(bGl2, pq, sq); bGl2.style.opacity = ez(clamp((p - .45) / .5));
  put(bBl[5], A2.bz(clamp(tq - .3 * (1 - ez(p)))), .34 * r2 * lay.k2 * Math.sin(Math.PI * p) * 1.6);
  const ix = a - 1;
  if (p > .72) { if (bubIc !== ix) { bIc.forEach((s, i) => s.classList.toggle("on", i === ix)); bubIc = ix; } }
  else if (bubIc !== -1) { bIc.forEach(s => s.classList.remove("on")); bubIc = -1; }
}
// ---- scroll -> stage coordinate with "holds" so every logo stays readable
const seq = $("#seq"); let tgt = 0, cur = 0, act = -1, idle;
const range = () => seq.offsetHeight - innerHeight;
function map(s) { const x = s * (M - 1), i = Math.min(Math.floor(x), M - 2), e = clamp(((x - i) - .1) / .8), k = e * e * (3 - 2 * e); return [i + k, lerp(CONFIG.centers[i], CONFIG.centers[i + 1], k)]; }
function tick() {
  requestAnimationFrame(tick);
  cur = rm ? tgt : lerp(cur, tgt, .18); if (Math.abs(cur - tgt) < 1e-4) cur = tgt;
  const [u, vp] = map(cur), key = cur.toFixed(5) + innerWidth; if (key === lastKey) return; lastKey = key;
  draw(vp); bubble(u);
  const a = Math.round(u);
  if (a !== act) { act = a; stages.forEach((el, i) => { el.className = "stage" + (i ? "" : " intro") + " " + (i < a ? "past" : i > a ? "future" : "on"); el.setAttribute("aria-hidden", i !== a); });
    document.querySelectorAll("[data-go]").forEach(b => b.classList.toggle("act", +b.dataset.go === a)); }
  wn.forEach((b, i) => { const d = i + 1 - u, p = d * SP * Math.PI / 180, c = Math.abs(d);
    b.style.left = CX - R * Math.cos(p) + "px"; b.style.top = -R * Math.sin(p) + "px";
    b.style.transform = `translate(-50%,-50%) scale(${1 - clamp(c) * .38})`; b.style.opacity = c > 2.3 ? 0 : 1 - clamp(c) * .5; });
}
let snapping = false, snT, lastS = null;
const hold = d => { snapping = true; clearTimeout(snT); snT = setTimeout(() => snapping = false, d * 1000 + 150); };
const goStage = (i, dur = 1.5) => { hold(dur); lenis.scrollTo(seq.offsetTop + i / (M - 1) * range(), { duration: dur, lock: true, easing: t => t }); };
let gT = 0; ["wheel", "touchmove", "keydown"].forEach(t => addEventListener(t, () => gT = performance.now(), { passive: true }));   // real gestures only; dragging the scrollbar must not trigger the auto-play
const lsvg = $("#liquid").ownerSVGElement; let sct;   // pause the heavy ambient effects (liquid title filter, blobs) while scrolling so the canvas gets the whole frame budget
const pauseFx = () => { document.documentElement.classList.add("sc"); lsvg.pauseAnimations(); clearTimeout(sct);
  sct = setTimeout(() => { document.documentElement.classList.remove("sc"); if (act === 0) lsvg.unpauseAnimations(); }, 160); };
lenis.on("scroll", ({ scroll }) => {
  pauseFx();
  tgt = clamp((scroll - seq.offsetTop) / range());
  const d = lastS === null ? 0 : scroll - lastS; lastS = scroll; clearTimeout(idle);
  if (snapping || panel.classList.contains("open") || scroll <= seq.offsetTop + 2 || scroll >= seq.offsetTop + range() - 2) return;
  if (performance.now() - gT > 300) { idle = setTimeout(() => { const x = tgt * (M - 1), r = Math.round(x); if (!snapping && Math.abs(x - r) > .02) goStage(r, 1.1); }, 450); return; }   // scrollbar drag: scrub freely, settle on the nearest logo when released
  if (Math.abs(d) < .5) return;
  const x = tgt * (M - 1), i = Math.min(Math.floor(x), M - 2), f = x - i;   // a small nudge plays the whole morph at a steady, visible pace
  if (f > .03 && f < .97) goStage(d > 0 ? i + 1 : i, 1.5);
});
(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);

// ---- projects (loaded from Supabase) ----
const isVid = f => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(f), isPdf = f => /\.pdf(\?|$)/i.test(f);
const path = f => f.includes("/") ? f : CONFIG.workDir + f;
let projects = [], state = "loading"; // loading | ok | error
const tagOf = p => p.cat < 0 ? "Work" : CONFIG.stages[p.cat].tag;
const catName = p => p.cat < 0 ? "Work" : CONFIG.stages[p.cat].lines.join(" ");
const card = p => { const bg = `--g:linear-gradient(135deg,hsl(${250 + (p.cat + 1) * 30} 70% 42%),hsl(${300 + (p.cat + 1) * 25} 75% 26%))`;
  const f = p.file || (p.images && p.images[0]) || "";
  const media = !f ? "" : isVid(f) ? `<video src="${esc(path(f))}" autoplay muted loop playsinline preload="metadata"></video>` : isPdf(f) ? `<canvas class="pdfc" data-pdft="${esc(path(f))}"></canvas><em class="pdfb">PDF</em>` : `<img src="${esc(path(f))}" alt="${esc(p.title)}" loading="lazy">`;
  return `<article class="card${p.i >= 0 ? "" : " soon"}" style="${bg}"${p.i >= 0 ? ` data-p="${p.i}"` : ""}>${media}<div><b>${esc(p.title)}</b><span>${tagOf(p)}${p.year ? " · " + esc(p.year) : ""}</span></div></article>`; };
const list = c => {
  if (state === "loading") return [0, 1, 2].map(() => card({ i: -1, cat: -1, title: "Loading…", images: [] })).join("");
  const r = projects.filter(p => c === "all" || p.cat === c);
  return r.length ? r.map(card).join("") : `<p class="empty">${state === "error" ? "Couldn’t load the projects. Please refresh." : "No projects here yet."}</p>`;
};
const PH = [82, 66, 52], PM = [2, 16, 30], pills = i => [0, 1, 2].map(k => `<i style="--h:${PH[(k + i) % 3]}%;--m:${PM[k]}%"></i>`).join("");
const imgKey = o => { for (const [k, v] of Object.entries(o || {})) if (/image|img|cover|thumb|photo|picture|pic/i.test(k) && typeof v === "string" && /^(https?:)?\/\/|\/|\.(jpe?g|png|webp|gif|avif|svg)(\?|$)/i.test(v) && !isVid(v) && !isPdf(v)) return v; return ""; };
const catImg = i => { if (CONFIG.stages[i].img) return CONFIG.stages[i].img;   // uploaded in the admin panel; else the newest project's cover in that category
  for (const p of projects) if (p.cat === i) { const u = [p.file, ...p.images].find(x => x && !isVid(x) && !isPdf(x) && !embed(x)); if (u) return u; } return ""; };
const refreshGrid = () => { $("#cats").innerHTML = CONFIG.stages.map((s, i) => { const n = projects.filter(p => p.cat === i).length, u = catImg(i), t = esc(s.lines.join(" "));
  return `<button class="cat" data-open="${i}"><div class="cp">${u ? `<img src="${esc(path(u))}" alt="${t}" loading="lazy">` : ""}</div><b>${t}</b><span>${state === "loading" ? "Loading…" : n + (n === 1 ? " project" : " projects")}</span></button>`; }).join(""); };

const q = t => fetch(`${SB}/rest/v1/${t}`, { headers: { apikey: KEY } }).then(r => r.ok ? r.json() : Promise.reject());
async function loadDB() {
  try {
    const [s, c, p, im] = await Promise.all([q("site_settings?select=*"), q("categories?select=*&order=sort"), q("projects?select=*&order=sort"), q("project_images?select=*&order=sort")]);
    const T = {}; s.forEach(r => { if (r.value != null && r.value !== "") T[r.key] = r.value; });
    const one = v => String(v).replace(/\s*\n\s*/g, " ").trim();
    const nm = T.logo_text || T.name; if (nm) CONFIG.name = one(nm);
    if (T.email) CONFIG.email = T.email; CONFIG.phone = String(T.phone || T.whatsapp || CONFIG.phone || "").trim(); if (T.about) CONFIG.about.text = T.about;
    const ak = Object.keys(T).find(k => /about|photo|portrait|avatar/i.test(k) && /^(https?:)?\/\/|^\/|\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(T[k])); if (ak) CONFIG.about.img = T[ak];
    const wa = String(T.whatsapp || "").replace(/\D/g, "").replace(/^00/, "");
    const soc = [["Instagram", T.instagram], ["Behance", T.behance], ["WhatsApp", wa ? "https://wa.me/" + wa : ""]].filter(x => x[1]);
    if (soc.length) CONFIG.socials = soc;
    CONFIG.intro.title = one(T.hero_title || T.name || CONFIG.name);
    CONFIG.intro.sub = one(T.hero_role || T.role || CONFIG.intro.sub);
    document.title = CONFIG.intro.title + " — " + CONFIG.intro.sub;
    // categories -> the 4 sections (by their order in the admin panel)
    const cats = c.slice(0, S);
    cats.forEach((x, i) => { CONFIG.stages[i].img = imgKey(x); const w = String(x.name || "").trim().split(/\s+/).filter(Boolean); if (!w.length) return;
      const h = Math.ceil(w.length / 2); CONFIG.stages[i].lines = w.length > 2 ? [w.slice(0, h).join(" "), w.slice(h).join(" ")] : w;
      if (x.sub) CONFIG.stages[i].desc = x.sub; });
    const idx = new Map(cats.map((x, i) => [x.id, i]));
    projects = p.map(y => ({ ...y, cat: idx.has(y.category_id) ? idx.get(y.category_id) : -1, file: y.cover_url || "", images: im.filter(i => i.project_id === y.id).map(i => i.url).filter(Boolean) }))
      .sort((a, b) => (a.cat < 0 ? 99 : a.cat) - (b.cat < 0 ? 99 : b.cat)).map((y, i) => ({ ...y, i }));
    state = "ok";
  } catch (e) { console.warn("load failed", e); state = "error"; }
  applyStatic(); buildStages(); refreshGrid();
}

// ---- visit analytics (same tables/functions as the old site; no IP stored)
const store = (k, v, s) => { try { const o = s ? sessionStorage : localStorage; if (v === undefined) return o.getItem(k); o.setItem(k, v); } catch (e) { return null; } };
const uid = () => crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === "x" ? r : r & 3 | 8).toString(16); });
const skipTrack = () => store("ht_skip") === "1" || navigator.webdriver || /bot|crawl|spider|slurp|preview|headless/i.test(navigator.userAgent);
const rpc = (fn, body, keep) => fetch(`${SB}/rest/v1/rpc/${fn}`, { method: "POST", keepalive: !!keep, headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
let CTRY = null;
function country() { return CTRY || (CTRY = (async () => { const c = store("ht_cc", undefined, 1); if (c) return c;
  const get = async u => { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 2500); try { return await (await fetch(u, { signal: ctl.signal })).json(); } finally { clearTimeout(t); } };
  let cc = ""; try { cc = (await get("https://api.country.is/")).country; } catch (e) {}
  if (!cc) try { cc = (await get("https://ipapi.co/json/")).country_code; } catch (e) {}
  cc = /^[A-Z]{2}$/.test(cc || "") ? cc : ""; if (cc) store("ht_cc", cc, 1); return cc; })()); }
let TV = { id: null, acc: 0, since: 0, sent: 0 };
const tvTick = () => { TV.since = document.visibilityState === "visible" ? Date.now() : 0; };
function tvFlush() { if (!TV.id) return; if (TV.since) { TV.acc += Date.now() - TV.since; TV.since = 0; }
  const s = Math.round(TV.acc / 1000); if (s > 0 && s !== TV.sent) { TV.sent = s; rpc("track_duration", { p_id: TV.id, p_secs: s }, true); } }
document.addEventListener("visibilitychange", () => { document.visibilityState === "hidden" ? tvFlush() : tvTick(); });
addEventListener("pagehide", tvFlush);
function track(kind, title, cat = "", pid = "") {
  if (skipTrack()) return; tvFlush();
  const id = uid(); TV = { id, acc: 0, since: 0, sent: 0 }; tvTick();
  let vid = store("ht_vid"); if (!vid) { vid = uid(); store("ht_vid", vid); }
  let sid = store("ht_sid", undefined, 1); if (!sid) { sid = uid(); store("ht_sid", sid, 1); }
  let ref = ""; try { const r = new URL(document.referrer); if (r.host !== location.host) ref = r.host; } catch (e) {}
  const dev = /iPad|Tablet/i.test(navigator.userAgent) ? "tablet" : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : "desktop";
  country().then(cc => rpc("track_view", { p_id: id, p_visitor: vid, p_session: sid, p_kind: kind, p_title: title, p_category: cat, p_project: String(pid || ""), p_country: cc, p_device: dev, p_referrer: ref }));
}


// ---- in-site PDF viewer (pdf.js, loaded only when needed) + video embeds: nothing opens in a new tab
const embed = u => { let m; if (m = String(u).match(/(?:youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([\w-]{11})/)) return "https://www.youtube-nocookie.com/embed/" + m[1];
  if (m = String(u).match(/vimeo\.com\/(?:video\/)?(\d+)/)) return "https://player.vimeo.com/video/" + m[1]; return ""; };
let pdfP = null, curTitle = "";
const loadPdf = () => pdfP || (pdfP = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "js/pdf.min.js";
  s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = "js/pdf.worker.min.js"; ok(pdfjsLib); }; s.onerror = () => { pdfP = null; no(); }; document.head.appendChild(s); }));
async function pdfThumb(cv) {
  cv.dataset.d = 1;
  try { const doc = await (await loadPdf()).getDocument(cv.dataset.pdft).promise, pg = await doc.getPage(1), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: Math.min(2, 640 / v0.width) });
    cv.width = v.width; cv.height = v.height; const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, v.width, v.height);
    await pg.render({ canvasContext: c, viewport: v }).promise; cv.classList.add("ok"); doc.destroy(); } catch (e) { cv.remove(); }
}
const hydrate = () => document.querySelectorAll("canvas[data-pdft]:not([data-d])").forEach(pdfThumb);
async function mountPdf(host, url, root) {   // renders every page of the PDF as a stack of canvases inside `host`
  host.innerHTML = '<p class="pv-l">Loading…</p>'; let doc = null, io = null; host._off = () => { if (io) io.disconnect(); if (doc) doc.destroy(); };
  try {
    doc = await (await loadPdf()).getDocument(url).promise; host.innerHTML = "";
    const r1 = (await doc.getPage(1)).getViewport({ scale: 1 }), dpr = Math.min(devicePixelRatio || 1, 2);
    const draw1 = async (h, n) => { const pg = await doc.getPage(n), v0 = pg.getViewport({ scale: 1 }), w = Math.min(h.clientWidth || 900, 1100), v = pg.getViewport({ scale: w * dpr / v0.width });
      const cv = document.createElement("canvas"); cv.width = v.width; cv.height = v.height; h.style.aspectRatio = v0.width + "/" + v0.height;
      const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, v.width, v.height); await pg.render({ canvasContext: c, viewport: v }).promise; h.appendChild(cv); };
    io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); draw1(en.target, +en.target.dataset.n).catch(() => {}); } }), { root, rootMargin: "900px 0px" });
    for (let n = 1; n <= doc.numPages; n++) { const h = document.createElement("div"); h.className = "pv-p"; h.dataset.n = n; h.style.aspectRatio = r1.width + "/" + r1.height; host.appendChild(h); io.observe(h); }
  } catch (e) { // pdf.js blocked / file not readable: still show it inside the site
    host.innerHTML = `<iframe class="pv-f" src="${esc(url)}" title="PDF"></iframe><a class="pv-d" href="${esc(url)}" download>Download PDF</a>`;
  }
}
async function openPdf(url, title) {   // full-screen viewer (kept for other uses)
  const o = document.createElement("div"); o.className = "pv"; o.innerHTML = '<div class="pv-h"><b></b><button class="pv-x" aria-label="Close">&#10005;</button></div><div class="pv-b" data-lenis-prevent></div>';
  o.querySelector("b").textContent = title || "PDF"; const body = o.querySelector(".pv-b");
  const k = e => { if (e.key === "Escape") close(); };
  const close = () => { o.remove(); document.removeEventListener("keydown", k); LBC = null; if (body._off) body._off(); };
  o.querySelector(".pv-x").onclick = close; document.addEventListener("keydown", k); document.body.appendChild(o); LBC = close;
  mountPdf(body, url, body);
}
let pdfHosts = [];
const mountPdfs = () => { pdfHosts.forEach(h => h._off && h._off()); pdfHosts = [...document.querySelectorAll("#prGrid [data-pdfdoc]")]; pdfHosts.forEach(h => mountPdf(h, h.dataset.pdfdoc, proj)); };

// ---- panel (category) + project page + lightbox, with Back support (browser/phone back button closes the top layer)
const panel = $("#panel"), proj = $("#proj"), ab = $("#about"); let LBC = null, depth = 0, curImgs = [];
const push = () => history.pushState({ l: ++depth }, "");
function lb(urls, i) {
  const o = document.createElement("div"); o.className = "lb";
  o.innerHTML = '<button class="lb-x" aria-label="Close">&#10005;</button><button class="lb-p" aria-label="Previous">&#8249;</button><img alt=""><button class="lb-n" aria-label="Next">&#8250;</button><div class="lb-c"></div>';
  const im = o.querySelector("img"), c = o.querySelector(".lb-c");
  const show = n => { i = (n + urls.length) % urls.length; im.src = urls[i]; c.textContent = (i + 1) + " / " + urls.length; };
  const k = e => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") show(i + 1); else if (e.key === "ArrowLeft") show(i - 1); };
  const close = () => { o.remove(); document.removeEventListener("keydown", k); LBC = null; };
  if (urls.length < 2) o.querySelectorAll(".lb-p,.lb-n").forEach(b => b.remove());
  o.querySelector(".lb-x").onclick = close;
  const bp = o.querySelector(".lb-p"), bn = o.querySelector(".lb-n"); if (bp) bp.onclick = () => show(i - 1); if (bn) bn.onclick = () => show(i + 1);
  o.onclick = e => { if (e.target === o) close(); };
  let x0 = 0; o.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  o.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50 && urls.length > 1) show(i + (d < 0 ? 1 : -1)); });
  show(i); document.addEventListener("keydown", k); document.body.appendChild(o); LBC = close;
}
function openPanel(i, e) {
  panel.style.setProperty("--x", e ? e.clientX / innerWidth * 100 + "%" : "74%"); panel.style.setProperty("--y", e ? e.clientY / innerHeight * 100 + "%" : "50%");
  $("#pEy").textContent = `0${i + 1} — ${CONFIG.stages[i].tag}`; $("#pTitle").textContent = CONFIG.stages[i].lines.join(" ");
  $("#pGrid").innerHTML = list(i); hydrate(); panel.scrollTop = 0; panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); lenis.stop(); $("#close").focus({ preventScroll: true });
  push(); track("category", CONFIG.stages[i].lines.join(" "), CONFIG.stages[i].lines.join(" "));
}
function shutPanel() { panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); if (!proj.classList.contains("open")) lenis.start(); }
function openProj(i) {
  const p = projects[i]; if (!p) return;
  const media = p.images.length ? p.images : (p.file ? [p.file] : []); curImgs = media.filter(u => !isVid(u) && !isPdf(u) && !embed(u)); curTitle = p.title;
  $("#prEy").textContent = catName(p); $("#prTitle").textContent = p.title;
  $("#prMeta").textContent = [p.year, p.client, p.role].filter(Boolean).join("  ·  ");
  $("#prDesc").textContent = p.description || "";
  $("#prGrid").innerHTML = media.map(u => embed(u) ? `<div class="pr-emb"><iframe src="${esc(embed(u))}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy" title="${esc(p.title)}"></iframe></div>` : isVid(u) ? `<video src="${esc(u)}" controls playsinline webkit-playsinline preload="metadata"></video>` : isPdf(u) ? `<div class="pr-doc" data-pdfdoc="${esc(u)}"></div>` : `<img src="${esc(u)}" alt="${esc(p.title)}" loading="lazy" data-lb="${curImgs.indexOf(u)}">`).join(""); hydrate(); mountPdfs();
  proj.scrollTop = 0; proj.classList.add("open"); proj.setAttribute("aria-hidden", "false"); lenis.stop(); $("#prClose").focus({ preventScroll: true });
  push(); track("project", p.title, catName(p), p.id);
}
function shutProj() { proj.classList.remove("open"); proj.setAttribute("aria-hidden", "true"); if (!panel.classList.contains("open")) lenis.start(); }
function openAbout(e) {
  ab.style.setProperty("--x", e ? e.clientX / innerWidth * 100 + "%" : "74%"); ab.style.setProperty("--y", e ? e.clientY / innerHeight * 100 + "%" : "50%");
  $("#abT").innerHTML = esc(CONFIG.name).replace(" ", "<br>"); $("#abLead").textContent = CONFIG.about.lead; $("#abP").textContent = CONFIG.about.text;
  $("#abS").innerHTML = CONFIG.stages.map(s => `<li><i>${s.tag}</i><div><b>${esc(s.lines.join(" "))}</b><span>${esc(s.desc)}</span></div></li>`).join("");
  $("#abPic").innerHTML = CONFIG.about.img ? `<img src="${esc(CONFIG.about.img)}" alt="${esc(CONFIG.name)}">` : `<div class="pl">${pills(0)}</div>`; const t0 = CONFIG.phone.replace(/\s+/g, ""), ph = /^00/.test(t0) ? "+" + t0.slice(2) : /^[1-9]\d{7,}$/.test(t0) ? "+" + t0 : CONFIG.phone;
  $("#abTel").hidden = !ph; if (ph) { $("#abTel").textContent = ph; $("#abTel").href = "tel:" + ph.replace(/[^\d+]/g, ""); }
  $("#abN").textContent = projects.length; $("#abMail").textContent = CONFIG.email; $("#abMail").href = "mailto:" + CONFIG.email;
  ab.scrollTop = 0; ab.classList.add("open"); ab.setAttribute("aria-hidden", "false"); lenis.stop(); $("#abClose").focus({ preventScroll: true }); push(); track("about", "About");
}
function shutAbout() { ab.classList.remove("open"); ab.setAttribute("aria-hidden", "true"); lenis.start(); }
function closeTop() { if (ab.classList.contains("open")) shutAbout(); else if (proj.classList.contains("open")) shutProj(); else if (panel.classList.contains("open")) shutPanel(); }
const back = () => depth > 0 ? history.back() : closeTop();
addEventListener("popstate", () => { if (LBC) { LBC(); history.pushState({ l: depth }, ""); return; } if (depth > 0) { depth--; closeTop(); } });
document.addEventListener("click", e => {
  if (e.target.closest("[data-about]")) { e.preventDefault(); openAbout(e); return; }
  const l = e.target.closest("[data-lb]"), o = e.target.closest("[data-open]"), g = e.target.closest("[data-go]"), f = e.target.closest("[data-f]"), pr = e.target.closest("[data-p]"), pd = e.target.closest("[data-pdf]"), a = e.target.closest('a[href^="#"]');
  if (pd) openPdf(pd.dataset.pdf, curTitle);
  else if (l) lb(curImgs, +l.dataset.lb);
  else if (o) openPanel(+o.dataset.open, e); else if (g) goStage(+g.dataset.go);
  else if (pr) openProj(+pr.dataset.p);
  else if (f) { document.querySelectorAll("[data-f]").forEach(b => b.classList.toggle("on", b === f)); $("#grid").innerHTML = list(f.dataset.f === "all" ? "all" : +f.dataset.f); hydrate(); }
  else if (a) { e.preventDefault(); hold(1.6); lenis.scrollTo(a.hash === "#top" ? 0 : a.hash, { duration: 1.6 }); }
});
$("#close").onclick = back; $("#prClose").onclick = back; $("#abClose").onclick = back;
addEventListener("keydown", e => { if (e.key === "Escape" && !LBC && (panel.classList.contains("open") || proj.classList.contains("open") || ab.classList.contains("open"))) back(); });
addEventListener("resize", size);
if (matchMedia("(pointer:fine)").matches) addEventListener("pointermove", e => $("#glow").style.transform = `translate(${e.clientX}px,${e.clientY}px)`); else $("#glow").remove();

applyStatic(); buildStages(); refreshGrid(); size(); tick(); loadDB(); track("home", "Home");
