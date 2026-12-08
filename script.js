// ---------- my pain log (copied from pain-log.csv) ----------
// day, emotional pain, physical pain, location, felt pain, did something, stopped me
const log = [
  [1, 0, 0, "", "no", "no", "no"],
  [2, 0, 0, "", "no", "no", "no"],
  [3, 0, 0, "", "no", "no", "no"],
  [4, 0, 8, "breast", "yes", "no", "no"],
  [5, 0, 6, "breast", "yes", "pain meds", "no"],
  [6, 0, 0, "", "no", "no", "no"],
  [7, 0, 0, "", "no", "no", "no"],
  [8, 0, 0, "", "no", "no", "no"],
  [9, 0, 10, "breast", "yes", "pain meds", "no"],
  [10, 0, 8, "breast", "yes", "no", "no"],
  [11, 8, 0, "", "yes", "no", "yes"],
  [12, 8, 0, "", "yes", "no", "yes"],
  [13, 8, 0, "", "yes", "no", "yes"],
  [14, 8, 0, "", "yes", "no", "yes"],
  [15, 8, 2, "abdomen", "yes", "no", "yes"],
  [16, 8, 8, "abdomen, hives (neck, collar, stomach, elbows)", "yes", "pain meds", "yes"],
  [17, 4, 7, "abdomen", "yes", "pain meds", "no"],
  [18, 8, 5, "abdomen", "yes", "pain meds", "no"],
  [19, 0, 0, "", "yes", "no", "no"],
  [20, 8, 4, "throat, head", "yes", "no", "no"],
  [21, 8, 6, "throat, head", "yes", "ibuprofen", "no"],
  [22, 10, 4, "head", "yes", "no", "no"],
  [23, 8, 0, "", "yes", "no", "no"],
  [24, 7, 1, "head", "yes", "no", "no"],
  [25, 8, 1, "head", "yes", "no", "no"],
  [26, 6, 3, "head", "yes", "no", "no"],
  [27, 2, 2, "head", "yes", "no", "no"],
  [28, 0, 0, "", "no", "no", "no"],
  [29, 0, 2, "tooth, lymph node", "yes", "no", "no"],
  [30, 0, 5, "tooth, lymph node", "yes", "no", "no"],
];

const days = log.map(([day, emotional, physical, location, felt, did, stopped]) => ({
  day,
  emotional,
  physical,
  location,
  felt: felt === "yes",
  didSomething: did !== "no",
  stopped: stopped === "yes",
}));

// 0 = none, 1-3 mild, 4-6 moderate, 7-10 severe
function level(score) {
  if (score >= 7) return "severe";
  if (score >= 4) return "moderate";
  if (score >= 1) return "mild";
  return "";
}

const pad = (n) => String(n).padStart(2, "0");


// fade in the title when the page loads
requestAnimationFrame(() => document.body.classList.add("loaded"));

// fade things in when they scroll into view
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      fadeObserver.unobserve(entry.target);
    }
  });
}, { rootMargin: "0px 0px -12% 0px" });

document.querySelectorAll(".fade").forEach((el) => fadeObserver.observe(el));


// ---------- body scans ----------
// spots are placed using the figma body scan box (534 x 668)

const BOX_W = 534.14;
const BOX_H = 667.67;

const spots = {
  head: [[54.4, 133.5, 49.5, 49.5], [173.6, 133.5, 49.5, 49.5], [292.8, 133.5, 49.5, 49.5], [417.4, 133.5, 49.5, 49.5]],
  throat: [[41, 190.9, 46, 39.6], [150.4, 190.9, 46, 39.6]],
  tooth: [[46, 166.2, 49.5, 49.5]],
  lymph: [[186.5, 169.1, 49.5, 49.5]],
  breast: [[71.7, 235.9, 49.5, 49.5], [138.5, 235.9, 113.8, 49.5], [269.6, 235.9, 49.5, 49.5]],
  abdomen: [[70.2, 318.5, 49.5, 49.5], [137, 318.5, 113.8, 49.5], [268.1, 318.5, 49.5, 49.5]],
  hives: [
    [41, 190.9, 46, 39.6], [150.4, 190.9, 46, 39.6],            // neck + collar
    [173.6, 309.1, 62.8, 49.5], [261.1, 294.3, 62.8, 49.5],     // stomach
    [50.4, 301.7, 17.3, 14.8], [378.4, 294.3, 17.3, 14.8],      // elbows
    [323.9, 309.1, 17.3, 14.8], [485.7, 294.3, 17.3, 14.8],
  ],
};

