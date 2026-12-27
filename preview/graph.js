// 3-D floating skill tree.
// Three.js camera projects the same 3-D coordinates in every browser;
// SVG keeps gradient arrowhead edges and the student route crisp at any DPR.
// Nodes are DOM buttons — hover/focus shows a tooltip; dragging a node moves it.
// The student route (chronological visits, including revisits) is a black SVG
// polyline distinct from the gradient prerequisite edges.
// Satisfies the synchronous createGraph(canvas, labels, onChoose, onBackground) API.
import { Vector3, PerspectiveCamera, Plane, Raycaster, Vector2 } from '/vendor/three.module.js';

const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

// Orange (#f97316) → Purple (#7c3aed) gradient across depth levels
const PALETTE = ['#f97316','#e96040','#d44f70','#b84b96','#9846b2','#7c3aed'];
function nodeColor(level, max) {
  return PALETTE[Math.min(PALETTE.length - 1, max > 0 ? Math.round(level / max * (PALETTE.length - 1)) : 0)];
}

function buildLevels(concepts) {
  const byId = new Map(concepts.map(c => [c.id, c])), levels = new Map();
  function visit(c, seen = new Set()) {
    if (!c || seen.has(c.id)) return 0;
    if (levels.has(c.id)) return levels.get(c.id);
    const next = new Set(seen); next.add(c.id);
    const lv = Math.max(0, ...(c.prerequisiteConceptIds || []).map(id => 1 + visit(byId.get(id), next)));
    levels.set(c.id, lv); return lv;
  }
  concepts.forEach(c => visit(c)); return levels;
}

