/* ============ CONTENT — edit this part ============ */
const CONFIG = {
  name: "AHMED HANIYA",
  email: "hello@yourname.com",
  socials: [["Instagram", "https://instagram.com/"], ["Behance", "https://behance.net/"], ["LinkedIn", "https://linkedin.com/"]],
  frames: 241, framePath: "frames/f_", // f_001.webp ...
  // where each logo is clearest in the video (0 = start, 1 = end). Tune these to taste.
  centers: [0, 0.175, 0.42, 0.67, 0.93], // intro, Ps, Ai, Id, Ae
  intro: { title: "Ahmed Haniya", sub: "Art Director & Designer" },
  stages: [
    { tag: "Ps", lines: ["Social", "Media"], desc: "Campaigns, posts and ad creatives that stop the scroll." },
    { tag: "Ai", lines: ["Logos"],           desc: "Marks and brand systems built to last." },
    { tag: "Id", lines: ["Profiles"],         desc: "Company profiles with clear hierarchy and presence." },
    { tag: "Ae", lines: ["Video"],            desc: "Titles, reels and animated identities that move people." }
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
  $("#brand").textContent = $("#fname").textContent = CONFIG.name; $("#yr").textContent = new Date().getFullYear();
  $("#mail").textContent = CONFIG.email; $("#mail").href = "mailto:" + CONFIG.email;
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

// ---- frames: loaded coarse -> fine so the page is usable after ~16 tiny requests; the rest fill in behind the scenes
const LITE = innerWidth <= 800 || (navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""))), STEP = LITE ? 2 : 1, NF = CONFIG.frames;
if (LITE) { const an = document.querySelector("#liquid animate"); if (an) an.remove(); } // animated SVG filter is heavy on phones
const frames = new Array(NF), order = [];
for (const s of [16, 8, 4, 2, 1]) for (let k = 0; k < NF; k += s) if (k % STEP === 0 && !order.includes(k)) order.push(k);
const coarse = order.filter(k => k % 16 === 0).length; let qi = 0, cg = 0, hid = false;
const hideLoader = () => { if (hid) return; hid = true; $("#loader").classList.add("done"); };
setTimeout(hideLoader, 4000);
function pump() { if (qi >= order.length) return; const k = order[qi++], im = new Image(); im.decoding = "async";
  const fin = () => { if (k % 16 === 0) { $("#pct").textContent = Math.min(100, Math.round(++cg / coarse * 100)); if (cg >= coarse) hideLoader(); } lastKey = ""; pump(); };
  im.onload = () => { frames[k] = im; fin(); }; im.onerror = fin; im.src = `${CONFIG.framePath}${String(k + 1).padStart(3, "0")}.webp`; }
