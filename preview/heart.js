import { sampleBeat, stages } from "./projections/heart-cycle.js";
import { makeHeart } from "./heart-model.js";

const x = (v) => 44 + (v - 40) * 2.85,
  y = (p) => 220 - p * 1.39;
const trace = Array.from({ length: 800 }, (_, t) => {
  const { volume, pressure } = sampleBeat(t);
  return [x(volume), y(pressure)];
});
function plot() {
  const offsets = [
    [16, 4],
    [16, 4],
    [-2, -12],
    [-17, 4],
    [-17, 3],
    [-6, -13],
    [4, -13],
  ];
  return `<svg viewBox="0 0 326 264" role="img" aria-label="Left ventricular pressure against volume. Choose a phase below or drag along the loop.">
 <text x="12" y="15">LV pressure (mmHg)</text>
 ${[0, 40, 80, 120].map((p) => `<path d="M44 ${y(p)}H300" stroke="#e9e9e8"/><text text-anchor="end" x="34" y="${y(p) + 4}">${p}</text>`).join("")}
 ${[50, 80, 100, 120].map((v) => `<path d="M${x(v)} 30V220" stroke="#e9e9e8"/><text text-anchor="middle" x="${x(v)}" y="237">${v}</text>`).join("")}
 <path d="M44 30V220H300" fill="none" stroke="#9a9a99"/>
 <text x="110" y="258">LV volume (mL)</text>
 <path d="M${trace.join(" L")}Z" stroke="#1c1c1c" stroke-width="2" fill="#0000000a"/>
 <path class="guides" stroke="#6a6a6a" stroke-dasharray="3 3" fill="none"/>
 ${stages.map(([ms, l], i) => `<g class="landmark" transform="translate(${trace[ms]})"><circle r="3.5" fill="#fff" stroke="#1c1c1c" stroke-width="1.4"/><text text-anchor="middle" x="${offsets[i][0]}" y="${offsets[i][1]}" font-weight="700">${l}</text></g>`).join("")}
 <g class="pv-dot"><circle r="11" fill="#0000001c"/><circle r="5.5" fill="#1c1c1c" stroke="white" stroke-width="1.5"/></g></svg>`;
}
export function mountHeart(host) {
  const controller = new AbortController(),
    signal = controller.signal;
  const panel = document.createElement("section");
  panel.className = "heart-study";
  panel.innerHTML = `<header><strong>The cardiac cycle<span class="current-phase"></span></strong><button class="expand">Expand ↗</button></header>
 <div class="pair"><section class="viewer">
 <div class="layers">${["Surface", "Chambers", "Valves", "X-ray"].map((s, i) => `<button aria-pressed="${i === 0}">${s}</button>`).join("")}</div>
 <canvas tabindex="0" aria-label="Heart atlas. Drag or use arrow keys to rotate. Tap a structure to identify it."></canvas>
 <div class="section-tools" hidden>
 <div class="cut-row"><select aria-label="Section orientation"><option>Long axis</option><option>Short axis</option><option>Frontal</option></select><label><input type="checkbox" checked> Slice</label></div>
 <label class="cut-row">Depth <input aria-label="Slice depth" type="range" min="-48" max="48" value="0"></label>
 <div class="cut-row key"><span>Left ventricle</span><span>Right ventricle</span></div>
 </div>
 <div class="model-tools"><span role="status">Loading anatomy…</span><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button>Reset</button></div></section>
 <section class="loop"><div class="readings"><div>LV volume<strong></strong></div><div>LV pressure<strong></strong></div></div>${plot()}<div class="hint">Drag along the loop to inspect a moment</div></section></div>
 <div class="transport"><button class="play">Play</button><output class="elapsed"></output><input aria-label="Cardiac cycle time" type="range" min="0" max="799" value="80"><select aria-label="Playback speed"><option value=".125">⅛ speed</option><option selected value=".25">¼ speed</option><option value=".5">½ speed</option><option value="1">75 bpm</option></select></div>
 <div class="milestones">${stages.map(([_, letter, title]) => `<button title="${title}" aria-label="${letter} · ${title}"><span>${letter}</span><em>${title}</em></button>`).join("")}</div>
 <div class="explain"><div><b></b><div class="valves"></div></div><div class="mechanism"></div></div>
 <details><summary>Interpret the beat &amp; inspect sources</summary>
 <p>At 75 beats/min, a cycle lasts 800 ms. Read the width from 120 to 50 mL. SV = 70 mL, EF ≈ 58%, CO = 5.25 L/min. The enclosed area represents stroke work.</p>
 <p>Why does volume keep falling after C? Look at the aortic valve before D. Peak ventricular pressure and the end of forward flow occur at different times.</p>
 <p>Drag or use arrow keys to rotate. Select a surface to identify it. Chambers shows ventricular blood volumes and atrial walls. Valves isolates the leaflets and papillary muscles from above.</p>
 <p>X-ray is a translucent teaching view. Keep Slice on and drag to change the cut through the moving heart. The presets approximate anatomical axes. The colors track each ventricular cavity. Compare A and D at the same depth. Can one section alone tell you the total volume?</p>
 <p>Atlas geometry with illustrative deformation and timing. The displayed volumes come from the teaching loop, not measured mesh volumes. Only left-sided valve timing is modeled. The right side provides anatomical context.</p>
 <a href="https://cvphysiology.com/cardiac-function/cf024" target="_blank" rel="noreferrer">Pressure–volume physiology ↗</a></details>
 <small>BodyParts3D, © The Database Center for Life Science · <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noreferrer">CC BY 4.0</a> · adapted geometry, illustrative motion · faculty review pending</small>`;
  host.append(panel);
  const q = (s) => panel.querySelector(s),
    all = (s) => Array.from(panel.querySelectorAll(s));
  const range = q(".transport input"),
    play = q(".play"),
    speed = q(".transport select"),
    steps = all(".milestones button"),
    layers = all(".layers button"),
    readings = all(".readings strong"),
    tools = all(".model-tools button");
  const dialog = document.createElement("dialog");
  dialog.className = "heart-dialog";
  dialog.setAttribute("aria-label", "Explore cardiac mechanics");
  document.body.append(dialog);
  let frame = 0,
    time = 80,
    model,
    layer = 0,
    lastStage = -1;
  const guides = q(".guides"),
    marker = q(".pv-dot"),
    curve = q(".loop svg"),
    clock = q(".elapsed"),
    landmarks = all(".landmark");
  function seek(event) {
    const m = curve.getScreenCTM();
    if (!m) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      m.inverse(),
    );
    let best = Infinity,
      index = 0;
    trace.forEach(([u, v], ms) => {
      const d = (point.x - u) ** 2 + (point.y - v) ** 2;
      if (d < best) {
        best = d;
        index = ms;
      }
    });
    stop();
    time = index;
    draw();
  }
  curve.onpointerdown = (e) => {
    if (e.button === 0) {
      curve.setPointerCapture(e.pointerId);
      seek(e);
    }
  };
  curve.onpointermove = (e) => {
    if (curve.hasPointerCapture(e.pointerId)) seek(e);
  };
  function draw() {
    const beat = sampleBeat(time),
      { volume, pressure, i } = beat;
    range.value = Math.round(time);
    clock.textContent = Math.floor(time) + " ms";
    marker.setAttribute("transform", `translate(${x(volume)} ${y(pressure)})`);
    guides.setAttribute("d", `M44 ${y(pressure)}H${x(volume)}V220`);
    readings[0].textContent = Math.round(volume) + " mL";
    readings[1].textContent = Math.round(pressure) + " mmHg";
    if (lastStage !== i) {
      lastStage = i;
      landmarks.forEach((g, j) => g.classList.toggle("active", j === i));
      const [, letter, title, , why] = stages[i];
      steps.forEach((s, j) => s.setAttribute("aria-pressed", String(i === j)));
      q(".current-phase").textContent = letter + " · " + title;
      q(".explain b").textContent = letter + " · " + title;
      q(".valves").textContent =
        "Mitral " +
        (beat.mitral ? "open" : "closed") +
        "   /   Aortic " +
        (beat.aortic ? "open" : "closed");
      q(".mechanism").textContent = why;
    }
    range.setAttribute(
      "aria-valuetext",
      stages[i][2] +
        ", " +
        Math.round(volume) +
        " mL, " +
        Math.round(pressure) +
        " mmHg",
    );
    model?.update(beat);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = "Play";
  }
  function start() {
    let previous = performance.now();
    function tick(now) {
      time = (time + Math.max(0, now - previous) * Number(speed.value)) % 800;
      previous = now;
      draw();
      frame = requestAnimationFrame(tick);
    }
    play.textContent = "Pause";
    frame = requestAnimationFrame(tick);
  }
  play.onclick = () => (frame ? stop() : start());
  range.oninput = () => {
    stop();
    time = +range.value;
    draw();
  };
  steps.forEach(
    (s, i) =>
      (s.onclick = () => {
        stop();
        time = stages[i][0];
        draw();
      }),
  );
  const controls = q(".section-tools"),
    depth = q(".section-tools input[type=range]"),
    cut = q(".section-tools input[type=checkbox]"),
    orientation = q(".section-tools select");
  function syncSlice() {
    depth.disabled = !cut.checked;
    model?.slice(orientation.selectedIndex, +depth.value, cut.checked);
  }
  function resetView() {
    controls.hidden = layer !== 3;
    q(".viewer").classList.toggle("xray", layer === 3);
    orientation.selectedIndex = 0;
    cut.checked = true;
    depth.value = 0;
    depth.disabled = false;
    model?.view(layer);
  }
  depth.oninput = cut.onchange = syncSlice;
  orientation.onchange = () => {
    depth.value = 0;
    syncSlice();
  };
  layers.forEach(
    (s, i) =>
      (s.onclick = () => {
        layer = i;
        layers.forEach((b, j) =>
          b.setAttribute("aria-pressed", String(i === j)),
        );
        resetView();
      }),
  );
  tools[0].onclick = () => model?.scale(0.85);
  tools[1].onclick = () => model?.scale(1 / 0.85);
  tools[2].onclick = resetView;
  function expand() {
    dialog.append(panel);
    dialog.showModal();
    q(".expand").textContent = "Close ×";
  }
  q(".expand").onclick = () => (dialog.open ? dialog.close() : expand());
  dialog.onclose = () => {
    stop();
    host.append(panel);
    q(".expand").textContent = "Expand ↗";
    q(".expand").focus({ preventScroll: true });
  };
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) stop();
    },
    { signal },
  );
  window.addEventListener("pagehide", stop, { signal });
  if (location.hash === "#xray") {
    layers[3].click();
    expand();
  }
  draw();
  makeHeart(
    q("canvas"),
    (text) =>
      (q("[role=status]").textContent =
        text === "Select a structure"
          ? "Drag to rotate · tap to identify"
          : text),
    signal,
  )
    .then((result) => {
      if (signal.aborted) return;
      model = result;
      model.view(layer);
      if (layer === 3) syncSlice();
      draw();
    })
    .catch(() => {
      q("[role=status]").textContent =
        "3D unavailable. Check WebGL 2 or reload.";
    });
  return () => {
    stop();
    controller.abort();
    dialog.onclose = null;
    dialog.remove();
  };
}
