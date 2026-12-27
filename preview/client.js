import {mountHeart} from './heart.js';
let stopHeart=()=>{};
import katex from '/vendor/katex/katex.mjs';
import {createGraph} from './graph.js';
import {renderChecks} from './checks.js';
import {applyAnswer} from './workflows/answer-check.js';
import {projectChecks,projectUnderstanding} from './projections/understanding.js';
const $=s=>document.querySelector(s),esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status=message=>{$('#app-status').textContent=message;};
let books=[],book,concept,state={notes:[],journeys:{}},quote='',savedRange=null,mapMode=false,prior=[],chatHistory=[],controller,navBusy=false,widgetRaf=0;
async function api(path,body){if(window.__AHA_STATIC__)return staticApi(path,body);const response=await fetch(path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{})});let result;try{result=await response.json();}catch{throw new Error('The server returned an unreadable response.');}if(!response.ok)throw new Error(result.error||'Request failed');return result;}
const stateKey='ahaPath:localState:v1';
function localState(){try{const saved=JSON.parse(localStorage.getItem(stateKey));if(saved&&Array.isArray(saved.notes)&&saved.journeys&&typeof saved.journeys==='object')return saved;}catch{}return {notes:[],journeys:{}};}
async function staticApi(path,body){
 if(path==='/api/textbooks'){const response=await fetch('/textbooks.json');if(!response.ok)throw new Error('Textbooks could not load');return response.json();}
 if(path==='/api/state')return localState();

 const currentBook=books.find(b=>b.id===body?.bookId),currentConcept=currentBook?.concepts.find(c=>c.id===body?.conceptId);
 if(!currentConcept)throw new Error('Unknown concept');
 const saved=localState();
 if(path==='/api/journey'){
  const route=saved.journeys[currentBook.id]??[];
  if(body.viaConnectorId){const edge=currentBook.connectors.find(e=>e.id===body.viaConnectorId);if(!edge||edge.sourceConceptId!==route.at(-1)?.conceptId||edge.destinationConceptId!==currentConcept.id)throw new Error('Connector does not match this traversal');}
  saved.journeys[currentBook.id]=[...route,{conceptId:currentConcept.id,...(body.viaConnectorId?{viaConnectorId:body.viaConnectorId}:{})}].slice(-1000);
 }else if(path==='/api/notes'){
  if(typeof body.quote!=='string'||!body.quote.trim()||!currentConcept.body.includes(body.quote)||typeof body.text!=='string'||!body.text.trim())throw new Error('The note must refer to this passage');
  saved.notes.push({id:crypto.randomUUID(),bookId:currentBook.id,conceptId:currentConcept.id,quote:body.quote,text:body.text,createdAt:new Date().toISOString()});
 }else if(path==='/api/answers')applyAnswer(saved,currentBook,body);
 else throw new Error('Unknown action');
 localStorage.setItem(stateKey,JSON.stringify(saved));return saved;
}
const factAnchors={
  'bf-concept-cells-and-needs':'Cells transfer some of that energy into ATP',
  'bf-concept-air-to-alveoli':'A gas must cross this thin boundary to get from the air to the surrounding blood.',
  'bf-concept-partial-pressure':'The pressure contributed by just one kind of gas is its partial pressure.',
  'bf-concept-alveolar-diffusion':'Oxygen therefore moves into the blood overall.',
  'bf-concept-circulation':'Their thin walls place blood close to nearby cells',
  'bf-concept-hemoglobin-loading':'Binding one oxygen makes other sites more likely to bind it.',
  'bf-concept-bohr-unloading':'at the same oxygen partial pressure, fewer binding sites remain occupied.',
  'bf-concept-diffusion-mechanism':'The difference between the two crossing rates is net movement.',
  'mf-concept-functions':'it produces exactly one output.',
  'mf-concept-change':'For a linear function, this ratio is constant everywhere.',
  'mf-concept-average-rate':'the ratio of the output change to the input change',
  'mf-concept-shrinking-interval':'these values approach a single number.',
  'mf-concept-derivative':'The derivative tells you how fast one quantity is changing at a particular moment.',
  'mf-concept-derivative-interpretation':'a derivative of zero means the function is momentarily flat',
};

// Plain-language callouts shown inline — one per concept, keyed to the fact anchor.
const factCallouts={
  'mf-concept-derivative':'A derivative is your speedometer reading — not the total distance you travelled, but how fast you are moving right now.',
  'mf-concept-derivative-interpretation':'The sign tells you which way the function is heading: positive means rising, negative means falling, zero means it has briefly levelled off.',
  'mf-concept-average-rate':'This is the slope of a straight line drawn between two points on the curve. It answers "on average, how fast?" — not "how fast right now?".',
  'mf-concept-shrinking-interval':'As the two points get closer together, the average rate homes in on a single number. That limiting value is the derivative.',
  'mf-concept-functions':'One input → one output, every time. If the same input could produce different outputs, you would have a relation, not a function.',
  'mf-concept-change':'For a straight line the steepness is the same everywhere. For a curve it varies — which is exactly why we need the derivative.',
  'bf-concept-derivative':'The derivative tells you the rate of change at one instant rather than across a stretch.',
  'bf-concept-cells-and-needs':'ATP is the molecule cells spend directly. Glucose is the fuel; ATP is the currency.',
  'bf-concept-air-to-alveoli':'The barrier is so thin that gases cross it by diffusion alone — no pump required.',
  'bf-concept-partial-pressure':"Think of partial pressure as each gas's personal contribution to the total pressure in the mixture.",
  'bf-concept-alveolar-diffusion':'Gases drift from high pressure to low pressure. Oxygen enters the blood; carbon dioxide leaves it.',
  'bf-concept-circulation':'Capillaries bring blood within a few cell widths of almost every cell in the body.',
  'bf-concept-hemoglobin-loading':'Each haemoglobin molecule has four binding sites. Filling one changes the shape so the remaining sites bind oxygen more readily.',
  'bf-concept-bohr-unloading':'Working muscles release CO₂ and acid, which nudge haemoglobin to let go of oxygen exactly where it is needed.',
  'bf-concept-diffusion-mechanism':'Net movement is just the balance of random collisions — more happen from the crowded side, so the crowd spreads out.',
};
const graph=await createGraph($('#graph-canvas'),$('#node-labels'),id=>navigate(id),()=>setMap(true));
function setMap(value){mapMode=value;document.body.classList.toggle('map-mode',value);$('#map-toggle').setAttribute('aria-pressed',String(value));$('#map-toggle').title=value?'Return to concept':'Concept map';closeMenus();graph.setMode(value);hideSelection();$('#graph-stage').inert=!value;$('#map-suggestions').hidden=true;if(value){stopHeart();cancelAnimationFrame(widgetRaf);widgetRaf=0;composer.placeholder='Ask a question…';$('#note-floater').hidden=true;$('#chat-overlay').hidden=true;syncMode();controller?.abort();}}
function hideSelection(){$('#selection-tools').hidden=true;}
function loadBook(id,entryId){book=books.find(b=>b.id===id);graph.load(book);prior=[];const remembered=state.journeys[book.id]?.at(-1)?.conceptId;const target=book.concepts.some(c=>c.id===entryId)?entryId:remembered||book.concepts[0].id;if(entryId)return navigate(target,undefined,false);
concept=book.concepts.find(c=>c.id===target);chatHistory=[];controller?.abort();render();setMap(true);history.replaceState(null,'','/?book='+encodeURIComponent(book.id));return Promise.resolve();}
async function navigate(id,viaConnectorId,remember=true){if(navBusy)return;const next=book.concepts.find(c=>c.id===id);if(!next)return;navBusy=true;
 try{if(remember&&concept&&concept.id!==id)prior.push(concept.id);const steps=state.journeys[book.id]??[];if(steps.at(-1)?.conceptId!==id){state=await api('/api/journey',{bookId:book.id,conceptId:id,...(viaConnectorId && steps.at(-1)?.conceptId===concept?.id?{viaConnectorId}:{})});}concept=next;quote='';savedRange=null;chatHistory=[];controller?.abort();$('#chat-overlay').hidden=true;$('#note-floater').hidden=true;if(innerWidth<=800)setLibrary(false);syncMode();setMap(false);render();history.replaceState(null,'',`/?book=${encodeURIComponent(book.id)}&concept=${encodeURIComponent(id)}`);status('');}
 catch(error){status(error.message);}finally{navBusy=false;}}
