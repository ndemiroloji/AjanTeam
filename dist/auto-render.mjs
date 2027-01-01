import {renderMotionFrame} from './shorts-motion.mjs';
import {voicedTask,voiceReady} from './shorts-domain.mjs';
import {mixSound} from './shorts-sound.mjs';
import {encodeVideo} from './shorts-encoder.mjs';
// Sıradaki videoları kendiliğinden hazırlar. Sekme arkada kalsa da sürer, sayfaya tıklamak gerekmez.
export function createAutoRenderer({api,version,isBusy=()=>false,onStatus=()=>{},onOutdated=()=>{},intervalMs=5000}={}){let running=false,stopped=false,clientId=crypto.randomUUID(),timer;const schedule=()=>{clearTimeout(timer);if(!stopped)timer=setTimeout(tick,intervalMs)};
 async function record({task:source,token}){const task=voicedTask(source),name=(task.script.title||'').slice(0,40);let sound=null,renewed=performance.now();
  if(voiceReady(task)){const r=await fetch(task.voice.url+'?v='+task.voice.createdAt);if(!r.ok)throw Error('Ses dosyası yüklenemedi.');sound=await mixSound(task,await new OfflineAudioContext(1,44100,44100).decodeAudioData(await r.arrayBuffer()))}
  const blob=await encodeVideo({duration:task.duration,sound,draw:(ctx,time)=>renderMotionFrame(ctx,task,time,task.animation),stopped:()=>stopped,onProgress:time=>{onStatus('Otomatik video: '+name+' · %'+Math.floor(time/task.duration*100));if(performance.now()-renewed>30000){renewed=performance.now();api('/api/production/render/'+task.id+'/renew',{method:'POST',body:JSON.stringify({token})}).catch(()=>{})}}});
  return {blob,hasAudio:Boolean(sound)}}
 async function tick(){if(stopped)return;if(running||isBusy()){schedule();return}running=true;let claim;try{claim=await api('/api/production/render/claim',{method:'POST',body:JSON.stringify({clientId,version})});if(claim.version){onStatus('Program güncellendi; bu sayfayı yenile.');onOutdated(claim.version);return}if(!claim.task){onStatus('');return}onStatus('Otomatik video hazırlanıyor…');const {blob,hasAudio}=await record(claim);const r=await fetch('/api/production/render/'+claim.task.id+'/finish',{method:'POST',headers:{'Content-Type':'video/webm','X-Render-Token':claim.token,'X-Has-Audio':String(hasAudio)},body:blob});const result=await r.json();if(!r.ok)throw Error(result.error||'Video kaydedilemedi.');onStatus(hasAudio?'Sesli video hazır: '+claim.task.script.title:'Sessiz video taslağı hazır.')}catch(e){onStatus(e.message);if(claim?.task)await api('/api/production/render/'+claim.task.id+'/release',{method:'POST',body:JSON.stringify({token:claim.token,error:e.message})}).catch(()=>{})}finally{running=false;schedule()}}
 schedule();return {get recording(){return running},stop(){stopped=true;clearTimeout(timer)}};
}
