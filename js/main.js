/* ============ CONTENT — edit this part ============ */
const CONFIG = {
  name: "YOUR NAME",
  email: "hello@yourname.com",
  socials: [["Instagram", "https://instagram.com/"], ["Behance", "https://behance.net/"], ["LinkedIn", "https://linkedin.com/"]],
  frames: 241, framePath: "frames/f_", // f_001.webp ...
  // where each logo is clearest in the video (0 = start, 1 = end). Tune these to taste.
  centers: [0, 0.175, 0.42, 0.67, 0.93], // intro, Ps, Ai, Id, Ae
  intro: { title: "Portfolio", sub: "Graphic & Motion Designer" },
  stages: [
    { tag: "Ps", lines: ["Social", "Media"],     desc: "Campaigns, posts and ad creatives that stop the scroll." },
    { tag: "Ai", lines: ["Logo", "Identity"],    desc: "Marks and brand systems built to last." },
    { tag: "Id", lines: ["Print &", "Layout"],   desc: "Editorial, brochures and packaging with clear hierarchy." },
    { tag: "Ae", lines: ["Motion", "Graphics"],  desc: "Titles, reels and animated identities that move people." }
  ],
  // Your work: file names inside workDir (or a full path). Order = Social, Logo, Print, Motion. .mp4/.webm play as looping video.
  repo: "",          // "username/repo" — leave empty to auto-detect on github.io
  autoScan: true,    // find every image/video you uploaded to the repo automatically
  workDir: "assets/work/",
  works: [
    [],  // Social Media   e.g. "social-1.jpg", "social-2.jpg"
    [],  // Logo & Identity
    [],  // Print & Layout
    []   // Motion Graphics e.g. "reel.mp4"
  ]
};
/* ================================================== */
const $ = s => document.querySelector(s), S = CONFIG.stages.length, M = S + 1, SP = 40;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lenis = new Lenis({ smoothWheel: !rm, lerp: .09 });

// ---- static content
$("#brand").textContent = $("#fname").textContent = CONFIG.name; $("#yr").textContent = new Date().getFullYear();
$("#mail").textContent = CONFIG.email; $("#mail").href = "mailto:" + CONFIG.email;
$("#social").innerHTML = CONFIG.socials.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("");
$("#stages").innerHTML = `<div class="stage intro on"><h1 class="gel" data-t="${CONFIG.intro.title}">${CONFIG.intro.title}</h1><p class="sub">${CONFIG.intro.sub}</p></div>` + CONFIG.stages.map((s, i) => `<div class="stage future" aria-hidden="true">
  <div class="idx"><span>0${i + 1} / 0${S} — ${s.tag}</span></div>
  <h2>${s.lines.map((l, k) => `<span class="ln"><span style="--i:${k + 1}">${l}</span></span>`).join("")}</h2>
  <p class="desc"><span style="--i:3">${s.desc}</span></p>
  <div class="cta"><span style="--i:4"><button data-open="${i}">Explore work <b>→</b></button></span></div></div>`).join("");
const stages = [...document.querySelectorAll(".stage")];
$("#dots").innerHTML = CONFIG.stages.map((s, i) => `<button data-go="${i + 1}" aria-label="${s.lines.join(" ")}">${s.tag}</button>`).join("");

// ---- wheel
const R = 300, CX = R - 120;
$("#wheel").innerHTML = `<svg width="${2 * R}" height="${2 * R}"><circle cx="${R}" cy="${R}" r="${R - 1}" fill="none" stroke="rgba(255,255,255,.2)"/></svg>` +
  CONFIG.stages.map((s, i) => `<button class="wn" data-go="${i + 1}" aria-label="${s.lines.join(" ")}" style="width:56px;height:56px">${s.tag}</button>`).join("");
const wn = [...document.querySelectorAll(".wn")];

