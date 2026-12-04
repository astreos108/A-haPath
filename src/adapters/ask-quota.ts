import { createHmac } from 'node:crypto';

// Reserve every quota in one transaction, before inference. Failed calls still count.
const reserve = `
for i,key in ipairs(KEYS) do
  if tonumber(redis.call('GET',key) or '0') >= tonumber(ARGV[i]) then return 0 end
end
for i,key in ipairs(KEYS) do
  if redis.call('INCR',key)==1 then redis.call('EXPIRE',key,ARGV[#KEYS+i]) end
end
return 1`;

export async function reserveQuestion(request: Request, url: string, token: string) {
  const digest = (value:string)=>createHmac('sha256',token).update(value).digest('hex').slice(0,32);
  const ip = digest(request.headers.get('x-vercel-forwarded-for') || 'anonymous');
  const browser = digest((request.headers.get('x-aha-learner') || 'anonymous').slice(0,64));
  const now = Date.now(), minute=Math.floor(now/60000), day=Math.floor(now/86400000);
  const keys = [`ip:${ip}:${minute}`,`learner:${browser}:${day}`,`global:${minute}`,`global:${day}`].map(k=>'aha:gemini:'+k);
  const result = await fetch(url,{
    method:'POST', headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify(['EVAL',reserve,keys.length,...keys,3,10,5,50,120,172800,120,172800]),
    signal:AbortSignal.timeout(2500),
  });
  if(!result.ok)throw new Error('Quota service unavailable');
  const {result:allowed}=await result.json();
  if(allowed!==0 && allowed!==1)throw new Error('Invalid quota response');
  return allowed===1;
}
