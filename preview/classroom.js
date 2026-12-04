/* ───────────────────────────────────────────────────────────────
   A-haPath · Professor studio  –  classroom.js
   ─────────────────────────────────────────────────────────────── */

const $ = selector => document.querySelector(selector);

// ── Storage keys ──────────────────────────────────────────────────
const DRAFT_KEY   = 'ahaPath:professorDraft:v1';
const JOURNEY_KEY = 'ahaPath:localState:v1';

// ── Sample learner profiles  (concept IDs, biology & math) ────────
// explored = concepts opened; demonstrated = concepts proved
// IDs align with bio-foundations-v1 and math-foundations-v1
const SAMPLES = [
  {
    name: 'Ava Chen',
    subject: ['biology'],
    explored: {
      biology: [
        'bf-concept-cells-and-needs','bf-concept-air-to-alveoli',
        'bf-concept-partial-pressure','bf-concept-alveolar-diffusion',
        'bf-concept-circulation','bf-concept-hemoglobin-loading'
      ]
    },
    demonstrated: {
      biology: [
        'bf-concept-cells-and-needs','bf-concept-air-to-alveoli',
        'bf-concept-partial-pressure','bf-concept-alveolar-diffusion'
      ]
    },
    // traversal order = the sequence in which Ava actually visited concepts
    traversal: {
      biology: [
        'bf-concept-cells-and-needs','bf-concept-air-to-alveoli',
        'bf-concept-partial-pressure','bf-concept-circulation',
        'bf-concept-alveolar-diffusion','bf-concept-hemoglobin-loading'
      ]
    }
  },
  {
    name: 'Eli Morgan',
    subject: ['biology'],
    explored: {
      biology: [
        'bf-concept-cells-and-needs','bf-concept-air-to-alveoli',
        'bf-concept-partial-pressure','bf-concept-circulation'
      ]
    },
    demonstrated: {
      biology: ['bf-concept-cells-and-needs','bf-concept-air-to-alveoli']
    },
    traversal: {
      biology: [
        'bf-concept-cells-and-needs','bf-concept-air-to-alveoli',
        'bf-concept-circulation','bf-concept-partial-pressure'
      ]
    }
  },
  {
    name: 'Jordan Lee',
    subject: ['biology','mathematics'],
    explored: {
      biology: [
        'bf-concept-cells-and-needs','bf-concept-air-to-alveoli',
        'bf-concept-partial-pressure','bf-concept-alveolar-diffusion',
        'bf-concept-circulation','bf-concept-hemoglobin-loading',
        'bf-concept-bohr-unloading','bf-concept-diffusion-mechanism'
      ],
      mathematics: [
        'mf-concept-functions','mf-concept-change',
        'mf-concept-average-rate','mf-concept-shrinking-interval'
      ]
    },
    demonstrated: {
      biology: [
        'bf-concept-cells-and-needs','bf-concept-air-to-alveoli',
        'bf-concept-partial-pressure','bf-concept-alveolar-diffusion',
        'bf-concept-circulation','bf-concept-hemoglobin-loading'
      ],
      mathematics: ['mf-concept-functions','mf-concept-change']
    },
    traversal: {
      biology: [
        'bf-concept-cells-and-needs','bf-concept-air-to-alveoli',
        'bf-concept-partial-pressure','bf-concept-circulation',
        'bf-concept-alveolar-diffusion','bf-concept-hemoglobin-loading',
        'bf-concept-diffusion-mechanism','bf-concept-bohr-unloading'
      ],
      mathematics: [
        'mf-concept-functions','mf-concept-change',
        'mf-concept-average-rate','mf-concept-shrinking-interval'
      ]
    }
  },
  {
    name: 'Maya Patel',
    subject: ['mathematics'],
    explored: {
      mathematics: [
        'mf-concept-functions','mf-concept-change','mf-concept-average-rate',
        'mf-concept-shrinking-interval','mf-concept-derivative',
        'mf-concept-derivative-interpretation'
      ]
    },
    demonstrated: {
      mathematics: [
        'mf-concept-functions','mf-concept-change','mf-concept-average-rate',
        'mf-concept-shrinking-interval','mf-concept-derivative'
      ]
    },
    traversal: {
      mathematics: [
        'mf-concept-functions','mf-concept-change','mf-concept-average-rate',
        'mf-concept-shrinking-interval','mf-concept-derivative',
        'mf-concept-derivative-interpretation'
      ]
    }
  },
  {
    name: 'Theo Brooks',
    subject: ['mathematics'],
    explored: {
      mathematics: ['mf-concept-functions','mf-concept-change','mf-concept-average-rate']
    },
    demonstrated: {
      mathematics: ['mf-concept-functions']
    },
    traversal: {
      mathematics: ['mf-concept-functions','mf-concept-change','mf-concept-average-rate']
    }
  }
];

