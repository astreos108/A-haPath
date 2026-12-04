import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type {LearnerRepository,LearnerState} from '../contracts/learner-repository.ts';
export class LearnerStore implements LearnerRepository {
 private queue:Promise<unknown>=Promise.resolve();
 private directory:string;
 constructor(directory:string){this.directory=directory;}
 async read(session:string):Promise<LearnerState>{
  if(!/^[a-f0-9]{48}$/.test(session))throw new Error('Invalid session');
  try{return JSON.parse(await readFile(join(this.directory,session+'.json'),'utf8')) as LearnerState;}
  catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return {notes:[],journeys:{}};throw e;}
 }
 mutate(session:string,change:(state:LearnerState)=>void):Promise<LearnerState>{
  const operation=this.queue.catch(()=>{}).then(async()=>{
   const state=await this.read(session);change(state);await mkdir(this.directory,{recursive:true,mode:0o700});
   const path=join(this.directory,session+'.json');await writeFile(path+'.tmp',JSON.stringify(state),{mode:0o600});await rename(path+'.tmp',path);return state;
  });this.queue=operation;return operation;
 }
}
