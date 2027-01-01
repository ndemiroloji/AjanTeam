import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
export const DEFAULT_VOICE=0;
const FILES=['motor/onnxruntime.dll','motor/sherpa-onnx-c-api.dll','model/duration_predictor.int8.onnx','model/text_encoder.int8.onnx','model/vector_estimator.int8.onnx','model/vocoder.int8.onnx','model/tts.json','model/unicode_indexer.bin','model/voice.bin'];
// Türkçe yapay ses: internetsiz, ayrı bir Node sürecinde çalışır. Her metin parçasının başlangıç ve bitişini döndürür.
export function createTurkishVoice({directory,timeoutMs=170000}){
 const available=()=>process.platform==='win32'&&process.arch==='x64'&&FILES.every(f=>existsSync(path.join(directory,f)));
 function speak({texts,output,sid=DEFAULT_VOICE,speed=1,signal}){
  return new Promise((resolve,reject)=>{const limit=AbortSignal.timeout(timeoutMs),fail=()=>reject(Error(limit.aborted?'Türkçe ses zamanında tamamlanamadı.':'Türkçe ses üretilemedi.'));
   const child=spawn(process.execPath,['--no-warnings','--experimental-ffi',fileURLToPath(new URL('./turkish-voice-worker.mjs',import.meta.url))],{windowsHide:true,stdio:['pipe','pipe','ignore'],env:{...process.env,TURKISH_VOICE_DIR:directory},signal:signal?AbortSignal.any([signal,limit]):limit});
   let out='';child.stdout.setEncoding('utf8');child.stdout.on('data',d=>{out+=d});child.on('error',fail);
   child.on('close',code=>{if(code!==0)return fail();try{const d=JSON.parse(out);if(d.segments.length!==texts.length||!(d.duration>0))throw Error();resolve(d)}catch{fail()}});
   child.stdin.on('error',()=>{});child.stdin.end(JSON.stringify({texts,output,sid,speed}))});
 }
 return {available,speak};
}
