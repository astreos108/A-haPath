import type {Answer,LearnerState} from '../domain/learner-state.ts';
import type {Textbook} from '../domain/textbook.ts';
import type {LearnerRepository} from '../contracts/learner-repository.ts';
export interface AnswerInput {conceptId:string;checkId:string;choice:number;reason:string;}
/**
 * Records one answer in the learner's state. Each check is answered once: its
 * explanation follows, so a second answer would not show what the learner knew.
 */
export function applyAnswer(state:LearnerState,book:Textbook,input:AnswerInput):void{
 const check=book.checks?.find(c=>c.id===input.checkId&&c.conceptId===input.conceptId);
 if(!check)throw new Error('Unknown question');
 const choice=check.choices[input.choice],reason=input.reason.trim();
 if(choice===undefined)throw new Error('Choose an answer');
 if(!reason||reason.length>2000)throw new Error('Say why first');
 const answers=state.answers??[];
 if(answers.some(a=>a.bookId===book.id&&a.checkId===check.id))throw new Error('Already answered');
 const answer:Answer={bookId:book.id,conceptId:check.conceptId,checkId:check.id,kind:check.kind,prompt:check.prompt,choice,correctChoice:check.choices[check.correct]!,correct:input.choice===check.correct,reason,answeredAt:new Date().toISOString()};
 state.answers=[...answers,answer];
}
export function answerCheck(repository:LearnerRepository,session:string,book:Textbook,input:AnswerInput){
 return repository.mutate(session,state=>applyAnswer(state,book,input));
}
