"use strict";
/* Is file mein koi private baat nahi. Sari baatein server (open.mjs) par hain. */
const WA_NUMBER = ""; /* apna number: 92300xxxxxxx (khali ho to WhatsApp contact poochega) */
const MUSIC = { lock: "lock.mp3", welcome: "song1.mp3", memories: "song2.mp3", newyear: "newyear.mp3" };

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const on = (id, fn) => $(id).addEventListener("click", fn);
const preview = new URLSearchParams(location.search).get("preview") || "";

/* ---------- music ---------- */
const audios = {}; let muted = false;
function play(name) {
  const a = audios[name] || (audios[name] = Object.assign(new Audio(MUSIC[name]), { loop: true, volume: 0.6 }));
  Object.values(audios).forEach((x) => { if (x !== a) x.pause(); });
  a.muted = muted; a.play().catch(() => {});
}
on("mute", () => { muted = !muted; Object.values(audios).forEach((a) => (a.muted = muted)); $("mute").textContent = muted ? "🔇 Music: Off" : "🎵 Music: On"; });

let toastT;
function toast(t) { $("toast").textContent = t; $("toast").classList.remove("hidden"); clearTimeout(toastT); toastT = setTimeout(() => $("toast").classList.add("hidden"), 3000); }

function boxes(id, list) { $(id).replaceChildren(...list.map(([v, l]) => { const d = el("div"); d.append(el("b", "", v), el("span", "", l)); return d; })); }

/* ---------- countdown (server ke waqt se) ---------- */
let offset = 0, openAt = Infinity, timer;
function showForm() { $("waitBox").classList.add("hidden"); $("form").classList.remove("hidden"); document.querySelector("#lock .clock").classList.add("hidden"); }
function tick() {
  let s = Math.max(0, Math.ceil((openAt - (Date.now() + offset)) / 1000));
  if (!s) { clearInterval(timer); return showForm(); }
  boxes("count", [[Math.floor(s / 86400), "din"], [Math.floor(s / 3600) % 24, "ghante"], [Math.floor(s / 60) % 60, "minute"], [s % 60, "second"]]);
}
async function boot() {
  if (preview) return showForm();
  try {
    const d = await (await fetch("/api/open", { cache: "no-store" })).json();
    offset = d.now - Date.now(); openAt = d.openAt; tick(); timer = setInterval(tick, 1000);
  } catch { toast("Internet check karen aur page dobara kholen"); setTimeout(boot, 5000); }
}
boot();

/* ---------- password ---------- */
let C = null, S, KEY = "ashu_ny27";
on("eye", () => { $("pw").type = $("pw").type === "password" ? "text" : "password"; });
$("pw").addEventListener("focus", () => play("lock"));
$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!$("pw").value.trim()) return;
  $("msg").textContent = "ruko... 👀";
  try {
    const r = await fetch("/api/open", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: $("pw").value, preview }) });
    if (r.status === 401) {
      $("msg").textContent = "🤔🤧🫩🔪🔪 !";
      $("pw").classList.remove("wrong"); void $("pw").offsetWidth; $("pw").classList.add("wrong");
      if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
      return;
    }
    if (!r.ok) throw 0;
    C = await r.json();
  } catch { $("msg").textContent = "Abhi ni khula, thori dair mein dobara 🙈"; return; }
  setup();
});