function render(){
 cancelAnimationFrame(widgetRaf);widgetRaf=0;
 $('#books').innerHTML=books.map(b=>`<button data-book="${esc(b.id)}" aria-pressed="${b.id===book.id}">${subjectName(b)}</button>`).join('');
 $('.heart-entry').hidden=book.id!=='cv-mechanics';
 $('#concept-list').innerHTML=book.concepts.map(c=>`<button class="concept-button" data-concept="${esc(c.id)}" ${c.id===concept.id?'aria-current="page"':''}>${esc(c.title)}</button>`).join('');
 // Your path: concepts in first-visit order, deduplicated.
 const route=state.journeys[book.id]??[];
 const seen=new Set();const pathOrder=[];
 for(const step of route){if(!seen.has(step.conceptId)){seen.add(step.conceptId);const c=book.concepts.find(x=>x.id===step.conceptId);if(c)pathOrder.push(c);}}
 const pathHtml=pathOrder.length===0
   ?'<p class="path-empty">Nothing opened yet</p>'
   :pathOrder.map((c,i)=>`<button class="concept-button path-step${c.id===concept.id?' is-current':''}" data-concept="${esc(c.id)}" ${c.id===concept.id?'aria-current="page"':''}><span class="path-step-num">${i+1}</span>${esc(c.title)}</button>`).join('');
 $('#path-list').innerHTML=pathHtml;
 $('#doc-title').textContent=concept.title;document.title=concept.title+' · A-haPath';$('#subject-label').textContent=(book.topics.find(t=>t.conceptIds.includes(concept.id))?.name||book.title).split(' · ')[0];
 const parts=concept.body.split(/\n\s*\n/).filter(Boolean);let paragraphs=parts;
 if(parts.length===1){const sentences=concept.body.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)||[concept.body];paragraphs=[];for(let i=0;i<sentences.length;i+=2)paragraphs.push(sentences.slice(i,i+2).join(' '));}
 const objectives=book.objectives.filter(o=>o.appliedFactIds.some(id=>concept.factIds.includes(id)));
 const goals=objectives.length?objectives:[{skill:'Explain',content:concept.title}];
 const outgoing=book.connectors.filter(e=>e.sourceConceptId===concept.id);
 const rendered=paragraphs.map(p=>`<p>${passageText(p.trim())}</p>${inlineFacts(p)}${inlineWidget(p)}`);
 // A concept with a prediction asks it after the opening, before the text gives the answer.
 const predicts=book.checks?.some(c=>c.conceptId===concept.id&&c.kind==='predict');
 const opening=predicts?rendered.shift()+'<div id="predict"></div>':'';
 $('#concept-content').innerHTML=`<h1>${esc(concept.title)}</h1><div class="passage" id="passage">${opening}<div class="after-predict">${rendered.join('')}</div></div><div id="figure" class="after-predict"></div><div id="fresh" class="after-predict"></div><section class="next-questions after-predict"><h2>Next</h2>${outgoing.map(e=>`<button class="question" data-edge="${esc(e.id)}"><strong>${esc(e.question)}</strong></button>`).join('')}</section><section class="more-about"><details><summary>Goals</summary>${goals.map(o=>`<p><b>${esc(o.skill)}.</b> ${esc(o.content)}</p>`).join('')}</details>${sourceList(concept)}</section>`;
 stopHeart();stopHeart=()=>{};
 showChecks();
 const related=cs=>cs.map(c=>`<button data-concept="${esc(c.id)}">${esc(c.title)}</button>`).join('');
 const pre=book.concepts.filter(c=>concept.prerequisiteConceptIds?.includes(c.id));
 const source=f=>/^https?:/.test(f.provenance)?`<a href="${esc(f.provenance)}" target="_blank" rel="noreferrer">Source ↗</a>`:esc(f.provenance);
 const facts=book.facts.filter(f=>concept.factIds.includes(f.id));
 const connection=book.principles.filter(p=>p.conceptIds.includes(concept.id));
 $('.more-about').insertAdjacentHTML('beforeend',`${facts.length||connection.length?`<details><summary>Facts</summary>${facts.map(f=>{
   const others=book.concepts.filter(c=>c!==concept&&c.factIds.includes(f.id));
   return `<details><summary>${esc(f.statement)}</summary><p>${f.kind==='axiom'?'Axiom':'Atomic knowledge'}. ${esc(f.assumptions.join(' '))}</p><p>${source(f)}</p>${related(others)}</details>`;
 }).join('')}${connection.map(p=>`<p>${esc(p.statement)}</p>`).join('')}</details>`:''}${pre.length?`<details><summary>Builds on</summary>${related(pre)}</details>`:''}`);
 if(book.id==='cv-mechanics'){
   if(['return','pulse'].includes(concept.id))$('.more-about').insertAdjacentHTML('beforebegin','<a class="try after-predict" href="/lab.html#return">Flow curves</a>');
 }
 mountWidgets();
 $('#resources').innerHTML=book.resources.filter(r=>book.concepts.some(c=>(state.journeys[book.id]??[]).some(step=>step.conceptId===c.id)&&c.resourceIds.includes(r.id))).map(r=>`<div class="resource">${r.url&&/^https?:/.test(r.url)?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)} ↗</a>`:esc(r.label)}</div>`).join('')||'<p>None yet</p>';
 $('#objectives').innerHTML=book.objectives.filter(o=>o.appliedFactIds.some(f=>concept.factIds.includes(f))).map(o=>`<div class="objective"><strong>${esc(o.skill)}</strong><p>${esc(o.content)}</p>${book.tools.filter(t=>o.requiredToolIds.includes(t.id)).map(t=>`<details class="tool"><summary>${esc(t.name)}</summary><p>${esc(t.description)}</p></details>`).join('')}</div>`).join('')||'<p>None yet</p>';
 renderNotes();$('#go-back').disabled=prior.length===0;showProgress();

 $('#map-edge-list').innerHTML=book.connectors.map(e=>`<button data-edge-preview="${esc(e.id)}">${esc(e.question)}</button>`).join('');
 $('#reader').scrollTop=0;if(!mapMode)window.scrollTo(0,0);
}
function showProgress(){
 const progress=projectUnderstanding(book,state),understood=[...progress.values()].filter(v=>v==='understood').length;
 $('#journey-count').textContent=`${progress.size} of ${book.concepts.length} read${book.checks?` · ${understood} understood`:''}`;
 graph.select(concept.id,state.journeys[book.id]??[],progress);
}
// Concepts whose prediction was skipped during this visit.
const skipped=new Set();
/** Draws this concept's questions, and holds back the explanation until its prediction is answered or skipped. */
function showChecks(){
 const predict=projectChecks(book,state,concept.id,'predict'),waiting=predict.some(c=>!c.answer)&&!skipped.has(concept.id);
 $('#concept-content').classList.toggle('waiting',waiting);
 const onAnswer=async(check,choice,reason)=>{
  const from=concept;
  state=await api('/api/answers',{bookId:book.id,conceptId:from.id,checkId:check.id,choice,reason});
  if(concept!==from)return;
  showChecks();showProgress();
  $(check.kind==='predict'?'#predict':'#fresh').querySelector('.check:nth-child('+(projectChecks(book,state,from.id,check.kind).findIndex(c=>c.check.id===check.id)+1)+')')?.focus({preventScroll:true});
 };
 if($('#predict'))renderChecks($('#predict'),predict,{onAnswer,...(waiting?{onSkip:()=>{skipped.add(concept.id);showChecks();}}:{})});
 renderChecks($('#fresh'),projectChecks(book,state,concept.id,'fresh'),{onAnswer});
 if(!waiting&&!mapMode&&book.id==='cv-mechanics'&&!['return','pulse'].includes(concept.id)&&!$('#figure').childElementCount)stopHeart=mountHeart($('#figure'));
}
function renderNotes(){const notes=state.notes.filter(n=>n.bookId===book.id&&n.conceptId===concept.id);$('#note-count').textContent=notes.length;$('#saved-notes').innerHTML=notes.map(n=>`<div class="note-card"><blockquote>${esc(n.quote)}</blockquote><p>${esc(n.text)}</p></div>`).join('')||'<p>None yet</p>';restoreHighlights(notes);}
function restoreHighlights(notes){
 const root=$('#passage');if(!root)return;
 for(const mark of root.querySelectorAll('mark'))mark.replaceWith(...mark.childNodes);root.normalize();
 for(const note of notes){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let full='',node;
  while((node=walker.nextNode())){if(node.parentElement?.closest('mark,#predict'))continue;nodes.push({node,start:full.length});full+=node.textContent;}
  const index=full.indexOf(note.quote);if(index<0)continue;const end=index+note.quote.length;
  const first=nodes.find(n=>index>=n.start&&index<n.start+n.node.length),last=nodes.find(n=>end>n.start&&end<=n.start+n.node.length);if(!first||!last)continue;
  try{const range=document.createRange();range.setStart(first.node,index-first.start);range.setEnd(last.node,end-last.start);const mark=document.createElement('mark');mark.append(range.extractContents());range.insertNode(mark);mark.tabIndex=0;mark.setAttribute('role','button');mark.setAttribute('aria-label','Open saved note');const open=()=>{resetProfessorComposer();$('#note-quote').textContent=note.quote;$('#note-input').value=note.text;$('#note-input').readOnly=true;$('#save-note').hidden=true;quote=note.quote;$('#note-floater').hidden=false;};mark.onclick=open;mark.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};}catch{}
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(b){if(innerWidth<=800)setLibrary(false);loadBook(b.dataset.book).then(()=>setMap(true));return;}const edge=e.target.closest('[data-edge]');if(edge){const conn=book.connectors.find(c=>c.id===edge.dataset.edge);if(conn)navigate(conn.destinationConceptId,conn.id);return;}const c=e.target.closest('[data-concept]');if(c)navigate(c.dataset.concept);});
$('#map-toggle').onclick=()=>mapMode?navigate(concept.id):setMap(true);$('#reset-map').onclick=()=>{graph.resetView();closeMenus();};$('#motion-toggle').onclick=e=>{const button=e.currentTarget,paused=button.getAttribute('aria-pressed')==='false';graph.setPaused(paused);button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'Resume motion':'Pause motion';closeMenus();};
$('#go-back').onclick=()=>{closeMenus();const id=prior.pop();if(id)navigate(id,undefined,false);};
function showSelection(){const s=getSelection(),passage=$('#passage');if(!s||s.isCollapsed||!passage?.contains(s.anchorNode)||!passage.contains(s.focusNode)){hideSelection();return;}quote=s.toString().trim();if(!quote){hideSelection();return;}savedRange=s.getRangeAt(0).cloneRange();if($('#predict')&&savedRange.intersectsNode($('#predict'))){hideSelection();return;}const r=savedRange.getBoundingClientRect();const toolbar=$('#selection-tools');toolbar.hidden=false;const width=toolbar.getBoundingClientRect().width;toolbar.style.left=Math.max(8,Math.min(innerWidth-width-8,r.left+r.width/2-width/2))+'px';toolbar.style.top=Math.max(8,r.top-48)+'px';}
document.addEventListener('pointerup',e=>{if(e.target.closest('.selection-tools,#note-floater,#chat-overlay'))return;setTimeout(showSelection,0);});document.addEventListener('keyup',e=>{if(e.key==='Shift'||e.key.startsWith('Arrow'))showSelection();if(e.key==='Escape'){if(closeMenus())return;hideSelection();$('#note-floater').hidden=true;closeChat();}});document.addEventListener('scroll',hideSelection,true);
$('#selection-note').onpointerdown=e=>e.preventDefault();$('#selection-note').onclick=()=>{resetProfessorComposer();hideSelection();$('#note-input').readOnly=false;$('#save-note').hidden=false;$('#note-quote').textContent=quote;$('#note-floater').hidden=false;$('#note-input').value='';$('#note-status').textContent='';$('#note-input').focus();};$('#close-note').onclick=()=>{$('#note-floater').hidden=true;$('#reader').focus();};
$('#save-note').onclick=async()=>{const text=$('#note-input').value.trim();if(!text){$('#note-status').textContent='Write a note first.';return;}$('#save-note').disabled=true;try{state=await api('/api/notes',{bookId:book.id,conceptId:concept.id,quote,text});renderNotes();$('#note-floater').hidden=true;status('Saved.');}catch(error){$('#note-status').textContent=error.message;}finally{$('#save-note').disabled=false;}};
$('#selection-resources').onclick=()=>{hideSelection();setLibrary(true);$('#sources').open=true;$('#sources').scrollIntoView({block:'nearest'});};
function openChat(selectedQuote=''){quote=selectedQuote;$('#chat-overlay').hidden=false;$('#chat-quote').textContent=quote;$('#chat-quote').hidden=!quote;$('#chat-messages').replaceChildren();chatHistory=[];$('#chat-status').dataset.busy='false';$('#chat-status').textContent=window.__AHA_GEMINI__?'Questions are sent to Gemini.':'The first question downloads 65 MB.';const outgoingQuestions=book.connectors.filter(e=>e.sourceConceptId===concept.id).slice(0,2);$('#chat-suggestions').innerHTML=outgoingQuestions.map(e=>`<button class="suggestion" data-suggested-edge="${esc(e.id)}">${esc(e.question)}</button>`).join('');syncMode();composer.focus();hideSelection();}
let chatFromNote=false;
function closeChat(){composer.placeholder='Ask a question…';composer.value='';if(chatFromNote){chatFromNote=false;$('#note-floater').hidden=false;}controller?.abort();$('#chat-overlay').hidden=true;syncMode();(mapMode ? composer : $('#reader')).focus();}
// Toolbar. The library, menu and search are the same in the map and in a document.
function setLibrary(open){
  document.body.classList.toggle('library-expanded',open);
  $('#library-toggle').setAttribute('aria-expanded',String(open));
  graph.fit();
}
$('#library-toggle').onclick=()=>setLibrary(!document.body.classList.contains('library-expanded'));
$('#library-close').onclick=()=>{setLibrary(false);$('#library-toggle').focus();};
function syncMode(){
  const asking=!$('#chat-overlay').hidden;
  $('#read-mode').setAttribute('aria-pressed',String(!asking));
  $('#ask-concept').setAttribute('aria-pressed',String(asking));
}
const menus=[['#more-toggle','#more-menu'],['#search-toggle','#search-panel']];
function closeMenus(except){
  let closed=false;
  for(const [toggle,panel] of menus){
    if(panel===except||$(panel).hidden)continue;
    if($(panel).contains(document.activeElement))$(toggle).focus();
    $(panel).hidden=true;$(toggle).setAttribute('aria-expanded','false');closed=true;
  }
  return closed;
}
function toggleMenu(toggle,panel){
  closeMenus(panel);
  const open=$(panel).hidden;$(panel).hidden=!open;$(toggle).setAttribute('aria-expanded',String(open));
  return open;
}
$('#more-toggle').onclick=()=>toggleMenu(...menus[0]);
function openSearch(){if(toggleMenu(...menus[1])){$('#search-input').value='';showResults();$('#search-input').focus();}}
$('#search-toggle').onclick=openSearch;
const subjectName=b=>b.id==='cv-mechanics'?'Cardiovascular':b.id.startsWith('bio')?'Biology':'Mathematics';
function showResults(){
  const term=$('#search-input').value.trim().toLowerCase();
  const all=(term?books:[book]).filter(Boolean).flatMap(b=>b.concepts.map(c=>({b,c})));
  const inTitle=all.filter(({c})=>c.title.toLowerCase().includes(term));
  const inBody=all.filter(({c})=>!c.title.toLowerCase().includes(term)&&c.body.toLowerCase().includes(term));
  $('#search-results').innerHTML=[...inTitle,...inBody].map(({b,c})=>`<button data-result="${esc(c.id)}" data-in="${esc(b.id)}">${esc(c.title)}<small>${subjectName(b)}</small></button>`).join('')||'<p>No concept mentions that.</p>';
}
$('#search-input').oninput=showResults;
$('#search-panel').onkeydown=e=>{
  const results=[...$('#search-results').querySelectorAll('button')],at=results.indexOf(document.activeElement);
  if(e.key==='Enter'&&at<0){e.preventDefault();results[0]?.click();}
  if(e.key==='ArrowDown'){e.preventDefault();results[Math.min(at+1,results.length-1)]?.focus();}
  if(e.key==='ArrowUp'){e.preventDefault();(results[at-1]||$('#search-input')).focus();}
};
$('#search-results').onclick=e=>{
  const b=e.target.closest('[data-result]');if(!b)return;
  closeMenus();
  if(b.dataset.in===book.id)navigate(b.dataset.result);else loadBook(b.dataset.in,b.dataset.result);
};
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#more-menu,#search-panel,#more-toggle,#search-toggle'))closeMenus();});
const composer = $('#map-question'), suggestions = $('#map-suggestions');
composer.onfocus = () => {
  if (!book || !concept || !$('#chat-overlay').hidden) return;
  suggestions.replaceChildren();
  for (const edge of book.connectors.filter(e => e.sourceConceptId === concept.id).slice(0,2)) {
    const b = document.createElement('button'); b.type='button'; b.textContent=edge.question;
    b.onclick=()=>{composer.value=edge.question;suggestions.hidden=true;composer.focus();};
    suggestions.append(b);
  }
  suggestions.hidden = Boolean(composer.value) || !suggestions.childElementCount;
};
composer.oninput = () => { suggestions.hidden = true; };
document.addEventListener('pointerdown', e=>{if(!e.target.closest('#ask-bar'))suggestions.hidden=true;});
$('#ask-concept').onclick=()=>$('#chat-overlay').hidden?openChat():closeChat();$('#read-mode').onclick=()=>{if(!$('#chat-overlay').hidden)closeChat();};$('#selection-ask').onclick=()=>openChat(quote);$('#close-chat').onclick=closeChat;
$('#chat-suggestions').onclick=e=>{const button=e.target.closest('button');if(!button)return;if(button.dataset.suggestedEdge){const edge=book.connectors.find(e=>e.id===button.dataset.suggestedEdge&&e.sourceConceptId===concept.id);if(edge)navigate(edge.destinationConceptId,edge.id);return;}composer.value=button.textContent;$('#ask-bar').requestSubmit();};
$('#ask-bar').onsubmit=async e=>{
  e.preventDefault();
  const input=composer,question=input.value.trim();
  if(!question||$('#send-chat').disabled)return;
  suggestions.hidden=true;
  if($('#chat-overlay').hidden)openChat();
  $('#chat-suggestions').replaceChildren();
  composer.placeholder='Ask a follow-up…';
  const messages=$('#chat-messages');const user=document.createElement('div');user.className='chat-message user';user.textContent=question;user.setAttribute('aria-label','You: '+question);messages.append(user);messages.scrollTop=messages.scrollHeight;input.value='';$('#send-chat').disabled=true;const indicator=$('#chat-status');indicator.dataset.busy='true';indicator.textContent=window.__AHA_GEMINI__?'Asking Gemini…':'Reading…';controller=new AbortController();const signal=controller.signal;try{const response=window.__AHA_STATIC__&&!window.__AHA_GEMINI__?null:await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json','x-aha-learner':learnerId()},body:JSON.stringify({bookId:book.id,conceptId:concept.id,quote,question,history:chatHistory.slice(-8)}),signal}).catch(error=>{if(signal.aborted)throw error;return null});let result;
if(response?.ok){result=await response.json();}
else if(!response||response.status>=500||[403,404,405,429].includes(response.status)){
  $('#chat-status').textContent='Reading… The first question downloads 65 MB.';
  const {answerFromBook}=await import('/local-qa.js');
  result=await answerFromBook(question,book,concept,signal,message=>{if(!signal.aborted)indicator.textContent=message});
}else{const error=await response.json();throw new Error(error.error||'Could not get a response.');}const answer=document.createElement('div');answer.className='chat-message';answer.textContent=result.answer;messages.append(answer);
try {
  const historyKey='ahaPath:questions:'+book.id;
  const entries=JSON.parse(localStorage.getItem(historyKey)||'[]');
  entries.push({question,conceptId:concept.id,needsReview:result.needsReview===true,source:result.source||concept.title});
  localStorage.setItem(historyKey,JSON.stringify(entries.slice(-200)));
} catch {}
chatHistory.push({role:'user',content:question},{role:'assistant',content:result.answer});if(result.connectorId){const edge=book.connectors.find(e=>e.id===result.connectorId&&e.sourceConceptId===concept.id);if(edge){const button=document.createElement('button');button.className='question';button.textContent=edge.question;button.dataset.edge=edge.id;messages.append(button);}}$('#chat-status').textContent=result.source?'From '+result.source:(result.provider||'AI');}catch(error){if(error.name!=='AbortError'){$('#chat-status').textContent=error.message;input.value=question;}}finally{if(controller.signal===signal){indicator.dataset.busy='false';$('#send-chat').disabled=false;}messages.scrollTop=messages.scrollHeight;}};
function sourceList(c){
  const items=book.resources.filter(r=>c.resourceIds.includes(r.id));
  if(!items.length)return '';
  return `<details><summary>Sources</summary>${items.map(r=>`<p>${/^https?:/.test(r.url||'')?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)} ↗</a>`:esc(r.label)}</p>`).join('')}</details>`;
}
function mathText(text){return text.split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g).map(part=>part.startsWith('$')?katex.renderToString(part.slice(part.startsWith('$$')?2:1,part.startsWith('$$')?-2:-1),{displayMode:part.startsWith('$$'),throwOnError:false,trust:false}):esc(part)).join('');}