// ── State ──────────────────────────────────────────────────────────
let books    = [];
let subject  = 'biology';
let selected = 'Ava Chen';
let draft    = readDraft();
let mode     = 'professor';

// ── Draft helpers ──────────────────────────────────────────────────
function readDraft() {
  try {
    const v = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (v && typeof v.topic === 'string' && Array.isArray(v.concepts)) return v;
  } catch {}
  return { topic: '', subject: 'biology', concepts: [] };
}
function saveDraft() {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

// ── Real journey from student client ──────────────────────────────
// Returns array of conceptIds visited by the real browser user for bookId,
// or [] if not present.
function realJourneyIds(bookId) {
  try {
    const saved = JSON.parse(localStorage.getItem(JOURNEY_KEY));
    if (!saved || !saved.journeys) return [];
    const steps = saved.journeys[bookId];
    if (!Array.isArray(steps)) return [];
    return steps.map(s => s.conceptId).filter(Boolean);
  } catch { return []; }
}

// ── Layout helpers ─────────────────────────────────────────────────
function currentBook() {
  return books.find(b => b.id.startsWith(subject === 'biology' ? 'bio' : 'math'));
}

/** Assign depth level to each concept (0 = root) */
function levels(concepts) {
  const depths = new Map();
  function depth(c, seen = new Set()) {
    if (depths.has(c.id)) return depths.get(c.id);
    if (seen.has(c.id)) return 0;
    seen.add(c.id);
    const prereqs = (c.prerequisiteConceptIds ?? [])
      .map(id => concepts.find(x => x.id === id))
      .filter(Boolean);
    const result = prereqs.length
      ? 1 + Math.max(...prereqs.map(p => depth(p, new Set(seen))))
      : 0;
    depths.set(c.id, result);
    return result;
  }
  concepts.forEach(c => depth(c));
  return [...new Set(depths.values())].sort((a, b) => a - b)
    .map(lvl => concepts.filter(c => depths.get(c.id) === lvl));
}

// ── Tree renderer ──────────────────────────────────────────────────
/**
 * Renders a prerequisite tree into `container`.
 * @param {HTMLElement} container
 * @param {Array} concepts
 * @param {function} stateFor  concept → 'demonstrated'|'explored'|'ready'|'locked'
 * @param {function} onChoose  concept → void
 * @param {string[]} [traversedIds]  ordered list of concept IDs already traversed (draws black lines)
 * @param {Map}      [stepMap]       conceptId → step number (1-based)
 */
function renderTree(container, concepts, stateFor, onChoose, traversedIds = [], stepMap = new Map()) {
  container.replaceChildren();

  const byId = new Map();

  for (const group of levels(concepts)) {
    const column = document.createElement('div');
    column.className = 'tree-level';

    for (const concept of group) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tree-node';
      button.setAttribute('role', 'listitem');
      button.dataset.state = stateFor(concept);

      const title = document.createElement('strong');
      title.textContent = concept.title;

      const caption = document.createElement('small');
      caption.textContent = {
        demonstrated: '● Demonstrated',
        explored:     '◐ Explored',
        locked:       '○ Locked',
        ready:        '○ Ready'
      }[button.dataset.state] ?? '○ Not yet';

      button.append(title, caption);

      // Step badge
      const step = stepMap.get(concept.id);
      if (step != null) {
        const badge = document.createElement('span');
        badge.className = 'tree-node__step';
        badge.setAttribute('aria-label', `Step ${step}`);
        badge.textContent = String(step);
        button.append(badge);
      }

      button.onclick = () => onChoose(concept);
      column.append(button);
      byId.set(concept.id, button);
    }
    container.append(column);
  }

  // ── SVG lines ────────────────────────────────────────────────────
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('tree-lines');
  svg.setAttribute('aria-hidden', 'true');
  container.prepend(svg);

  // Build traversal edge set: pairs (sourceId → targetId) in order
  const traversedEdges = new Set();
  for (let i = 0; i < traversedIds.length - 1; i++) {
    traversedEdges.add(`${traversedIds[i]}→${traversedIds[i + 1]}`);
  }

  const draw = () => {
    svg.replaceChildren();
    svg.setAttribute('width',  String(container.scrollWidth));
    svg.setAttribute('height', String(container.scrollHeight));
    const cr = container.getBoundingClientRect();

    const edges = concepts.flatMap(c => (c.prerequisiteConceptIds || []).map(id => [id,c.id,false]));
    for (const edge of traversedEdges) edges.push([...edge.split('→'),true]);
    for(const [from,to,walked] of edges){
      const a=byId.get(from)?.getBoundingClientRect(), b=byId.get(to)?.getBoundingClientRect();
      if(!a||!b)continue;
      const forward=b.left>a.left;
      const x1=(forward?a.right:a.left)-cr.left+container.scrollLeft, x2=(forward?b.left:b.right)-cr.left+container.scrollLeft;
      const y1=a.top-cr.top+container.scrollTop+a.height/2,y2=b.top-cr.top+container.scrollTop+b.height/2;
      const bend=forward?28:-28;
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',`M ${x1} ${y1} C ${x1+bend} ${y1}, ${x2-bend} ${y2}, ${x2} ${y2}`);
      path.setAttribute('class',walked?'tree-line--traversed':'tree-line--default');
      svg.append(path);
    }
  };

  requestAnimationFrame(draw);
  container.treeObserver?.disconnect();
  container.treeObserver = new ResizeObserver(draw);
  container.treeObserver.observe(container);
}

