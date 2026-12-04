// A two-dimensional prerequisite map. Questions may form cycles; prerequisites may not.
export function createGraph(canvas, labels, onChoose, onBackground) {
  const stage = canvas.parentElement;
  canvas.hidden = true;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('tree-links');
  svg.setAttribute('aria-hidden', 'true');
  stage.insertBefore(svg, labels);
  const tooltip = document.querySelector('#graph-tooltip');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let book, nodes = [], links = [], selected, route = [], mode = false;
  let paused = reduced.matches, offset = {x: 0, y: 0}, scale = 1, pointer = null, moved = false;
  const palette = ['#5d6f82', '#47849a', '#5476ac', '#7765a7', '#9a6499', '#9b7265'];
  const title = document.createElement('div');
  title.className = 'tree-heading';
  title.innerHTML = '<span>YOUR LEARNING PATH</span><strong>Ideas build on ideas.</strong><small>Follow a question or open a concept to explore.</small>';
  stage.append(title);
  const legend = document.createElement('div');
  legend.className = 'tree-legend';
  legend.innerHTML = '<span><i class="legend-dot is-current"></i> Current</span><span><i class="legend-dot is-visited"></i> Explored</span><span><i class="legend-dot"></i> To explore</span>';
  stage.append(legend);
  function depthMap(concepts) {
    const byId = new Map(concepts.map(c => [c.id, c])), depths = new Map();
    function visit(id, seen = new Set()) {
      if (depths.has(id)) return depths.get(id);
      if (seen.has(id)) return 0;
      const next = new Set(seen); next.add(id);
      const value = Math.max(0, ...(byId.get(id)?.prerequisiteConceptIds || []).map(parent => visit(parent, next) + 1));
      depths.set(id, value); return value;
    }
    concepts.forEach(c => visit(c.id)); return depths;
  }
  function hideTip() { tooltip.hidden = true; }
  function showTip(heading, detail, x, y) {
    tooltip.replaceChildren();
    const strong = document.createElement('strong'); strong.textContent = heading;
    tooltip.append(strong, document.createTextNode(detail));
    tooltip.hidden = false;
    tooltip.style.left = Math.max(8, Math.min(innerWidth - 275, x + 18)) + 'px';
    tooltip.style.top = Math.max(8, Math.min(innerHeight - tooltip.offsetHeight - 15, y + 18)) + 'px';
  }
  function layout() {
    if (!book) return;
    const width = innerWidth, height = innerHeight;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const left = mode ? (width > 800 ? 300 : 180) : 40;
    const right = 60;
    const usable = Math.max(380, width - left - right);
    const depths = depthMap(book.concepts), max = Math.max(...depths.values(), 0);
    const columns = new Map();
    for (const c of book.concepts) {
      const level = depths.get(c.id);
      columns.set(level, [...(columns.get(level) || []), c.id]);
    }
    for (const node of nodes) {
      const group = columns.get(node.level), row = group.indexOf(node.id);
      node.x = width <= 800 ? left + 70 + node.level * 175 : left + 75 + (max ? node.level / max : .5) * Math.max(100, usable - 180);
      node.y = 240 + (row + 1) / (group.length + 1) * Math.max(220, height - 380);
      if (node.manual) { node.x += node.manual.x; node.y += node.manual.y; }
    }
    draw();
  }
  function position(node) { return {x: node.x * scale + offset.x, y: node.y * scale + offset.y}; }
  function draw() {
    if (!book) return;
    svg.replaceChildren();
    for (const link of links) {
      const a = position(link.from), b = position(link.to);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const bend = Math.max(35, Math.abs(b.x - a.x) * .4);
      path.setAttribute('d', `M ${a.x} ${a.y} C ${a.x + bend} ${a.y}, ${b.x - bend} ${b.y}, ${b.x} ${b.y}`);
      path.classList.add('tree-link');
      if (route.some(step => step.viaConnectorId === link.connector?.id)) path.classList.add('is-followed');
      path.style.setProperty('--branch-color', palette[Math.min(link.to.level, palette.length - 1)]);
      svg.append(path);
      const hit = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      hit.setAttribute('d', path.getAttribute('d'));
      hit.classList.add('tree-link-hit');
      hit.addEventListener('pointermove', e => showTip('Question on this path', link.connector?.question || `What must you understand about ${link.from.concept.title} to reach ${link.to.concept.title}?`, e.clientX, e.clientY));
      hit.addEventListener('pointerleave', hideTip);
      if (link.connector) hit.addEventListener('click', e => { e.stopPropagation(); onChoose(link.to.id); });
      svg.append(hit);
      const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      arrow.setAttribute('d', `M ${b.x - 15} ${b.y - 5} L ${b.x - 6} ${b.y} L ${b.x - 15} ${b.y + 5}`);
      arrow.classList.add('tree-arrow');
      arrow.style.stroke = palette[Math.min(link.to.level, palette.length - 1)];
      svg.append(arrow);
    }
    for (const node of nodes) {
      const p = position(node);
      node.el.style.left = `${p.x}px`;
      node.el.style.top = `${p.y}px`;
      node.el.style.setProperty('--node-color', palette[Math.min(node.level, palette.length - 1)]);
    }
  }
  function sync() {
    const visited = new Set(route.map(s => s.conceptId));
    for (const node of nodes) {
      node.el.classList.toggle('current', node.id === selected);
      node.el.classList.toggle('visited', visited.has(node.id));
    }
    draw();
  }
  function load(next) {
    book = next; labels.replaceChildren(); nodes = []; links = []; offset = {x: 0, y: 0}; scale = 1;
    const depths = depthMap(book.concepts);
    for (const concept of book.concepts) {
      const el = document.createElement('button'); el.type = 'button'; el.className = 'tree-concept';
      const dot = document.createElement('span'); dot.className = 'tree-concept-dot'; dot.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span'); text.className = 'tree-concept-title'; text.textContent = concept.title;
      el.append(dot, text); el.setAttribute('aria-label', concept.title);
      const node = {id: concept.id, concept, level: depths.get(concept.id), el, x: 0, y: 0}; nodes.push(node);
      el.addEventListener('click', e => { e.stopPropagation(); if (!moved) onChoose(node.id); moved = false; });
      el.addEventListener('pointerdown', e => { e.stopPropagation(); moved = false; pointer = {id: e.pointerId, x: e.clientX, y: e.clientY, node}; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', e => {
        if (!pointer || pointer.node !== node) return;
        const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
        node.manual ??= {x: 0, y: 0}; node.manual.x += dx / scale; node.manual.y += dy / scale;
        node.x += dx / scale; node.y += dy / scale; pointer.x = e.clientX; pointer.y = e.clientY; hideTip(); draw();
      });
      el.addEventListener('pointerup', () => { pointer = null; });
      el.addEventListener('pointercancel', () => { pointer = null; });
      el.addEventListener('pointerenter', e => { if (!pointer) showTip(concept.title, concept.body.split(/(?<=[.!?]) /)[0], e.clientX, e.clientY); });
      el.addEventListener('pointerleave', hideTip);
      el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); showTip(concept.title, concept.body.split(/(?<=[.!?]) /)[0], r.right, r.top); });
      el.addEventListener('blur', hideTip);
      labels.append(el);
    }
    const byId = new Map(nodes.map(n => [n.id, n]));
    for (const to of nodes) for (const parentId of to.concept.prerequisiteConceptIds || []) {
      const from = byId.get(parentId); if (!from) continue;
      const connector = book.connectors.find(c => c.sourceConceptId === parentId && c.destinationConceptId === to.id);
      links.push({from, to, connector});
    }
    title.querySelector('span').textContent = `${book.title.toUpperCase()} · PREREQUISITE MAP`;
    layout(); sync();
  }
  stage.addEventListener('pointerdown', e => { if (e.target !== stage && e.target !== canvas && e.target !== svg) return; pointer = {id: e.pointerId, x: e.clientX, y: e.clientY}; moved = false; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (!pointer || pointer.node) return; const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y; if (Math.abs(dx) + Math.abs(dy) > 2) moved = true; offset.x += dx; offset.y += dy; pointer.x = e.clientX; pointer.y = e.clientY; draw(); });
  stage.addEventListener('pointerup', () => { if (pointer && !pointer.node && !moved) onBackground(); pointer = null; });
  stage.addEventListener('wheel', e => { if (!mode) return; e.preventDefault(); scale = Math.max(.65, Math.min(1.45, scale - e.deltaY * .001)); draw(); }, {passive: false});
  const onResize = () => layout(); addEventListener('resize', onResize);
  return {load, select(id, steps) { selected = id; route = steps; sync(); }, setMode(value) { mode = value; stage.classList.toggle('tree-active', value); hideTip(); layout(); }, resetView() { offset = {x: 0, y: 0}; scale = 1; for (const node of nodes) node.manual = null; layout(); }, destroy() { removeEventListener('resize', onResize); svg.remove(); title.remove(); legend.remove(); labels.replaceChildren(); }};
}