// worse pain = slightly bigger spot
const grow = { severe: 1.25, moderate: 1.1, mild: 0.9 };

const bodies = document.querySelector(".bodies");
const dateLabel = document.getElementById("scan-date");
const stage = document.querySelector(".scan-stage");
const blobsByDay = [];

days.forEach((d) => {
  const blobs = [];
  const kind = level(d.physical);
  if (kind) {
    Object.keys(spots).forEach((place) => {
      const name = place === "lymph" ? "lymph node" : place;
      if (!d.location.includes(name)) return;
      spots[place].forEach(([x, y, w, h]) => {
        const s = grow[kind];
        const blob = document.createElement("span");
        blob.className = `blob ${kind}`;
        blob.dataset.day = d.day;
        blob.style.left = ((x + w / 2 - (w * s) / 2) / BOX_W) * 100 + "%";
        blob.style.top = ((y + h / 2 - (h * s) / 2) / BOX_H) * 100 + "%";
        blob.style.width = ((w * s) / BOX_W) * 100 + "%";
        blob.style.height = ((h * s) / BOX_H) * 100 + "%";
        bodies.appendChild(blob);
        blobs.push(blob);
      });
    });
  }
  blobsByDay.push(blobs);
});

// calendar that fills in alongside the body scans. november 1, 2026 is a sunday
const monthGrid = document.getElementById("month-grid");
monthGrid.innerHTML =
  ["S", "M", "T", "W", "TH", "F", "S"].map((d) => `<span>${d}</span>`).join("") +
  days.map((d) => `<span class="date">${d.day}</span>`).join("");
const dateCells = [...monthGrid.querySelectorAll(".date")];

// show every day up to and including `day`
function showUpTo(day) {
  dateCells.forEach((cell, i) => {
    cell.classList.toggle("past", i < day);
    cell.classList.toggle("today", i === day - 1);
  });
  shownDay = day;
  blobsByDay.forEach((blobs, i) => blobs.forEach((b) => b.classList.toggle("on", i < day)));
  dateLabel.textContent = "11/" + pad(Math.max(1, day));
}

scrollama()
  .setup({ step: ".step", offset: 0.5 })
  .onStepEnter(({ element }) => {
    stage.classList.toggle("caption", element.dataset.step === "caption");
  });

// which day to show comes straight from the scroll position, so every day
// before it is always switched on, even after a fast scroll or a resize
const novemberStep = document.querySelector('.step[data-step="november"]');
function updateScan() {
  const box = novemberStep.getBoundingClientRect();
  const progress = (window.innerHeight * 0.5 - box.top) / box.height;
  const day = 1 + Math.round(Math.min(1, Math.max(0, progress / 0.9)) * 29);
  if (day !== shownDay) showUpTo(day);
}
let shownDay = 0;


// ---------- "my pain was left invisible..." ----------
// swipe the cursor over the words to make them show up, then they bleed out

const invisible = document.querySelector(".invisible");
const line = document.getElementById("invisible-line");
const flood = document.querySelector(".flood");
const grown = document.getElementById("bleed-grow");
const blur = document.getElementById("bleed-blur");

line.setAttribute("aria-label", line.textContent);
line.innerHTML = line.textContent
  .split(" ")
  .map((word) => `<span class="word" aria-hidden="true">${word}</span>`)
  .join(" ");
const words = [...line.querySelectorAll(".word")];

// middle of the words, so the bleed and glow grow out from the text itself
function findCenter() {
  const saved = line.style.transform;
  line.style.transform = "";
  const area = line.parentElement.getBoundingClientRect();
  const boxes = words.map((w) => w.getBoundingClientRect());
  const left = Math.min(...boxes.map((b) => b.left));
  const right = Math.max(...boxes.map((b) => b.right));
  const top = Math.min(...boxes.map((b) => b.top));
  const bottom = Math.max(...boxes.map((b) => b.bottom));
  const lineBox = line.getBoundingClientRect();
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  line.style.transformOrigin = `${cx - lineBox.left}px ${cy - lineBox.top}px`;
  flood.style.left = cx - area.left + "px";
  flood.style.top = cy - area.top + "px";
  line.style.transform = saved;
}
const seen = words.map(() => 0);