export function createGraph(canvas, labels, onChoose, onBackground) {
  const stage = canvas.parentElement;
  // A Lorenz trajectory supplies the faint background, never semantic edges.
  const ctx=canvas.getContext('2d');
  canvas.hidden=!ctx;
  let x=1,y=1,z=1;
  const dust=Array.from({length:4600},()=>{
    const dt=.006;
    [x,y,z]=[x+dt*10*(y-x), y+dt*(x*(28-z)-y), z+dt*(x*y-8*z/3)];
    return [x,y,z];
  }).slice(600);
  function backdrop(){
    if(!ctx)return;
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const a=.45*Math.sin(phase*.32),scale=Math.min(w/48,h/53);
    ctx.fillStyle='rgba(105,76,130,.19)';
    for(let i=0;i<dust.length;i+=2){
      const [u,v,r]=dust[(i+Math.floor(phase*40))%dust.length];
      const px=w*.55+scale*(u*Math.cos(a)+v*Math.sin(a));
      const py=h*.53-scale*(r-25);
      const size=.85+.45*Math.cos(phase*2+i*.01);
      ctx.fillRect(px,py,size,size);
    }
  }

  // SVG layer: gradient prerequisite edges + black route overlay
  const svg = el('svg', { class: 'tree-links', 'aria-hidden': 'true' });
  const defs = el('defs'), wires = el('g');
  // Route: a polyline for the path, plus a <g> of step dots for revisits
  const travel = el('g', {class:'travel-arrows'});
  let transitions=[];
  svg.append(defs, wires, travel);
  stage.insertBefore(svg, labels);

  const tip = document.querySelector('#graph-tooltip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // Heading and legend
  const heading = document.createElement('div');
  heading.className = 'tree-heading';
  heading.innerHTML = '<span></span><strong></strong><small>Select a concept to read. Drag the space between nodes to rotate the map.</small>';

  const legend = document.createElement('div');
  legend.className = 'tree-legend';
  legend.innerHTML='<div class="view-switch" role="group" aria-label="Map view"><button type="button" aria-pressed="true">Concept map</button><button type="button" aria-pressed="false">Your path</button></div><span class="map-caption"></span>';
  const caption=legend.querySelector('.map-caption');
  const [conceptButton,pathButton]=legend.querySelectorAll('button');
  let pathMode=false;
  function setView(showPath){
    pathMode=showPath;
    stage.classList.toggle('path-view',showPath);
    conceptButton.setAttribute('aria-pressed',String(!showPath));
    pathButton.setAttribute('aria-pressed',String(showPath));
    wires.style.display=showPath?'none':'';
    travel.style.display=showPath?'':'none';
    caption.replaceChildren();
    if(showPath && !route.length)caption.textContent='Open a concept to start your path.';
    else {
      const ramp=document.createElement('i');ramp.className='depth-ramp';
      caption.append(showPath?'First discovery':'Starting concept',ramp,showPath?'Latest discovery':'Final concept');
    }
    render();
  }
  legend.onpointerdown=e=>e.stopPropagation();
  legend.onwheel=e=>e.stopPropagation();
  conceptButton.onclick=()=>setView(false);
  pathButton.onclick=()=>setView(true);
  stage.append(heading, legend);

  const camera = new PerspectiveCamera(40, 1, 0.1, 12000);
  const raycaster = new Raycaster();
  let nodes = [], links = [], byId = new Map(), route = [], selected = null, mode = false;
  let frame = 0, yaw = 0.24, pitch = 0.11, zoom = 1, drag = null, suppress = false, phase = 0, lastTime = 0;
  let area = { x: 0, y: 0, w: 1, h: 1 }, radius = 450;

  function hideTip() { if (tip) tip.hidden = true; }
  function showTip(title, body, x, y) {
    if (!tip) return;
    const strong = document.createElement('strong'); strong.textContent = title;
    tip.replaceChildren(strong, document.createTextNode(body));
    tip.hidden = false;
    tip.style.left = Math.max(8, Math.min(innerWidth - (tip.offsetWidth || 260) - 8, x + 16)) + 'px';
    tip.style.top  = Math.max(8, Math.min(innerHeight - (tip.offsetHeight || 60) - 8, y + 14)) + 'px';
  }

  // Map area: exclude sidebar and bottom bar; handle mobile collapse (<= 150px wide map)
  function fit() {
    canvas.width=innerWidth;canvas.height=innerHeight;
    const mobile = innerWidth <= 800;
    const left = mobile ? 20 : 274;
    const bottom = mobile ? 211 : 222;
    const topMin = mobile ? 195 : 178;
    const top = Math.max(topMin, mode ? (heading.getBoundingClientRect().bottom + 14) : 0);
    area = {
      x: left, y: top,
      w: Math.max(90, innerWidth - left - (mobile ? 16 : 32)),
      h: Math.max(100, innerHeight - top - bottom)
    };
    camera.aspect = area.w / area.h;
    camera.updateProjectionMatrix();
    const fovHalf = Math.tan(Math.PI / 9);
    const span = Math.max(190, ...nodes.map(n => Math.abs(n.base.x)));
    const tall = Math.max(110, ...nodes.map(n => Math.abs(n.base.y)));
    radius = 230 + Math.max((span + 42) / (fovHalf * camera.aspect), (tall + 24) / fovHalf);
    render();
  }

  function updateCamera() {
    const dist = radius / zoom;
    const azimuth = yaw + Math.sin(phase * .55) * .48;
    const elevation = pitch + Math.sin(phase * .37) * .15;
    camera.position.set(
      dist * Math.sin(azimuth) * Math.cos(elevation),
      dist * Math.sin(elevation),
      dist * Math.cos(azimuth) * Math.cos(elevation)
    );
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
  }

  function render() {
    backdrop();updateCamera();
    // Position DOM nodes
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const p = node.pos.clone();
      // Gentle float (skipped for reduced-motion and during drag)
      if (!motion.matches) {
        const t = phase + i * 1.7;
        p.x += Math.sin(t) * 15;
        p.y += Math.cos(t * .84) * 22;
        p.z += Math.sin(t * .71) * 24;
      }
      const depth = -p.clone().applyMatrix4(camera.matrixWorldInverse).z;
      const scale = Math.max(.62, Math.min(1.65, radius / depth));
      node.clearance = (node.isTerminal ? 14 : 11.5) * scale + 7;
      node.el.style.setProperty('--depth-scale', scale);
      node.el.style.zIndex = Math.round(10000 - depth);
      p.project(camera);
      const spread=mode&&innerWidth>800 ? Math.min(2, Math.max(1, area.w/(1.32*area.h))) : 1;
      node.x = area.x + (p.x*spread + 1) * area.w / 2;
      node.y = area.y + (1 - p.y) * area.h / 2;
      node.el.style.left = node.x + 'px';
      node.el.style.top  = node.y + 'px';
    }
    // Keep neighboring projected targets selectable as depth changes.
    if(mode){
      const mobile=innerWidth<=800;
      const gap=mobile?Math.min(90,Math.max(57,area.w/4.8)):Math.min(125,Math.max(86,area.w/9));
      for(let pass=0;pass<5;pass++){
        if(!drag && zoom===1)for(const n of nodes){
          const pad=mobile?24:45;
          n.x=Math.max(area.x+pad,Math.min(area.x+area.w-pad,n.x));
          n.y=Math.max(area.y,Math.min(area.y+area.h,n.y));
        }
        for(let i=0;i<nodes.length;i++)for(let j=0;j<i;j++){
          const a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y;
          const dist=Math.hypot(dx,dy);
          if(dist>=gap||!dist)continue;
          const offset=(gap-dist)/(2*dist);
          if(drag?.node!==a){a.x-=dx*offset;a.y-=dy*offset}
          if(drag?.node!==b){b.x+=dx*offset;b.y+=dy*offset}
        }
      }
      for(const n of nodes){
        n.el.style.left=n.x+'px';n.el.style.top=n.y+'px';
      }
    }
    // Update prerequisite edges
    for (const { from: a, to: b, path, hit, gradient, bend } of links) {
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const cx = (a.x + b.x) / 2 - (dy / len) * bend;
      const cy = (a.y + b.y) / 2 + (dx / len) * bend;
      const endLen = Math.hypot(b.x - cx, b.y - cy) || 1;
      const tx = b.x - (b.x - cx) / endLen * b.clearance;
      const ty = b.y - (b.y - cy) / endLen * b.clearance;
      const startLen = Math.hypot(cx-a.x,cy-a.y) || 1;
      const d = `M${a.x+(cx-a.x)*a.clearance/startLen} ${a.y+(cy-a.y)*a.clearance/startLen} Q${cx} ${cy} ${tx} ${ty}`;
      path.setAttribute('d', d); hit.setAttribute('d', d);
      gradient.setAttribute('x1', a.x); gradient.setAttribute('y1', a.y);
      gradient.setAttribute('x2', b.x); gradient.setAttribute('y2', b.y);
    }
    // Update route overlay — polyline + step dots (revisits shown as larger dots)
    if(!pathMode)return;
    for(const {a,b,path} of transitions){
      const length=Math.hypot(b.x-a.x,b.y-a.y);
      if(length<=a.clearance+b.clearance+8){path.setAttribute('d','');continue;}
      const dx=(b.x-a.x)/length,dy=(b.y-a.y)/length;
      const x=b.x-dx*b.clearance,y=b.y-dy*b.clearance;
      path.setAttribute('d',`M${a.x+dx*a.clearance} ${a.y+dy*a.clearance} L${x} ${y} m${-dx*7-dy*3} ${-dy*7+dx*3} L${x} ${y} l${-dx*7+dy*3} ${-dy*7-dx*3}`);
    }
  }

  let paused = false;
  function tick(time) {
    frame = 0;
    if (document.hidden) return;
    if (lastTime && !drag) phase += Math.min(50, time - lastTime) * 0.00065;
    lastTime = time;
    render();
    if (!paused && !motion.matches) frame = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frame); lastTime = 0; render();
    if (!paused && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function load(book) {
    labels.replaceChildren(); defs.replaceChildren(); wires.replaceChildren();
    travel.replaceChildren();transitions=[];
    pathMode=false;nodes = []; links = []; route = []; byId = new Map();
    yaw = 0.24; pitch = 0.11; zoom = 1;

    const levels = buildLevels(book.concepts);
    const max = Math.max(1, ...levels.values());
    const columns = new Map();
    const parents = new Set(book.concepts.flatMap(c => c.prerequisiteConceptIds || []));
    for (const c of book.concepts) {
      const l = levels.get(c.id);
      if (!columns.has(l)) columns.set(l, []);
      columns.get(l).push(c);
    }
    // Sort rows to minimize edge crossing
    const rows = new Map();
    for (let l = 0; l <= max; l++) {
      const group = columns.get(l) || [];
      const score = c => (c.prerequisiteConceptIds || []).reduce((s, id) => s + (rows.get(id) || 0), 0) / Math.max(1, (c.prerequisiteConceptIds || []).length);
      group.sort((a, b) => score(a) - score(b));
      group.forEach((c, r) => rows.set(c.id, r - (group.length - 1) / 2));
    }

    for (const c of book.concepts) {
      const level = levels.get(c.id), row = rows.get(c.id) || 0;
      // Terminal: has no children (nothing lists this concept as prerequisite after level 0)
      const isTerminal = level > 0 && !parents.has(c.id);
      const color = nodeColor(isTerminal ? max : level, max);
      // 3-D position: X = level, Y = row (spread), Z = sinusoidal stagger for depth
      const base = new Vector3(
        (level - max / 2) * 170,
        -row * 142 + Math.sin(level * 1.85 + row * .6) * 106,
        Math.cos(level * 1.73 + row * 2.1) * 178
      );
      const el2 = document.createElement('button');
      el2.type = 'button';
      el2.className = 'tree-concept orb';
      el2.setAttribute('aria-label', c.title);
      // Dot (hidden by CSS; visual sphere comes from ::before on .orb)
      const dot = document.createElement('span');
      dot.className = 'tree-concept-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.style.setProperty('--node-color', color);
      // Caption (hidden by CSS overlay; shown in tooltip on hover/focus)
      const caption = document.createElement('span');
      caption.className = 'tree-node-caption';
      caption.textContent = c.title;
      el2.append(dot, caption);
      // Set orb color CSS variable
      el2.style.setProperty('--orb', color);
      // Terminal nodes get a slightly larger orb
      if (isTerminal) el2.classList.add('is-terminal');

      const node = { id: c.id, concept: c, level, isTerminal, base, pos: base.clone(), color, el: el2, x: 0, y: 0 };
      nodes.push(node); byId.set(c.id, node);

      const info = e => { const box = el2.getBoundingClientRect(); showTip(c.title, c.body.split(/(?<=[.!?]) /)[0], e.clientX || box.right, e.clientY || box.bottom); };
      el2.onpointerenter = e => { if (!drag) info(e); };
      el2.onpointerleave = hideTip;
      el2.onfocus = e=>{if(innerWidth>800)info(e)};
      el2.onblur = hideTip;
      el2.onclick = e => { e.stopPropagation(); if (!suppress || !e.detail) onChoose(c.id); suppress = false; };
      el2.onpointerdown = e => startDrag(e, node);
      labels.append(el2);
    }

    // Build prerequisite edges
    for (const b of nodes) {
      for (const id of b.concept.prerequisiteConceptIds || []) {
        const a = byId.get(id); if (!a) continue;
        const i = links.length, gid = 'wg-' + i, mid = 'wa-' + i;
        const grad = el('linearGradient', { id: gid, gradientUnits: 'userSpaceOnUse' });
        grad.append(
          el('stop', { offset: '0%', 'stop-color': a.color }),
          el('stop', { offset: '100%', 'stop-color': b.color })
        );
        const marker = el('marker', { id: mid, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' });
        marker.append(el('path', { d: 'M1 1 L9 5 L1 9', fill: 'none', stroke: b.color, 'stroke-width': 1.6 }));
        defs.append(grad, marker);
        const path = el('path', { fill: 'none', stroke: 'url(#' + gid + ')', 'stroke-width': 2, 'marker-end': 'url(#' + mid + ')' });
        const hit = el('path', { class: 'tree-link-hit' });
        const question = book.connectors.find(e => e.sourceConceptId === a.id && e.destinationConceptId === b.id)?.question;
        hit.onpointermove = e => { if (!drag) showTip(question ? 'Connection question' : 'Prerequisite', question || a.concept.title + ' prepares you for ' + b.concept.title + '.', e.clientX, e.clientY); };
        hit.onpointerleave = hideTip;
        wires.append(path, hit);
        links.push({ from: a, to: b, path, hit, gradient: grad, bend: b.level - a.level > 1 ? 72 : -16 });
      }
    }

    heading.firstElementChild.textContent = book.concepts.length+' concepts · '+book.facts.length+' facts · '+book.connectors.length+' questions';
    heading.querySelector('strong').textContent = book.title;
    fit(); refresh();
  }

  function startDrag(e, node = null) {
    if (e.button !== 0) return;
    e.stopPropagation(); hideTip(); suppress = false;
    const plane = new Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new Vector3()), node?.pos || new Vector3());
    drag = { node, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, plane };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function worldPoint(x, y) {
    raycaster.setFromCamera(new Vector2((x - area.x) / area.w * 2 - 1, 1 - (y - area.y) / area.h * 2), camera);
    return raycaster.ray.intersectPlane(drag.plane, new Vector3());
  }

  stage.onpointerdown = e => startDrag(e);
  stage.onpointermove = e => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4) suppress = true;
    if (drag.node) {
      // Drag node in 3-D (on the plane facing the camera)
      {
        const from = worldPoint(drag.x, drag.y), to = worldPoint(e.clientX, e.clientY);
        if (from && to) drag.node.pos.add(to.sub(from));
      }
    } else {
      // Orbit drag
      {
        yaw -= (e.clientX - drag.x) * 0.006;
        pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - drag.y) * 0.005));
      }
    }
    drag.x = e.clientX; drag.y = e.clientY; render();
  };
  stage.onpointerup = () => { if (drag && !drag.node && !suppress) onBackground(); drag = null; };
  stage.onpointercancel = () => { drag = null; };
  stage.onwheel = e => {
    if (!mode) return;
    e.preventDefault();
    zoom = Math.max(0.65, Math.min(1.8, zoom * Math.exp(-e.deltaY * 0.001)));
    render();
  };

  addEventListener('resize', fit);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);

  return {
    load,

    select(id, steps) {
      selected=id;route=steps;
      const discoveries=new Map(), arrivals=[];
      route.forEach(({conceptId},i)=>{
        if(discoveries.has(conceptId))return;
        discoveries.set(conceptId,discoveries.size+1);
        if(i)arrivals.push([route[i-1].conceptId,conceptId]);
      });
      travel.replaceChildren();transitions=[];
      arrivals.forEach(([from,to],index)=>{
        const a=byId.get(from),b=byId.get(to);
        if(!a||!b)return;
        const gray=Math.round(177-121*(arrivals.length===1?1:index/(arrivals.length-1)));
        const path=el('path',{fill:'none',stroke:`rgb(${gray} ${gray} ${gray})`,'stroke-width':2});
        travel.append(path);transitions.push({a,b,path});
      });
      for(const n of nodes){
        const number=discoveries.get(n.id);
        n.el.dataset.visits=number?String(number):'';
        n.el.title=number?'Discovery '+number:'';
      }
      setView(pathMode);
      const visited = new Set(route.map(s => s.conceptId));
      nodes.forEach(n => {
        n.el.classList.toggle('visited', visited.has(n.id));
        // current = the concept currently being read (may not be visited yet on first open)
        n.el.classList.toggle('current', n.id === selected);
      });
      render();
    },

    setMode(value) {
      mode = value;
      stage.classList.toggle('tree-active', mode);
      hideTip();
      fit();
      refresh();
    },

    setPaused(value) { paused = value; refresh(); },

    resetView() {
      zoom = 1; yaw = 0.24; pitch = 0.11;
      nodes.forEach(n => n.pos.copy(n.base));
      fit();
    },

    destroy() {
      cancelAnimationFrame(frame);
      removeEventListener('resize', fit);
      motion.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
      svg.remove(); heading.remove(); legend.remove();
      labels.replaceChildren();
    }
  };
}
