import katex from '/vendor/katex/katex.mjs';
import {createGraph} from './graph.js';
const $=s=>document.querySelector(s),esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.body.append($('#chat-overlay'));
const status=message=>{$('#app-status').textContent=message;};
let books=[],book,concept,state={notes:[],journeys:{}},quote='',savedRange=null,mapMode=false,prior=[],chatHistory=[],controller,navBusy=false;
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
 }else throw new Error('Unknown action');
 localStorage.setItem(stateKey,JSON.stringify(saved));return saved;
}
const graph=await createGraph($('#graph-canvas'),$('#node-labels'),id=>navigate(id),()=>setMap(true));
function setMap(value){mapMode=value;document.body.classList.toggle('map-mode',value);$('#map-summary').hidden=!value;$('#map-toggle').textContent=value?'Read concept':'Explore map';graph.setMode(value);hideSelection();$('#graph-stage').inert=!value;$('#map-suggestions').hidden=true;if(value){$('#note-floater').hidden=true;$('#chat-overlay').hidden=true;controller?.abort();}}
function hideSelection(){$('#selection-tools').hidden=true;}
function loadBook(id,entryId){book=books.find(b=>b.id===id);graph.load(book);prior=[];const remembered=state.journeys[book.id]?.at(-1)?.conceptId;const target=book.concepts.some(c=>c.id===entryId)?entryId:remembered||book.concepts[0].id;if(entryId)return navigate(target,undefined,false);
concept=book.concepts.find(c=>c.id===target);chatHistory=[];controller?.abort();render();setMap(true);history.replaceState(null,'','/?book='+encodeURIComponent(book.id));return Promise.resolve();}
async function navigate(id,viaConnectorId,remember=true){if(navBusy)return;const next=book.concepts.find(c=>c.id===id);if(!next)return;navBusy=true;
 try{if(remember&&concept&&concept.id!==id)prior.push(concept.id);const steps=state.journeys[book.id]??[];if(steps.at(-1)?.conceptId!==id){state=await api('/api/journey',{bookId:book.id,conceptId:id,...(viaConnectorId && steps.at(-1)?.conceptId===concept?.id?{viaConnectorId}:{})});}concept=next;quote='';savedRange=null;chatHistory=[];controller?.abort();$('#chat-overlay').hidden=true;$('#note-floater').hidden=true;document.body.classList.remove('library-expanded');$('#library-toggle').setAttribute('aria-expanded','false');setMap(false);render();history.replaceState(null,'',`/?book=${encodeURIComponent(book.id)}&concept=${encodeURIComponent(id)}`);status('');}
 catch(error){status(error.message);}finally{navBusy=false;}}
