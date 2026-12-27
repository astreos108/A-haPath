import { baseline, cases, phases, refs } from "./domain/cardio.js";
import {
  initial,
  startCase,
  record,
  revise,
  approveVersion,
} from "./workflows/cardio.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  key = "aha:cardio:1";
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
let state = JSON.parse(localStorage.getItem(key) || "null") || initial(),
  run = startCase(),
  frame,
  reason = "",
  feedback = "",
  files = [];
function save(next) {
  localStorage.setItem(key, JSON.stringify(next));
  state = next;
}
// Baseline and comparison differ by weight and dash, never by hue.
const baselineInk = "#a3a3a3",
  caseInk = "#1c1c1c";
const line = (d, color = "#e9e9e8", width = 1, dash = "", id = "") =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" fill="none" ${id ? 'id="' + id + '"' : ""}/>`;
const label = (x, y, t, anchor = "middle") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="#555" font-size="16">${t}</text>`;
function graph(title, xname, yname, xs, ys, paths) {
  return `<svg class="chart" viewBox="0 0 520 350" role="img" aria-label="${title}">${label(13, 22, yname, "start")}${xs.map((v, i) => label(55 + (i * 440) / (xs.length - 1), 313, v)).join("")}${ys
    .map((v, i) => {
      let y = 290 - (240 * i) / (ys.length - 1);
      return line("M55 " + y + "H495") + label(44, y + 5, v, "end");
    })
    .join(
      "",
    )}${line("M55 40V290H500", "#8e8e8e", 2)}${label(275, 343, xname)}${paths}</svg>`;
}
const x = (v) => 55 + v * 2.75,
  y = (p) => 290 - p * 1.5;
function segments({ edv, esv, open, end, fill }) {
  const l = x(esv),
    r = x(edv);
  return [
    `M${l} 284 Q${r - 30} 284 ${r} ${y(fill)}`,
    `M${r} ${y(fill)} V${y(open)}`,
    `M${r} ${y(open)} C${r - 15} ${y(end + 30)} ${l + 50} ${y(end + 32)} ${l} ${y(end)}`,
    `M${l} ${y(end)}V284`,
  ];
}
function plot(c, show) {
  let paths = segments(baseline)
    .map((s, i) => line(s, baselineInk, 4, "", "phase" + i))
    .join("");
  if (show) {
    if (c === cases[2])
      for (const [v, color] of [
        [50, baselineInk],
        [35, caseInk],
      ])
        paths += line(`M55 290L${x(v * 1.6)} 50`, color, 2, "3 5");
    paths += segments(c)
      .map((s) => line(s, caseInk, 4, "10 6"))
      .join("");
  }
  return (
    `<div class="row spread legend"><span class="base">━━ Baseline</span><span class="changed">${show ? "┅┅ " + c.label : "Predict to compare"}</span></div>` +
    graph(
      "Counterclockwise LV loop. Baseline fills from 50 to 120 mL and ejects 70 mL.",
      "LV volume (mL)",
      "LV pressure (mmHg)",
      [0, 40, 80, 120, 160],
      [0, 40, 80, 120, 160],
      paths +
        label(x(50) - 9, 212, "ESV", "end") +
        label(x(120) + 10, 212, "EDV", "start") +
        label(287, 235, "SV  ↔") +
        '<circle id="dot" r="8" fill="#1c1c1c" stroke="white" stroke-width="2" cx="192.5" cy="284"/>',
    )
  );
}
function metrics(c) {
  let sv = c.edv - c.esv;
  return [
    c.edv,
    c.esv,
    sv,
    Math.round((100 * sv) / c.edv),
    ((75 * sv) / 1000).toFixed(2),
    c.fill,
    c.end,
  ];
}
function table(c, show) {
  return `<table><tr><th>Measure</th><th>Base</th>${show ? "<th>Case</th>" : ""}</tr>${["EDV (mL)", "ESV (mL)", "SV (mL/beat)", "EF (%)", "CO (L/min)", "Filling (mmHg)", "End systole (mmHg)"].map((t, i) => `<tr><td>${t}</td><td>${metrics(baseline)[i]}</td>${show ? "<td>" + metrics(c)[i] + "</td>" : ""}</tr>`).join("")}</table><p>Width gives stroke volume (SV = EDV − ESV). Area gives stroke work. Ejection fraction (EF) = SV / EDV. Cardiac output (CO) = HR × SV at 75 beats/min, divided by 1,000 to convert mL/min to L/min.</p>`;
}
function scrub() {
  let n = Number($("#time").value),
    i = Math.min(3, Math.floor(n / 100)),
    path = $("#phase" + i),
    p = path.getPointAtLength(path.getTotalLength() * (n / 100 - i));
  $("#dot").setAttribute("cx", p.x);
  $("#dot").setAttribute("cy", p.y);
  $("#phase").textContent = phases[i];
  $("#time").setAttribute("aria-valuetext", phases[i]);
}
function stop() {
  cancelAnimationFrame(frame);
  if ($("#play")) $("#play").textContent = "Play beat";
}
function animate() {
  const slider = $("#time");
  slider.oninput = () => {
    stop();
    scrub();
  };
  $("#play").onclick = () => {
    if ($("#play").textContent === "Pause") return stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      slider.value = (+slider.value + 100) % 400;
      scrub();
      return;
    }
    $("#play").textContent = "Pause";
    if (+slider.value === 400) slider.value = 0;
    let start = performance.now() - slider.value * 15;
    function tick(t) {
      slider.value = (t - start) / 15;
      scrub();
      if (+slider.value < 400) frame = requestAnimationFrame(tick);
      else stop();
    }
    frame = requestAnimationFrame(tick);
  };
  scrub();
}
const sources = (ids) =>
  ids
    .map(
      (i) =>
        `<a href="${refs[i]}" target="_blank" rel="noreferrer">${["PV loops", "Compliance", "Stroke work", "Function curves", "JVP"][i]} ↗</a>`,
    )
    .join("");
function rail(route) {
  return `<aside class="rail"><small>Chapters</small>${["lesson", "return", "transfer"].map((v, i) => `<a class="${v === route ? "active" : ""}" href="#${v}">0${i + 1}　${esc(state.book.concepts[i]?.title || "Fresh case")}</a>`).join("")}<hr><small>Concept maps</small><a href="/library.html">Biology ↗</a><a href="/library.html?book=math-foundations-v1">Mathematics ↗</a></aside>`;
}
function choose(i) {
  run = startCase(i);
  reason = feedback = "";
  render();
}
function lesson(route) {
  let c = cases[run.caseId],
    show = run.revealed || route === "transfer";
  main.innerHTML += `<div class="grid">${rail(route)}<section class="panel">
