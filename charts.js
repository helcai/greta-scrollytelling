// ---------- pain data charts (made with d3) ----------
// uses `days` and `level()` from script.js

const navy = "#21375d";
const blue = "#4f7cc6";
const pale = "#c9dbfb";

// turn [11, 12, 13, 14, 20] into "nov 11–14, 20"
function dayList(list) {
  const parts = [];
  let start = list[0];
  let prev = list[0];
  list.slice(1).concat(null).forEach((d) => {
    if (d === prev + 1) { prev = d; return; }
    parts.push(start === prev ? `${start}` : `${start}–${prev}`);
    start = prev = d;
  });
  return "nov " + parts.join(", ");
}

// run a chart's intro animation the first time it scrolls into view
function whenVisible(el, fn) {
  const seen = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      fn();
      seen.disconnect();
    }
  }, { threshold: 0.3 });
  seen.observe(el);
}


// ---------- tooltip ----------

const tip = d3.select("body").append("div").attr("class", "tip");

// on phones a tap shows the tooltip and it stays until you tap somewhere else
let lastPointer = "mouse";

// rows are [value, label, color?, dashed?]
function showTip(event, title, rows) {
  lastPointer = event.pointerType || "mouse";
  tip.html("");
  tip.append("p").attr("class", "tip-title").text(title);
  rows.forEach(([value, label, color, dashed]) => {
    const row = tip.append("p").attr("class", "tip-row");
    if (color) row.append("span").attr("class", "tip-key" + (dashed ? " dashed" : "")).style("border-color", color);
    row.append("strong").text(value);
    row.append("span").text(" " + label);
  });
  tip.classed("on", true);
  moveTip(event);
}
function moveTip(event) {
  const box = tip.node().getBoundingClientRect();
  let x = event.clientX + 16;
  let y = event.clientY + 16;
  if (x + box.width > window.innerWidth - 8) x = event.clientX - box.width - 16;
  if (y + box.height > window.innerHeight - 8) y = event.clientY - box.height - 16;
  tip.style("left", x + "px").style("top", y + "px");
}
function hideTip(force) {
  if (lastPointer === "touch" && force !== true) return;
  tip.classed("on", false);
}
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".plot, .calendars, .bodies")) hideTip(true);
});



// ---------- paper texture on chart shapes ----------
// lays images/paper-texture.png over the given shapes only (a mask made from
// copies of them), so the texture never covers any chart text
let paperCount = 0;
function addPaper(svg, shapes, W, H) {
  const id = "paper-mask-" + paperCount++;
  const mask = svg.append("mask").attr("id", id).attr("maskUnits", "userSpaceOnUse")
    .attr("x", 0).attr("y", 0).attr("width", W).attr("height", H);
  shapes.each(function () {
    const copy = this.cloneNode(false);
    copy.removeAttribute("filter");
    copy.removeAttribute("opacity");
    copy.style.opacity = "";
    if (copy.getAttribute("fill") !== "none") copy.setAttribute("fill", "white");
    if (copy.getAttribute("stroke") && copy.getAttribute("stroke") !== "none") {
      copy.setAttribute("stroke", copy.getAttribute("stroke") === "white" ? "black" : "white");
    }
    mask.node().appendChild(copy);
  });
  svg.append("image")
    .attr("href", "images/paper-texture.png")
    .attr("width", W)
    .attr("height", H)
    .attr("preserveAspectRatio", "xMidYMid slice")
    .attr("mask", `url(#${id})`)
    .style("mix-blend-mode", "overlay")
    .style("pointer-events", "none");
}

// ---------- stat cards ----------

const stats = [
  { label: "days i felt pain", value: days.filter((d) => d.felt).length, unit: "/ 30" },
  { label: "pain-free days", value: days.filter((d) => !d.felt).length, unit: "/ 30" },
  { label: "days pain stopped me", value: days.filter((d) => d.stopped).length, unit: "/ 30" },
  { label: "average emotional", value: d3.mean(days, (d) => d.emotional), unit: "/ 10", decimals: 1, note: "across all 30 days" },
  { label: "average physical", value: d3.mean(days, (d) => d.physical), unit: "/ 10", decimals: 1, note: "across all 30 days" },
];

