import type {ConceptId,ConnectorId} from '../core/identifiers.ts';
export interface JourneyStep {readonly conceptId:ConceptId;readonly viaConnectorId?:ConnectorId;}
export interface Note {id:string;bookId:string;conceptId:string;quote:string;text:string;createdAt:string;}
/** One recorded answer. It keeps the wording the learner saw, so it stays readable if the book changes. */
export interface Answer {bookId:string;conceptId:string;checkId:string;kind:'predict'|'fresh';prompt:string;choice:string;correctChoice:string;correct:boolean;reason:string;answeredAt:string;}
/** `answers` is absent in records saved before concepts had checks. */
export interface LearnerState {notes:Note[];journeys:Record<string,JourneyStep[]>;answers?:Answer[];}