for (let w = 0; w < 6; w++) pump();
const cv = $("#cv"), ctx = cv.getContext("2d"); let W, H, lastKey = "";
function size() { const d = Math.min(devicePixelRatio || 1, LITE ? 1.5 : 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; lastKey = ""; }
const okf = k => frames[k] && frames[k].naturalWidth, near = (k, d) => { for (; k >= 0 && k < NF; k += d) if (okf(k)) return k; return -1; };
function draw(vp) {
  const f = vp * (NF - 1), i0 = Math.floor(f); let a = near(i0, -1); if (a < 0) a = near(i0, 1); if (a < 0) return;
  let b = near(Math.min(i0 + 1, NF - 1), 1); if (b < 0) b = a;
  const t = b > a ? clamp((f - a) / (b - a)) : 0, A = frames[a], B = frames[b], aw = A.naturalWidth, ah = A.naturalHeight;
  const s = Math.max(W / aw, H / ah), dw = aw * s, dh = ah * s, mob = innerWidth <= 800;
  const dx = W / dw < 1 ? clamp(W / 2 - .74 * dw, W - dw, 0) : (W - dw) / 2, dy = (H - dh) / 2 - (mob ? .1 * H : 0);
  ctx.globalAlpha = 1; ctx.fillStyle = "#100e22"; ctx.fillRect(0, 0, W, H); ctx.drawImage(A, dx, dy, dw, dh);
  if (t > .01 && B !== A) { ctx.globalAlpha = t; ctx.drawImage(B, dx, dy, dw, dh); ctx.globalAlpha = 1; } // cross-fade between frames = smooth morph
}

// ---- scroll -> stage coordinate with "holds" so every logo stays readable
const seq = $("#seq"); let tgt = 0, cur = 0, act = -1, idle;
const range = () => seq.offsetHeight - innerHeight;
function map(s) { const x = s * (M - 1), i = Math.min(Math.floor(x), M - 2), e = clamp(((x - i) - .25) / .5), k = e * e * e * (e * (6 * e - 15) + 10); return [i + k, lerp(CONFIG.centers[i], CONFIG.centers[i + 1], k)]; }
function tick() {
  requestAnimationFrame(tick);
  cur = rm ? tgt : lerp(cur, tgt, .1); if (Math.abs(cur - tgt) < 1e-4) cur = tgt;
  const [u, vp] = map(cur), key = cur.toFixed(5) + innerWidth; if (key === lastKey) return; lastKey = key;
  draw(vp);
  const a = Math.round(u);
  if (a !== act) { act = a; stages.forEach((el, i) => { el.className = "stage" + (i ? "" : " intro") + " " + (i < a ? "past" : i > a ? "future" : "on"); el.setAttribute("aria-hidden", i !== a); });
    document.querySelectorAll("[data-go]").forEach(b => b.classList.toggle("act", +b.dataset.go === a)); }
  wn.forEach((b, i) => { const d = i + 1 - u, p = d * SP * Math.PI / 180, c = Math.abs(d);
    b.style.left = CX - R * Math.cos(p) + "px"; b.style.top = -R * Math.sin(p) + "px";
    b.style.transform = `translate(-50%,-50%) scale(${1 - clamp(c) * .38})`; b.style.opacity = c > 2.3 ? 0 : 1 - clamp(c) * .5; });
}
const goStage = (i, dur = 1.8) => lenis.scrollTo(seq.offsetTop + i / (M - 1) * range(), { duration: dur });
lenis.on("scroll", ({ scroll }) => {
  tgt = clamp((scroll - seq.offsetTop) / range());
  clearTimeout(idle); // gentle magnetic snap when the user stops mid-transition
  if (scroll > seq.offsetTop + 4 && scroll < seq.offsetTop + range() - 4 && !panel.classList.contains("open"))
    idle = setTimeout(() => { const [u] = map(tgt); if (Math.abs(u - Math.round(u)) > .06) goStage(Math.round(u), 1.3); }, 380);
});
(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);

// ---- projects (loaded from Supabase) ----
const isVid = f => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(f), isPdf = f => /\.pdf(\?|$)/i.test(f);
const path = f => f.includes("/") ? f : CONFIG.workDir + f;
// ---- PDF.js (loaded only when a PDF is needed): pages are drawn inside the site, nothing opens in a new tab
let PDFJS = null; const PJB = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
const pdfjs = () => PDFJS || (PDFJS = new Promise((ok, no) => { const t = document.createElement("script"); t.src = PJB + "pdf.min.js";
  t.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = PJB + "pdf.worker.min.js"; ok(pdfjsLib); }; t.onerror = () => { PDFJS = null; no(); }; document.head.appendChild(t); }));
async function showPdf(box) {
  const st = box.querySelector(".pr-st");
  try {
    const lib = await pdfjs(), doc = await lib.getDocument(box.dataset.src).promise; if (!box.isConnected) return; if (st) st.remove();
    const io = new IntersectionObserver(es => es.forEach(async e => { if (!e.isIntersecting) return; io.unobserve(e.target); const cv = e.target;
      try { const pg = await doc.getPage(+cv.dataset.n), v0 = pg.getViewport({ scale: 1 }), k = Math.min(2, devicePixelRatio || 1) * box.clientWidth / v0.width, v = pg.getViewport({ scale: k });
        cv.width = Math.round(v.width); cv.height = Math.round(v.height); cv.style.aspectRatio = cv.width + "/" + cv.height; await pg.render({ canvasContext: cv.getContext("2d"), viewport: v }).promise; } catch (x) {} }), { rootMargin: "800px" });
    for (let n = 1; n <= doc.numPages; n++) { const cv = document.createElement("canvas"); cv.dataset.n = n; cv.width = 1000; cv.height = 1414; cv.style.aspectRatio = "1000/1414"; box.appendChild(cv); io.observe(cv); }
  } catch (x) { if (st) st.textContent = "Couldn’t load the PDF here. Use the download link above."; }
}
const THUMBS = new Map(); let thumbQ = Promise.resolve();
function thumbs(root) {
  root.querySelectorAll("[data-pdfthumb]:not([data-done])").forEach(im => { im.dataset.done = 1; const u = im.dataset.pdfthumb;
    if (THUMBS.has(u)) { im.src = THUMBS.get(u); return; }
    thumbQ = thumbQ.then(async () => { try { const lib = await pdfjs(), doc = await lib.getDocument(u).promise, pg = await doc.getPage(1), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: 640 / v0.width });
      const cv = document.createElement("canvas"); cv.width = v.width; cv.height = v.height; await pg.render({ canvasContext: cv.getContext("2d"), viewport: v }).promise;
      const d = cv.toDataURL("image/jpeg", .82); THUMBS.set(u, d); im.src = d; doc.destroy(); } catch (x) {} }); });
}
let projects = [], state = "loading"; // loading | ok | error
const tagOf = p => p.cat < 0 ? "Work" : CONFIG.stages[p.cat].tag;
const catName = p => p.cat < 0 ? "Work" : CONFIG.stages[p.cat].lines.join(" ");
const card = p => { const bg = `--g:linear-gradient(135deg,hsl(${250 + (p.cat + 1) * 30} 70% 42%),hsl(${300 + (p.cat + 1) * 25} 75% 26%))`;
  const f = p.file || (p.images && p.images[0]) || "";
  const media = !f ? "" : isVid(f) ? `<video src="${esc(path(f))}" autoplay muted loop playsinline preload="metadata"></video>` : isPdf(f) ? `<img class="pdft" alt="" data-pdfthumb="${esc(path(f))}">` : `<img src="${esc(path(f))}" alt="${esc(p.title)}" loading="lazy">`;
  return `<article class="card${p.i >= 0 ? "" : " soon"}" style="${bg}"${p.i >= 0 ? ` data-p="${p.i}"` : ""}>${media}<div><b>${esc(p.title)}</b><span>${tagOf(p)}${p.year ? " · " + esc(p.year) : ""}</span></div></article>`; };
