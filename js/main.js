/* ============ CONTENT — edit this part ============ */
const CONFIG = {
  name: "YOUR NAME",
  email: "hello@yourname.com",
  socials: [["Instagram", "https://instagram.com/"], ["Behance", "https://behance.net/"], ["LinkedIn", "https://linkedin.com/"]],
  frames: 121, framePath: "frames/f_", // f_001.webp ...
  // where each logo is clearest in the video (0 = start, 1 = end). Tune these to taste.
  centers: [0.04, 0.40, 0.60, 0.86],
  stages: [
    { tag: "Ps", lines: ["Social", "Media"],     desc: "Campaigns, posts and ad creatives that stop the scroll." },
    { tag: "Ai", lines: ["Logo", "Identity"],    desc: "Marks and brand systems built to last." },
    { tag: "Id", lines: ["Print &", "Layout"],   desc: "Editorial, brochures and packaging with clear hierarchy." },
    { tag: "Ae", lines: ["Motion", "Graphics"],  desc: "Titles, reels and animated identities that move people." }
  ],
  // img: "assets/work/your-image.jpg" — leave empty to show a gradient placeholder
  projects: [0, 1, 2, 3].flatMap(c => [1, 2, 3].map(n => ({ cat: c, title: "Project " + n, year: "2026", img: "" })))
};
/* ================================================== */
const $ = s => document.querySelector(s), N = CONFIG.stages.length, SP = 40;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lenis = new Lenis({ smoothWheel: !rm, lerp: .09 });

// ---- static content
$("#brand").textContent = $("#fname").textContent = CONFIG.name; $("#yr").textContent = new Date().getFullYear();
$("#mail").textContent = CONFIG.email; $("#mail").href = "mailto:" + CONFIG.email;
$("#social").innerHTML = CONFIG.socials.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("");
$("#stages").innerHTML = CONFIG.stages.map((s, i) => `<div class="stage future" aria-hidden="true">
  <div class="idx"><span>0${i + 1} / 0${N} — ${s.tag}</span></div>
  <h2>${s.lines.map((l, k) => `<span class="ln"><span style="--i:${k + 1}">${l}</span></span>`).join("")}</h2>
  <p class="desc"><span style="--i:3">${s.desc}</span></p>
  <div class="cta"><span style="--i:4"><button data-open="${i}">Explore work <b>→</b></button></span></div></div>`).join("");
const stages = [...document.querySelectorAll(".stage")];
$("#dots").innerHTML = CONFIG.stages.map((s, i) => `<button data-go="${i}" aria-label="${s.lines.join(" ")}">${s.tag}</button>`).join("");

// ---- wheel
const R = 300, CX = R - 120, ticks = Array.from({ length: 90 }, (_, k) => { const a = k * 4 * Math.PI / 180, l = k % 10 ? 7 : 16;
  return `<line x1="${R + (R - 1) * Math.cos(a)}" y1="${R + (R - 1) * Math.sin(a)}" x2="${R + (R - 1 - l) * Math.cos(a)}" y2="${R + (R - 1 - l) * Math.sin(a)}"/>`; }).join("");
$("#wheel").innerHTML = `<svg width="${2 * R}" height="${2 * R}"><circle cx="${R}" cy="${R}" r="${R - 1}" fill="none" stroke="rgba(255,255,255,.14)"/>
  <g id="tk" stroke="rgba(255,255,255,.35)" style="transform-origin:${R}px ${R}px">${ticks}</g></svg>` +
  CONFIG.stages.map((s, i) => `<button class="wn" data-go="${i}" aria-label="${s.lines.join(" ")}" style="width:56px;height:56px">${s.tag}</button>`).join("");
const wn = [...document.querySelectorAll(".wn")], tk = $("#tk");