// ── State function for sample learner ─────────────────────────────
function sampleStateFn(person) {
  return concept => {
    const exp  = person.explored[subject]      ?? [];
    const demo = person.demonstrated[subject]  ?? [];
    if (demo.includes(concept.id)) return 'demonstrated';
    if (exp.includes(concept.id))  return 'explored';
    const book = currentBook();
    return (concept.prerequisiteConceptIds ?? [])
      .every(id => demo.includes(id))
      ? 'ready' : 'locked';
  };
}

// ── Traversal steps bar ────────────────────────────────────────────
function renderTraversalSteps(ids, concepts) {
  const bar = $('#traversal-steps');
  bar.replaceChildren();
  if (!ids.length) return;

  ids.forEach((id, i) => {
    const c = concepts.find(x => x.id === id);
    if (!c) return;

    const step = document.createElement('span');
    step.className = 'traversal-step';

    const num = document.createElement('span');
    num.className = 'traversal-step__num';
    num.textContent = String(i + 1);

    const label = document.createElement('span');
    label.textContent = c.title;

    step.append(num, label);
    bar.append(step);

    if (i < ids.length - 1) {
      const arrow = document.createElement('span');
      arrow.className = 'traversal-step__arrow';
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden', 'true');
      bar.append(arrow);
    }
  });
}