const cards = d3.select("#cards")
  .selectAll(".card")
  .data(stats)
  .join("div")
  .attr("class", "card");
cards.append("p").attr("class", "card-label").text((d) => d.label);
const values = cards.append("p").attr("class", "card-value");
values.append("span").attr("class", "num").text((d) => d.value.toFixed(d.decimals || 0));
values.append("small").text((d) => " " + d.unit);
cards.filter((d) => d.note).append("p").attr("class", "card-note").text((d) => d.note);

// count up from 0 when the cards come into view
whenVisible(document.getElementById("cards"), () => {
  cards.select(".num")
    .transition()
    .duration(1200)
    .ease(d3.easeCubicOut)
    .tween("text", function (d) {
      const count = d3.interpolateNumber(0, d.value);
      return (t) => { this.textContent = count(t).toFixed(d.decimals || 0); };
    });
});


// split text into lines of at most `max` characters
function wrapText(text, max) {
  const lines = [];
  text.split(" ").forEach((word) => {
    const last = lines[lines.length - 1];
    if (last && (last + " " + word).length <= max) lines[lines.length - 1] = last + " " + word;
    else lines.push(word);
  });
  return lines;
}

// charts are drawn at the real width of their box, so text stays the same
// size on every screen. `animate` is false when redrawing after a resize
const chartWidth = (id) => Math.max(300, document.getElementById(id).clientWidth);


// ---------- chart 1: parallel sets ----------

