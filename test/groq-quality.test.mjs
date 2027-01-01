import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,rm,readFile} from 'node:fs/promises';
import path from 'node:path';
import {providerConfig,createResponder,GROQ_MODELS} from '../providers.mjs';
import {modelScript,repairTimes,SCRIPT_SCHEMA} from '../model-output.mjs';
import {createConnectionStore} from '../connection-store.mjs';
import {createProductionRunner} from '../shorts-pipeline.mjs';
import {createRuntime} from '../runtime.mjs';
import {createProductionOffice} from '../production-office.mjs';
import {script,publish} from './shorts.test.mjs';
await mkdir(new URL('../outputs/',import.meta.url),{recursive:true});
const ok=content=>({ok:true,status:200,json:async()=>({choices:[{finish_reason:'stop',message:{content}}]})});
const limited=seconds=>({ok:false,status:429,headers:new Headers({'retry-after':String(seconds)})});
const groq=()=>({...providerConfig({AI_PROVIDER:'groq',GROQ_API_KEY:'k'}),minIntervalMs:0,quotaPadMs:0});

test('dakikalık kota beklenir ve aynı istek tamamlanır',async()=>{let calls=0;const ask=createResponder(groq(),async()=>++calls===1?limited(0.01):ok('Hazır'));assert.equal(await ask('a','b',{maxRetries:0}),'Hazır');assert.equal(calls,2)});
test('günlük kota açılış zamanını bildirir; diğer modelin kotası etkilenmez',async()=>{const seen=[];const ask=createResponder(groq(),async(u,o)=>{const m=JSON.parse(o.body).model;seen.push(m);return m===GROQ_MODELS[0]?limited(1800):ok('Hafif')});await assert.rejects(ask('a','b'),e=>e.code==='QUOTA'&&e.retryAt>Date.now()+1700000);await assert.rejects(ask('a','b'),e=>e.code==='QUOTA');assert.equal(await ask('a','b',{light:true}),'Hafif');assert.deepEqual(seen,[GROQ_MODELS[0],GROQ_MODELS[1]])});
test('şemalı istek kesin JSON şeması gönderir',async()=>{let body;await createResponder(groq(),async(u,o)=>{body=JSON.parse(o.body);return ok('{}')})('a','b',{json:true,schema:SCRIPT_SCHEMA});assert.equal(body.response_format.type,'json_schema');assert.equal(body.response_format.json_schema.strict,true);assert.equal(body.model,'openai/gpt-oss-120b');const walk=s=>{if(s.type==='object'){assert.equal(s.additionalProperties,false);assert.deepEqual(s.required,Object.keys(s.properties));Object.values(s.properties).forEach(walk)}if(s.items)walk(s.items)};walk(SCRIPT_SCHEMA)});

test('tekrar eden, kısa ve etiketli senaryolar reddedilir; sağlam senaryo geçer',()=>{
 assert.equal(modelScript(script(),15).scenes.length,2);
 const make=(a,b)=>{const d=script();d.scenes[0].narration=a;d.scenes[1].narration=b;return d};
 const line='Çocuklar arkadaşlarıyla ilgisini artırarak arkadaşlık ilişkileri güçlendiyor.';
 assert.throws(()=>modelScript(make(line+' '+line,line),15),/tekrar/);
 assert.throws(()=>modelScript(make('Kısa.','Çok kısa.'),15),/kısa/);
 assert.throws(()=>modelScript(make('Kanca: '+script().scenes[0].narration,script().scenes[1].narration),15),/etiket/)});
test('bozuk sahne zamanları metin uzunluğuna göre onarılır',()=>{const d=script();d.scenes[0].end=5;d.scenes[1].start=9;d.scenes[1].end=40;const r=modelScript(d,15);assert.equal(r.scenes[0].start,0);assert.equal(r.scenes[0].end,r.scenes[1].start);assert.equal(r.scenes[1].end,15);assert.deepEqual(repairTimes({},15),{});const good=script();assert.equal(repairTimes(good,15),good)});

