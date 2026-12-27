import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {cardiovascular as book} from '../src/fixtures/cardiovascular.ts';
import {cases} from '../src/domain/cardio.ts';
import {validateTextbook} from '../src/domain/textbook.ts';
import type {LearnerState} from '../src/domain/learner-state.ts';
import {applyAnswer} from '../src/workflows/answer-check.ts';
import {projectChecks,projectUnderstanding} from '../src/projections/understanding.ts';
import {LearnerStore} from '../src/adapters/file-learner-repository.ts';
import {makeServer} from '../preview/server.ts';

const checks=book.checks!;
const id=(name:string)=>checks.find(c=>c.id===name)!;
const right=(name:string)=>({conceptId:id(name).conceptId,checkId:name,choice:id(name).correct,reason:'Because of the load'});
const wrong=(name:string)=>({...right(name),choice:(id(name).correct+1)%id(name).choices.length});
const empty=():LearnerState=>({notes:[],journeys:{}});

test('every concept asks one prediction, then has a fresh case and a spare; all are drafts',()=>{
 for(const c of book.concepts)assert.deepEqual(checks.filter(q=>q.conceptId===c.id).map(q=>q.kind),['predict','fresh','fresh'],c.id);
 assert.ok(checks.every(q=>q.reviewStatus==='pending'));
 for(const c of cases)assert.ok(checks.some(q=>q.kind==='predict'&&q.prompt.endsWith(c.question)&&q.choices[q.correct]===(c.correct==='Same'?'The same':c.correct)),c.label);
});

test('validation rejects a check with a missing concept, answer or repeated ID',()=>{
 const base=checks[0]!;
 const kinds=(check:object)=>validateTextbook({...book,checks:[{...base,...check}]}).map(i=>i.kind);
 assert.deepEqual(kinds({}),[]);
 assert.deepEqual(kinds({conceptId:'absent'}),['invalidCheck']);
 assert.deepEqual(kinds({correct:9}),['invalidCheck']);
 assert.deepEqual(kinds({explanation:' '}),['invalidCheck']);
 assert.deepEqual(validateTextbook({...book,checks:[base,base]}).map(i=>i.kind),['duplicateId']);
});

test('reading and a right prediction are not understanding; a right fresh case is',()=>{
 const state=empty();
 assert.equal(projectUnderstanding(book,state).has('load'),false);
 state.journeys[book.id]=[{conceptId:id('load-predict').conceptId}];
 applyAnswer(state,book,right('load-predict'));
 assert.equal(projectUnderstanding(book,state).get('load'),'read');
 applyAnswer(state,book,wrong('load-fresh-1'));
 assert.equal(projectUnderstanding(book,state).get('load'),'read');
 applyAnswer(state,book,right('load-fresh-2'));
 assert.equal(projectUnderstanding(book,state).get('load'),'understood');
 assert.equal(projectUnderstanding({...book,id:'other' as typeof book.id},state).size,0);
});

test('a missed fresh case offers another, a right one does not',()=>{
 const ids=(state:LearnerState)=>projectChecks(book,state,'load','fresh').map(c=>c.check.id);
 const missed=empty(),passed=empty();
 assert.deepEqual(ids(missed),['load-fresh-1']);
 applyAnswer(missed,book,wrong('load-fresh-1'));applyAnswer(passed,book,right('load-fresh-1'));
 assert.deepEqual(ids(missed),['load-fresh-1','load-fresh-2']);
 assert.deepEqual(ids(passed),['load-fresh-1']);
});

test('an answer needs a real choice and a reason, and is recorded once with its wording',()=>{
 const state=empty();
 assert.throws(()=>applyAnswer(state,book,{...right('beat-predict'),reason:'  '}),/why/);
 assert.throws(()=>applyAnswer(state,book,{...right('beat-predict'),choice:7}),/Choose/);
 assert.throws(()=>applyAnswer(state,book,{...right('beat-predict'),conceptId:'load'}),/Unknown/);
 assert.equal(state.answers,undefined);
 applyAnswer(state,book,wrong('beat-predict'));
 assert.throws(()=>applyAnswer(state,book,right('beat-predict')),/Already/);
 const [saved]=state.answers!;
 assert.equal(state.answers!.length,1);
 assert.equal(saved!.prompt,id('beat-predict').prompt);
 assert.equal(saved!.correct,false);
 assert.equal(saved!.correctChoice,id('beat-predict').choices[id('beat-predict').correct]);
});

test('the backend saves answers per learner and rejects bad ones',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'aha-checks-'));const server=makeServer(undefined,new LearnerStore(dir));await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address();assert.ok(address&&typeof address!=='string');const base=`http://127.0.0.1:${address.port}`;
 try{
  const cookie=(await fetch(base)).headers.get('set-cookie')!.split(';')[0]!;
  const post=(data:object)=>fetch(base+'/api/answers',{method:'POST',headers:{'content-type':'application/json',cookie,origin:base},body:JSON.stringify({bookId:book.id,...data})});
  assert.equal((await post(right('pulse-fresh-1'))).status,200);
  assert.equal((await post(right('pulse-fresh-1'))).status,400);
  assert.equal((await post({...right('pulse-fresh-2'),choice:undefined})).status,400);
  assert.equal((await post({...right('pulse-fresh-2'),reason:''})).status,400);
  const state=await(await fetch(base+'/api/state',{headers:{cookie}})).json();
  assert.equal(state.answers.length,1);assert.equal(state.answers[0].reason,'Because of the load');
  assert.equal((await(await fetch(base+'/api/state')).json()).answers,undefined);
 }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await rm(dir,{recursive:true,force:true});}
});
