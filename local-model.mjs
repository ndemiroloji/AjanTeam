import {LOCAL_OLLAMA_HOST,LOCAL_OLLAMA_URL} from './local-endpoint.mjs';
import {spawn} from 'node:child_process';
import {access,mkdir,open} from 'node:fs/promises';
import path from 'node:path';
export function createLocalModel({root,fetchImpl=fetch,launch=true}={}){
 let state={ready:false,models:[],error:'Yerel model denetleniyor.'},checking=null,timer,closed=false;
 async function probe(){try{const r=await fetchImpl(LOCAL_OLLAMA_URL+'/api/tags',{signal:AbortSignal.timeout(2000)});if(!r.ok)throw Error();const data=await r.json();state={ready:true,models:(data.models||[]).map(x=>x.name),error:null};return true}catch{state={ready:false,models:[],error:'Yerel model motoru çalışmıyor. Baslat.cmd ile ofisi aç.'};return false}}
 async function check(){if(checking)return checking;checking=probe().finally(()=>{checking=null});return checking}
 async function start(){if(await check())return;if(!launch||process.platform!=='win32')return;const exe=path.join(root,'outputs','ollama','runtime','ollama.exe');try{await access(exe);const dir=path.join(root,'outputs','ollama');await mkdir(path.join(dir,'models'),{recursive:true});const out=await open(path.join(dir,'server.log'),'a');try{const child=spawn(exe,['serve'],{detached:true,windowsHide:true,stdio:['ignore',out.fd,out.fd],env:{...process.env,GEMINI_API_KEY:'',GROQ_API_KEY:'',OPENAI_API_KEY:'',OLLAMA_HOST:LOCAL_OLLAMA_HOST,OLLAMA_MODELS:path.join(dir,'models'),OLLAMA_NO_CLOUD:'1',OLLAMA_NUM_PARALLEL:'1',OLLAMA_MAX_LOADED_MODELS:'1'}});child.on('error',()=>{state.error='Yerel motor başlatılamadı.'});child.unref()}finally{await out.close()}}catch{state.error='Yerel Ollama motoru kurulu değil.'}}
 function snapshot(model){return {...state,configured:state.ready&&state.models.includes(model),error:state.ready&&!state.models.includes(model)?'Seçili yerel model indirilmemiş: '+model:state.error}}
 if(launch)void start();timer=setInterval(()=>{if(!closed)void check()},10000);timer.unref?.();
 return {check,start,snapshot,close(){closed=true;clearInterval(timer)}};
}