document.addEventListener('click',e=>{const b=e.target.closest('[data-edge-preview]');if(b){const edge=book.connectors.find(x=>x.id===b.dataset.edgePreview);navigate(edge.sourceConceptId);}});

function dismissReader() {
  setMap(true);
  history.replaceState(null,'','/?book='+encodeURIComponent(book.id));
  document.querySelector('.orb.current')?.focus({preventScroll:true});
}
$('#reader-close').onclick=dismissReader;
function passageText(text){
  const anchor=factAnchors[concept.id];
  if(!anchor || !text.includes(anchor))return mathText(text);
  const at=text.indexOf(anchor);
  return mathText(text.slice(0,at))+(factCallouts[concept.id]?'<span class="fact-highlight" role="button" tabindex="0" aria-expanded="false" aria-controls="fact-callout">':'<span>')+mathText(anchor)+'</span>'+mathText(text.slice(at+anchor.length));
}

function inlineFacts(paragraph){
  if(!paragraph.includes(factAnchors[concept.id]))return '';
  const callout=factCallouts[concept.id];
  if(!callout)return '';
  return `<aside class="inline-fact-callout" id="fact-callout" hidden>${esc(callout)}</aside>`;
}

// An underlined key sentence opens its plain-language version on request.
function toggleCallout(event){
  const key=event.target.closest?.('.fact-highlight');
  if(!key||getSelection()?.toString()||event.target.closest('mark'))return;
  if(event.type==='keydown'){if(event.key!=='Enter'&&event.key!==' ')return;event.preventDefault();}
  const callout=$('#fact-callout');callout.hidden=!callout.hidden;
  key.setAttribute('aria-expanded',String(!callout.hidden));
}
document.addEventListener('click',toggleCallout);
document.addEventListener('keydown',toggleCallout);

