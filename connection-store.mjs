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
export function createConnectionStore({directory,cipher=windowsCipher}={}){
 const file=directory&&path.join(directory,'baglanti.json');let record=null,key,writer;
 async function write(){if(!file)return;await mkdir(directory,{recursive:true});await writeFile(file+'.tmp',JSON.stringify(record,null,2),{mode:0o600});await rename(file+'.tmp',file)}
 return {
  async load(){
   if(!file)return null;
   try{const saved=JSON.parse(await readFile(file,'utf8'));if(!['groq','ollama'].includes(saved.provider))return null;record=saved}catch{return null}
   if(record.key)try{key=Buffer.from(await cipher('unprotect',record.key),'base64').toString('utf8')}catch{key=undefined}
   if(record.writer)try{writer=Buffer.from(await cipher('unprotect',record.writer),'base64').toString('utf8')}catch{writer=undefined}
   return {provider:record.provider,key:record.provider==='groq'?key:undefined,unreadable:Boolean(record.key&&!key)};
  },
  async save(provider,nextKey){const previous=record,encrypted=nextKey&&file?await cipher('protect',Buffer.from(nextKey,'utf8').toString('base64')):record?.key;record={version:1,provider,...(encrypted?{key:encrypted}:{}),...(record?.writer?{writer:record.writer}:{})};try{await write()}catch(e){record=previous;throw e}if(nextKey)key=nextKey},
  // Ana anahtar silinince yazar anahtarı, yazar anahtarı silinince ana anahtar yerinde kalır.
  async forget(){key=undefined;if(record?.writer){record={version:1,provider:'ollama',writer:record.writer};await write();return}if(file)await rm(file,{force:true});record=null},
  async saveWriter(nextKey,provider){const previous=record,encrypted=nextKey&&file?await cipher('protect',Buffer.from(nextKey,'utf8').toString('base64')):undefined;const {writer:_old,...rest}=record||{version:1,provider};record={...rest,...(encrypted?{writer:encrypted}:{})};try{await write()}catch(e){record=previous;throw e}writer=nextKey||undefined},
  writerKey:()=>writer,
  key:()=>key,hasKey:()=>Boolean(key)
 };
}