// ── Classroom renderer ─────────────────────────────────────────────
function renderClassroom() {
  const book    = currentBook();
  const people  = SAMPLES.filter(p => p.subject.includes(subject));
  const realIds = realJourneyIds(book.id).filter(id=>book.concepts.some(c=>c.id===id));
  if (realIds.length) people.unshift({name:'Student',live:true,explored:{[subject]:[...new Set(realIds)]},demonstrated:{},traversal:{[subject]:realIds}});
  const person  = people.find(p => p.name === selected) ?? people[0];
  selected = person.name;

  $('#student-count').textContent = `(${people.length})`;

  // Roster
  const list = $('#student-list');
  list.replaceChildren();
  for (const entry of people) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'roster__btn';
    btn.setAttribute('aria-pressed', String(entry.name === selected));

    const name = document.createElement('span');
    name.textContent = entry.name;

    const meta = document.createElement('small');
    meta.className = 'roster__meta';
    const demoCount = entry.demonstrated[subject]?.length ?? 0;
    const expCount  = entry.explored[subject]?.length ?? 0;
    meta.textContent = `${demoCount} demonstrated · ${expCount} explored`;

    btn.append(name, meta);
    btn.onclick = () => { selected = entry.name; renderClassroom(); };
    list.append(btn);
  }

  // Tree header
  $('#tree-subject-label').textContent =
    subject.toUpperCase() + (person.live ? ' · THIS DEVICE' : ' · SAMPLE STUDENT');
  $('#tree-title-label').textContent = person.name + '\u2019s skill tree';

  const demo    = person.demonstrated[subject]?.length ?? 0;
  const exp     = person.explored[subject]?.length ?? 0;
  const total   = book.concepts.length;

  // Check for real browser journey
  const isLive = Boolean(person.live);

  $('#tree-summary-text').textContent = isLive
    ? `${realIds.length} visits · ${exp} unique concepts explored`
    : `${exp} of ${total} explored · ${demo} demonstrated (fictional example)`;

  // Build traversal: live route wins over sample traversal
  const traversalIds = isLive ? realIds : (person.traversal[subject] ?? []);

  $('#review-chapter').textContent=book.title;
  $('#review-passage').textContent=subject==='biology'
    ? 'Trace how oxygen moves from the air to working cells and explain why it leaves the blood in active tissue.'
    : 'Connect changes in input and output to the derivative and interpret what its value means.';
  const showContent=c=>{ $('#chapter-focus').textContent=c?.title||''; };
  showContent(null);
  renderTree($('#chapter-map'),book.concepts,()=> 'ready',showContent);
  const log=$('#review-questions ul');
  log.replaceChildren();
  const prefix='ahaPath:professor-question:'+book.id+':';
  const entries=Object.keys(localStorage).filter(key=>key.startsWith(prefix))
    .map(key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}})
    .filter(entry=>entry && typeof entry.question==='string').sort((a,b)=>b.time-a.time);
  for(const entry of entries){
    const item=document.createElement('li');
    const context=document.createElement('small');
    context.textContent='Student · '+(book.concepts.find(c=>c.id===entry.conceptId)?.title||book.title);
    const passage=document.createElement('blockquote');passage.textContent=entry.quote;
    const question=document.createElement('p');question.textContent=entry.question;
    item.append(context,passage,question);log.append(item);
  }
  if(!entries.length)log.textContent='No questions sent for this chapter.';
  // Step map: conceptId → 1-based position in traversal
  const stepMap = new Map(traversalIds.map((id, i) => [id, i + 1]));

  // Traversal steps bar
  renderTraversalSteps(traversalIds, book.concepts);

  // Reset detail
  $('#node-detail').textContent = 'Select a concept to inspect the evidence.';

  const stateFn = sampleStateFn(person);

  renderTree(
    $('#skill-tree'),
    book.concepts,
    stateFn,
    concept => {
      showContent(concept);
      const state     = stateFn(concept);
      const prereqs   = (concept.prerequisiteConceptIds ?? [])
        .map(id => book.concepts.find(c => c.id === id)?.title)
        .filter(Boolean);
      const stepNum   = stepMap.get(concept.id);
      const detail    = $('#node-detail');
      detail.replaceChildren();
      const strong = document.createElement('strong');
      strong.textContent = concept.title;
      const desc = [
        state === 'demonstrated' ? 'Demonstrated understanding' :
        state === 'explored'     ? 'Explored — explanation still needed' :
        state === 'locked'       ? 'Prerequisite pending' : 'Ready to explore',
        stepNum != null ? `· traversal step ${stepNum}` : '',
        prereqs.length ? `Builds on: ${prereqs.join(', ')}.` : 'Starting concept.'
      ].filter(Boolean).join(' ');
      detail.append(strong, document.createTextNode(' ' + desc));
    },
    [],
    stepMap
  );
}

