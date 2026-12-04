import type {GuidanceProvider,GuidanceInput} from '../contracts/guidance-provider.ts';
import {buildTutorContext} from '../guidance/build-tutor-context.ts';
export async function askConcept(provider:GuidanceProvider,input:GuidanceInput){
 const result=await provider.answer({...input,context:buildTutorContext(input)});
 const allowed=input.book.connectors.some(e=>e.id===result.connectorId&&e.sourceConceptId===input.conceptId);
 return {answer:result.answer,connectorId:allowed?result.connectorId:null};
}