${
  route === "lesson"
    ? `<div class="row">${cases
        .slice(0, 4)
        .map(
          (v, i) =>
            `<button data-case="${i}" aria-pressed="${c === v}">${v.label}</button>`,
        )
        .join("")}</div>`
    : "<small>Unfamiliar beat · read both edges</small>"
}
<hr>${plot(c, true)}
<div class="row spread"><button id="play">Play beat</button><b id="phase"></b></div><input type="range" min="0" max="400" value="0" aria-label="Scrub baseline beat" id="time">
<div class="row spread muted">Illustrative first beat · no compensation<button id="reset">Reset</button><a href="#question" id="jump">Question ↑</a></div>
<details ${show ? "open" : ""}><summary>Volumes, pressures & equations</summary>${table(c, show)}</details>${sources([0, 1, 2])}</section>
<section id="question" tabindex="-1" class="panel"><small>${run.revealed ? "Try again" : "Predict"} · ${c.label}</small><h2>${c.question}</h2>
<p class="muted">${["Hold EDV and contractility fixed.", "Hold afterload and contractility fixed.", "Hold EDV and afterload fixed.", "Hold both end volumes fixed.", "Compare volumes without assuming a cause."][run.caseId]}</p>
<form id="answer"><label>What makes you think so?<textarea maxlength="800" placeholder="I think …">${esc(reason)}</textarea></label><div class="row">${["Less", "Same", "More"].map((a) => `<button class="primary" type="submit" value="${a}">${a}</button>`).join("")}</div></form>
<div class="row"><button id="hint">Hint</button>${run.revealed ? "" : '<button id="skip">Skip to explore</button>'}</div>
<div role="status">${run.hint ? "<p>" + c.hint + "</p>" : ""}${feedback ? '<div class="callout">' + esc(feedback) + "</div>" : ""}</div>
${run.revealed ? `<h3>Trace the change</h3><div class="row">${["Valves", "Volumes"].map((t) => `<button data-route="${t}" aria-pressed="${t === run.route}">${t}</button>`).join("")}</div><p>${run.route === "Valves" ? "Filling begins when LV pressure falls below atrial pressure. Reversal shuts the mitral valve. LV pressure must exceed aortic pressure to open the outlet. Flow reversal closes it. " + esc(state.book.concepts[0].body) : `Read end-diastolic volume on the right and end-systolic volume on the left. ${c.edv} − ${c.esv} = ${c.edv - c.esv} mL per beat. Vertical lines mean pressure changed at fixed volume.`}</p><p>${c.mechanism}</p><a class="primary" href="#${route === "transfer" ? "studio" : "transfer"}">${route === "transfer" ? "Inspect evidence" : "Try a fresh graph"} →</a><hr><a href="#return">${esc(state.book.connectors[0].question)} →</a>` : ""}
</section></div>`;
  animate();
  $("#jump").onclick = (e) => {
    e.preventDefault();
    $("#question").focus();
  };
  document
    .querySelectorAll("[data-case]")
    .forEach((b) => (b.onclick = () => choose(+b.dataset.case)));
  $("#reset").onclick = () => choose(run.caseId);
  $("textarea").oninput = (e) => (reason = e.target.value);
  function update() {
    render();
    $("#question").focus({ preventScroll: true });
  }
  $("#hint").onclick = () => {
    run.hint = true;
    update();
  };
  if ($("#skip"))
    $("#skip").onclick = () => {
      run.revealed = true;
      update();
    };
  document.querySelectorAll("[data-route]").forEach(
    (b) =>
      (b.onclick = () => {
        run.route = b.dataset.route;
        update();
      }),
  );
  $("#answer").onsubmit = (e) => {
    e.preventDefault();
    const answer = e.submitter.value;
    save(record(state, { ...run, reason, question: c.question, answer }));
    feedback =
      answer === c.correct
        ? answer + " is right. Can you explain why?"
        : answer +
          " was your prediction. " +
          c.hint +
          " " +
          (run.caseId === 0
            ? "Stronger contraction would leave less behind. Higher opposing pressure leaves more."
            : c.mechanism);
    run.revealed = true;
    update();
  };
}
function companion() {
  const wave =
    "M55 210 Q92 210 110 110 Q130 210 165 155 Q210 260 260 225 Q335 194 370 125 Q400 248 440 210 H495";
  const trace = (j) =>
    graph(
      j ? "Relative neck pulse" : "Right atrial pressure",
      "Time (s)",
      j ? "JVP · relative displacement" : "Right atrial pressure (mmHg)",
      [0, 0.2, 0.4, 0.6, 0.8],
      j ? ["Low", "", "High"] : [0, 4, 8],
      line(wave, j ? caseInk : baselineInk, 4, j ? "9 5" : "") +
        ["a", "c", "x", "v", "y"]
          .map((t, i) =>
            label([110, 165, 240, 370, 420][i], [95, 140, 255, 110, 240][i], t),
          )
          .join(""),
    );
  main.innerHTML += `<div class="grid">${rail("return")}<section class="panel"><h2>Where do the flows agree?</h2><div class="legend"><span class="base">━━ Cardiac output</span>　<span class="changed">┅┅ Venous return</span></div>${graph("Flows meet at 2 mmHg and 5 L/min", "Right atrial pressure (mmHg)", "Flow (L/min)", [0, 2, 4, 6, 8], [0, 2, 4, 6, 8], line("M55 230 Q110 170 165 140 T495 75".replace("T495 75", "Q280 76 495 75"), baselineInk, 4) + line("M55 90L495 290", caseInk, 4, "10 5") + '<circle cx="165" cy="140" r="7"/>' + label(200, 110, "2 mmHg · 5 L/min"))}
