/* ───────────────────────────────────────────────────────────────
   A-haPath · Professor studio  –  classroom.js
   ─────────────────────────────────────────────────────────────── */

import {projectUnderstanding} from './projections/understanding.js';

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

// ── Work done in this browser's student reader ─────────────────────
// The local server keeps it per session; the static site keeps it in this browser.
let live = { notes: [], journeys: {} };
async function readLive() {
  try {
    const saved = window.__AHA_STATIC__
      ? JSON.parse(localStorage.getItem(JOURNEY_KEY))
      : await (await fetch('/api/state')).json();
    if (saved?.journeys) live = saved;
  } catch {}
}
function livePerson(book) {
  const known    = new Set(book.concepts.map(c => c.id));
  const visits   = (live.journeys[book.id] ?? []).map(s => s.conceptId).filter(id => known.has(id));
  if (!visits.length) return null;
  const progress = projectUnderstanding(book, live);
  return {
    name: 'This browser',
    explored: { [subject]: [...new Set(visits)] },
    demonstrated: { [subject]: [...progress].filter(([, state]) => state === 'understood').map(([id]) => id) },
    traversal: { [subject]: visits },
    answers: (live.answers ?? []).filter(a => a.bookId === book.id)
  };
}

// ── Layout helpers ─────────────────────────────────────────────────
function currentBook() {
  return books.find(b => b.id.startsWith({ biology: 'bio', mathematics: 'math', cardiovascular: 'cv' }[subject]));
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

const STATE_NAMES = { demonstrated: 'Understood', explored: 'Read', ready: 'Not started', locked: 'Not started' };

// ── Tree renderer ──────────────────────────────────────────────────
/**
 * Renders a prerequisite tree into `container`.
 * @param {HTMLElement} container
 * @param {Array} concepts
 * @param {function} stateFor  concept → 'demonstrated'|'explored'|'ready'|'locked'
 * @param {function} onChoose  concept → void
 */
function renderTree(container, concepts, stateFor, onChoose) {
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

      button.textContent = concept.title;
      button.setAttribute('aria-label', `${concept.title}, ${STATE_NAMES[button.dataset.state].toLowerCase()}`);
      button.onclick = () => {
        for (const other of byId.values()) other.setAttribute('aria-pressed', String(other === button));
        onChoose(concept);
      };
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

  const draw = () => {
    svg.replaceChildren();
    svg.setAttribute('width',  String(container.scrollWidth));
    svg.setAttribute('height', String(container.scrollHeight));
    const cr = container.getBoundingClientRect();

    const edges = concepts.flatMap(c => (c.prerequisiteConceptIds || []).map(id => [id,c.id]));
    for(const [from,to] of edges){
      const a=byId.get(from)?.getBoundingClientRect(), b=byId.get(to)?.getBoundingClientRect();
      if(!a||!b)continue;
      const forward=b.left>a.left;
      const x1=(forward?a.right:a.left)-cr.left+container.scrollLeft, x2=(forward?b.left:b.right)-cr.left+container.scrollLeft;
      const y1=a.top-cr.top+container.scrollTop+a.height/2,y2=b.top-cr.top+container.scrollTop+b.height/2;
      const bend=forward?28:-28;
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',`M ${x1} ${y1} C ${x1+bend} ${y1}, ${x2-bend} ${y2}, ${x2} ${y2}`);
      path.setAttribute('class','tree-line--default');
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

// ── Students ───────────────────────────────────────────────────────
function renderStudents() {
  const book    = currentBook();
  const people  = SAMPLES.filter(p => p.subject.includes(subject));
  const titleOf = id => book.concepts.find(c => c.id === id)?.title;
  $('#roster-label').hidden = !people.length;
  const real    = livePerson(book);
  if (real) people.unshift(real);
  const person  = people.find(p => p.name === selected) ?? people[0] ??
    { name: 'No students yet', explored: {}, demonstrated: {}, traversal: {} };
  if (people.length) selected = person.name;

  $('#student-list').replaceChildren(...people.map(entry => {
    const explored = entry.explored[subject]?.length ?? 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(entry === person));
    btn.setAttribute('aria-label', `${entry.name}, ${explored} of ${book.concepts.length} read`);
    const count = document.createElement('small');
    count.textContent = `${explored}/${book.concepts.length}`;
    btn.append(entry.name, count);
    btn.onclick = () => { selected = entry.name; renderStudents(); };
    return btn;
  }));

  $('#student-name').textContent = person.name;
  $('#node-detail').textContent = '';
  const stateFor = sampleStateFn(person);
  renderTree($('#skill-tree'), book.concepts, stateFor, concept => {
    const state   = stateFor(concept);
    const prereqs = (concept.prerequisiteConceptIds ?? []).map(titleOf).filter(Boolean);
    $('#node-detail').textContent = `${concept.title}: ${STATE_NAMES[state].toLowerCase()}.` +
      (prereqs.length ? ` Builds on ${prereqs.join(' and ')}.` : '');
    renderAnswers(person, titleOf, concept.id);
  });
  renderAnswers(person, titleOf);
  $('#visits-section').hidden = !person.traversal[subject]?.length;

  $('#visits').replaceChildren(...(person.traversal[subject] ?? []).map(id => {
    const item = document.createElement('li');
    item.textContent = titleOf(id);
    return item;
  }));
  renderQuestions(book, titleOf);
}

// Each answer with the student's own reasoning, for one concept or for all of them
function renderAnswers(person, titleOf, conceptId) {
  const all   = person.answers ?? [];
  const shown = conceptId ? all.filter(a => a.conceptId === conceptId) : all;
  $('#answers-section').hidden = !all.length;
  $('#all-answers').hidden = !conceptId;
  $('#all-answers').onclick = () => {
    for (const node of $('#skill-tree').querySelectorAll('.tree-node')) node.setAttribute('aria-pressed', 'false');
    $('#node-detail').textContent = '';
    renderAnswers(person, titleOf);
  };
  $('#answers').replaceChildren(...shown.map(answer => {
    const item    = document.createElement('li');
    const context = document.createElement('span');
    const prompt  = document.createElement('p');
    const choice  = document.createElement('p');
    const picked  = document.createElement('strong');
    const reason  = document.createElement('blockquote');
    context.className   = 'label';
    context.textContent = `${titleOf(answer.conceptId)} · ${answer.kind === 'fresh' ? 'New case' : 'Prediction'}`;
    prompt.textContent  = answer.prompt;
    picked.textContent  = answer.choice;
    choice.append(picked, answer.correct ? ' ✓' : ` · Correct answer: ${answer.correctChoice}`);
    reason.textContent  = answer.reason;
    item.append(context, prompt, choice, reason);
    return item;
  }));
  if (!shown.length) $('#answers').textContent = 'None yet';
}

// Questions students sent from the reader in this browser
function renderQuestions(book, titleOf) {
  const prefix = 'ahaPath:professor-question:' + book.id + ':';
  const entries = Object.keys(localStorage).filter(key => key.startsWith(prefix))
    .map(key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } })
    .filter(entry => entry && typeof entry.question === 'string')
    .sort((a, b) => b.time - a.time);
  $('#question-count').textContent = entries.length || '';
  $('#questions').replaceChildren(...entries.map(entry => {
    const item     = document.createElement('li');
    const context  = document.createElement('span');
    const passage  = document.createElement('blockquote');
    const question = document.createElement('p');
    context.className    = 'label';
    context.textContent  = titleOf(entry.conceptId) || book.title;
    passage.textContent  = entry.quote;
    question.textContent = entry.question;
    item.append(context, passage, question);
    return item;
  }));
  if (!entries.length) $('#questions').textContent = 'None yet';
}

// ── Draft renderer ─────────────────────────────────────────────────
function renderDraft() {
  $('#map-topic').value   = draft.topic;
  $('#map-subject').value = draft.subject;

  const select = $('#concept-prerequisite');
  select.replaceChildren(new Option('Nothing', ''));
  for (const c of draft.concepts) select.add(new Option(c.title, c.id));
  $('#prerequisite-field').hidden = !draft.concepts.length;
  syncQuestion();

  if (draft.concepts.length) {
    renderTree($('#draft-tree'), draft.concepts, () => 'ready', () => {});
  } else {
    $('#draft-tree').replaceChildren();
  }
  $('#preview-draft').disabled = !draft.concepts.length;
}

// A leading question only makes sense once the concept follows another one
function syncQuestion() {
  $('#question-field').hidden = !$('#concept-prerequisite').value;
}

// ── Views ──────────────────────────────────────────────────────────
function show(view) {
  for (const name of ['students', 'questions', 'build', 'preview']) $(`#${name}-view`).hidden = name !== view;
  $('#subject-switch').hidden = !['students', 'questions'].includes(view);
  $('#build-actions').hidden  = view !== 'build';
  for (const name of ['students', 'questions', 'build']) {
    if (name === (view === 'preview' ? 'build' : view)) $(`#${name}-tab`).setAttribute('aria-current', 'page');
    else $(`#${name}-tab`).removeAttribute('aria-current');
  }
  if (view === 'preview') renderPreview();
  scrollTo(0, 0);
}

// ── Student preview renderer ───────────────────────────────────────
function renderPreview() {
  $('#preview-title').textContent = draft.topic;

  renderTree($('#preview-tree'), draft.concepts, () => 'ready', c => {
    const article = $('#preview-content');
    article.replaceChildren();

    const heading = document.createElement('h2');
    heading.textContent = c.title;

    const body = document.createElement('p');
    body.textContent = c.body;
    article.append(heading, body);

    const ask=document.createElement('form');
    const input=document.createElement('input');
    input.placeholder='Ask a question…';
    input.setAttribute('aria-label','Question about this lesson');
    input.required=true;input.maxLength=2000;
    const send=document.createElement('button');send.textContent='Ask';send.className='primary';send.type='submit';
    const answer=document.createElement('p');answer.setAttribute('role','status');
    ask.append(input,send,answer);article.append(ask);
    ask.onsubmit=async event=>{
      event.preventDefault();send.disabled=true;answer.dataset.busy='true';answer.textContent='Reading…';
      try{
        const {answerFromBook}=await import('/local-qa.js');
        const passages=[{...c,body:c.body}];
        if(c.excerpt)passages.unshift({id:c.id+'-source',title:c.source||'Source passage',body:c.excerpt});
        const result=await answerFromBook(input.value,{concepts:passages},passages[0],new AbortController().signal,message=>{answer.textContent=message});
        answer.textContent=result.answer;
      }catch{answer.textContent='Could not load. Try again.'}finally{send.disabled=false;answer.dataset.busy='false'}
    };
    if (c.source && /^https:\/\//.test(c.source)) {
      const link = document.createElement('a');
      link.href  = c.source;
      link.target = '_blank';
      link.rel    = 'noopener noreferrer';
      link.textContent = 'Source ↗';
      article.append(link);
    }
  });

  // Open on the first concept
  $('#preview-tree .tree-node')?.click();
}

// ── Event wiring ───────────────────────────────────────────────────
const SUBJECTS = ['biology', 'mathematics', 'cardiovascular'];
function chooseSubject(next) {
  subject = next;
  for (const name of SUBJECTS) $(`#${name}-tab`).setAttribute('aria-pressed', String(name === next));
  renderStudents();
}
for (const name of SUBJECTS) $(`#${name}-tab`).onclick = () => chooseSubject(name);
$('#students-tab').onclick  = () => show('students');
$('#questions-tab').onclick = () => show('questions');
$('#build-tab').onclick     = () => show('build');
$('#preview-draft').onclick = () => show('preview');
$('#concept-prerequisite').onchange = syncQuestion;

$('#reset-draft').onclick = () => {
  if (draft.concepts.length && !confirm(`Discard "${draft.topic}"?`)) return;
  draft = { topic: '', subject: 'biology', concepts: [] };
  saveDraft();
  renderDraft();
  $('#form-status').textContent = '';
  $('#map-topic').focus();
};

$('#import-source').onclick=async event=>{
  const button=event.currentTarget, status=$('#form-status');
  const field=$('#source-excerpt');
  const original=field.value;
  let url;
  try {url=new URL($('#concept-source').value);if(url.protocol!=='https:')throw new Error();}
  catch {status.textContent='Use an https link.';return;}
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
    status.textContent='Imported. Check it before adding.';
  }catch{status.textContent='Could not read that link. Paste the passage instead.'}
  finally{button.disabled=false}
};
$('#map-form').onsubmit = event => {
  event.preventDefault();
  const topic       = $('#map-topic').value.trim();
  const title       = $('#concept-title').value.trim();
  const body        = $('#concept-body').value.trim();
  const question    = $('#concept-prerequisite').value ? $('#concept-question').value.trim() : '';
  const source      = $('#concept-source').value.trim();
  const prerequisite = $('#concept-prerequisite').value;

  if (!topic || !title || !body) return;

  if (draft.concepts.length && (draft.topic !== topic || draft.subject !== $('#map-subject').value)) {
    $('#form-status').textContent = 'Choose New to start a different topic.';
    return;
  }
  if (draft.concepts.some(c => c.title.toLowerCase() === title.toLowerCase())) {
    $('#form-status').textContent = 'Already on this map.';
    return;
  }
  if (prerequisite && !question) {
    $('#form-status').textContent = 'Add the question that leads here.';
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
  $('#form-status').textContent = `Added ${title}.`;
  $('#concept-title').focus();
};

// ── Bootstrap ──────────────────────────────────────────────────────
try {
  const response = await fetch('/textbooks.json');
  if (!response.ok) throw new Error('Could not load textbooks');
  books = await response.json();
  await readLive();
  // Open on real answers when there are any
  if (live.answers?.length) selected = 'This browser';
  chooseSubject(live.answers?.length ? 'cardiovascular' : 'biology');
  renderDraft();
} catch (error) {
  $('#node-detail').textContent = error.message;
}

window.addEventListener('storage',async event=>{if((event.key===JOURNEY_KEY||event.key?.startsWith('ahaPath:professor-question:')) && books.length){await readLive();renderStudents()}});
