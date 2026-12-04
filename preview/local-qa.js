// Extractive QA runs on this device. Model assets are public and contain no learner data.
const revision = 'bdbb0a5e9c617c3c7ea9f3cbaf2be3ad871bcd7d';
let loading;
async function getModel(){
  if (!loading) loading = (async () => {
    const {pipeline,env} = await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js');
    env.allowLocalModels=false;
    env.backends.onnx.wasm.numThreads=1;
    return pipeline('question-answering','Xenova/distilbert-base-cased-distilled-squad',{revision,quantized:true});
  })().catch(error=>{loading=null;throw error});
  return loading;
}
const terms = text => new Set(text.toLowerCase().match(/[a-z]{3,}/g)?.filter(w=>!['why','how','what','the','and','with','does','from','when','that','this','are','can','for'].includes(w))||[]);
export async function answerFromBook(question,book,current,signal){
  const words=terms(question);
  // Short overlapping windows keep long source passages within the model context.
  const candidates=book.concepts.flatMap(c=>{
    const tokens=c.body.split(/\s+/);
    if(tokens.length<=180)return [c];
    const chunks=[];
    for(let start=0;start<tokens.length;start+=150)chunks.push({...c,body:tokens.slice(start,start+180).join(' ')});
    return chunks;
  });
  const ranked=candidates.map(c=>{
    const title=terms(c.title),passage=terms(c.body);
    const score=[...words].reduce((n,w)=>n+(title.has(w)?4:0)+(passage.has(w)?1:0),c.id===current.id?.5:0);
    return {c,score};
  }).sort((a,b)=>b.score-a.score);
  const concept=ranked[0].c;
  const context=concept.body.replace(/\s+/g,' ').trim();
  const model=await getModel();signal.throwIfAborted();
  const result=await model(question,context);signal.throwIfAborted();
  if(!result.answer || result.score<.035)return {needsReview:true,answer:'I couldn’t find a reliable answer to that question in this chapter.',source:concept.title};
  const normalized = text=>text.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const extract=normalized(result.answer);
  const sentences=context.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)||[context];
  const sentence=sentences.find(s=>normalized(s).includes(extract));
  return {answer:(sentence||result.answer).trim(),source:concept.title};
}