const list = c => {
  if (state === "loading") return [0, 1, 2].map(() => card({ i: -1, cat: -1, title: "Loading…", images: [] })).join("");
  const r = projects.filter(p => c === "all" || p.cat === c);
  return r.length ? r.map(card).join("") : `<p class="empty">${state === "error" ? "Couldn’t load the projects. Please refresh." : "No projects here yet."}</p>`;
};
// 4 glass "pill" cards (one per category) under the hero
const coverOf = i => { const s = CONFIG.stages[i], pool = [s.cover, ...projects.filter(p => p.cat === i).flatMap(p => [p.file, ...p.images])]; return pool.find(u => u && !isVid(u) && !isPdf(u)) || ""; };
function renderPills() {
  const box = $("#pills"); if (!box) return;
  box.innerHTML = CONFIG.stages.map((s, i) => { const n = projects.filter(p => p.cat === i).length, c = coverOf(i), nm = s.lines.join(" ");
    return `<button class="pill pl${i}" data-open="${i}" aria-label="${esc(nm)}"><span class="pl-bg">${c ? `<img src="${esc(path(c))}" alt="" loading="lazy" decoding="async">` : ""}</span><span class="pl-in"><small>0${i + 1}</small><b>${esc(nm)}</b><em>${state === "ok" ? (n ? n + (n === 1 ? " project" : " projects") : "Coming soon") : "&nbsp;"}</em><i>→</i></span></button>`; }).join("");
}

