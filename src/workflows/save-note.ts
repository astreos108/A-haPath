import type {LearnerRepository,Note} from '../contracts/learner-repository.ts';
import type {Textbook} from '../domain/textbook.ts';
export function saveNote(repository:LearnerRepository,session:string,book:Textbook,note:Note){
 const concept=book.concepts.find(c=>c.id===note.conceptId);if(!concept||note.bookId!==book.id)throw new Error('Unknown concept');
 if(!concept.body.includes(note.quote)||!note.quote.trim())throw new Error('The selected passage is not part of this concept');
 return repository.mutate(session,state=>{if(state.notes.length>=1000)throw new Error('The demo note limit has been reached');state.notes.push(note);});
}
