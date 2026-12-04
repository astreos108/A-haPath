import type {ConceptId,ConnectorId} from '../core/identifiers.ts';
export interface JourneyStep {readonly conceptId:ConceptId;readonly viaConnectorId?:ConnectorId;}
export interface Note {id:string;bookId:string;conceptId:string;quote:string;text:string;createdAt:string;}
export interface LearnerState {notes:Note[];journeys:Record<string,JourneyStep[]>;}
