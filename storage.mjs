import {mkdir,readFile,writeFile,rename,readdir,copyFile} from 'node:fs/promises';
import path from 'node:path';
export function createStore(directory){
 const file=path.join(directory,'office.json');let queue=Promise.resolve(),recovered=false;
 const empty=()=>({version:1,tasks:[],chats:{},workspace:null,settings:{}});
 const valid=data=>data?.version===1&&Array.isArray(data.tasks)&&data.chats&&typeof data.chats==='object'&&!Array.isArray(data.chats)&&data.tasks.every(t=>t&&typeof t.id==='string'&&typeof t.brief==='string'&&t.outputs&&Array.isArray(t.states)&&Array.isArray(t.events));
 return {
  async load(){
   try{const data=JSON.parse(await readFile(file,'utf8'));if(!valid(data))throw Error('Geçersiz kayıt biçimi');return {...empty(),...data}}
   catch(e){try{const backup=JSON.parse(await readFile(file+'.bak','utf8'));if(!valid(backup))throw Error('Geçersiz yedek');recovered=true;try{await copyFile(file,path.join(directory,'office-recovery-'+Date.now()+'.json'))}catch{}return {...empty(),...backup}}catch(backupError){if(e.code==='ENOENT'&&backupError.code==='ENOENT')return empty();throw Error('Ofis kayıtları okunamadı. data/office.json ve yedeğini koruyarak kontrol et.')}}
  },
  get recovered(){return recovered},
  save(data){const snapshot=JSON.stringify(data,null,2);const operation=queue.then(async()=>{await mkdir(directory,{recursive:true});await writeFile(file+'.tmp',snapshot,{mode:0o600});if(!recovered){try{await copyFile(file,file+'.bak')}catch(e){if(e.code!=='ENOENT')throw e}}await rename(file+'.tmp',file)});queue=operation.catch(()=>{});return operation},
  flush(){return queue}
 };
}
export async function importReports(directory){const tasks=[];try{for(const name of await readdir(directory)){if(!/^[a-zA-Z0-9-]+$/.test(name))continue;try{const t=JSON.parse(await readFile(path.join(directory,name,'report.json'),'utf8'));if(t.id===name&&!name.startsWith('test-')&&typeof t.brief==='string')tasks.push(t)}catch{}}}catch(e){if(e.code!=='ENOENT')throw e}return tasks.slice(-100)}
export function recoverTasks(tasks){return tasks.map(t=>({...t,createdAt:t.createdAt||t.events?.[0]?.at||Date.now(),mode:'live',...(t.done?{}:{done:true,status:'Kesintiye uğradı',error:'Sunucu kapandı. Tamamlanan aşamalar korundu; Devam et ile sürdürebilirsin.',states:(t.states||Array(4).fill('Bekliyor')).map(s=>s.includes('çalışıyor')?'Kesintiye uğradı':s)})}))}
