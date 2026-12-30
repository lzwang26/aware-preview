// The AWARE project page: opening shot, film, and the algorithm example.
const $ = (id) => document.getElementById(id);

const opening = $("opening");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  opening.play().catch(showEnd);
} else showEnd();
function showEnd() {  // no motion wanted, or the browser blocks it: show the finished picture
  opening.removeAttribute("src"); opening.querySelectorAll("source").forEach((x) => x.remove()); opening.poster = "project/opening-end.webp"; opening.load();
}

const player = $("player");
$("watch-film").addEventListener("click", () => player.play().catch(() => {}));

// The algorithm example: 26 days that play by themselves, or that the visitor drags through.
const day = $("day"), play = $("play-days");
const dots = [...document.querySelectorAll(".pattern .dot")].map((c) => ({ c, y: c.dataset.y.split(" ").map(Number) }));
const stages = [...document.querySelectorAll(".stages button")];
const NOTICED = 20, ILL = 23, LAST = 26;
const says = (d) => d === 9 ? "Heart rate jumped for one day. That could be exercise. One change alone does not mean an infection."
  : d < 15 ? "Learning the usual range of each signal."
  : d < NOTICED ? "Comparing each day with the usual range. Nothing stands out."
  : d === NOTICED ? "Several signals have left their usual range. The algorithm notices."
  : d < ILL ? "The person still feels fine. This is when an early warning could help."
  : "In this example, the change was noticed 3 days before symptoms began.";
let at = LAST, timer = 0;

function draw(t) {
  at = t;
  const d = Math.floor(t + .001), k = t - d, x = 20 + (t - 1) * 46.4;
  $("past-days").setAttribute("width", t >= LAST ? 1200 : x);
  for (const { c, y } of dots) {
    const a = y[d - 1], b = y[Math.min(d, LAST - 1)];
    // the same curve that the line follows between two days
    let lo = 0, hi = 1;
    for (let i = 0; i < 14; i++) { const u = (lo + hi) / 2; (1.5 * u - 1.5 * u * u + u ** 3 < k) ? lo = u : hi = u; }
    c.setAttribute("cx", x);
    c.setAttribute("cy", a + (b - a) * lo * lo * (3 - 2 * lo));
    c.classList.toggle("shift", d >= NOTICED);
  }
  $("noticed").classList.toggle("off", t < NOTICED);
  $("ill").classList.toggle("off", t < ILL);
  const now = d < 15 ? 0 : d <= NOTICED ? 1 : 2;
  stages.forEach((b, i) => { if (i === now) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
  day.value = d;
  $("day-label").textContent = `Day ${d}`;
  day.setAttribute("aria-valuetext", `Day ${d}. ${says(d)}`);
  if ($("reading").textContent !== says(d)) $("reading").textContent = says(d);
}
function stop() { cancelAnimationFrame(timer); timer = 0; play.textContent = "Play"; }
function run() {
  if (at >= LAST) draw(1);
  play.textContent = "Pause";
  let last = performance.now();
  const step = (now) => {
    // slower where something happens, so there is time to read
    const pace = (at >= 9 && at < 10) || (at >= NOTICED && at < 23) ? .55 : 2.6;
    draw(Math.min(LAST, at + (now - last) / 1000 * pace));
    last = now;
    if (at < LAST) timer = requestAnimationFrame(step); else stop();
  };
  timer = requestAnimationFrame(step);
}
play.addEventListener("click", () => timer ? stop() : run());
day.addEventListener("input", () => { stop(); draw(Number(day.value)); });
for (const b of stages) b.addEventListener("click", () => { stop(); draw(Number(b.dataset.day)); });
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  draw(1);
  const seen = new IntersectionObserver((e) => { if (e[0].isIntersecting) { seen.disconnect(); if (at === 1 && !timer) run(); } }, { threshold: .6 });
  seen.observe(document.querySelector(".pattern svg"));
} else draw(LAST);
