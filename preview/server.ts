import {cardiovascular} from '../src/fixtures/cardiovascular.ts';
import {extract} from './local-intake.ts';
import {modules,moduleSource} from './atlas-assets.ts';
import { createServer, type IncomingMessage } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';
import { randomBytes,randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { biologyFoundations,mathFoundations } from '../src/fixtures/foundations.ts';
import { render } from './render.ts';
import {LearnerStore} from '../src/adapters/file-learner-repository.ts';
import {recordJourney} from '../src/workflows/record-journey.ts';
import {answerCheck} from '../src/workflows/answer-check.ts';
import {saveNote} from '../src/workflows/save-note.ts';
import {askConcept} from '../src/workflows/ask-concept.ts';
import { OpenAIGuidanceProvider } from '../src/adapters/openai-guidance-provider.ts';
import type { GuidanceProvider } from '../src/contracts/guidance-provider.ts';
const books=[biologyFoundations,mathFoundations,cardiovascular];
const assets=new Map(['lab.html','checks.js','heart.js','heart-model.js','heart.bin','heart.css','atlas.css','atlas.js','local-qa.js','role.js','styles.css','client.js','graph.js','classroom.css','classroom.js','classroom.html'].map(file=>['/'+file,{url:new URL(file,import.meta.url),type:file.endsWith('.bin')?'application/octet-stream':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'text/javascript'}]));
for(const file of ['three.module.js','three.core.js'])assets.set('/vendor/'+file,{url:new URL('../node_modules/three/build/'+file,import.meta.url),type:'text/javascript'});
for(const file of ['katex.mjs','katex.min.css'])assets.set('/vendor/katex/'+file,{url:new URL('../node_modules/katex/dist/'+file,import.meta.url),type:file.endsWith('.bin')?'application/octet-stream':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'text/javascript'});
for(const file of await readdir(new URL('../node_modules/katex/dist/fonts/',import.meta.url)))assets.set('/vendor/katex/fonts/'+file,{url:new URL('../node_modules/katex/dist/fonts/'+file,import.meta.url),type:file.endsWith('.woff2')?'font/woff2':'font/woff'});
const store=new LearnerStore(fileURLToPath(new URL('../.data/learners',import.meta.url)));
const requests=new Map<string,{count:number;at:number}>();
async function body(req:IncomingMessage):Promise<Record<string,unknown>>{let size=0,raw='';for await(const chunk of req){size+=chunk.length;if(size>24000)throw new Error('Request is too large');raw+=String(chunk);}const input=JSON.parse(raw) as unknown;if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Expected a JSON object');return input as Record<string,unknown>;}
function field(input:Record<string,unknown>,key:string,max:number,optional=false):string{const value=input[key];if(optional&&(value===undefined||value===''))return '';if(typeof value!=='string'||!value.trim()||value.length>max)throw new Error('Invalid '+key);return value;}
export function makeServer(provider?:GuidanceProvider,learnerStore=store){return createServer(async(req,res)=>{
 const origin=`http://${req.headers.host}`;
 const headers={'Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; connect-src 'self' https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co; worker-src 'self' blob:; img-src 'self' data:; font-src 'self'; base-uri 'none'; frame-ancestors 'self'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
 const send=(code:number,data:unknown)=>{res.writeHead(code,{...headers,'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
 try{
  const url=new URL(req.url??'/',origin);
  if(req.method!=='GET'&&req.method!=='POST'){send(405,{error:'Method not allowed'});return;}
  if(req.method==='POST'&&req.headers.origin!==origin){send(403,{error:'Cross-origin writes are not allowed'});return;}
  if(req.method==='POST' && url.pathname==='/local-coverage' && /^127\.0\.0\.1:\d+$/.test(req.headers.host??'') && req.headers['x-aha-local']==='1'){
    await extract(req,res,url.searchParams.get('kind')??'');return
  }
  const mod=modules.find(n=>url.pathname==='/'+n+'.js')
  if(mod){res.writeHead(200,{...headers,'Content-Type':'text/javascript'});res.end(await moduleSource(mod));return}
  let session=req.headers.cookie?.match(/(?:^|;\s*)aha_session=([a-f0-9]{48})(?:;|$)/)?.[1];
  if(!session){session=randomBytes(24).toString('hex');res.setHeader('Set-Cookie',`aha_session=${session}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000`);}
  if(url.pathname==='/')url.pathname='/library.html'
  const asset=assets.get(url.pathname);if(asset&&req.method==='GET'){const content=await readFile(asset.url);res.writeHead(200,{...headers,'Content-Type':asset.type+'; charset=utf-8'});res.end(url.pathname==='/lab.html'?content.toString().replace('<main>', '<main data-local>'):content);return;}
  if(url.pathname==='/library.html'&&req.method==='GET'){res.writeHead(200,{...headers,'Content-Type':'text/html; charset=utf-8'});res.end(render());return;}
  if(url.pathname==='/textbooks.json'&&req.method==='GET'){send(200,books);return;}
  if(url.pathname==='/api/textbooks'&&req.method==='GET'){send(200,books);return;}
  if(url.pathname==='/api/state'&&req.method==='GET'){send(200,await learnerStore.read(session));return;}
  if(url.pathname==='/api/health'&&req.method==='GET'){send(200,{ok:true,aiConfigured:!!provider,books:books.length});return;}
  if(!['/api/journey','/api/notes','/api/answers','/api/ask'].includes(url.pathname)||req.method!=='POST'){send(404,{error:'Not found'});return;}
  const input=await body(req);const book=books.find(b=>b.id===field(input,'bookId',120));if(!book)throw new Error('Unknown textbook');const conceptId=field(input,'conceptId',120);const concept=book.concepts.find(c=>c.id===conceptId);if(!concept)throw new Error('Unknown concept');
  if(url.pathname==='/api/journey'){const viaConnectorId=field(input,'viaConnectorId',120,true);const result=await recordJourney(learnerStore,session!,book,{conceptId,...(viaConnectorId?{viaConnectorId}:{})});send(200,result);return;}
  if(url.pathname==='/api/notes'){const quote=field(input,'quote',5000),text=field(input,'text',5000);const result=await saveNote(learnerStore,session!,book,{id:randomUUID(),bookId:book.id,conceptId,quote,text,createdAt:new Date().toISOString()});send(200,result);return;}
  if(url.pathname==='/api/answers'){const result=await answerCheck(learnerStore,session!,book,{conceptId,checkId:field(input,'checkId',120),choice:typeof input.choice==='number'?input.choice:-1,reason:field(input,'reason',2000)});send(200,result);return;}
  if(!provider){send(503,{error:'Ask is waiting for secure OpenAI key setup. Your notes and concept map work independently.'});return;}
  const rate=requests.get(session!)??{count:0,at:Date.now()};if(Date.now()-rate.at>60000){rate.count=0;rate.at=Date.now();}if(rate.count>=8){send(429,{error:'Please wait a minute before asking more questions.'});return;}rate.count++;requests.set(session!,rate);if(requests.size>1000)for(const [key,value]of requests)if(Date.now()-value.at>60000)requests.delete(key);
  const question=field(input,'question',2000),quote=field(input,'quote',5000,true);if(quote&&!concept.body.includes(quote))throw new Error('Invalid selected passage');const rawHistory=input.history??[];if(!Array.isArray(rawHistory)||rawHistory.length>8)throw new Error('Invalid chat history');const history=rawHistory.map(item=>{if(!item||typeof item!=='object'||!['user','assistant'].includes(item.role)||typeof item.content!=='string'||item.content.length>5000)throw new Error('Invalid chat message');return {role:item.role as 'user'|'assistant',content:item.content};});
  try{send(200,await askConcept(provider,{book,conceptId,question,quote,history}));}catch(error){send(502,{error:error instanceof Error?error.message:'AI request failed'});}
 }catch(error){send(400,{error:error instanceof Error?error.message:'Invalid request'});}
 });}
if(process.argv[1]===fileURLToPath(import.meta.url)){const provider=process.env.OPENAI_API_KEY?new OpenAIGuidanceProvider(process.env.OPENAI_API_KEY,process.env.OPENAI_MODEL??'gpt-4.1-mini'):undefined;makeServer(provider).listen(4173,'127.0.0.1',()=>console.log('A-haPath: http://localhost:4173'));}
