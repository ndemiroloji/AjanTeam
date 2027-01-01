import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createUpdater,findGit,RESTART_CODE} from '../updater.mjs';
const git=findGit();let hasGit=true;try{execFileSync(git,['--version'],{stdio:'ignore'})}catch{hasGit=false}
async function setup(t){
 const base=await mkdtemp(path.join(tmpdir(),'guncelleme-test-'));t.after(()=>rm(base,{recursive:true,force:true,maxRetries:5}));
 const g=(cwd,...a)=>execFileSync(git,['-c','user.name=test','-c','user.email=test@example.com','-c','core.autocrlf=false',...a],{cwd,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
 const origin=path.join(base,'repo'),app=path.join(base,'app');g(base,'init','-q','-b','main',origin);
 const publish=async(text,message)=>{await writeFile(path.join(origin,'a.txt'),text);g(origin,'add','-A');g(origin,'commit','-q','-m',message)};
 await publish('1','ilk');g(base,'clone','-q',origin,app);return {app,publish,g,read:()=>readFile(path.join(app,'a.txt'),'utf8')};
}
test('güncelleme yeni sürümü çeker, güncelse dokunmaz',{skip:!hasGit},async t=>{const {app,publish,read}=await setup(t);let checked=0;const u=createUpdater({root:app,verify:async()=>{checked++}});assert.deepEqual(await u.update(),{updated:false});await publish('2','Yeni düğme');const r=await u.update();assert.equal(r.updated,true);assert.deepEqual(r.changes,['Yeni düğme']);assert.equal(r.launcherChanged,false);assert.equal(await read(),'2');assert.equal(checked,1);assert.equal(u.running,false)});
test('açılmayan yeni sürüm geri alınır',{skip:!hasGit},async t=>{const {app,publish,read,g}=await setup(t),before=g(app,'rev-parse','HEAD');await publish('bozuk','Bozuk');await assert.rejects(createUpdater({root:app,verify:async()=>{throw Error()}}).update(),/eski sürüme geri dönüldü/);assert.equal(await read(),'1');assert.equal(g(app,'rev-parse','HEAD'),before)});
test('yerelde değişen dosyanın üstüne yazılmaz',{skip:!hasGit},async t=>{const {app,publish,read}=await setup(t);await publish('2','Yeni');await writeFile(path.join(app,'a.txt'),'benim');await assert.rejects(createUpdater({root:app,verify:async()=>{}}).update(),/değiştirilmiş/);assert.equal(await read(),'benim')});
test('repoya bağlı olmayan klasör açık hata verir; başlatıcı aynı çıkış kodunu bekler',async()=>{await assert.rejects(createUpdater({root:tmpdir()}).update(),/bağlı değil/);const launcher=await readFile(new URL('../Baslat.ps1',import.meta.url),'utf8');assert.ok(launcher.includes('$LASTEXITCODE -eq '+RESTART_CODE));assert.ok(launcher.includes('OFFICE_CAN_RESTART'))});
test('kurulu sürümün notu en üsttedir, yalnız yeni gelen notlar gösterilir',async()=>{const {PATCH_NOTES,notesSince}=await import('../dist/patch-notes.mjs');const {version}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));assert.equal(PATCH_NOTES[0].version,version,'her sürüm için not yaz');assert.ok(PATCH_NOTES.every(n=>n.title&&n.date&&n.changes.length));assert.equal(new Set(PATCH_NOTES.map(n=>n.version)).size,PATCH_NOTES.length);assert.deepEqual(notesSince(version),[]);assert.deepEqual(notesSince(PATCH_NOTES[2].version),PATCH_NOTES.slice(0,2));assert.deepEqual(notesSince(null),PATCH_NOTES.slice(0,1))});
