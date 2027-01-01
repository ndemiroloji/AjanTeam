import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
export function localSpeech({text,language,output,signal}){
 if(process.platform!=='win32')return Promise.reject(Error('Yerel Windows sesi bu sistemde kullanılamıyor. Ses dosyası ekle.'));
 return new Promise((resolve,reject)=>{
  const child=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',readFileSync(new URL('./local-voice.ps1',import.meta.url),'utf8')],{windowsHide:true,stdio:['pipe','ignore','pipe'],signal:signal?AbortSignal.any([signal,AbortSignal.timeout(60000)]):AbortSignal.timeout(60000)});
  child.stderr.resume();child.on('error',()=>reject(Error('Yerel ses motoru başlatılamadı.')));
  child.on('exit',code=>code===0?resolve():reject(Error('Uygun Windows sesi kullanılamıyor. Türkçe ses kur veya video düzenleyicisine ses dosyası ekle.')));
  child.stdin.on('error',()=>{});child.stdin.end(JSON.stringify({text,language,output}).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')));
 });
}