// ---- frames
const frames = []; let loaded = 0;
for (let i = 1; i <= CONFIG.frames; i++) {
  const im = new Image(), k = i - 1; im.src = `${CONFIG.framePath}${String(i).padStart(3, "0")}.webp`;
  im.onload = im.onerror = () => { if (im.width) createImageBitmap(im).then(b => frames[k] = b).catch(() => {}); $("#pct").textContent = Math.round(++loaded / CONFIG.frames * 100);
    if (loaded === CONFIG.frames) { setTimeout(() => $("#loader").classList.add("done"), 250); lastKey = ""; } };
  frames.push(im);
}
const cv = $("#cv"), ctx = cv.getContext("2d"); let W, H, lastKey = "";
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; lastKey = ""; }
function draw(vp) {
  const f = vp * (CONFIG.frames - 1), i0 = Math.floor(f), t = f - i0, A = frames[i0], B = frames[Math.min(i0 + 1, CONFIG.frames - 1)]; if (!A || !A.width) return;
  const s = Math.max(W / A.width, H / A.height), dw = A.width * s, dh = A.height * s, mob = innerWidth <= 800;
  const dx = W / dw < 1 ? clamp(W / 2 - .74 * dw, W - dw, 0) : (W - dw) / 2, dy = (H - dh) / 2 - (mob ? .1 * H : 0);
  ctx.globalAlpha = 1; ctx.fillStyle = "#100e22"; ctx.fillRect(0, 0, W, H); ctx.drawImage(A, dx, dy, dw, dh);
  if (t > .01 && B && B.width) { ctx.globalAlpha = t; ctx.drawImage(B, dx, dy, dw, dh); ctx.globalAlpha = 1; } // cross-fade between frames = smooth morph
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

// ---- project cards, filters, panel
const isVid = f => /\.(mp4|webm)$/i.test(f), path = f => f.includes("/") ? f : CONFIG.workDir + f;
const card = p => { const bg = `--g:linear-gradient(135deg,hsl(${250 + (p.cat + 1) * 30} 70% 42%),hsl(${300 + (p.cat + 1) * 25} 75% 26%))`;
  const media = !p.file ? "" : isVid(p.file) ? `<video src="${path(p.file)}" autoplay muted loop playsinline preload="metadata"></video>` : `<img src="${path(p.file)}" alt="${p.title}" loading="lazy">`;
  return `<article class="card" style="${bg}">${media}<div><b>${p.title}</b><span>${p.cat < 0 ? "Work" : CONFIG.stages[p.cat].tag}</span></div></article>`; };
let projects = CONFIG.works.flatMap((fs, cat) => fs.length ? fs.map(f => ({ cat, file: f, title: nice(f) })) : [1, 2, 3].map(n => ({ cat, file: "", title: "Add your work here" })));
function nice(f) { return f.split("/").pop().replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "); }
const list = c => { let r = projects.filter(p => c === "all" || p.cat === c); if (!r.length) r = projects.filter(p => p.cat < 0); return r.map(card).join(""); };
$("#filters").innerHTML = [["all", "All"], ...CONFIG.stages.map((s, i) => [i, s.lines.join(" ")])].map(([v, l], k) => `<button data-f="${v}" class="${k ? "" : "on"}">${l}</button>`).join("");
$("#grid").innerHTML = list("all");
const panel = $("#panel");
function openPanel(i, e) {
  panel.style.setProperty("--x", e ? e.clientX / innerWidth * 100 + "%" : "74%"); panel.style.setProperty("--y", e ? e.clientY / innerHeight * 100 + "%" : "50%");
  $("#pEy").textContent = `0${i + 1} — ${CONFIG.stages[i].tag}`; $("#pTitle").textContent = CONFIG.stages[i].lines.join(" ");
  $("#pGrid").innerHTML = list(i); panel.scrollTop = 0; panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); lenis.stop(); $("#close").focus({ preventScroll: true });
}
function closePanel() { panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); lenis.start(); }
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open]"), g = e.target.closest("[data-go]"), f = e.target.closest("[data-f]"), a = e.target.closest('a[href^="#"]');
  if (o) openPanel(+o.dataset.open, e); else if (g) goStage(+g.dataset.go);
  else if (f) { document.querySelectorAll("[data-f]").forEach(b => b.classList.toggle("on", b === f)); $("#grid").innerHTML = list(f.dataset.f === "all" ? "all" : +f.dataset.f); }
  else if (a) { e.preventDefault(); lenis.scrollTo(a.hash === "#top" ? 0 : a.hash, { duration: 1.6 }); }
});
$("#close").onclick = closePanel; addEventListener("keydown", e => e.key === "Escape" && closePanel());
addEventListener("resize", size);
if (matchMedia("(pointer:fine)").matches) addEventListener("pointermove", e => $("#glow").style.transform = `translate(${e.clientX}px,${e.clientY}px)`); else $("#glow").remove();

// ---- auto-detect everything you uploaded to the GitHub repo (public repos, github.io)
const MEDIA = /\.(jpe?g|png|webp|gif|avif|mp4|webm)$/i, SKIP = /^(frames|js|css|fonts|\.github)\/|^assets\/og\./i;
const catOf = f => { const l = f.toLowerCase(); return /social|instagram|post|story|stories/.test(l) ? 0 : /logo|brand|identity/.test(l) ? 1 : /print|layout|brochure|flyer|poster|menu|magazine|book/.test(l) ? 2 : /motion|reel|anim|video|\.(mp4|webm)$/.test(l) ? 3 : -1; };
async function scan() {
  if (!CONFIG.autoScan || CONFIG.works.some(w => w.length)) return;
  let repo = CONFIG.repo || new URLSearchParams(location.search).get("repo");
  if (!repo && location.hostname.endsWith(".github.io")) { const u = location.hostname.split(".")[0], r = location.pathname.split("/")[1]; repo = u + "/" + (r && !/\.html?$/.test(r) ? r : u + ".github.io"); }
  if (!repo) return;
  try {
    const key = "pf:" + repo, hit = JSON.parse(sessionStorage.getItem(key) || "null"); let paths = hit && Date.now() - hit.t < 6e5 ? hit.p : null;
    if (!paths) { const info = await (await fetch(`https://api.github.com/repos/${repo}`)).json();
      const tree = await (await fetch(`https://api.github.com/repos/${repo}/git/trees/${info.default_branch}?recursive=1`)).json();
      paths = tree.tree.filter(n => n.type === "blob").map(n => n.path); sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), p: paths })); }
    const dir = CONFIG.workDir.replace(/^\//, ""), inDir = paths.filter(p => p.startsWith(dir)), pool = inDir.length ? inDir : paths;
    const found = pool.filter(p => MEDIA.test(p) && !SKIP.test(p)).map(p => ({ cat: catOf(p), file: p, title: nice(p) }));
    if (!found.length) return;
    projects = found; const on = document.querySelector("[data-f].on"); $("#grid").innerHTML = list(on && on.dataset.f !== "all" ? +on.dataset.f : "all");
  } catch (e) { console.warn("work scan failed", e); }
}
size(); tick(); scan();