function setup() {
  S = { a: C.questions.map(() => ""), r: {}, mem: [], choco: [], done: false };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch {}
  $("lock").classList.add("hidden"); $("stage").classList.remove("hidden"); $("mute").classList.remove("hidden");
  $("rName").textContent = C.names.join(" · ");
  $("hName").textContent = C.names[0];
  $("nicks").replaceChildren(...C.nicknames.map((n) => el("div", "", n)));
  $("clockNote").textContent = C.clockNote;
  $("secret").textContent = "";
  lists(); window.scrollTo(0, 0);
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

/* ---------- parde ---------- */
on("openCurtain", () => { $("stage").classList.add("open"); $("curtains").classList.add("done"); play("lock"); });
on("enter", () => {
  $("stage").classList.add("hidden"); $("app").classList.remove("hidden"); $("buddy").classList.remove("hidden");
  play("welcome"); show("home"); typeLines($("welcome"), C.welcome);
  since(); setInterval(since, 1000);
});

async function typeLines(box, lines) {
  box.replaceChildren();
  for (const line of lines) {
    const p = el("p"); box.append(p);
    for (const ch of Array.from(line)) { p.textContent += ch; await new Promise((r) => setTimeout(r, 24)); }
  }
}
function since() {
  const a = new Date(C.start), n = new Date(Date.now() + offset);
  const plus = (m) => { const d = new Date(a); d.setMonth(d.getMonth() + m); return d; };
  let m = 0; while (plus(m + 1) <= n) m++;
  let s = Math.max(0, Math.floor((n - plus(m)) / 1000));
  const take = (u) => { const v = Math.floor(s / u); s -= v * u; return v; };
  boxes("since", [[m, "mahine"], [take(604800), "hafte"], [take(86400), "din"], [take(3600), "ghante"], [take(60), "minute"], [s, "second"]]);
}

/* ---------- navigation ---------- */
let view = "home";
const allDone = () => S.mem.length >= C.memories.length && S.done && S.choco.length >= C.chocolates.length;
function show(v) {
  view = v;
  document.querySelectorAll(".view").forEach((x) => x.classList.toggle("hidden", x.id !== v));
  window.scrollTo(0, 0); checks();
}
function checks() {
  $("checks").textContent = `Yaadein ${S.mem.length}/${C.memories.length} · Sawal ${S.done ? "✓" : "○"} · Chocolates ${S.choco.length}/${C.chocolates.length}`;
  $("lockTag").textContent = allDone() ? "Open →" : "🔒 Locked";
}
document.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
  show(b.dataset.go);
  if (view === "memories") play("memories");
  if (view === "quiz") S.done ? panel("result") : renderQ();
}));
document.querySelectorAll(".home").forEach((b) => b.addEventListener("click", () => { if (view === "memories" || view === "newyear") play("welcome"); show("home"); }));
on("go", () => $("menu").scrollIntoView({ behavior: "smooth" }));
on("reset", () => { if (!confirm("Sare jawab aur progress clear kar den?")) return; localStorage.removeItem(KEY); S = { a: C.questions.map(() => ""), r: {}, mem: [], choco: [], done: false }; q = 0; cut = false; stages("s1"); lists(); checks(); toast("Sb clear ho gaya"); });

/* ---------- modal, yaadein, chocolates ---------- */
let openMem = null;
function modal(title) { openMem = null; $("mTitle").textContent = title; $("mBody").replaceChildren(); $("modal").classList.remove("hidden"); return $("mBody"); }
function closeModal() { openMem = null; $("modal").classList.add("hidden"); lists(); checks(); }
on("close", closeModal);
$("modal").addEventListener("click", (e) => { if (e.target === $("modal")) closeModal(); });
function replyBox(id) {
  const t = el("textarea"); t.maxLength = 1000; t.placeholder = "💬 Kuch kehna hai? (zaroori ni)"; t.value = S.r[id] || "";
  t.addEventListener("input", () => { S.r[id] = t.value; save(); });
  return t;
}
const mark = (list, id) => { if (!list.includes(id)) { list.push(id); save(); } };
function memory(m) {
  const body = modal(m.title), img = el("img", "frame"), text = el("p"), nav = el("div", "nav");
  const prev = el("button", "btn", "‹"), count = el("span"), next = el("button", "btn", "›");
  nav.append(prev, count, next); body.append(img, text, nav, replyBox(m.id));
  let i = 0, x = 0;
  const draw = () => {
    img.src = m.frames[i].img + ".webp"; text.textContent = m.frames[i].text;
    count.textContent = `${i + 1} / ${m.frames.length}`; prev.disabled = !i; next.disabled = i === m.frames.length - 1;
    if (next.disabled) mark(S.mem, m.id);
    openMem = m.frames.length - 1 - i;
  };
  const step = (d) => { i = Math.max(0, Math.min(m.frames.length - 1, i + d)); draw(); };
  prev.onclick = () => step(-1); next.onclick = () => step(1);
  body.ontouchstart = (e) => (x = e.touches[0].clientX);
  body.ontouchend = (e) => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 50 && e.target.tagName !== "TEXTAREA") step(d < 0 ? 1 : -1); };
  draw();
}
function lists() {
  $("memList").replaceChildren(...C.memories.map((m) => {
    const b = el("button", "row"), img = el("img"), s = el("span"); img.src = "envelope.webp";
    s.append(el("b", "", m.title), el("small", "", S.mem.includes(m.id) ? "✓ Khul chuki" : m.sub)); b.append(img, s); b.onclick = () => memory(m); return b;
  }));
  $("chocoList").replaceChildren(...C.chocolates.map((c) => {
    const b = el("button", "btn", `${c.emoji} ${c.name}${S.choco.includes(c.id) ? " ✓" : ""}`);
    b.onclick = () => { mark(S.choco, c.id); const body = modal(`${c.emoji} ${c.title}`); body.ontouchstart = body.ontouchend = null; body.append(el("p", "", c.text), replyBox(c.id)); };
    return b;
  }));
}
on("rand", () => { $("randOut").textContent = C.random[Math.floor(Math.random() * C.random.length)]; });
on("secretBtn", () => { $("secret").textContent = C.secret; $("secretBtn").textContent = "Dekha, dabaya na 🤭"; });

