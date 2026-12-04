import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {makeServer} from '../preview/server.ts';
import {LearnerStore} from '../src/adapters/file-learner-repository.ts';
import {biologyFoundations as book} from '../src/fixtures/foundations.ts';
import {askConcept} from '../src/workflows/ask-concept.ts';
import {OpenAIGuidanceProvider} from '../src/adapters/openai-guidance-provider.ts';

test('backend persists selected notes and exact traversals; rejects forged edges and cross-origin writes',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'aha-backend-'));const server=makeServer(undefined,new LearnerStore(dir));await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address();assert.ok(address&&typeof address!=='string');const base=`http://127.0.0.1:${address.port}`;
 try{
  const first=await fetch(base);const cookie=first.headers.get('set-cookie')!.split(';')[0]!;const headers={'content-type':'application/json',cookie,origin:base};
  const post=(path:string,data:object,extra={})=>fetch(base+path,{method:'POST',headers:{...headers,...extra},body:JSON.stringify(data)});
  const start=book.concepts[0]!;let response=await post('/api/journey',{bookId:book.id,conceptId:start.id});assert.equal(response.status,200);
  const edge=book.connectors.find(e=>e.sourceConceptId===start.id)!;response=await post('/api/journey',{bookId:book.id,conceptId:edge.destinationConceptId,viaConnectorId:edge.id});assert.equal(response.status,200);
  response=await post('/api/journey',{bookId:book.id,conceptId:start.id,viaConnectorId:edge.id});assert.equal(response.status,400);
  response=await post('/api/notes',{bookId:book.id,conceptId:start.id,quote:start.body.slice(0,40),text:'My explanation'});assert.equal(response.status,200);
  response=await post('/api/notes',{bookId:book.id,conceptId:start.id,quote:'fabricated quote',text:'No'});assert.equal(response.status,400);
  response=await post('/api/journey',{bookId:book.id,conceptId:start.id},{origin:'https://other.example'});assert.equal(response.status,403);
  const state=await(await fetch(base+'/api/state',{headers:{cookie}})).json();assert.equal(state.notes.length,1);assert.equal(state.journeys[book.id][1].viaConnectorId,edge.id);assert.equal(state.journeys[book.id].length,2);
  const other=await(await fetch(base+'/api/state')).json();assert.equal(other.notes.length,0);
  response=await post('/api/ask',{bookId:book.id,conceptId:start.id,question:'Why?',quote:''});assert.equal(response.status,503);
 }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await rm(dir,{recursive:true,force:true});}
});

test('tutor adapter uses server credential and accepts only existing outgoing connector suggestions',async()=>{
 let sent:Record<string,unknown>|undefined;
 const transport:typeof fetch=async(_url,options)=>{sent=JSON.parse(String(options?.body));return new Response(JSON.stringify({output:[{content:[{type:'output_text',text:JSON.stringify({answer:'Start with cells.',connectorId:'invented-edge'})}]}]}),{status:200});};
 const provider=new OpenAIGuidanceProvider('test-placeholder','gpt-4.1-mini',transport);
 const answer=await askConcept(provider,{book,conceptId:book.concepts[0]!.id,quote:'',question:'Why?',history:[]});assert.equal(answer.connectorId,null);assert.equal(answer.answer,'Start with cells.');assert.equal(sent?.store,false);
});

test('backend sends concept context to injected tutor provider',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'aha-tutor-'));const server=makeServer({answer:async input=>({answer:'A cell is a living unit: '+input.book.concepts.find(c=>c.id===input.conceptId)!.title,connectorId:null})},new LearnerStore(dir));await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address();assert.ok(address&&typeof address!=='string');const base=`http://127.0.0.1:${address.port}`;
 try{const response=await fetch(base+'/api/ask',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({bookId:book.id,conceptId:book.concepts[0]!.id,question:'Start from the beginning',quote:'',history:[]})});assert.equal(response.status,200);assert.match((await response.json()).answer,/living unit/);}finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await rm(dir,{recursive:true,force:true});}
});