// ── Draft renderer ─────────────────────────────────────────────────
function renderDraft() {
  const summary = $('#draft-summary');
  summary.textContent = draft.concepts.length
    ? `${draft.topic} · ${draft.concepts.length} concept${draft.concepts.length === 1 ? '' : 's'} · saved on this device`
    : 'Your first concept will appear here.';

  $('#map-topic').value    = draft.topic;
  $('#map-subject').value  = draft.subject;

  const select = $('#concept-prerequisite');
  select.replaceChildren(new Option('None · starting concept', ''));
  for (const c of draft.concepts) select.add(new Option(c.title, c.id));

  if (draft.concepts.length) {
    renderTree($('#draft-tree'), draft.concepts, () => 'ready', c => {
      $('#form-status').textContent = `${c.title}: ${c.question || 'Starting concept'}`;
    });
  } else {
    $('#draft-tree').replaceChildren();
  }

  $('#preview-draft').disabled = !draft.concepts.length;
}

// ── Mode switching ─────────────────────────────────────────────────
function showMode(next) {
  mode = next;
  $('#professor-view').hidden = next !== 'professor';
  $('#student-view').hidden   = next !== 'student';
  $('#professor-tab').setAttribute('aria-current', next === 'professor' ? 'page' : 'false');
  $('#student-tab').setAttribute('aria-current',   next === 'student'   ? 'page' : 'false');
  if (next === 'student') renderPreview();
}

// ── Student preview renderer ───────────────────────────────────────
function renderPreview() {
  if (!draft.concepts.length) {
    $('#preview-title').textContent = 'Create a map first';
    $('#preview-tree').replaceChildren();
    $('#preview-content').textContent = 'Return to Professor and add a concept.';
    return;
  }
  $('#preview-title').textContent = draft.topic;

  renderTree($('#preview-tree'), draft.concepts, () => 'ready', c => {
    const article = $('#preview-content');
    article.replaceChildren();

    const heading = document.createElement('h3');
    heading.textContent = c.title;

    const body = document.createElement('p');
    body.textContent = c.body;
    article.append(heading, body);

    const ask=document.createElement('form');
    const input=document.createElement('input');
    input.placeholder='Ask about this lesson or source…';
    input.setAttribute('aria-label','Question about this lesson');
    input.required=true;input.maxLength=2000;
    const send=document.createElement('button');send.textContent='Ask';send.type='submit';
    const answer=document.createElement('p');answer.setAttribute('role','status');
    ask.append(input,send,answer);article.append(ask);
    ask.onsubmit=async event=>{
      event.preventDefault();send.disabled=true;answer.dataset.busy='true';answer.textContent='Reading the lesson on this device…';
      try{
        const {answerFromBook}=await import('/local-qa.js');
        const passages=[{...c,body:c.body}];
        if(c.excerpt)passages.unshift({id:c.id+'-source',title:c.source||'Source passage',body:c.excerpt});
        const result=await answerFromBook(input.value,{concepts:passages},passages[0],new AbortController().signal,message=>{answer.textContent=message});
        answer.textContent=result.answer+' · On-device DistilBERT · '+result.source;
      }catch{answer.textContent='The reading model could not load. Try again.'}finally{send.disabled=false;answer.dataset.busy='false'}
    };
    if (c.question) {
      const q = document.createElement('p');
      q.textContent = 'Guiding question: ' + c.question;
      article.append(q);
    }
    if (c.source && /^https:\/\//.test(c.source)) {
      const link = document.createElement('a');
      link.href  = c.source;
      link.target = '_blank';
      link.rel    = 'noopener noreferrer';
      link.textContent = 'Open source ↗';
      article.append(link);
    }
  });

  // Reset reading pane
  $('#preview-content').textContent = 'Select a concept to read it.';
}