/* ---------- sawal jawab ---------- */
let q = 0;
const REACT = ["Ohooo, interesting 🤭", "Achaaa ji, note kar liya 😄", "Huhhh... theek hai 😒", "Agla wala thora dil se 🤍", "Bs aik aur 🌸"];
function panel(id) { ["qBox", "review", "result"].forEach((p) => $(p).classList.toggle("hidden", p !== id)); }
function renderQ() {
  panel("qBox");
  $("qText").textContent = `${q + 1}. ${C.questions[q]}`; $("answer").value = S.a[q];
  $("prog").style.width = ((q + 1) / C.questions.length) * 100 + "%";
  $("prev").disabled = !q; $("next").textContent = q === C.questions.length - 1 ? "Review →" : "Next →"; $("react").textContent = "";
}
function review() {
  panel("review");
  $("reviewList").replaceChildren(...C.questions.map((t, i) => { const d = el("div", "answer"); d.append(el("b", "", t), el("p", "", S.a[i].trim() || "Skipped")); return d; }));
}
$("answer").addEventListener("input", () => { S.a[q] = $("answer").value; save(); });
on("prev", () => { q--; renderQ(); });
on("next", () => { if (q === C.questions.length - 1) return review(); const r = REACT[q]; q++; renderQ(); $("react").textContent = r; });
on("edit", () => { q = 0; renderQ(); });
on("finish", () => { S.done = true; save(); panel("result"); checks(); });
on("again", review);

/* ---------- New Year ---------- */
let cut = false;
const stages = (id) => ["s1", "s2", "s3"].forEach((s) => $(s).classList.toggle("hidden", s !== id));
on("final", () => {
  if (!allDone()) { modal("Abhi thora sa aur 😌").append(el("p", "", "Pehle yaadein, sawal jawab aur sari chocolates poori karen 🎁")); return; }
  show("newyear"); if (cut) { stages("s3"); replies(); }
});
on("gift", () => { stages("s2"); play("newyear"); fireworks(); });
on("env", async () => {
  cut = true; stages("s3"); window.scrollTo(0, 0);
  const ps = C.letter.map((t, i) => { const p = el("p", "", t); p.style.animationDelay = i * 1.6 + "s"; return p; });
  const sign = el("p", "sign", C.sign); sign.style.animationDelay = ps.length * 1.6 + "s";
  $("letter").replaceChildren(...ps, sign); replies();
});
function fireworks() {
  const cv = $("fx"), g = cv.getContext("2d"); cv.width = innerWidth; cv.height = innerHeight;
  const colors = ["#f48fb1", "#e05780", "#e5b95c", "#ffd166", "#ffb3c6"], parts = []; let f = 0;
  (function loop() {
    if (f < 180 && f % 25 === 0) {
      const x = cv.width * (0.15 + Math.random() * 0.7), y = cv.height * (0.12 + Math.random() * 0.4), c = colors[(f / 25) % 5];
      for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283, v = 1 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 70, c }); }
    }
    g.clearRect(0, 0, cv.width, cv.height);
    for (const p of parts) if (p.life-- > 0) { p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.vx *= 0.98; g.globalAlpha = p.life / 70; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 2.6, 0, 6.3); g.fill(); }
    if (++f < 270) requestAnimationFrame(loop); else g.clearRect(0, 0, cv.width, cv.height);
  })();
}