function render(){
 $('#books').innerHTML=books.map((b,i)=>`<button data-book="${esc(b.id)}" aria-pressed="${b.id===book.id}">${i===0?'Biology':'Mathematics'}</button>`).join('');
 $('#concept-list').innerHTML=book.concepts.map(c=>`<button class="concept-button" data-concept="${esc(c.id)}" ${c.id===concept.id?'aria-current="page"':''}>${esc(c.title)}</button>`).join('');
 $('#subject-label').textContent=book.topics.find(t=>t.conceptIds.includes(concept.id))?.name||book.title;
 const parts=concept.body.split(/\n\s*\n/).filter(Boolean);let paragraphs=parts;
 if(parts.length===1){const sentences=concept.body.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)||[concept.body];paragraphs=[];for(let i=0;i<sentences.length;i+=2)paragraphs.push(sentences.slice(i,i+2).join(' '));}
 const objectives=book.objectives.filter(o=>o.appliedFactIds.some(id=>concept.factIds.includes(id)));
 const goals=objectives.length?objectives:[{skill:'Explain',content:concept.title}];
 const outgoing=book.connectors.filter(e=>e.sourceConceptId===concept.id);
 $('#concept-content').innerHTML=`<h1>${esc(concept.title)}</h1>${goals.map(o=>`<div class="learning-objective"><b>${esc(o.skill)}</b><span>${esc(o.content)}</span></div>`).join('')}<div class="passage" id="passage">${paragraphs.map((p,i)=>`<p>${passageText(p.trim(),i)}${resourcePills(i)}</p>`).join('')}</div><section class="next-questions"><h2>What are you wondering next?</h2>${outgoing.map(e=>`<button class="question" data-edge="${esc(e.id)}"><strong>${esc(e.question)}</strong><small>${esc(book.concepts.find(c=>c.id===e.destinationConceptId).title)}</small></button>`).join('')}</section><details class="tool"><summary>Facts and connections</summary>${book.facts.filter(f=>concept.factIds.includes(f.id)).map(f=>`<p><span class="fact-highlight">${esc(f.statement)}</span></p><small>${esc(f.provenance)}</small><p>${book.concepts.filter(c=>c.factIds.includes(f.id)&&c.id!==concept.id).map(c=>`<button data-concept="${esc(c.id)}">${esc(c.title)}</button>`).join('')}</p>`).join('')}</details>`;
 $('#resources').innerHTML=book.resources.filter(r=>book.concepts.some(c=>(state.journeys[book.id]??[]).some(step=>step.conceptId===c.id)&&c.resourceIds.includes(r.id))).map(r=>`<div class="resource">${r.url&&/^https?:/.test(r.url)?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)} ↗</a>`:esc(r.label)}<small>${esc(r.kind)}${r.url?'':' · awaiting educator resource'}</small></div>`).join('')||'<p>Educator-selected resources will appear here.</p>';
 $('#objectives').innerHTML=book.objectives.filter(o=>o.appliedFactIds.some(f=>concept.factIds.includes(f))).map(o=>`<div class="objective"><strong>${esc(o.skill)}</strong><p>${esc(o.content)}</p>${book.tools.filter(t=>o.requiredToolIds.includes(t.id)).map(t=>`<details class="tool"><summary>${esc(t.name)}</summary><p>${esc(t.description)}</p></details>`).join('')}</div>`).join('')||'<p>Practice and tools will build on this foundation.</p>';
 renderNotes();const route=state.journeys[book.id]??[];const covered=new Set(route.map(s=>s.conceptId)).size;$('#journey-count').textContent=`${covered} of ${book.concepts.length} concepts explored · ${Math.round(covered/book.concepts.length*100)}% coverage`;$('#go-back').disabled=prior.length===0;graph.select(concept.id,route);

 $('#map-edge-list').innerHTML=book.connectors.map(e=>`<button data-edge-preview="${esc(e.id)}">${esc(e.question)}</button>`).join('');
 $('#reader').scrollTop=0;if(!mapMode)window.scrollTo(0,0);
}
function renderNotes(){const notes=state.notes.filter(n=>n.bookId===book.id&&n.conceptId===concept.id);$('#note-count').textContent=notes.length;$('#saved-notes').innerHTML=notes.map(n=>`<div class="note-card"><blockquote>${esc(n.quote)}</blockquote><p>${esc(n.text)}</p></div>`).join('')||'<p>No notes for this concept yet.</p>';restoreHighlights(notes);}
function restoreHighlights(notes){
 const root=$('#passage');if(!root)return;
 for(const mark of root.querySelectorAll('mark'))mark.replaceWith(...mark.childNodes);root.normalize();
 for(const note of notes){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let full='',node;
  while((node=walker.nextNode())){if(node.parentElement?.closest('mark'))continue;nodes.push({node,start:full.length});full+=node.textContent;}
  const index=full.indexOf(note.quote);if(index<0)continue;const end=index+note.quote.length;
  const first=nodes.find(n=>index>=n.start&&index<n.start+n.node.length),last=nodes.find(n=>end>n.start&&end<=n.start+n.node.length);if(!first||!last)continue;
  try{const range=document.createRange();range.setStart(first.node,index-first.start);range.setEnd(last.node,end-last.start);const mark=document.createElement('mark');mark.append(range.extractContents());range.insertNode(mark);mark.tabIndex=0;mark.setAttribute('role','button');mark.setAttribute('aria-label','Open saved note');const open=()=>{resetProfessorComposer();$('#note-quote').textContent=note.quote;$('#note-input').value=note.text;$('#note-input').readOnly=true;$('#save-note').hidden=true;quote=note.quote;$('#note-floater').hidden=false;};mark.onclick=open;mark.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};}catch{}
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(b){document.body.classList.remove('library-expanded');$('#library-toggle').setAttribute('aria-expanded','false');loadBook(b.dataset.book).then(()=>setMap(true));return;}const edge=e.target.closest('[data-edge]');if(edge){const conn=book.connectors.find(c=>c.id===edge.dataset.edge);if(conn)navigate(conn.destinationConceptId,conn.id);return;}const c=e.target.closest('[data-concept]');if(c)navigate(c.dataset.concept);});
$('#map-toggle').onclick=()=>mapMode?navigate(concept.id):setMap(true);$('#return-reading').onclick=()=>setMap(false);$('#reset-map').onclick=()=>graph.resetView();$('#motion-toggle').onclick=e=>{const button=e.currentTarget,paused=button.getAttribute('aria-pressed')==='false';graph.setPaused(paused);button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'Resume motion':'Pause motion';};
$('#go-back').onclick=()=>{const id=prior.pop();if(id)navigate(id,undefined,false);};
function showSelection(){const s=getSelection(),passage=$('#passage');if(!s||s.isCollapsed||!passage?.contains(s.anchorNode)||!passage.contains(s.focusNode)){hideSelection();return;}quote=s.toString().trim();if(!quote){hideSelection();return;}savedRange=s.getRangeAt(0).cloneRange();const r=savedRange.getBoundingClientRect();const toolbar=$('#selection-tools');toolbar.hidden=false;const width=toolbar.getBoundingClientRect().width;toolbar.style.left=Math.max(8,Math.min(innerWidth-width-8,r.left+r.width/2-width/2))+'px';toolbar.style.top=Math.max(8,r.top-48)+'px';}
document.addEventListener('pointerup',e=>{if(e.target.closest('.selection-tools,#note-floater,#chat-overlay'))return;setTimeout(showSelection,0);});document.addEventListener('keyup',e=>{if(e.key==='Shift'||e.key.startsWith('Arrow'))showSelection();if(e.key==='Escape'){hideSelection();$('#note-floater').hidden=true;closeChat();}});document.addEventListener('scroll',hideSelection,true);
$('#selection-note').onpointerdown=e=>e.preventDefault();$('#selection-note').onclick=()=>{resetProfessorComposer();hideSelection();$('#note-input').readOnly=false;$('#save-note').hidden=false;$('#note-quote').textContent=quote;$('#note-floater').hidden=false;$('#note-input').value='';$('#note-status').textContent='';$('#note-input').focus();};$('#close-note').onclick=()=>{$('#note-floater').hidden=true;$('#reader').focus();};
$('#save-note').onclick=async()=>{const text=$('#note-input').value.trim();if(!text){$('#note-status').textContent='Write a note first.';return;}$('#save-note').disabled=true;try{state=await api('/api/notes',{bookId:book.id,conceptId:concept.id,quote,text});renderNotes();$('#note-floater').hidden=true;status('Note saved on this device.');}catch(error){$('#note-status').textContent=error.message;}finally{$('#save-note').disabled=false;}};
$('#selection-resources').onclick=()=>{hideSelection();$('#resources').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});setMap(true);};
function openChat(selectedQuote=''){quote=selectedQuote;$('#chat-overlay').hidden=false;$('#chat-context-label').textContent=concept.title;$('#chat-quote').textContent=quote;$('#chat-quote').hidden=!quote;$('#chat-messages').innerHTML='<p class="chat-welcome"></p>';chatHistory=[];$('#chat-status').dataset.busy='false';$('#chat-status').textContent=window.__AHA_GEMINI__?'Gemini receives your question and chapter context.':'On-device DistilBERT · first use downloads about 65 MB.';const outgoingQuestions=book.connectors.filter(e=>e.sourceConceptId===concept.id).slice(0,3);$('#chat-suggestions').innerHTML=outgoingQuestions.map(e=>`<button class="suggestion" data-suggested-edge="${esc(e.id)}">${esc(e.question)}</button>`).join('')+(window.__AHA_STATIC__?'':['Explain the foundations','Give me a worked example'].map(s=>`<button class="suggestion">${esc(s)}</button>`).join(''));$('#chat-question').focus();hideSelection();}
let chatFromNote=false;
function closeChat(){if(chatFromNote){chatFromNote=false;$('#note-floater').hidden=false;}controller?.abort();$('#chat-overlay').hidden=true;(mapMode ? composer : $('#reader')).focus();}
$('#library-toggle').onclick = event => {
  const expanded = document.body.classList.toggle('library-expanded');
  event.currentTarget.setAttribute('aria-expanded', String(expanded));
};
const composer = $('#map-question'), suggestions = $('#map-suggestions');
composer.onfocus = () => {
  if (!book || !concept) return;
  suggestions.replaceChildren();
  for (const edge of book.connectors.filter(e => e.sourceConceptId === concept.id).slice(0,3)) {
    const b = document.createElement('button'); b.type='button'; b.textContent=edge.question;
    b.onclick=()=>{composer.value=edge.question;suggestions.hidden=true;composer.focus();};
    suggestions.append(b);
  }
  suggestions.hidden = Boolean(composer.value) || !suggestions.childElementCount;
};
composer.oninput = () => { suggestions.hidden = true; };
document.addEventListener('pointerdown', e=>{if(!e.target.closest('#ask-bar'))suggestions.hidden=true;});
$('#ask-bar').onsubmit = e => {
  e.preventDefault();
  const question=composer.value.trim();
  if(!question)return;
  suggestions.hidden=true;openChat();$('#chat-question').value=question;composer.value='';$('#chat-form').requestSubmit();
};
$('#ask-concept').onclick=()=>openChat();$('#selection-ask').onclick=()=>openChat(quote);$('#close-chat').onclick=closeChat;
$('#chat-suggestions').onclick=e=>{const button=e.target.closest('button');if(!button)return;if(button.dataset.suggestedEdge){const edge=book.connectors.find(e=>e.id===button.dataset.suggestedEdge&&e.sourceConceptId===concept.id);if(edge)navigate(edge.destinationConceptId,edge.id);return;}$('#chat-question').value=button.textContent;$('#chat-form').requestSubmit();};
$('#chat-form').onsubmit=async e=>{e.preventDefault();const input=$('#chat-question'),question=input.value.trim();if(!question)return;const messages=$('#chat-messages');messages.querySelector('.chat-welcome')?.remove();const user=document.createElement('div');user.className='chat-message user';user.textContent=question;messages.append(user);input.value='';$('#send-chat').disabled=true;const indicator=$('#chat-status');indicator.dataset.busy='true';indicator.textContent=window.__AHA_GEMINI__?'Asking Gemini…':'Preparing your reading model…';controller=new AbortController();const signal=controller.signal;try{const response=window.__AHA_STATIC__&&!window.__AHA_GEMINI__?null:await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json','x-aha-learner':learnerId()},body:JSON.stringify({bookId:book.id,conceptId:concept.id,quote,question,history:chatHistory.slice(-8)}),signal}).catch(error=>{if(signal.aborted)throw error;return null});let result;
if(response?.ok){result=await response.json();}
else if(!response||response.status>=500||[403,404,405,429].includes(response.status)){
  $('#chat-status').textContent='Loading the on-device reading model. The first download is about 65 MB.';
  const {answerFromBook}=await import('/local-qa.js');
  result=await answerFromBook(question,book,concept,signal,message=>{if(!signal.aborted)indicator.textContent=message});
}else{const error=await response.json();throw new Error(error.error||'Could not get a response.');}const answer=document.createElement('div');answer.className='chat-message';answer.textContent=result.answer;messages.append(answer);
try {
  const historyKey='ahaPath:questions:'+book.id;
  const entries=JSON.parse(localStorage.getItem(historyKey)||'[]');
  entries.push({question,conceptId:concept.id,needsReview:result.needsReview===true,source:result.source||concept.title});
  localStorage.setItem(historyKey,JSON.stringify(entries.slice(-200)));
} catch {}
chatHistory.push({role:'user',content:question},{role:'assistant',content:result.answer});if(result.connectorId){const edge=book.connectors.find(e=>e.id===result.connectorId&&e.sourceConceptId===concept.id);if(edge){const button=document.createElement('button');button.className='question';button.textContent=edge.question+' →';button.dataset.edge=edge.id;messages.append(button);}}$('#chat-status').textContent=result.source?'On-device DistilBERT · '+result.source:(result.provider||'AI')+' · '+concept.title;}catch(error){if(error.name!=='AbortError'){$('#chat-status').textContent=error.message;input.value=question;}}finally{if(controller.signal===signal){indicator.dataset.busy='false';$('#send-chat').disabled=false;}messages.scrollTop=messages.scrollHeight;}};
if(document.documentElement.classList.contains('awaiting-role')) await new Promise(resolve=>window.addEventListener('aha-signin',resolve,{once:true}));
try{books=await api('/api/textbooks');state=await api('/api/state');const params=new URLSearchParams(location.search);await loadBook(books.find(b=>b.id===params.get('book'))?.id||books[0].id,params.get('concept'));if(!params.has('concept'))setMap(true);}catch(error){status(error.message);$('#concept-content').innerHTML='<h1>Your workspace could not load.</h1><p>Check the local server and reload this page.</p>';}

function resourcePills(index){return book.resources.filter(r=>concept.resourceIds.includes(r.id)).filter((r,i)=>i%Math.max(1,concept.body.split(/\n\s*\n/).length)===index).map(r=>` <span class="inline-resource"><button data-resource="${esc(r.id)}" aria-expanded="false">↗ ${esc(r.label)}</button><span class="resource-expansion" hidden>${esc(r.kind)} · ${r.url?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Open resource ↗</a>`:'Awaiting educator-selected resource'}</span></span>`).join('');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-resource]');if(b){const expanded=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!expanded));b.nextElementSibling.hidden=expanded;}});
function mathText(text){return text.split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g).map(part=>part.startsWith('$')?katex.renderToString(part.slice(part.startsWith('$$')?2:1,part.startsWith('$$')?-2:-1),{displayMode:part.startsWith('$$'),throwOnError:false,trust:false}):esc(part)).join('');}