// ── Event wiring ───────────────────────────────────────────────────
$('#biology-tab').onclick = () => {
  subject = 'biology';
  $('#biology-tab').setAttribute('aria-pressed', 'true');
  $('#mathematics-tab').setAttribute('aria-pressed', 'false');
  renderClassroom();
};
$('#mathematics-tab').onclick = () => {
  subject = 'mathematics';
  $('#biology-tab').setAttribute('aria-pressed', 'false');
  $('#mathematics-tab').setAttribute('aria-pressed', 'true');
  renderClassroom();
};
$('#professor-tab').onclick    = () => showMode('professor');
$('#student-tab').onclick      = () => showMode('student');
$('#back-to-editor').onclick   = () => showMode('professor');
$('#preview-draft').onclick    = () => showMode('student');

$('#reset-draft').onclick = () => {
  draft = { topic: '', subject: 'biology', concepts: [] };
  saveDraft();
  renderDraft();
  $('#form-status').textContent = 'New map started.';
  $('#map-topic').focus();
};

$('#import-source').onclick=async event=>{
  const button=event.currentTarget, status=$('#form-status');
  const field=$('#source-excerpt');
  const original=field.value;
  let url;
  try {url=new URL($('#concept-source').value);if(url.protocol!=='https:')throw new Error();}
  catch {status.textContent='Enter an HTTPS source link.';return;}
  button.disabled=true;
  try {
    const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw new Error();
    const type=response.headers.get('content-type')||'';
    if(!/text\/(html|plain)/i.test(type))throw new Error();
    let passage=await response.text();
    if(type.includes('html')){
      const doc=new DOMParser().parseFromString(passage,'text/html');
      doc.querySelectorAll('script,style,nav,header,footer,aside').forEach(node=>node.remove());
      passage=(doc.querySelector('article,main')||doc.body).textContent;
    }
    if(field.value!==original || $('#concept-source').value.trim()!==url.href && new URL($('#concept-source').value).href!==url.href)return;
    field.value=[original,passage.replace(/\s+/g,' ').trim()].filter(Boolean).join('\n\n').slice(0,16000);
    status.textContent='Review the imported passage before adding the concept.';
  }catch{status.textContent='Paste the relevant passage above. This link could not be read in your browser.'}
  finally{button.disabled=false}
};
$('#map-form').onsubmit = event => {
  event.preventDefault();
  const topic       = $('#map-topic').value.trim();
  const title       = $('#concept-title').value.trim();
  const body        = $('#concept-body').value.trim();
  const question    = $('#concept-question').value.trim();
  const source      = $('#concept-source').value.trim();
  const prerequisite = $('#concept-prerequisite').value;

  if (!topic || !title || !body) return;

  if (draft.concepts.length && (draft.topic !== topic || draft.subject !== $('#map-subject').value)) {
    $('#form-status').textContent = 'Finish this map or choose "Start a new map" before changing its topic or subject.';
    return;
  }
  if (draft.concepts.some(c => c.title.toLowerCase() === title.toLowerCase())) {
    $('#form-status').textContent = 'That concept is already on this map.';
    return;
  }
  if (prerequisite && !question) {
    $('#form-status').textContent = 'Add the question that leads from the prerequisite to this concept.';
    $('#concept-question').focus();
    return;
  }

  draft.topic   = topic;
  draft.subject = $('#map-subject').value;
  draft.concepts.push({
    id: crypto.randomUUID(),
    title, body, question, source, excerpt: $('#source-excerpt').value.trim(),
    prerequisiteConceptIds: prerequisite ? [prerequisite] : []
  });
  saveDraft();

  $('#concept-title').value    = '';
  $('#concept-body').value     = '';
  $('#concept-question').value = '';
  $('#concept-source').value   = '';
  $('#source-excerpt').value = '';
  renderDraft();
  $('#form-status').textContent = `Added ${title}. Add another concept or preview the student path.`;
  $('#concept-title').focus();
};

// ── Bootstrap ──────────────────────────────────────────────────────
try {
  const response = await fetch('/textbooks.json');
  if (!response.ok) throw new Error('Could not load textbooks');
  books = await response.json();
  renderClassroom();
  renderDraft();
} catch (error) {
  $('#tree-summary-text').textContent = error.message;
}

window.addEventListener('storage',event=>{if(event.key?.startsWith('ahaPath:professor-question:') && books.length)renderClassroom()});