function drawFlows(animate) {
  const W = chartWidth("flow-chart");
  const small = W < 600;
  const questions = [
    { key: "felt", text: "did i feel pain?" },
    { key: "didSomething", text: "did i do something about it?" },
    { key: "stopped", text: "did it stop me from doing something?" },
  ];
  // each question gets a third of the width
  const maxChars = Math.max(10, Math.floor(W / 3 / 8.6) - 1);
  questions.forEach((q) => { q.lines = wrapText(q.text, Math.min(maxChars, 20)); });
  const labelLines = d3.max(questions, (q) => q.lines.length);

  const H = small ? 420 : 470, bottom = 44, gap = 18, barW = 10;
  const top = 50 + labelLines * 17;
  const side = small ? 6 : 60;

  const x = d3.scalePoint().domain(d3.range(questions.length)).range([side, W - side]);
  const h = d3.scaleLinear().domain([0, days.length]).range([0, H - top - bottom - gap]);

  // group days that gave the same three answers
  const groups = d3.groups(days, (d) => questions.map((q) => (d[q.key] ? 1 : 0)).join(""))
    .map(([key, list]) => ({ key, days: list.map((d) => d.day), size: list.length }))
    .sort((a, b) => d3.descending(a.key, b.key));

  const kind = (g) => (g.key[0] === "0" ? "none" : g.key[2] === "1" ? "stopped" : "kept going");
  const color = d3.scaleOrdinal().domain(["kept going", "stopped", "none"]).range([navy, blue, pale]);
  const describe = (g) => [
    g.key[0] === "1" ? "felt pain" : "no pain",
    g.key[1] === "1" ? "took something for it" : "didn't take anything",
    g.key[2] === "1" ? "it stopped me" : "it didn't stop me",
  ].join(" · ");

  // stack the groups on each axis: yes on top, no below
  questions.forEach((q, a) => {
    const yesTotal = d3.sum(groups, (g) => (g.key[a] === "1" ? g.size : 0));
    let yesY = top;
    let noY = top + h(yesTotal) + gap;
    groups
      .slice()
      .sort((g1, g2) => d3.descending(g1.key[a], g2.key[a]) || d3.descending(g1.key, g2.key))
      .forEach((g) => {
        g.y = g.y || [];
        if (g.key[a] === "1") { g.y[a] = yesY; yesY += h(g.size); }
        else { g.y[a] = noY; noY += h(g.size); }
      });
  });

  d3.select("#flow-chart").selectAll("*").remove();
  const svg = d3.select("#flow-chart").append("svg")
    .attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "img")
    .attr("aria-label", "parallel sets chart of how i answered three yes or no questions each day");

  // reveal from left to right
  const reveal = svg.append("clipPath").attr("id", "flow-reveal")
    .append("rect").attr("x", 0).attr("y", 0).attr("height", H).attr("width", 0);

  const area = d3.area().curve(d3.curveBumpX).x((p) => p.x).y0((p) => p.y0).y1((p) => p.y1);

  const bands = svg.append("g")
    .attr("clip-path", "url(#flow-reveal)")
    .selectAll("g")
    .data(groups)
    .join("g")
    .attr("class", "band");

  [0, 1].forEach((a) => {
    bands.append("path")
      .attr("d", (g) => area([
        { x: x(a) + barW / 2, y0: g.y[a], y1: g.y[a] + h(g.size) },
        { x: x(a + 1) - barW / 2, y0: g.y[a + 1], y1: g.y[a + 1] + h(g.size) },
      ]))
      .attr("fill", (g) => color(kind(g)))
      .attr("stroke", "white")
      .attr("stroke-width", 1.5);
  });

  addPaper(svg, bands.selectAll("path"), W, H);

  // day counts written right on the wider bands
  svg.append("g")
    .attr("clip-path", "url(#flow-reveal)")
    .selectAll("text")
    .data(groups.filter((g) => g.size >= 3))
    .join("text")
    .attr("x", x(2) - barW / 2 - 10)
    .attr("y", (g) => g.y[2] + h(g.size) / 2 + 4)
    .attr("text-anchor", "end")
    .attr("font-size", 13)
    .attr("font-weight", 700)
    .style("fill", (g) => (kind(g) === "none" ? navy : "white"))
    .style("pointer-events", "none")
    .text((g) => `${g.size} days`);

  bands
    .on("pointerenter", function () {
      bands.transition().duration(150).style("opacity", 0.3);
      d3.select(this).interrupt().style("opacity", 1);
    })
    .on("pointermove pointerdown", (event, g) => showTip(event, dayList(g.days), [[`${g.size} days`, describe(g), color(kind(g))]]))
    .on("pointerleave", () => {
      bands.transition().duration(150).style("opacity", 1);
      hideTip();
    });

  // axes, questions and yes/no counts
  questions.forEach((q, a) => {
    const yes = days.filter((d) => d[q.key]).length;
    const no = days.length - yes;
    const anchor = a === 0 ? "start" : a === 2 ? "end" : "middle";
    const lx = a === 0 ? x(a) - barW / 2 : a === 2 ? x(a) + barW / 2 : x(a);
    const g = svg.append("g").attr("font-size", 13).attr("text-anchor", anchor);

    // bottom-align the questions so their last lines sit on the same row
    g.append("text")
      .attr("y", 18 + (labelLines - q.lines.length) * 17)
      .attr("font-size", 14)
      .attr("font-weight", 700)
      .selectAll("tspan")
      .data(q.lines)
      .join("tspan")
      .attr("x", lx)
      .attr("dy", (t, i) => (i ? 17 : 0))
      .text((t) => t);

    g.append("text").attr("x", lx).attr("y", top - 12).attr("class", yes ? "" : "muted").text(`yes · ${yes}`);
    if (yes) g.append("rect").attr("x", x(a) - barW / 2).attr("y", top).attr("width", barW).attr("height", h(yes)).attr("rx", 2).attr("fill", "#111");
    const noTop = top + h(yes) + gap;
    if (no) g.append("rect").attr("x", x(a) - barW / 2).attr("y", noTop).attr("width", barW).attr("height", h(no)).attr("rx", 2).attr("fill", "#111");
    g.append("text").attr("x", lx).attr("y", noTop + h(no) + 22).attr("class", no ? "" : "muted").text(`no · ${no}`);
  });

  if (animate) {
    whenVisible(svg.node(), () => {
      reveal.transition().duration(1400).ease(d3.easeCubicInOut).attr("width", W);
    });
  } else {
    reveal.attr("width", W);
  }
}


// ---------- chart 2: pain over time ----------

