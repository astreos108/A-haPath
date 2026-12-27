import {cardiovascular} from '../src/fixtures/cardiovascular.ts';
import {modules,moduleSource} from '../preview/atlas-assets.ts';
import {mkdir,copyFile,readFile,writeFile,readdir} from 'node:fs/promises';
import {render} from '../preview/render.ts';
import {biologyFoundations,mathFoundations} from '../src/fixtures/foundations.ts';
const out=new URL('../dist/',import.meta.url);
await mkdir(new URL('vendor/katex/fonts/',out),{recursive:true});
const hosted=Boolean(process.env.GEMINI_API_KEY && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
await writeFile(new URL('library.html',out),render().replace('<script type="module" src="/client.js">',`<script>window.__AHA_STATIC__=true;window.__AHA_GEMINI__=${hosted}</script><script type="module" src="/client.js">`));
await writeFile(new URL('textbooks.json',out),JSON.stringify([biologyFoundations,mathFoundations,cardiovascular]));
for(const file of ['lab.html','checks.js','heart.js','heart-model.js','heart.bin','heart.css','atlas.css','atlas.js','local-qa.js','role.js','client.js','graph.js','styles.css','classroom.css','classroom.js'])await copyFile(new URL('../preview/'+file,import.meta.url),new URL(file,out));
await writeFile(new URL('classroom.html',out),(await readFile(new URL('../preview/classroom.html',import.meta.url),'utf8')).replace('<script type="module"','<script>window.__AHA_STATIC__=true</script><script type="module"'));
for(const file of ['three.module.js','three.core.js'])await copyFile(new URL('../node_modules/three/build/'+file,import.meta.url),new URL('vendor/'+file,out));
for(const file of ['katex.mjs','katex.min.css'])await copyFile(new URL('../node_modules/katex/dist/'+file,import.meta.url),new URL('vendor/katex/'+file,out));
for(const file of await readdir(new URL('../node_modules/katex/dist/fonts/',import.meta.url)))await copyFile(new URL('../node_modules/katex/dist/fonts/'+file,import.meta.url),new URL('vendor/katex/fonts/'+file,out));

for(const name of modules){
 await mkdir(new URL(name.split('/')[0]+'/',out),{recursive:true})
 await writeFile(new URL(name+'.js',out),await moduleSource(name))
}

await copyFile(new URL('library.html',out),new URL('index.html',out));
