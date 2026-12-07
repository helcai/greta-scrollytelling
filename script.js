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


//body scans 
// body-scan-1 is the blank drawing, 2-30 get layered on top while scrolling

const stage = document.querySelector(".scan-stage");
const bodies = document.querySelector(".bodies");
const base = document.querySelector(".bodies .base");
const days = [];

for (let i = 2; i <= 30; i++) {
  const img = document.createElement("img");
  img.className = "day";
  img.alt = "";
  img.src = `images/body-scans/body-scan-${i}.png`;
  img.onerror = () => img.remove();
  bodies.appendChild(img);
  days.push(img);
}

function showDays(count) {
  days.forEach((img, i) => img.classList.toggle("on", i < count));

  // only let the top image show its date
  const shown = days.slice(0, count).filter((img) => img.isConnected);
  const top = shown.length ? shown[shown.length - 1] : base;
  [base, ...days].forEach((img) => img.classList.toggle("no-date", img !== top));
}

scrollama()
  .setup({ step: ".step", offset: 0.5, progress: true })
  .onStepEnter(({ element, direction }) => {
    const step = element.dataset.step;
    stage.classList.toggle("caption", step === "caption");
    if (step === "scan") showDays(0);
    if (step === "caption") showDays(days.length);
    if (step === "november" && direction === "up") showDays(days.length);
  })
  .onStepProgress(({ element, progress }) => {
    if (element.dataset.step !== "november") return;
    showDays(Math.round(Math.min(1, progress / 0.9) * days.length));
  });


// "my pain was left invisible..." 

const line = document.getElementById("invisible-line");
line.setAttribute("aria-label", line.textContent);
line.innerHTML = line.textContent
  .split(" ")
  .map((word) => `<span class="word" aria-hidden="true">${word}</span>`)
  .join(" ");
const words = line.querySelectorAll(".word");

scrollama()
  .setup({ step: ".invisible", offset: 0.6, progress: true })
  .onStepProgress(({ progress }) => {
    const count = Math.round(Math.min(1, progress / 0.6) * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < count));
  })
  .onStepExit(({ direction }) => {
    if (direction === "down") words.forEach((w) => w.classList.add("on"));
  });


//  sticky sections that depend on scroll position 

const chapter = document.querySelector(".chapter");
const greta = document.querySelector(".greta");
const finale = document.querySelector(".finale");

// how far through a tall section we are, 0 to 1
function scrolledThrough(section) {
  const box = section.getBoundingClientRect();
  const distance = box.height - window.innerHeight;
  if (distance <= 0) return box.top < window.innerHeight * 0.6 ? 1 : 0;
  return Math.min(1, Math.max(0, -box.top / distance));
}

function update() {
  // part one: navy, then the title, then it shrinks into an ellipse
  const c = scrolledThrough(chapter);
  const chapterInner = chapter.querySelector(".chapter-inner");
  chapterInner.classList.toggle("show", c > 0.2);
  let shrink = Math.min(1, Math.max(0, (c - 0.5) / 0.5));
  shrink = shrink * shrink * (3 - 2 * shrink); // ease in and out
  chapterInner.style.setProperty("--r", 75 * (1 - shrink));

  // greta: report first, then the line
  greta.querySelector(".greta-inner").classList.toggle("show", scrolledThrough(greta) > 0.3);

  // ending: stairs, then back to the normal title
  finale.querySelector(".title").classList.toggle("stairs", scrolledThrough(finale) < 0.35);
}

window.addEventListener("scroll", () => requestAnimationFrame(update));
window.addEventListener("resize", update);
update();