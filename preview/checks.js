// Questions answered inside a concept: the form, the answered state and the small loop figure.
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const BASELINE={edv:120,esv:50,open:80,end:100,fill:10};
const x=v=>52+v*2.75,y=p=>232-p*1.4;
function loopPath({edv,esv,open,end,fill}){
 const l=x(esv),r=x(edv);
 return `M${l} ${y(4)}Q${r-30} ${y(4)} ${r} ${y(fill)}V${y(open)}C${r-15} ${y(end+30)} ${l+50} ${y(end+32)} ${l} ${y(end)}Z`;
}
/** Baseline is gray and solid, the case black and dashed: weight and dash carry the difference, not hue. */
function loopFigure(loop){
 const text=(px,py,t,anchor='middle')=>`<text x="${px}" y="${py}" text-anchor="${anchor}">${t}</text>`;
 return `<figure class="check-figure"><svg viewBox="0 0 512 284" role="img" aria-label="Pressure against volume. Baseline runs from ${BASELINE.esv} to ${BASELINE.edv} mL. The dashed beat runs from ${loop.esv} to ${loop.edv} mL.">
 ${[0,40,80,120].map(p=>`<path d="M52 ${y(p)}H492" stroke="#ededec"/>`+text(43,y(p)+4,p,'end')).join('')}
 ${[0,40,80,120,160].map(v=>text(x(v),252,v)).join('')}
 <path d="M52 30V${y(0)}H492" stroke="#9a9a99" fill="none"/>
 <path d="${loopPath(BASELINE)}" stroke="#a3a3a3" stroke-width="2.5" fill="none"/>
 <path d="${loopPath(loop)}" stroke="#1c1c1c" stroke-width="2.5" stroke-dasharray="7 5" fill="none"/>
 ${text(10,16,'LV pressure (mmHg)','start')}${text(272,277,'LV volume (mL)')}
 </svg><figcaption><span><i></i>Baseline</span><span><i class="dashed"></i>This beat</span></figcaption></figure>`;
}

const label=check=>`<div class="check-label">${check.kind==='predict'?'Predict':'New case'}${check.reviewStatus==='approved'?'':'<span>Draft</span>'}</div>`;

function answered({check,answer}){
 const card=document.createElement('section');
 card.className='check';card.tabIndex=-1;
 card.innerHTML=`${label(check)}<h2>${esc(answer.prompt)}</h2>${check.figure?.show==='before'?loopFigure(check.figure):''}
 <ul class="choices">${check.choices.map(c=>`<li class="${c===answer.choice?'chosen':''}">${esc(c)}${c===answer.correctChoice?'<span aria-hidden="true">✓</span><span class="sr-only">, correct answer</span>':''}${c===answer.choice?'<span class="sr-only">, your answer</span>':''}</li>`).join('')}</ul>
 <blockquote>${esc(answer.reason)}</blockquote>
 <p class="check-result"><strong>${answer.correct?'Right.':'Not quite.'}</strong> ${esc(check.explanation)}</p>${check.figure?.show==='after'?loopFigure(check.figure):''}`;
 return card;
}

function question({check},{onAnswer,onSkip}){
 const form=document.createElement('form');
 form.className='check';
 const name='choice-'+check.id;
 form.innerHTML=`${label(check)}<h2 id="${name}">${esc(check.prompt)}</h2>${check.figure?.show==='before'?loopFigure(check.figure):''}
 <div class="choices" role="radiogroup" aria-labelledby="${name}">${check.choices.map((c,i)=>`<label><input type="radio" name="${esc(name)}" value="${i}" required>${esc(c)}</label>`).join('')}</div>
 <label class="why" hidden>Why?<textarea rows="2" maxlength="2000" required></textarea></label>
 <div class="check-actions"><button class="primary" type="submit" hidden>Answer</button>${onSkip?'<button class="skip-check" type="button">Skip</button>':''}<span role="status"></span></div>`;
 const why=form.querySelector('.why'),send=form.querySelector('.primary'),note=form.querySelector('[role=status]');
 form.querySelector('.choices').onchange=()=>{why.hidden=send.hidden=false;};
 if(onSkip)form.querySelector('.skip-check').onclick=onSkip;
 form.onsubmit=async event=>{
  event.preventDefault();
  const reason=why.querySelector('textarea').value.trim();
  if(!reason){note.textContent='Say why first.';why.querySelector('textarea').focus();return;}
  send.disabled=true;note.textContent='';
  try{await onAnswer(check,Number(new FormData(form).get(name)),reason);}
  catch(error){note.textContent=error.message;send.disabled=false;}
 };
 return form;
}

/** Fills `host` with a concept's checks. `asked` comes from projectChecks. */
export function renderChecks(host,asked,actions){
 host.replaceChildren(...asked.map(item=>item.answer?answered(item):question(item,actions)));
}