// Interactive widget triggers — keyed by concept ID and a substring of the
// paragraph that should precede the widget.
const widgetTriggers={
  'mf-concept-shrinking-interval':'these values approach a single number.',
  'bf-concept-diffusion-mechanism':'The difference between the two crossing rates is net movement.',
  'mf-concept-derivative':'The derivative tells you how fast one quantity is changing at a particular moment.',
  'bf-concept-hemoglobin-loading':'Binding one oxygen makes other sites more likely to bind it.',
};

function inlineWidget(paragraph){
  const trigger=widgetTriggers[concept.id];
  if(!trigger||!paragraph.includes(trigger))return '';
  if(concept.id==='mf-concept-shrinking-interval')return secantWidget();
  if(concept.id==='bf-concept-diffusion-mechanism')return diffusionWidget();
  if(concept.id==='mf-concept-derivative')return speedometerWidget();
  if(concept.id==='bf-concept-hemoglobin-loading')return odcWidget();
  return '';
}

function secantWidget(){
  return `<div class="widget" id="widget-secant" aria-label="Secant to tangent interactive">
  <div class="widget-label">Secant to tangent</div>
  <div class="widget-canvas-wrap"><canvas id="secant-canvas" width="460" height="240"></canvas></div>
  <div class="widget-controls">
    <label for="secant-h">h = <strong id="secant-h-val">1.000</strong></label>
    <input type="range" id="secant-h" min="1" max="1000" value="1" step="1" aria-label="Interval width h">
    <span class="widget-output">Slope: <strong id="secant-slope">—</strong></span>
  </div>
</div>`;
}