const task=()=>({brief:'Dosyalarını adım adım düzenle',duration:15});
const model=p=>p.includes('Senaristsin')?JSON.stringify(script()):p.includes('Kurgu ve yayın editörüsün')?JSON.stringify(publish()):'Metin';
const quota=until=>Object.assign(Error('API kotası doldu (429).'),{code:'QUOTA',retryAt:until});
async function setup(respond,extra={}){const r=await createRuntime({test:true,directory:'x',reports:'x',run:createProductionRunner({respond}),respond,configured:()=>true,model:()=>'m',saveModel:()=>{},models:[],status:()=>({}),...extra});return r}
const settle=async r=>{for(let n=0;r.busy()&&n<1000;n++)await new Promise(x=>setTimeout(x,1))};
test('elle açılan üretim kota dolunca bekler, açılınca kaldığı aşamadan biter',async()=>{let blocked=true,concepts=0;const r=await setup(async p=>{if(p.includes('İçerik stratejistisin'))concepts++;if(blocked&&p.includes('Senaristsin'))throw quota(Date.now()+5000);return model(p)});const {Readable}=await import('node:stream');await r.handle(Object.assign(Readable.from([JSON.stringify(task())]),{method:'POST'}),new URL('http://x/api/tasks'),()=>{});await settle(r);const t=r.snapshot().tasks[0];assert.equal(t.status,'Kota açılınca sürecek');assert.equal(await r.resumeWaiting(),0);blocked=false;assert.equal(await r.resumeWaiting(Date.now()+6000),1);await settle(r);assert.equal(t.progress,100);assert.equal(t.quotaUntil,undefined);assert.equal(concepts,1)});
test('otomatik üretim kota beklerken deneme hakkı harcamaz',async()=>{let clock=1e12,blocked=true,w;const respond=async p=>{if(blocked)throw quota(clock+600000);return p.includes('üretim müdürü Arda')?JSON.stringify({title:'Fikir',brief:'Yeterince uzun bir video fikri.',kind:'list'}):model(p)};const r=await setup(respond,{automaticRespond:(...a)=>w.ask(...a)});w=await createProductionOffice({runtime:r,respond,speak:async()=>({}),configured:()=>true,model:()=>'m',now:()=>clock,autostart:false});for(let i=0;i<5;i++){await w.tick();clock+=1000}let b=w.snapshot().batches[0];assert.equal(w.snapshot().batches.length,1);assert.equal(b.failures,undefined);assert.match(w.snapshot().waitReason,/kotası/);blocked=false;clock+=700000;await w.tick();await settle(r);assert.equal(r.snapshot().tasks.length,1);await w.close()});

test('anahtar diske yalnız şifreli yazılır, yeniden açılışta okunur ve silinir',async()=>{const dir=await mkdtemp(new URL('../outputs/conn-test-',import.meta.url));try{const secret='gsk_testOnlyNeverReal123456789';const a=createConnectionStore({directory:dir});await a.save('groq',secret);const raw=await readFile(path.join(dir,'baglanti.json'),'utf8');assert.ok(!raw.includes(secret));assert.ok(!raw.includes(Buffer.from(secret).toString('base64')));const b=createConnectionStore({directory:dir});assert.deepEqual(await b.load(),{provider:'groq',key:secret,unreadable:false});await b.save('ollama');const c=createConnectionStore({directory:dir});assert.equal((await c.load()).key,undefined);assert.equal(c.hasKey(),true);await c.forget();assert.equal(await createConnectionStore({directory:dir}).load(),null);const d=createConnectionStore({directory:dir,cipher:async m=>{if(m==='unprotect')throw Error();return 'AAAA'}});await d.save('groq',secret);assert.equal((await createConnectionStore({directory:dir,cipher:async()=>{throw Error()}}).load()).unreadable,true)}finally{await rm(dir,{recursive:true,force:true})}});
