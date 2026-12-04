import type {LearnerRepository} from '../contracts/learner-repository.ts';
import type {Textbook} from '../domain/textbook.ts';
export function recordJourney(repository:LearnerRepository,session:string,book:Textbook,input:{conceptId:string;viaConnectorId?:string}){
 return repository.mutate(session,state=>{
  const concept=book.concepts.find(c=>c.id===input.conceptId);if(!concept)throw new Error('Unknown concept');
  const prior=state.journeys[book.id]??[];
  const edge=input.viaConnectorId?book.connectors.find(e=>e.id===input.viaConnectorId):undefined;
  if(input.viaConnectorId&&(!edge||edge.sourceConceptId!==prior.at(-1)?.conceptId||edge.destinationConceptId!==concept.id))throw new Error('Connector does not match this traversal');
  const step=edge?{conceptId:concept.id,viaConnectorId:edge.id}:{conceptId:concept.id};
  state.journeys[book.id]=[...prior,step].slice(-1000).map((s,i)=>i===0?{conceptId:s.conceptId}:s);
 });
}