function diffusionWidget(){
  return `<div class="widget" id="widget-diffusion" aria-label="Diffusion particle simulation">
  <div class="widget-label">Diffusion</div>
  <div class="widget-canvas-wrap"><canvas id="diffusion-canvas" width="460" height="200"></canvas></div>
  <div class="widget-controls">
    <button id="diffusion-reset" type="button">Reset</button>
    <span class="widget-output">Left: <strong id="diff-left">—</strong> &nbsp; Right: <strong id="diff-right">—</strong></span>
  </div>
</div>`;
}

function speedometerWidget(){
  return `<div class="widget" id="widget-speedometer" aria-label="Instantaneous speed interactive">
  <div class="widget-label">Speed at one instant, <em>f(t) = t²</em></div>
  <div class="widget-canvas-wrap"><canvas id="speed-canvas" width="460" height="220"></canvas></div>
  <div class="widget-controls">
    <label for="speed-t">t = <strong id="speed-t-val">1.5</strong> s</label>
    <input type="range" id="speed-t" min="10" max="30" value="15" step="1" aria-label="Time t">
    <span class="widget-output">Speed: <strong id="speed-val">—</strong> m/s</span>
  </div>
</div>`;
}

function odcWidget(){
  return `<div class="widget" id="widget-odc" aria-label="Oxygen-haemoglobin dissociation curve">
  <div class="widget-label">Oxygen–haemoglobin dissociation curve</div>
  <div class="widget-canvas-wrap"><canvas id="odc-canvas" width="460" height="220"></canvas></div>
  <div class="widget-controls">
    <label for="odc-po2">pO₂ = <strong id="odc-po2-val">100</strong> mmHg</label>
    <input type="range" id="odc-po2" min="0" max="150" value="100" step="1" aria-label="Oxygen partial pressure">
    <span class="widget-output">Saturation: <strong id="odc-sat">—</strong>%</span>
  </div>
</div>`;
}