function paintWords(fromScroll = 0) {
  words.forEach((w, i) => {
    // scrolling also reveals the words slowly, for phones and people who don't move the mouse
    const auto = Math.min(1, Math.max(0, fromScroll * words.length - i));
    w.style.setProperty("--seen", Math.max(seen[i], auto).toFixed(2));
  });
}

invisible.addEventListener("pointermove", (e) => {
  words.forEach((w, i) => {
    const box = w.getBoundingClientRect();
    const dx = e.clientX - (box.left + box.width / 2);
    const dy = e.clientY - (box.top + box.height / 2);
    const distance = Math.hypot(dx, dy);
    const amount = Math.min(1, Math.max(0, 1 - (distance - 40) / 170));
    seen[i] = Math.max(seen[i], amount);
  });
  update();
});


// the pain data charts are in charts.js



// ---------- sticky sections that depend on scroll position ----------

const chapter = document.querySelector(".chapter");
const chapterInner = chapter.querySelector(".chapter-inner");
const chapterBg = chapter.querySelector(".chapter-bg");
const greta = document.querySelector(".greta");
const report = greta.querySelector(".report");
const finale = document.querySelector(".finale");

// how far through a tall section we are, 0 to 1
function scrolledThrough(section) {
  const box = section.getBoundingClientRect();
  const distance = box.height - window.innerHeight;
  if (distance <= 0) return box.top < window.innerHeight * 0.6 ? 1 : 0;
  return Math.min(1, Math.max(0, -box.top / distance));
}

const clamp = (v) => Math.min(1, Math.max(0, v));

function update() {
  updateScan();

  // part one: navy, then the title, then it shrinks into a glowing ellipse and fades away
  const c = scrolledThrough(chapter);
  const t = clamp((c - 0.45) / 0.55);
  const k = t < 0.6 ? 8 - 7 * (t / 0.6) : 1 - (t - 0.6) / 0.4;
  chapterBg.style.setProperty("--k", Math.max(0, k).toFixed(3));
  chapterInner.classList.toggle("show", c > 0.15 && k > 0.45);

  // greta: the report fades in as it scrolls up and is only fully visible once
  // it locks in place at the top of the screen. then the line about greta comes in
  const gretaTop = greta.getBoundingClientRect().top;
  report.style.opacity = clamp(1 - gretaTop / window.innerHeight).toFixed(3);
  greta.querySelector(".greta-inner").classList.toggle("show", scrolledThrough(greta) > 0.3);

  // invisible line: reveal (0-0.45), then it bleeds, glows and keeps growing until it's all white
  const p = scrolledThrough(invisible);
  paintWords(clamp((p - 0.2) / 0.25));
  const bleed = clamp((p - 0.45) / 0.5);
  if (bleed > 0) {
    words.forEach((w) => w.style.setProperty("--seen", 1));
    line.style.filter = `url(#bleed) drop-shadow(0 0 ${(8 + 24 * bleed).toFixed(0)}px rgba(255, 255, 255, 0.6))`;
    grown.setAttribute("radius", (bleed * 22).toFixed(1));
    blur.setAttribute("stdDeviation", (3 + bleed * 16).toFixed(1));
  } else {
    line.style.filter = "";
  }
  line.style.transform = `scale(${1 + 0.27 * clamp(bleed / 0.3) + 0.6 * clamp((bleed - 0.3) / 0.7) ** 2})`;
  // white glow that starts around the shape and keeps spreading until it covers the screen
  const spread = clamp((p - 0.55) / 0.4);
  flood.style.opacity = clamp(spread * 3).toFixed(2);
  flood.style.transform = `scale(${(0.08 + 1.5 * spread ** 1.6).toFixed(3)})`;

  // ending: stairs, then back to the normal title
  finale.querySelector(".title").classList.toggle("stairs", scrolledThrough(finale) < 0.35);
}

window.addEventListener("scroll", () => requestAnimationFrame(update));
// phones: pin the evidence paragraph once its last line is on screen
const evidenceInner = document.querySelector(".evidence-inner");
function setEvidencePin() {
  const overflow = window.innerHeight - evidenceInner.offsetHeight;
  evidenceInner.style.setProperty("--pin-top", Math.min(0, overflow) + "px");
}
setEvidencePin();

window.addEventListener("resize", () => { findCenter(); setEvidencePin(); update(); });
document.fonts.ready.then(() => { findCenter(); setEvidencePin(); update(); });
findCenter();
update();