const q = t => fetch(`${SB}/rest/v1/${t}`, { headers: { apikey: KEY } }).then(r => r.ok ? r.json() : Promise.reject());
async function loadDB() {
  try {
    const [s, c, p, im] = await Promise.all([q("site_settings?select=*"), q("categories?select=*&order=sort"), q("projects?select=*&order=sort"), q("project_images?select=*&order=sort")]);
    const T = {}; s.forEach(r => { if (r.value != null && r.value !== "") T[r.key] = r.value; });
    const one = v => String(v).replace(/\s*\n\s*/g, " ").trim();
    const nm = T.logo_text || T.name; if (nm) CONFIG.name = one(nm);
    if (T.email) CONFIG.email = T.email;
    const wa = String(T.whatsapp || "").replace(/\D/g, "").replace(/^00/, "");
    const soc = [["Instagram", T.instagram], ["Behance", T.behance], ["WhatsApp", wa ? "https://wa.me/" + wa : ""]].filter(x => x[1]);
    if (soc.length) CONFIG.socials = soc;
    CONFIG.intro.title = one(T.hero_title || T.name || CONFIG.name);
    CONFIG.intro.sub = one(T.hero_role || T.role || CONFIG.intro.sub);
    document.title = CONFIG.intro.title + " — " + CONFIG.intro.sub;
    // categories -> the 4 sections (by their order in the admin panel)
    const cats = c.slice(0, S);
    cats.forEach((x, i) => { CONFIG.stages[i].cover = x.cover_url || ""; const w = String(x.name || "").trim().split(/\s+/).filter(Boolean); if (!w.length || !/[A-Za-z]/.test(x.name)) return;
      const h = Math.ceil(w.length / 2); CONFIG.stages[i].lines = w.length > 2 ? [w.slice(0, h).join(" "), w.slice(h).join(" ")] : w;
      if (x.sub && /[A-Za-z]/.test(x.sub)) CONFIG.stages[i].desc = x.sub; });
    const idx = new Map(cats.map((x, i) => [x.id, i]));
    projects = p.map(y => ({ ...y, cat: idx.has(y.category_id) ? idx.get(y.category_id) : -1, file: y.cover_url || "", images: im.filter(i => i.project_id === y.id).map(i => i.url).filter(Boolean) }))
      .sort((a, b) => (a.cat < 0 ? 99 : a.cat) - (b.cat < 0 ? 99 : b.cat)).map((y, i) => ({ ...y, i }));
    state = "ok";
  } catch (e) { console.warn("load failed", e); state = "error"; }
  applyStatic(); buildStages(); renderPills();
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

// ---- panel (category) + project page + lightbox, with Back support (browser/phone back button closes the top layer)
const panel = $("#panel"), proj = $("#proj"); let LBC = null, depth = 0, curImgs = [];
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
  $("#pGrid").innerHTML = list(i); thumbs($("#pGrid")); panel.scrollTop = 0; panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); lenis.stop(); $("#close").focus({ preventScroll: true });
  push(); track("category", CONFIG.stages[i].lines.join(" "), CONFIG.stages[i].lines.join(" "));
}
function shutPanel() { panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); if (!proj.classList.contains("open")) lenis.start(); }
function openProj(i) {
  const p = projects[i]; if (!p) return;
  const cover = p.file && !p.images.includes(p.file) ? [p.file] : [], media = [...cover, ...p.images]; curImgs = media.filter(u => !isVid(u) && !isPdf(u));
  $("#prEy").textContent = catName(p); $("#prTitle").textContent = p.title;
  $("#prMeta").textContent = [p.year, p.client, p.role].filter(Boolean).join("  ·  ");
  $("#prDesc").textContent = p.description || "";
  $("#prGrid").innerHTML = media.map((u, k) => isVid(u) ? `<div class="pr-vid"><video src="${esc(u)}#t=0.1" controls playsinline preload="metadata"></video></div>`
    : isPdf(u) ? `<div class="pr-doc" data-src="${esc(u)}"><a class="pr-dl" href="${esc(u)}" target="_blank" rel="noopener" download>Download PDF ↓</a><div class="pr-st">Loading PDF…</div></div>`
    : `<img class="${cover.length && !k ? "pr-hero" : ""}" src="${esc(u)}" alt="${esc(p.title)}" loading="${k ? "lazy" : "eager"}" data-lb="${curImgs.indexOf(u)}">`).join("");
  const vs = [...$("#prGrid").querySelectorAll("video")];
  vs.forEach(v => { v.addEventListener("play", () => vs.forEach(o => { if (o !== v) o.pause(); }));
    v.addEventListener("error", () => { if (v.nextElementSibling) return; const a = document.createElement("a"); a.className = "pr-dl"; a.href = v.getAttribute("src").split("#")[0]; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Can’t play here — open video ↗"; v.after(a); }); });
  $("#prGrid").querySelectorAll(".pr-doc").forEach(showPdf);
  proj.scrollTop = 0; proj.classList.add("open"); proj.setAttribute("aria-hidden", "false"); lenis.stop(); $("#prClose").focus({ preventScroll: true });
  push(); track("project", p.title, catName(p), p.id);
}
function shutProj() { proj.querySelectorAll("video").forEach(v => v.pause()); proj.classList.remove("open"); proj.setAttribute("aria-hidden", "true"); if (!panel.classList.contains("open")) lenis.start(); }
function closeTop() { if (proj.classList.contains("open")) shutProj(); else if (panel.classList.contains("open")) shutPanel(); }
const back = () => depth > 0 ? history.back() : closeTop();
addEventListener("popstate", () => { if (LBC) { LBC(); history.pushState({ l: depth }, ""); return; } if (depth > 0) { depth--; closeTop(); } });
document.addEventListener("click", e => {
  const l = e.target.closest("[data-lb]"), o = e.target.closest("[data-open]"), g = e.target.closest("[data-go]"), pr = e.target.closest("[data-p]"), a = e.target.closest('a[href^="#"]');
  if (l) lb(curImgs, +l.dataset.lb);
  else if (o) openPanel(+o.dataset.open, e); else if (g) goStage(+g.dataset.go);
  else if (pr) openProj(+pr.dataset.p);
  else if (a) { e.preventDefault(); lenis.scrollTo(a.hash === "#top" ? 0 : a.hash, { duration: 1.6 }); }
});
$("#close").onclick = back; $("#prClose").onclick = back;
addEventListener("keydown", e => { if (e.key === "Escape" && !LBC && (panel.classList.contains("open") || proj.classList.contains("open"))) back(); });
addEventListener("resize", size);
if (matchMedia("(pointer:fine)").matches) addEventListener("pointermove", e => $("#glow").style.transform = `translate(${e.clientX}px,${e.clientY}px)`); else $("#glow").remove();

applyStatic(); buildStages(); renderPills(); size(); tick(); loadDB(); track("home", "Home");
