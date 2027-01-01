// Bulut anahtarını Windows kullanıcı hesabına bağlı şifreyle (DPAPI) yalnız bu bilgisayarda saklar.
import {spawn} from 'node:child_process';
import {mkdir,readFile,rename,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
const SCRIPT=`$ErrorActionPreference='Stop'
try{
 Add-Type -AssemblyName System.Security
 $d=[Console]::In.ReadToEnd()|ConvertFrom-Json
 $b=[Convert]::FromBase64String($d.data)
 if($d.mode -eq 'protect'){$r=[Security.Cryptography.ProtectedData]::Protect($b,$null,'CurrentUser')}else{$r=[Security.Cryptography.ProtectedData]::Unprotect($b,$null,'CurrentUser')}
 [Console]::Out.Write([Convert]::ToBase64String($r))
}catch{exit 1}`;
export function windowsCipher(mode,data){
 if(process.platform!=='win32')return Promise.reject(Error('Şifreli anahtar saklama yalnız Windows’ta kullanılabilir.'));
 return new Promise((resolve,reject)=>{
  // Anahtar komut satırına değil, yalnız standart girdiye yazılır.
  const child=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',SCRIPT],{windowsHide:true,stdio:['pipe','pipe','ignore'],signal:AbortSignal.timeout(20000)});
  let out='';child.stdout.on('data',c=>{out+=c});child.on('error',()=>reject(Error('Windows şifreleme aracı açılamadı.')));
  child.on('close',code=>code===0&&out?resolve(out.trim()):reject(Error('Windows şifreleme işlemi başarısız.')));
  child.stdin.on('error',()=>{});child.stdin.end(JSON.stringify({mode,data}));
 });
}
// Her bulut sağlayıcısının anahtarı kayıtta kendi alanında durur; biri silinince öbürü yerinde kalır.
const FIELDS={groq:'key',gemini:'gemini'};
export function createConnectionStore({directory,cipher=windowsCipher}={}){
 const file=directory&&path.join(directory,'baglanti.json'),keys={};let record=null;
 async function write(){if(!file)return;await mkdir(directory,{recursive:true});await writeFile(file+'.tmp',JSON.stringify(record,null,2),{mode:0o600});await rename(file+'.tmp',file)}
 return {
  async load(){
   if(!file)return null;
   try{const saved=JSON.parse(await readFile(file,'utf8'));if(!['groq','gemini','ollama'].includes(saved.provider))return null;record=saved}catch{return null}
   for(const [name,field] of Object.entries(FIELDS))if(record[field])try{keys[name]=Buffer.from(await cipher('unprotect',record[field]),'base64').toString('utf8')}catch{delete keys[name]}
   return {provider:record.provider,key:keys[record.provider],unreadable:Boolean(record[FIELDS[record.provider]]&&!keys[record.provider])};
  },
  async save(provider,nextKey){const previous=record,next={...record,version:1,provider};if(nextKey&&file)next[FIELDS[provider]]=await cipher('protect',Buffer.from(nextKey,'utf8').toString('base64'));record=next;try{await write()}catch(e){record=previous;throw e}if(nextKey)keys[provider]=nextKey},
  async forget(name){delete keys[name];if(!record)return;const next={...record};delete next[FIELDS[name]];if(next.provider===name)next.provider='ollama';if(Object.values(FIELDS).some(f=>next[f])){record=next;await write()}else{record=null;if(file)await rm(file,{force:true})}},
  key:name=>keys[name],hasKey:name=>Boolean(keys[name])
 };
}
