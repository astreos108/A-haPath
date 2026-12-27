import type {Answer,LearnerState} from '../domain/learner-state.ts';
import type {Check,Textbook} from '../domain/textbook.ts';

export type ConceptProgress = 'read' | 'understood';

/**
 * What the learner has shown for each concept. Opening a concept, or answering
 * its prediction, is reading. Only a correct answer to a fresh case is
 * understanding. Unopened concepts are absent.
 */
export function projectUnderstanding(book:Textbook,state:LearnerState):Map<string,ConceptProgress>{
 const progress=new Map<string,ConceptProgress>();
 for(const step of state.journeys[book.id]??[])progress.set(step.conceptId,'read');
 for(const a of state.answers??[])if(a.bookId===book.id&&a.kind==='fresh'&&a.correct)progress.set(a.conceptId,'understood');
 return progress;
}

export interface AskedCheck {readonly check:Check;readonly answer?:Answer;}

/** The checks to show for one concept: answered ones, then the next open one, until a fresh case is right. */
export function projectChecks(book:Textbook,state:LearnerState,conceptId:string,kind:Check['kind']):AskedCheck[]{
 const shown:AskedCheck[]=[];
 for(const check of book.checks??[]){
  if(check.conceptId!==conceptId||check.kind!==kind)continue;
  const answer=state.answers?.find(a=>a.bookId===book.id&&a.checkId===check.id);
  shown.push(answer?{check,answer}:{check});
  if(!answer||answer.correct)break;
 }
 return shown;
}