function mountWidgets(){
  mountSecant();
  mountDiffusion();
  mountSpeedometer();
  mountODC();
}

// Draw at the screen's pixel density while the figure code keeps its own coordinates.
function crisp(canvas){
  const W=canvas.width,H=canvas.height,scale=Math.max(2,Math.ceil(devicePixelRatio||1));
  canvas.width=W*scale;canvas.height=H*scale;
  const ctx=canvas.getContext('2d');ctx.scale(scale,scale);
  return {ctx,W,H};
}

function mountSecant(){
  const canvas=document.getElementById('secant-canvas');
  if(!canvas)return;
  const {ctx,W,H}=crisp(canvas);
  const slider=document.getElementById('secant-h');
  const hVal=document.getElementById('secant-h-val');
  const slopeEl=document.getElementById('secant-slope');
  const a=1; // fixed left point on f(x)=x²
  function f(x){return x*x;}
  function draw(){
    const raw=slider.value;
    const h=raw/1000; // 1→0.001
    hVal.textContent=h.toFixed(3);
    const slope=(f(a+h)-f(a))/h;
    slopeEl.textContent=slope.toFixed(4);
    ctx.clearRect(0,0,W,H);
    // coordinate mapping: x ∈ [-0.5, 3.5], y ∈ [-0.5, 9]
    const xMin=-0.5,xMax=3.5,yMin=-0.5,yMax=9;
    function px(x){return (x-xMin)/(xMax-xMin)*W;}
    function py(y){return H-(y-yMin)/(yMax-yMin)*H;}
    // grid
    ctx.strokeStyle='#eeeeee';ctx.lineWidth=1;
    for(let gx=0;gx<=3;gx++){ctx.beginPath();ctx.moveTo(px(gx),0);ctx.lineTo(px(gx),H);ctx.stroke();}
    for(let gy=0;gy<=8;gy+=2){ctx.beginPath();ctx.moveTo(0,py(gy));ctx.lineTo(W,py(gy));ctx.stroke();}
    // axes
    ctx.strokeStyle='#b4b4b4';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(px(0),0);ctx.lineTo(px(0),H);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,py(0));ctx.lineTo(W,py(0));ctx.stroke();
    // curve f(x)=x²
    ctx.strokeStyle='#a3a3a3';ctx.lineWidth=2;
    ctx.beginPath();
    for(let i=0;i<=200;i++){const x=xMin+i*(xMax-xMin)/200;const y=f(x);if(i===0)ctx.moveTo(px(x),py(y));else ctx.lineTo(px(x),py(y));}
    ctx.stroke();
    // tangent line at a (slope=2a=2)
    const tanSlope=2*a;
    ctx.strokeStyle='#6a6a6a';ctx.lineWidth=1.5;ctx.setLineDash([6,4]);
    ctx.beginPath();
    ctx.moveTo(px(xMin),py(f(a)+tanSlope*(xMin-a)));
    ctx.lineTo(px(xMax),py(f(a)+tanSlope*(xMax-a)));
    ctx.stroke();ctx.setLineDash([]);
    // secant line
    const alpha=Math.min(1,Math.pow(h,0.15)); // fades as h→0
    ctx.strokeStyle=`rgba(28,28,28,${0.3+0.7*alpha})`;ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(px(xMin),py(f(a)+slope*(xMin-a)));
    ctx.lineTo(px(xMax),py(f(a)+slope*(xMax-a)));
    ctx.stroke();
    // points
    [[a,f(a)],[a+h,f(a+h)]].forEach(([x,y],i)=>{
      ctx.beginPath();ctx.arc(px(x),py(y),i===0?5:4,0,Math.PI*2);
      ctx.fillStyle=i===0?'#1c1c1c':'#1c1c1c';ctx.fill();
    });
    // labels
    ctx.fillStyle='#555555';ctx.font='11px system-ui';
    ctx.fillText('f(x) = x²',px(2.3),py(5.2));
    ctx.fillStyle='#6a6a6a';ctx.fillText('tangent',px(0.1),py(0.6));
  }
  draw();
  slider.addEventListener('input',draw);
}