<p>With upstream pressure and resistance fixed, higher right atrial pressure reduces the gradient driving return. At fixed heart rate and contractility, greater filling can raise output. The intersection sets steady flow and pressure together.</p>
<h3>One right-heart cycle</h3>${trace(false)}${trace(true)}<p>These schematic traces share timing. Atrial contraction makes <b>a</b>. Early ventricular contraction can bulge the closed tricuspid valve (<b>c</b>). Atrial relaxation and downward valve motion contribute to <b>x</b>. Filling against the closed valve builds <b>v</b>. Opening allows rapid emptying (<b>y</b>).</p>${sources([3, 4])}</section><section class="panel"><small>Connect the chapters</small><h2>${esc(state.book.connectors[0].question)}</h2><p>${esc(state.book.concepts[1].body)} At 70 mL per beat, 60 and 90 beats/min give 4.2 and 6.3 L/min.</p><p>A single LV loop cannot reveal right atrial pressure or jugular timing. Venous column height estimates mean pressure. Surface contours can blur waves or include a carotid impulse.</p><a href="#lesson">${esc(state.book.connectors[1].question)} →</a></section></div>`;
}
function download(data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = "cardio.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function intake(file) {
  const el = document.createElement("article");
  files.push(el);
  $("#files").append(el);
  async function read() {
    const ctrl = new AbortController(),
      kind = file.name.split(".").pop().toLowerCase();
    el.innerHTML =
      "<h3>" +
      esc(file.name) +
      "</h3><button>Remove</button> <button>Cancel</button><p>Processing</p>";
    el.firstElementChild.nextSibling.onclick = () => {
      if (confirm("Delete this source from memory?")) {
        ctrl.abort();
        files = files.filter((x) => x !== el);
        el.remove();
      }
    };
    const action = el.querySelectorAll("button")[1],
      info = el.querySelector("p");
    action.onclick = () => ctrl.abort();
    try {
      if (file.size > 12000000 || !["pdf", "pptx"].includes(kind))
        throw Error();
      const res = await fetch("/local-coverage?kind=" + kind, {
        method: "POST",
        headers: { "X-Aha-Local": "1" },
        body: file,
        signal: ctrl.signal,
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      info.textContent = data.pages.length + " pages · SHA256 " + data.digest;
      action.textContent = "Export coverage";
      action.onclick = () =>
        download({
          name: file.name,
          digest: data.digest,
          pages: data.pages.map(({ image, ...p }) => p),
        });
      for (const p of data.pages) {
        const d = document.createElement("details");
        d.innerHTML =
          "<summary>Page " +
          p.page +
          " · " +
          p.status +
          " · " +
          p.visual +
          "</summary>" +
          (p.image
            ? '<img alt="PDF page" src="data:image/jpeg;base64,' +
              p.image +
              '">'
            : "") +
          "<p>" +
          esc(p.text) +
          "</p><label>Topic, paraphrase and unresolved details<textarea></textarea></label>";
        d.querySelector("textarea").oninput = (e) => (p.note = e.target.value);
        el.append(d);
      }
    } catch {
      info.textContent = ctrl.signal.aborted
        ? "Cancelled"
        : kind === "ppt"
          ? "Convert PPT to PPTX"
          : "Failed · check file and limits";
      action.textContent = "Retry";
      action.onclick = read;
    }
  }
  read();
}
function studio() {
  const b = state.book;
  main.innerHTML += `<div class="studio"><section class="panel"><small>This browser only · demo</small><h2>What changed between attempts?</h2>
