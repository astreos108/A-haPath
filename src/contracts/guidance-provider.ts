import type { Textbook } from '../domain/textbook.ts';
export interface GuidanceInput {book:Textbook;conceptId:string;quote:string;question:string;history:readonly {role:'user'|'assistant';content:string}[];}
export interface GuidanceRequest extends GuidanceInput {context:string;}
export interface GuidanceAnswer {answer:string;connectorId:string|null;}
export interface GuidanceProvider {answer(request:GuidanceRequest):Promise<GuidanceAnswer>;}