function mountDiffusion(){
  const canvas=document.getElementById('diffusion-canvas');
  if(!canvas)return;
  const {ctx,W,H}=crisp(canvas);
  const leftEl=document.getElementById('diff-left');
  const rightEl=document.getElementById('diff-right');
  const R=5,MID=W/2;
  let particles=[];
  function init(){
    particles=[];
    for(let i=0;i<40;i++)particles.push({x:20+Math.random()*(MID-40),y:20+Math.random()*(H-40),vx:(Math.random()-0.5)*1.6,vy:(Math.random()-0.5)*1.6,side:'L'});
    for(let i=0;i<8;i++)particles.push({x:MID+20+Math.random()*(MID-40),y:20+Math.random()*(H-40),vx:(Math.random()-0.5)*1.6,vy:(Math.random()-0.5)*1.6,side:'R'});
  }
  function step(){
    if(!canvas.isConnected){return;}  // stop if navigated away
    for(const p of particles){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<R){p.x=R;p.vx*=-1;}
      if(p.x>W-R){p.x=W-R;p.vx*=-1;}
      if(p.y<R){p.y=R;p.vy*=-1;}
      if(p.y>H-R){p.y=H-R;p.vy*=-1;}
      // membrane crossing: gap of 8px centred at MID
      const gap=8;
      if(p.vx>0&&p.x>MID-gap&&p.x<MID+gap){if(Math.random()<0.08){}else if(p.x>MID){p.side='R';}else{p.side='L';}}
      if(p.x>MID&&p.side==='L'){p.side='R';}
      if(p.x<MID&&p.side==='R'){p.side='L';}
    }
    draw();
    widgetRaf=requestAnimationFrame(step);
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    // halves
    ctx.fillStyle='#f3f3f2';ctx.fillRect(0,0,MID,H);
    ctx.fillStyle='#fafafa';ctx.fillRect(MID,0,MID,H);
    // membrane
    ctx.strokeStyle='#8e8e8e';ctx.lineWidth=2;ctx.setLineDash([6,4]);
    ctx.beginPath();ctx.moveTo(MID,0);ctx.lineTo(MID,H);ctx.stroke();ctx.setLineDash([]);
    // labels
    ctx.fillStyle='#555555';ctx.font='11px system-ui';
    ctx.fillText('High concentration',10,16);
    ctx.fillText('Low concentration',MID+8,16);
    // particles
    for(const p of particles){
      ctx.beginPath();ctx.arc(p.x,p.y,R,0,Math.PI*2);
      ctx.fillStyle=p.side==='L'?'#1c1c1c':'#a3a3a3';ctx.fill();
    }
    const L=particles.filter(p=>p.side==='L').length;
    const Rn=particles.length-L;
    leftEl.textContent=L;rightEl.textContent=Rn;
  }
  init();step();
  document.getElementById('diffusion-reset').addEventListener('click',()=>{cancelAnimationFrame(widgetRaf);init();step();});
}

function mountSpeedometer(){
  const canvas=document.getElementById('speed-canvas');
  if(!canvas)return;
  const {ctx,W,H}=crisp(canvas);
  const slider=document.getElementById('speed-t');
  const tValEl=document.getElementById('speed-t-val');
  const speedEl=document.getElementById('speed-val');
  function f(t){return t*t;}
  function draw(){
    const t=slider.value/10; // 1.0–3.0
    tValEl.textContent=t.toFixed(1);
    const deriv=2*t;
    speedEl.textContent=deriv.toFixed(1);
    ctx.clearRect(0,0,W,H);
    const tMin=0,tMax=3.5,yMin=0,yMax=12;
    function px(x){return (x-tMin)/(tMax-tMin)*W;}
    function py(y){return H-(y-yMin)/(yMax-yMin)*H;}
    // grid
    ctx.strokeStyle='#eeeeee';ctx.lineWidth=1;
    for(let gt=0;gt<=3;gt++){ctx.beginPath();ctx.moveTo(px(gt),0);ctx.lineTo(px(gt),H);ctx.stroke();}
    for(let gy=0;gy<=10;gy+=2){ctx.beginPath();ctx.moveTo(0,py(gy));ctx.lineTo(W,py(gy));ctx.stroke();}
    // axes
    ctx.strokeStyle='#b4b4b4';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(px(0),0);ctx.lineTo(px(0),H);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,py(0));ctx.lineTo(W,py(0));ctx.stroke();
    // axis labels
    ctx.fillStyle='#6a6a6a';ctx.font='10px system-ui';
    ctx.fillText('t (s)',px(3.3),py(0.4));
    ctx.fillText('position (m)',px(0.05),14);
    // curve
    ctx.strokeStyle='#a3a3a3';ctx.lineWidth=2;
    ctx.beginPath();
    for(let i=0;i<=200;i++){const x=tMin+i*(tMax-tMin)/200;if(i===0)ctx.moveTo(px(x),py(f(x)));else ctx.lineTo(px(x),py(f(x)));}
    ctx.stroke();
    // tangent at t
    ctx.strokeStyle='#1c1c1c';ctx.lineWidth=2;
    const ext=1.2;
    ctx.beginPath();
    ctx.moveTo(px(t-ext),py(f(t)+deriv*(t-ext-t)));
    ctx.lineTo(px(t+ext),py(f(t)+deriv*(t+ext-t)));
    ctx.stroke();
    // current point
    ctx.beginPath();ctx.arc(px(t),py(f(t)),5,0,Math.PI*2);
    ctx.fillStyle='#1c1c1c';ctx.fill();
    // speedometer arc
    const cx=W-52,cy=H-45,rad=32;
    ctx.strokeStyle='#dededd';ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(cx,cy,rad,Math.PI,2*Math.PI);ctx.stroke();
    const maxSpeed=7;
    const angle=Math.PI+Math.min(deriv/maxSpeed,1)*Math.PI;
    ctx.strokeStyle='#1c1c1c';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+rad*0.85*Math.cos(angle),cy+rad*0.85*Math.sin(angle));ctx.stroke();
    ctx.fillStyle='#555555';ctx.font='10px system-ui';
    ctx.fillText('speed',cx-13,cy+12);
  }
  draw();
  slider.addEventListener('input',draw);
}