document.addEventListener('click',e=>{const b=e.target.closest('[data-edge-preview]');if(b){const edge=book.connectors.find(x=>x.id===b.dataset.edgePreview);navigate(edge.sourceConceptId);}});

function dismissReader() {
  setMap(true);
  history.replaceState(null,'','/?book='+encodeURIComponent(book.id));
  document.querySelector('.orb.current')?.focus({preventScroll:true});
}
$('#reader-close').onclick=dismissReader;
document.addEventListener('click',event=>{
  if(!mapMode && !event.target.closest('#reader,button,a,input,textarea,.graph-controls,.chat-overlay,.selection-tools,.note-floater,.role-entry') && $('#chat-overlay').hidden && $('#note-floater').hidden && !getSelection()?.toString()) dismissReader();
});

function passageText(text,index){
  if(index!==0)return mathText(text);
  const end=text.indexOf('. ');
  if(end<0)return mathText(text);
  return '<span class="fact-highlight">'+mathText(text.slice(0,end+1))+'</span>'+mathText(text.slice(end+1));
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
    $('#note-status').textContent='Question sent to the professor studio on this browser.';
  }catch{$('#note-status').textContent='Could not save the question on this device.'}
};
$('#note-ai').onclick=()=>{
  chatFromNote=true;$('#note-floater').hidden=true;
  openChat($('#note-quote').textContent);
  $('#chat-question').value=$('#note-input').value.slice(0,2000);
  $('#chat-question').focus();
};

function learnerId(){
  let id=localStorage.getItem('ahaPath:learnerId');
  if(!id){id=crypto.randomUUID();localStorage.setItem('ahaPath:learnerId',id);}
  return id;
}
