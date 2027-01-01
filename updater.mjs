import {execFile} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
// Baslat.ps1 bu çıkış kodunu görünce sunucuyu aynı adreste yeniden açar.
export const RESTART_CODE=42;
const exec=(file,args,options={})=>new Promise((resolve,reject)=>execFile(file,args,{windowsHide:true,encoding:'utf8',timeout:90000,maxBuffer:4e6,...options},(error,stdout,stderr)=>error?reject(Object.assign(error,{stderr})):resolve(stdout.trim())));
export function findGit(){const installed=[process.env.ProgramFiles,process.env.LOCALAPPDATA&&path.join(process.env.LOCALAPPDATA,'Programs')].filter(Boolean).map(d=>path.join(d,'Git','cmd','git.exe')).find(existsSync);return installed||'git'}
// Yeni sürüm gerçek kayıtlara dokunmadan, boş bir veri klasörüyle yüklenebiliyor mu?
async function canStart(root){const directory=await mkdtemp(path.join(tmpdir(),'ajans-guncelleme-'));try{await exec(process.execPath,['--input-type=module','-e',"await import('./server.mjs');process.exit(0)"],{cwd:root,timeout:40000,env:{...process.env,NODE_ENV:'test',OFFICE_DATA_DIR:directory}})}finally{await rm(directory,{recursive:true,force:true}).catch(()=>{})}}
export function createUpdater({root,git=findGit(),verify=canStart}){
 let running=false;const run=(...args)=>exec(git,args,{cwd:root,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never'}});
 async function update(){
  if(running)throw Error('Güncelleme zaten sürüyor.');running=true;
  try{
   if(!existsSync(path.join(root,'.git')))throw Error('Bu klasör GitHub reposuna bağlı değil.');
   const before=await run('rev-parse','HEAD').catch(e=>{throw Error(e.code==='ENOENT'?'Git bulunamadı. gitforwindows.org adresinden Git kur.':'Program klasörünün repo bilgisi okunamadı.')});
   await run('fetch','origin','main').catch(()=>{throw Error('GitHub’a ulaşılamadı. İnternet bağlantını kontrol edip yeniden dene.')});
   const target=await run('rev-parse','FETCH_HEAD');
   if(await run('rev-list','--count','HEAD..FETCH_HEAD')==='0')return {updated:false};
   await run('merge','--ff-only','FETCH_HEAD').catch(()=>{throw Error('Güncelleme yapılamadı: bu bilgisayardaki program dosyaları değiştirilmiş. Kayıtlarına ve videolarına dokunulmadı.')});
   // reset --keep yerel değişiklikleri silmez; çakışma varsa durur.
   try{await verify(root)}catch{await run('reset','--keep',before).catch(()=>{throw Error('Yeni sürüm açılamadı ve eski sürüme dönülemedi. Programı kapatma, yardım iste.')});throw Error('Yeni sürüm açılış denemesini geçemedi, eski sürüme geri dönüldü.')}
   const files=(await run('diff','--name-only',before,target)).split('\n'),changes=(await run('log','--format=%s','-n','8',before+'..'+target)).split('\n');
   return {updated:true,changes,launcherChanged:files.some(f=>/^Baslat\./i.test(f))};
  }finally{running=false}
 }
 return {update,get running(){return running}};
}
