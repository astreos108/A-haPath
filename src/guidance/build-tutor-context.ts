import type { GuidanceInput } from '../contracts/guidance-provider.ts';
export function buildTutorContext(request:GuidanceInput):string {
 const concept=request.book.concepts.find(c=>c.id===request.conceptId);
 if(!concept)throw new Error('Unknown concept');
 return JSON.stringify({concept,facts:request.book.facts.filter(f=>concept.factIds.includes(f.id)),connectors:request.book.connectors.filter(e=>e.sourceConceptId===concept.id).map(e=>({...e,destinationTitle:request.book.concepts.find(c=>c.id===e.destinationConceptId)?.title})),selectedPassage:request.quote});
}