function drawLines(animate) {
  const W = chartWidth("line-chart");
  const small = W < 600;
  const H = small ? 320 : 380, m = { top: 16, right: 16, bottom: 80, left: small ? 30 : 40 };
  const plotBottom = H - m.bottom;

  const x = d3.scaleLinear().domain([1, 30]).range([m.left, W - m.right]);
  const y = d3.scaleLinear().domain([0, 10]).range([plotBottom, m.top]);

  d3.select("#line-chart").selectAll("*").remove();
  const svg = d3.select("#line-chart").append("svg")
    .attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "img")
    .attr("aria-label", "line chart of emotional and physical pain each day in november");

  // light grid + axes
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${m.left},0)`)
    .call(d3.axisLeft(y).tickValues([0, 5, 10]).tickSize(-(W - m.left - m.right)).tickPadding(10))
    .call((g) => g.select(".domain").remove());
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${plotBottom})`)
    .call(d3.axisBottom(x).tickValues(small ? [1, 15, 29] : [1, 8, 15, 22, 29]).tickFormat((d) => `nov ${d}`).tickSize(0).tickPadding(12))
    .call((g) => g.select(".domain").remove());

  const line = (key) => d3.line().x((d) => x(d.day)).y((d) => y(d[key])).curve(d3.curveMonotoneX)(days);

  const paths = svg.append("g");
  const physical = paths.append("path")
    .attr("d", line("physical"))
    .attr("fill", "none")
    .attr("stroke", blue)
    .attr("stroke-width", 2.5);
  const emotional = paths.append("path")
    .attr("d", line("emotional"))
    .attr("fill", "none")
    .attr("stroke", navy)
    .attr("stroke-width", 2.5)
    .attr("stroke-dasharray", "7 6");

  // took something for it
  const rings = svg.append("g")
    .selectAll("circle")
    .data(days.filter((d) => d.didSomething))
    .join("circle")
    .attr("cx", (d) => x(d.day))
    .attr("cy", (d) => y(d.physical))
    .attr("r", 5.5)
    .attr("fill", "white")
    .attr("stroke", blue)
    .attr("stroke-width", 2.5)
    .style("opacity", 0);

  // pain stopped me, in a strip under the chart
  const stripY = plotBottom + 50;
  svg.append("text").attr("x", m.left).attr("y", stripY + 4).attr("font-size", 12).attr("class", "muted").text("stopped me");
  svg.append("g")
    .selectAll("circle")
    .data(days.filter((d) => d.stopped))
    .join("circle")
    .attr("cx", (d) => x(d.day))
    .attr("cy", stripY)
    .attr("r", 5)
    .attr("fill", navy);

  addPaper(svg, svg.selectAll("path, circle").filter(function () { return !this.closest(".axis"); }), W, H);

  // crosshair that snaps to the nearest day
  const hover = svg.append("g").style("display", "none");
  const hair = hover.append("line").attr("y1", m.top).attr("y2", plotBottom).attr("stroke", "#999").attr("stroke-width", 1);
  const dotE = hover.append("circle").attr("r", 5).attr("fill", navy).attr("stroke", "white").attr("stroke-width", 2);
  const dotP = hover.append("circle").attr("r", 5).attr("fill", blue).attr("stroke", "white").attr("stroke-width", 2);

  svg.append("rect")
    .attr("x", m.left - 10)
    .attr("y", m.top)
    .attr("width", W - m.left - m.right + 20)
    .attr("height", stripY - m.top + 12)
    .attr("fill", "transparent")
    .on("pointerenter", () => hover.style("display", null))
    .on("pointerleave", () => { hover.style("display", "none"); hideTip(); })
    .on("pointermove pointerdown", (event) => {
      const [px] = d3.pointer(event);
      const d = days[Math.max(0, Math.min(29, Math.round(x.invert(px)) - 1))];
      hair.attr("x1", x(d.day)).attr("x2", x(d.day));
      dotE.attr("cx", x(d.day)).attr("cy", y(d.emotional));
      dotP.attr("cx", x(d.day)).attr("cy", y(d.physical));
      const rows = [
        [d.emotional, "emotional pain", navy, true],
        [d.physical, "physical pain" + (d.location ? ` (${d.location})` : ""), blue],
      ];
      if (d.didSomething) rows.push(["yes", "took something for it"]);
      if (d.stopped) rows.push(["yes", "pain stopped me"]);
      showTip(event, `nov ${d.day}`, rows);
    });

  // draw the lines in when the chart scrolls into view
  if (!animate) { rings.style("opacity", 1); return; }
  whenVisible(svg.node(), () => {
    const len = physical.node().getTotalLength();
    physical
      .attr("stroke-dasharray", `${len} ${len}`)
      .attr("stroke-dashoffset", len)
      .transition().duration(1800).ease(d3.easeCubicInOut)
      .attr("stroke-dashoffset", 0)
      .on("end", () => physical.attr("stroke-dasharray", null));
    emotional.style("opacity", 0).transition().delay(300).duration(1200).style("opacity", 1);
    rings.transition().delay(1400).duration(400).style("opacity", 1);
  });
}


