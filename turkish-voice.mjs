import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
export const DEFAULT_VOICE=0,PACE=.86,VOICE_MODEL='enpe-tts';
// Sıra dist/shorts-domain.mjs içindeki VOICES listesiyle aynıdır.
export const SPEAKERS=['erkek_1','erkek_2','erkek_3','erkek_4','erkek_5','kadin_1','kadin_2','kadin_3','kadin_4'];
const PAUSES=[[/(\.\.\.|…)["”]?$/,.75],[/[.!?]["”]?$/,.55],[/[:;]["”]?$/,.42],[/,["”]?$/,.3]];
// Metin noktalama işaretlerinden parçalara ayrılır; her parçadan sonra işaretine göre durulur.
// Tırnak içindeki konuşmalar speaker sesiyle okunur. Çok kısa virgül parçaları bölünmez.
export function phrasesOf(text,speaker){
 const tokens=text.trim().split(/\s+/),out=[];let words=[],quoted=false;
 const push=pause=>{out.push({text:words.join(' ').replace(/["“”]/g,''),words:words.length,pause,...(quoted&&speaker!==undefined?{sid:speaker}:{})});words=[]};
 tokens.forEach((token,i)=>{if(/^["“]/.test(token)){if(words.length)push(.3);quoted=true}words.push(token);const closes=/["”][.,]?$/.test(token),pause=PAUSES.find(([r])=>r.test(token))?.[1]||0,comma=/,["”]?$/.test(token),left=tokens.slice(i+1).findIndex(t=>/[.!?:;,…]["”]?$/.test(t));if(i===tokens.length-1)push(pause||.5);else if(closes||pause&&(!comma||words.length>=2&&left>=1))push(pause||.3);if(closes)quoted=false});
 return out;
}
const FILES=['motor/onnxruntime.dll','enpe/config.json','enpe/encoder.onnx','enpe/decoder_step.onnx','enpe/vocos_spec.onnx'];
// Türkçe yapay ses: internetsiz, ayrı bir Node sürecinde çalışır. Her metin parçasının başlangıç ve bitişini döndürür.
export function createTurkishVoice({directory,timeoutMs=420000}){
 const available=()=>process.platform==='win32'&&process.arch==='x64'&&FILES.every(f=>existsSync(path.join(directory,f)));
 function speak({texts,output,sid=DEFAULT_VOICE,speakers=[],speed=PACE,signal}){
  return new Promise((resolve,reject)=>{const limit=AbortSignal.timeout(timeoutMs),fail=()=>reject(Error(limit.aborted?'Türkçe ses zamanında tamamlanamadı.':'Türkçe ses üretilemedi.'));
   const child=spawn(process.execPath,['--no-warnings','--experimental-ffi',fileURLToPath(new URL('./turkish-voice-worker.mjs',import.meta.url))],{windowsHide:true,stdio:['pipe','pipe','ignore'],env:{...process.env,TURKISH_VOICE_DIR:directory},signal:signal?AbortSignal.any([signal,limit]):limit});
   let out='';child.stdout.setEncoding('utf8');child.stdout.on('data',d=>{out+=d});child.on('error',fail);
   child.on('close',code=>{if(code!==0)return fail();try{const d=JSON.parse(out);if(d.segments.length!==texts.length||!(d.duration>0))throw Error();resolve(d)}catch{fail()}});
   child.stdin.on('error',()=>{});child.stdin.end(JSON.stringify({scenes:texts.map((t,i)=>phrasesOf(t,speakers[i])),output,sid,speed}))});
 }
 return {available,speak};
}