/* ---------- jawab bhejna ---------- */
function collect() {
  const out = [];
  C.questions.forEach((t, i) => { if (S.a[i].trim()) out.push([t, S.a[i].trim()]); });
  [...C.memories, ...C.chocolates].forEach((x) => { if ((S.r[x.id] || "").trim()) out.push([x.title, S.r[x.id].trim()]); });
  return out;
}
const message = () => "Asiya ke jawab 🌸\n\n" + collect().map(([a, b], i) => `${i + 1}) ${a}\n${b}`).join("\n\n");
function replies() {
  $("replies").classList.remove("hidden");
  $("replyList").replaceChildren(...collect().map(([a, b]) => { const d = el("div", "answer"); d.append(el("b", "", a), el("p", "", b)); return d; }));
}
on("wa", () => { window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message())}`, "_blank", "noopener"); });
on("copy", async () => { try { await navigator.clipboard.writeText(message()); toast("Copy ho gaya ✓"); } catch { toast("Copy ni hua, PDF try karen"); } });
on("pdf", () => {
  const w = window.open("", "_blank"); if (!w) return toast("Pop-up allow karen");
  w.document.title = "Asiya ke jawab"; w.document.body.style.cssText = "font-family:system-ui;padding:24px;white-space:pre-wrap;line-height:1.7";
  w.document.body.textContent = message(); setTimeout(() => w.print(), 350);
});

/* ---------- guide ---------- */
function says() {
  if (!$("modal").classList.contains("hidden")) return openMem ? ["laugh", `› button ${openMem} baar aur dabao 👉`] : ["shy", "Parh lo, phir × dabao 💗"];
  if (view === "home") {
    if (allDone()) return ["thumbsup", "Sb ho gaya! \"New Year Time\" dabao 🎁"];
    const left = [];
    if (S.mem.length < C.memories.length) left.push("Yaadein: " + (C.memories.length - S.mem.length) + " baaqi");
    if (!S.done) left.push("Let's Play: Finish tak");
    if (S.choco.length < C.chocolates.length) left.push("Chocolates: " + (C.chocolates.length - S.choco.length) + " baaqi");
    return ["surprised", "Tohfa abhi locked hai:\n" + left.join("\n")];
  }
  if (view === "memories") return ["laugh", S.mem.length < C.memories.length ? "Har yaad kholo aur aakhir tak jao 💌" : "Sari yaadein ✓ \"← Home\" dabao"];
  if (view === "quiz") return S.done ? ["thumbsup", "Sawal ✓ \"← Home\" dabao"] : ["thinking", "Jawab likho, aakhir mein \"Finish\" dabao 🏆"];
  if (view === "choco") return ["wave", S.choco.length < C.chocolates.length ? (C.chocolates.length - S.choco.length) + " chocolate baaqi 🍫" : "Sari ✓ \"← Home\" dabao"];
  return ["shy", cut ? "Araam se parho 🤍" : "Tap karo 👆"];
}
let last = "";
setInterval(() => {
  if (!C || view === null || $("buddy").classList.contains("hidden")) return;
  const [face, text] = says(); if (face + text === last) return; last = face + text;
  $("bubble").textContent = text; $("faceImg").src = face + ".webp";
}, 250);
on("face", () => $("bubble").classList.toggle("hidden"));

/* ---------- back button, keyboard, long press ---------- */
addEventListener("click", (e) => { if (e.isTrusted && !(history.state && history.state.g)) history.pushState({ g: 1 }, ""); }, true);
addEventListener("popstate", () => {
  if (!$("modal").classList.contains("hidden")) return closeModal();
  if (C && view !== "home") return document.querySelector(`#${view} .home`).click();
  toast("Bahar jana ho to back dobara dabao 🤧");
});
document.addEventListener("focusin", (e) => { if (e.target.tagName === "TEXTAREA") document.body.classList.add("kb"); });
document.addEventListener("focusout", () => document.body.classList.remove("kb"));
document.addEventListener("contextmenu", (e) => { if (!e.target.closest("input,textarea")) e.preventDefault(); });