// ---------- chart 3: calendars ----------
// november 1, 2026 is a sunday so the days line up with s m t w t f s

function drawCalendars() {
  const heads = ["s", "m", "t", "w", "t", "f", "s"];
  const wrap = d3.select("#calendars");

  [["emotional pain", "emotional"], ["physical pain", "physical"]].forEach(([title, key]) => {
    const cal = wrap.append("div").attr("class", "cal");
    cal.append("h4").text(title);
    const grid = cal.append("div").attr("class", "cal-grid");
    grid.selectAll(".cal-head").data(heads).join("span").attr("class", "cal-head").text((h) => h);

    const cells = grid.selectAll(".day")
      .data(days)
      .join("div")
      .attr("class", "day");

    cells.filter((d) => level(d[key]))
      .append("span")
      .attr("class", (d) => `blob ${level(d[key])} paper`);
    cells.append("span").attr("class", "day-num").text((d) => d.day);

    cells
      .on("pointermove pointerdown", (event, d) => {
        showTip(event, `nov ${d.day}`, [[`${d[key]} / 10`, key + " pain" + (key === "physical" && d.location ? ` (${d.location})` : "")]]);
      })
      .on("pointerleave", hideTip);
  });

  // spots fade in one day after another
  whenVisible(wrap.node(), () => {
    wrap.selectAll(".day .blob")
      .style("opacity", 0)
      .style("transform", "scale(0.4)")
      .transition()
      .delay((d) => d.day * 35)
      .duration(500)
      .style("opacity", 1)
      .style("transform", "scale(1)");
  });
}


// ---------- the same numbers as a table ----------

function drawTable() {
  const table = d3.select("#pain-table");
  table.append("thead").append("tr")
    .selectAll("th")
    .data(["date", "emotional", "physical", "where", "felt pain", "did something", "stopped me"])
    .join("th")
    .text((t) => t);
  table.append("tbody")
    .selectAll("tr")
    .data(days)
    .join("tr")
    .selectAll("td")
    .data((d) => [`nov ${d.day}`, d.emotional, d.physical, d.location || "–", d.felt ? "yes" : "no", d.didSomething ? "yes" : "no", d.stopped ? "yes" : "no"])
    .join("td")
    .text((v) => v);
}

// ---------- body scan hover ----------
// lists every day that has a spot under the cursor
function bodyScanHover() {
  const bodies = document.querySelector(".bodies");
  const handler = (event) => {
    const under = document.elementsFromPoint(event.clientX, event.clientY)
      .filter((el) => el.matches(".bodies .blob.on"));
    const dayNums = [...new Set(under.map((el) => +el.dataset.day))].sort((a, b) => a - b);
    if (!dayNums.length) { hideTip(true); return; }
    const rows = dayNums.map((n) => {
      const d = days[n - 1];
      return [`${d.physical} / 10`, `nov ${n} · ${d.location}`];
    });
    const title = dayNums.length > 1 ? `${dayNums.length} days of pain here` : `nov ${dayNums[0]}`;
    showTip(event, title, rows);
  };
  bodies.addEventListener("pointermove", handler);
  bodies.addEventListener("pointerdown", handler);
  bodies.addEventListener("pointerleave", () => hideTip());
}

bodyScanHover();
drawFlows(true);
drawLines(true);
drawCalendars();
drawTable();

// redraw the svg charts at the new width when the window size changes
let lastWidth = window.innerWidth;
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    drawFlows(false);
    drawLines(false);
  }, 200);
});