// ---- frames
const frames = []; let loaded = 0;
for (let i = 1; i <= CONFIG.frames; i++) {
  const im = new Image(); im.src = `${CONFIG.framePath}${String(i).padStart(3, "0")}.webp`;
  im.onload = im.onerror = () => { $("#pct").textContent = Math.round(++loaded / CONFIG.frames * 100);
    if (loaded === CONFIG.frames) { setTimeout(() => $("#loader").classList.add("done"), 250); lastKey = ""; } };
  frames.push(im);
}
const cv = $("#cv"), ctx = cv.getContext("2d"); let W, H, lastKey = "";
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; lastKey = ""; }
function draw(vp) {
  const im = frames[Math.round(vp * (CONFIG.frames - 1))]; if (!im || !im.naturalWidth) return;
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s, mob = innerWidth <= 800;
  const dx = W / dw < 1 ? clamp(W / 2 - .74 * dw, W - dw, 0) : (W - dw) / 2, dy = (H - dh) / 2 - (mob ? .1 * H : 0);
  ctx.fillStyle = "#100e22"; ctx.fillRect(0, 0, W, H); ctx.drawImage(im, dx, dy, dw, dh);
}

// ---- scroll -> stage coordinate with "holds" so every logo stays readable
const seq = $("#seq"); let tgt = 0, cur = 0, act = -1, idle;
const range = () => seq.offsetHeight - innerHeight;
function map(s) { const x = s * (N - 1), i = Math.min(Math.floor(x), N - 2), e = clamp(((x - i) - .25) / .5), k = e * e * e * (e * (6 * e - 15) + 10); return [i + k, lerp(CONFIG.centers[i], CONFIG.centers[i + 1], k)]; }
function tick() {
  requestAnimationFrame(tick);
  cur = rm ? tgt : lerp(cur, tgt, .12); if (Math.abs(cur - tgt) < 1e-4) cur = tgt;
  const [u, vp] = map(cur), key = cur.toFixed(5) + innerWidth; if (key === lastKey) return; lastKey = key;
  draw(vp);
  const a = Math.round(u);
  if (a !== act) { act = a; stages.forEach((el, i) => { el.className = "stage " + (i < a ? "past" : i > a ? "future" : "on"); el.setAttribute("aria-hidden", i !== a); });
    document.querySelectorAll("[data-go]").forEach(b => b.classList.toggle("act", +b.dataset.go === a)); }
  tk.style.transform = `rotate(${-u * SP}deg)`;
  wn.forEach((b, i) => { const d = i - u, p = d * SP * Math.PI / 180, c = Math.abs(d);
    b.style.left = CX - R * Math.cos(p) + "px"; b.style.top = -R * Math.sin(p) + "px";
    b.style.transform = `translate(-50%,-50%) scale(${1 - clamp(c) * .38})`; b.style.opacity = c > 2.3 ? 0 : 1 - clamp(c) * .5; });
}
const goStage = (i, dur = 1.8) => lenis.scrollTo(seq.offsetTop + i / (N - 1) * range(), { duration: dur });
lenis.on("scroll", ({ scroll }) => {
  tgt = clamp((scroll - seq.offsetTop) / range());
  clearTimeout(idle); // gentle magnetic snap when the user stops mid-transition
  if (scroll > seq.offsetTop + 4 && scroll < seq.offsetTop + range() - 4 && !panel.classList.contains("open"))
    idle = setTimeout(() => { const [u] = map(tgt); if (Math.abs(u - Math.round(u)) > .06) goStage(Math.round(u), 1); }, 260);
});
(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);

// ---- project cards, filters, panel
const card = (p, i) => `<article class="card" style="--g:linear-gradient(135deg,hsl(${250 + p.cat * 30} 70% 42%),hsl(${300 + p.cat * 25} 75% 26%))">
  ${p.img ? `<img src="${p.img}" alt="${p.title}" loading="lazy">` : ""}<div><b>${p.title}</b><span>${CONFIG.stages[p.cat].tag} · ${p.year}</span></div></article>`;
const list = c => CONFIG.projects.filter(p => c === "all" || p.cat === c).map(card).join("");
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
size(); tick();