${state.attempts.map((a, i) => `<small>v${a.version} · ${cases[a.caseId].label} · ${a.revealed ? "After explanation" : state.attempts.slice(0, i).some((p) => p.version === a.version && p.caseId === a.caseId) ? "Retry" : "First prediction"} · ${a.hint ? "Hint used" : "No hint"}</small><p>${esc(a.question)} <b>${a.answer}</b></p><blockquote>${esc(a.reason || "No rationale recorded")}</blockquote>`).join("<hr>") || "No attempts yet."}
<p>Insufficient evidence for mastery. Check for confusion between pressure and volume.</p><button id="export">Export evidence & chapter</button>
<hr><h3>Sources & coverage</h3><p>AI synthesis unavailable. Page notes stay in memory until refresh. Check figures against originals. Export slides to PDF for visual review.</p>
${main.hasAttribute("data-local") && location.hostname === "127.0.0.1" ? '<label id="drop">Drop PDF or PPTX · local only · 12 MB and 60 pages each<input type="file" multiple accept=".pdf,.pptx,.ppt"></label>' : "Use npm run preview at 127.0.0.1 for local intake."}<div id="files"></div></section>
<section class="panel"><small>Version ${state.version}</small><h2>Review the explanation</h2>
<form id="edit">${b.concepts.map((c, i) => `<label>Chapter ${i + 1}<input required name="title${i}" value="${esc(c.title)}"></label>`).join("")}
<label><input type="checkbox" name="prereq" ${b.concepts[1].prerequisiteConceptIds.length ? "checked" : ""}> Require chapter 1 before chapter 2</label>
<label>Optional curiosity question<textarea required name="branch">${esc(b.connectors[0].question)}</textarea></label>
<label>Valve route explanation<textarea name="body" required>${esc(b.concepts[0].body)}</textarea></label>
<button type="button" id="contrast">Insert pressure contrast</button> <button class="primary">Save & try lesson →</button></form>
<hr><h3>Afterload · first beat</h3>${plot(cases[0], true)}${cases[0].mechanism}<p>${b.facts.map((f) => f.statement).join(" ")}</p>${sources([0, 1, 2, 3, 4])}
<p>Local demo only. No publishing or identity verification.</p>
${state.approvedAt ? "Approved locally " + state.approvedAt : '<button id="approve">Approve saved version locally</button>'}</section></div>`;
  $("#export").onclick = () => download(state);
  $("#contrast").onclick = () =>
    ($("#edit").elements.body.value =
      "Watch the right edge rise before the aortic valve opens. Pressure increases, yet the ventricle still holds 120 mL in this afterload example.");
  $("#edit").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    try {
      save(
        revise(
          state,
          [f.title0.value, f.title1.value],
          f.body.value,
          f.branch.value,
          f.prereq.checked,
        ),
      );
      location.hash = "lesson";
    } catch (err) {
      alert(err.message);
    }
  };
  if ($("#approve"))
    $("#approve").onclick = () => {
      if (
        confirm(
          "As instructor, approve the saved reference version after review? Unsaved edits and uploads are excluded.",
        )
      ) {
        save(approveVersion(state, true));
        render();
      }
    };
  $("#files").append(...files);
  if ($("#drop")) {
    $("#drop input").onchange = (e) =>
      Array.from(e.target.files).forEach(intake);
    $("#drop").ondragover = (e) => e.preventDefault();
    $("#drop").ondrop = (e) => {
      e.preventDefault();
      Array.from(e.dataTransfer.files).forEach(intake);
    };
  }
}
function render() {
  stop();
  const route = ["studio", "transfer", "return"].includes(
    location.hash.slice(1),
  )
    ? location.hash.slice(1)
    : "lesson";
  main.innerHTML = `<small>Cardiovascular physiology　/　${state.reviewStatus === "pending" ? "Pending faculty review" : "Approved locally"} · v${state.version}</small><h1>${route === "studio" ? "Professor Studio" : route === "transfer" ? "Read a new loop" : esc(state.book.concepts[route === "return" ? 1 : 0].title)}</h1>`;
  if (route === "studio") studio();
  else if (route === "return") companion();
  else lesson(route);
}
window.onhashchange = () => {
  choose(location.hash === "#transfer" ? 4 : 0);
  scrollTo(0, 0);
};
window.onpagehide = stop;
choose(location.hash === "#transfer" ? 4 : 0);