function mountODC(){
  const canvas=document.getElementById('odc-canvas');
  if(!canvas)return;
  const {ctx,W,H}=crisp(canvas);
  const slider=document.getElementById('odc-po2');
  const po2El=document.getElementById('odc-po2-val');
  const satEl=document.getElementById('odc-sat');
  // Hill equation approximation: S = pO2^n / (p50^n + pO2^n), n=2.7, p50=27
  const n=2.7,p50=27;
  function sat(p){return p<=0?0:Math.pow(p,n)/(Math.pow(p50,n)+Math.pow(p,n))*100;}
  function draw(){
    const po2=Number(slider.value);
    po2El.textContent=po2;
    const s=sat(po2).toFixed(1);
    satEl.textContent=s;
    ctx.clearRect(0,0,W,H);
    const xMin=0,xMax=150,yMin=0,yMax=105;
    function px(x){return (x-xMin)/(xMax-xMin)*W;}
    function py(y){return H-(y-yMin)/(yMax-yMin)*H;}
    // grid
    ctx.strokeStyle='#eeeeee';ctx.lineWidth=1;
    for(let gx=0;gx<=150;gx+=30){ctx.beginPath();ctx.moveTo(px(gx),0);ctx.lineTo(px(gx),H);ctx.stroke();}
    for(let gy=0;gy<=100;gy+=20){ctx.beginPath();ctx.moveTo(0,py(gy));ctx.lineTo(W,py(gy));ctx.stroke();}
    // axes
    ctx.strokeStyle='#b4b4b4';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(px(0),0);ctx.lineTo(px(0),H);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,py(0));ctx.lineTo(W,py(0));ctx.stroke();
    ctx.fillStyle='#6a6a6a';ctx.font='10px system-ui';
    ctx.fillText('pO₂ (mmHg)',px(118),py(2));
    ctx.fillText('Saturation %',px(1),13);
    // S-curve
    ctx.strokeStyle='#1c1c1c';ctx.lineWidth=2.5;
    ctx.beginPath();
    for(let i=0;i<=300;i++){const p=i*xMax/300;const y=sat(p);if(i===0)ctx.moveTo(px(p),py(y));else ctx.lineTo(px(p),py(y));}
    ctx.stroke();
    // reference lines: venous (40) and alveolar (100)
    [[40,'#6a6a6a','venous ~40'],[100,'#6a6a6a','alveoli ~100']].forEach(([ref,col,lbl])=>{
      ctx.strokeStyle=col;ctx.lineWidth=1;ctx.setLineDash([4,3]);
      ctx.beginPath();ctx.moveTo(px(ref),py(0));ctx.lineTo(px(ref),py(sat(ref)));ctx.stroke();
      ctx.beginPath();ctx.moveTo(px(0),py(sat(ref)));ctx.lineTo(px(ref),py(sat(ref)));ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle=col;ctx.font='10px system-ui';ctx.fillText(lbl,px(Number(ref)+2),py(sat(Number(ref))-3));
    });
    // current point
    const sx=sat(po2);
    ctx.beginPath();ctx.arc(px(po2),py(sx),5,0,Math.PI*2);
    ctx.fillStyle='#1c1c1c';ctx.fill();
    // drop lines for current point
    ctx.strokeStyle='#1c1c1c66';ctx.lineWidth=1;ctx.setLineDash([3,3]);
    ctx.beginPath();ctx.moveTo(px(po2),py(sx));ctx.lineTo(px(po2),py(0));ctx.stroke();
    ctx.beginPath();ctx.moveTo(px(po2),py(sx));ctx.lineTo(px(0),py(sx));ctx.stroke();
    ctx.setLineDash([]);
  }
  draw();
  slider.addEventListener('input',draw);
}

function resetProfessorComposer(){
  $('#professor-compose').hidden=true;
  $('#professor-question').value='';
  $('#note-status').textContent='';
}
$('#note-professor').onclick=()=>{
  $('#professor-compose').hidden=false;
  $('#professor-question').focus();
};
$('#send-professor-question').onclick=()=>{
  const input=$('#professor-question'),question=input.value.trim();
  if(!question){input.focus();return;}
  try{
    const key='ahaPath:professor-question:'+book.id+':'+crypto.randomUUID();
    localStorage.setItem(key,JSON.stringify({question,conceptId:concept.id,quote:$('#note-quote').textContent,time:Date.now()}));
    resetProfessorComposer();
    $('#note-status').textContent='Sent.';
  }catch{$('#note-status').textContent='Could not save the question on this device.'}
};
$('#note-ai').onclick=()=>{
  chatFromNote=true;$('#note-floater').hidden=true;
  openChat($('#note-quote').textContent);
  composer.value=$('#note-input').value.slice(0,2000);
  composer.focus();
};

function learnerId(){
  let id=localStorage.getItem('ahaPath:learnerId');
  if(!id){id=crypto.randomUUID();localStorage.setItem('ahaPath:learnerId',id);}
  return id;
}

if(document.documentElement.classList.contains('awaiting-role')) await new Promise(resolve=>window.addEventListener('aha-signin',resolve,{once:true}));
try{books=await api('/api/textbooks');state=await api('/api/state');const params=new URLSearchParams(location.search);await loadBook(books.find(b=>b.id===params.get('book'))?.id||'cv-mechanics',params.get('concept'));if(!params.has('concept'))setMap(true);}catch(error){status(error.message);$('#concept-content').innerHTML='<h1>Your workspace could not load.</h1><p>Check the local server and reload this page.</p>';}
