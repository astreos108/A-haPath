import type {LearnerState} from '../domain/learner-state.ts';
export type {LearnerState,Note,Answer} from '../domain/learner-state.ts';
export interface LearnerRepository {read(session:string):Promise<LearnerState>;mutate(session:string,change:(state:LearnerState)=>void):Promise<LearnerState>;}
