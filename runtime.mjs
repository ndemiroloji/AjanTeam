import {taskInput,reviewInput,validWorkspace,parseBackup} from './shorts-store.mjs';
import {validateScript} from './dist/shorts-domain.mjs';
import {randomUUID} from 'node:crypto';
import {createStore,recoverTasks,importReports} from './storage.mjs';
export async function createRuntime({directory,reports,run,respond,configured,model,saveModel,models,status,test=false,automaticRespond=respond}){
 const store=createStore(directory);let state=test?{version:1,tasks:[],chats:{},workspace:null,settings:{}}:await store.load();
 if(!test&&!state.tasks.length)state.tasks=await importReports(reports);
 state.project='shorts';state.tasks=recoverTasks(state.tasks);let active=null,chatBusy=false,storageError=null;const queue=[],controllers=new Map();
 async function persist(){state.revision=(state.revision||0)+1;if(test)return;try{await store.save(state);storageError=null}catch{storageError='Disk kaydı başarısız. Yedek indirip disk alanını kontrol et.';throw Error(storageError)}}
 if(!test)await persist();
 async function pump(){if(active||!queue.length)return;const t=queue.shift();active=t;t.status='Başlatılıyor';const controller=new AbortController();controllers.set(t.id,controller);try{await run(t,t.origin==='director'?automaticRespond:respond,undefined,persist,{signal:controller.signal})}catch(e){t.done=true;t.error=e.message;t.status='Görev durdu'}finally{controllers.delete(t.id);await persist().catch(()=>{});active=null;void pump()}}
 function enqueue(t){t.done=false;t.cancelRequested=false;delete t.error;delete t.quotaUntil;t.status='Sırada';queue.push(t);void pump()}
 async function body(req,limit=60000){let text='';for await(const chunk of req){text+=chunk;if(Buffer.byteLength(text)>limit)throw Object.assign(Error('İstek boyutu sınırı aşıldı'),{status:413})}try{const data=JSON.parse(text);if(!data||typeof data!=='object'||Array.isArray(data))throw Error();return data}catch{throw Object.assign(Error('Geçersiz JSON nesnesi'),{status:400})}}
 const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})};
 const runtime={
  // Kota yüzünden bekleyen elle açılmış üretimler, kota açılınca kaldığı aşamadan sürer.
  async resumeWaiting(now=Date.now()){const ready=state.tasks.filter(t=>t.quotaUntil<=now&&t.done&&t.progress<100&&t.origin!=='director'&&!t.deletedAt&&!t.archived&&!t.cancelRequested);if(!ready.length||!configured())return 0;let n=0;for(const t of ready){if(queue.length>=10)break;enqueue(t);n++}await persist();return n},
  async setModel(value){state.settings.model=value;await persist()},
  async submitAutomatic(data,batchId){const old=state.tasks.find(t=>t.batchId===batchId);if(old)return old;const input=taskInput(data);if(queue.length>=10)throw Error('Üretim kuyruğu dolu.');const t={id:randomUUID(),...input,batchId,origin:'director',createdAt:Date.now(),mode:'live',status:'Sırada',states:Array(4).fill('Sırasını bekliyor'),progress:0,outputs:{},events:[],done:false};state.tasks.push(t);await persist();enqueue(t);return t},
  async resumeAutomatic(id){const t=state.tasks.find(t=>t.id===id&&t.origin==='director');if(!t||t.deletedAt||t.cancelRequested)throw Error('Üretim sürdürülemiyor.');if(t.done&&t.progress<100){enqueue(t);await persist()}return t},
  async updateAutomatic(id,patch){const t=state.tasks.find(t=>t.id===id);if(!t)throw Error('Üretim bulunamadı.');const previous=structuredClone(t);Object.assign(t,patch);try{await persist()}catch(e){for(const k of Object.keys(patch))if(!Object.hasOwn(previous,k))delete t[k];Object.assign(t,previous);throw e}return t},
  // Ada'nın fikirleri kullanıcının havuzuna eklenir; üretime alınan fikir arşive geçer.
  async changeIdeas(change){const w=state.workspace||{ideas:[],schedule:[],metrics:[],profile:{channel:'',niche:'',audience:'',language:'Türkçe',tone:''},revision:0},next={...w,ideas:change(w.ideas),revision:(w.revision||0)+1,updatedAt:Date.now()};if(!validWorkspace(next))throw Error('Fikir havuzu kaydedilemedi.');const previous=state.workspace;state.workspace=next;try{await persist()}catch(e){state.workspace=previous;throw e}return next},
  addIdeas:items=>runtime.changeIdeas(ideas=>[...ideas,...items]),
  useIdea:(id,taskId)=>runtime.changeIdeas(ideas=>ideas.map(i=>i.id===id?{...i,archived:true,taskId}:i)),
  snapshot:()=>state, busy:()=>Boolean(active||chatBusy), storageError:()=>storageError,recovered:()=>store.recovered,
  async handle(req,url,json){
   const route=url.pathname,method=req.method;
   if(route==='/api/backup/preview'&&method==='POST'){let incoming;try{incoming=parseBackup(await body(req,8000000))}catch(e){return fail(e.message)}return json(200,{tasks:incoming.tasks.length,newTasks:incoming.tasks.filter(t=>!state.tasks.some(x=>x.id===t.id)).length,messages:Object.values(incoming.chats).reduce((n,a)=>n+a.length,0),ideas:incoming.workspace?.ideas.length||0,schedule:incoming.workspace?.schedule.length||0,metrics:incoming.workspace?.metrics.length||0})}
   if(route==='/api/chat-archives'&&method==='GET')return json(200,{archives:(state.chatArchives||[]).map(({messages,...a})=>({...a,count:messages.length}))});
   const channelArchive=route.match(/^\/api\/chats\/(0|1|2|3|4|5|6|team)\/archive$/);if(channelArchive&&method==='POST'){if(chatBusy)return fail('Önce mevcut sohbet yanıtını bekle.',409);const channel=channelArchive[1],history=state.chats[channel]||[];if(!history.length)return json(200,{ok:true});state.chatArchives??=[];if(state.chatArchives.length>=100)return fail('Sohbet arşivi sınırına ulaşıldı. Kayıtlarını yedekle.',409);const archived={id:randomUUID(),channel,at:Date.now(),messages:history};state.chatArchives.unshift(archived);state.chats[channel]=[];try{await persist()}catch(e){state.chats[channel]=history;state.chatArchives.shift();throw e}return json(200,{ok:true})}
   const chatRestore=route.match(/^\/api\/chat-archives\/([\w-]+)\/restore$/);if(chatRestore&&method==='POST'){if(chatBusy)return fail('Önce mevcut sohbet yanıtını bekle.',409);const a=state.chatArchives?.find(a=>a.id===chatRestore[1]);if(!a)return fail('Sohbet arşivi bulunamadı.',404);const existing=state.chats[a.channel]||[],next=[...a.messages,...existing.filter(m=>!a.messages.some(old=>old.requestId===m.requestId&&old.role===m.role&&(old.name||'')===(m.name||'')&&old.content===m.content))];if(next.length>500)return fail('Kanalı önce arşivleyerek boşalt; toplam 500 mesaj sınırını aşıyor.',409);state.chats[a.channel]=next.sort((a,b)=>a.at-b.at);try{await persist()}catch(e){state.chats[a.channel]=existing;throw e}return json(200,{ok:true,channel:a.channel})}
   if(route==='/api/restore'&&method==='POST'){
    if(runtime.busy()||queue.length)return fail('İçe aktarmadan önce devam eden işleri tamamla.',409);
    let incoming;try{incoming=parseBackup(await body(req,8000000))}catch(e){return fail(e.message)}
    const previous=structuredClone(state),merge=(a,b)=>[...a,...b.filter(x=>!a.some(y=>y.id===x.id))];
    state.tasks=recoverTasks(merge(state.tasks,incoming.tasks));
    for(const [key,items]of Object.entries(incoming.chats)){const existing=state.chats[key]||[];state.chats[key]=[...existing,...items.filter(m=>!existing.some(e=>e.requestId===m.requestId&&e.role===m.role&&(e.name||'')===(m.name||'')&&e.content===m.content))].sort((a,b)=>a.at-b.at).slice(-500)}
    if(incoming.workspace){const w=state.workspace||{ideas:[],schedule:[],metrics:[],profile:incoming.workspace.profile,revision:0};const next={ideas:merge(w.ideas,incoming.workspace.ideas),schedule:merge(w.schedule,incoming.workspace.schedule),metrics:merge(w.metrics,incoming.workspace.metrics),profile:w.profile,revision:w.revision+1};if(!validWorkspace(next)){state=previous;return fail('Birleştirme kayıt sınırını aşıyor.')}state.workspace=next}if(incoming.chatArchives?.length)state.chatArchives=merge(state.chatArchives||[],incoming.chatArchives);try{await persist()}catch(e){state=previous;throw e}return json(200,{ok:true,tasks:state.tasks.length});
   }
   if(route==='/api/tasks'&&method==='GET')return json(200,url.searchParams.get('revision')===String(state.revision)?{unchanged:true,revision:state.revision}:{tasks:state.tasks,revision:state.revision});
   if(route==='/api/chats'&&method==='GET')return json(200,{chats:state.chats});
   if(route==='/api/workspace'&&method==='GET')return json(200,{workspace:state.workspace});
   if(route==='/api/workspace'&&method==='PUT'){
    const data=await body(req,800000);if(!validWorkspace(data))return fail('Fikir, takvim veya sonuç kaydı geçersiz');
    if(state.workspace&&data.revision!==state.workspace.revision)return fail('Kayıt başka sekmede değişti. Sayfayı yenileyip tekrar dene.',409);
    const next={ideas:data.ideas,schedule:data.schedule,metrics:data.metrics,profile:data.profile,revision:(state.workspace?.revision||0)+1,updatedAt:Date.now()};const previous=state.workspace;state.workspace=next;try{await persist()}catch(e){state.workspace=previous;throw e}return json(200,{workspace:next});
   }
   if(route==='/api/backup'&&method==='GET')return json(200,{...state,exportedAt:new Date().toISOString(),app:'Shorts Ofisi',project:'shorts'});
   if(route==='/api/model'&&method==='POST'){
    if(runtime.busy())return fail('Devam eden istek tamamlanınca modeli değiştirebilirsin.',409);const data=await body(req,1024);if(!models.includes(data.model))return fail('Desteklenmeyen model');saveModel(data.model);state.settings.model=data.model;await persist();return json(200,{model:data.model});
   }
   if(route==='/api/check'&&method==='POST'){
    if(!configured())return fail('Model bağlantısı hazır değil. Ayarlar ekranındaki motor durumunu kontrol et.',503);if(runtime.busy())return fail('Devam eden istek tamamlanınca test et.',409);chatBusy=true;try{await respond('Yalnızca BAGLANTI_OK yaz.','Bağlantı testi.',{maxOutputTokens:50});return json(200,{ok:true,model:model(),health:status()})}catch(e){e.status=502;throw e}finally{chatBusy=false}
   }
   if(route==='/api/tasks'&&method==='POST'){
    if(!configured())return fail('Model bağlantısı hazır değil. Ayarlar ekranındaki motor durumunu kontrol et.',503);if(queue.length>=10)return fail('Görev kuyruğu dolu. Önceki işleri bekle.',409);
    let input;try{input=taskInput(await body(req,16000))}catch(e){return fail(e.message)}
    const t={id:randomUUID(),...input,createdAt:Date.now(),mode:'live',status:'Sırada',states:Array(4).fill('Sırasını bekliyor'),progress:0,outputs:{},events:[],done:false};state.tasks.push(t);await persist();enqueue(t);return json(202,{id:t.id});
   }
   const match=route.match(/^\/api\/tasks\/([\w-]+)(?:\/(retry|cancel|archive|review|script|trash|restore))?$/);
   if(match){const t=state.tasks.find(t=>t.id===match[1]);if(!t)return fail('Görev bulunamadı',404);
    if(method==='POST'&&['trash','restore'].includes(match[2])){if(!t.done)return fail('Çalışan üretimi önce Durdur düğmesiyle durdur.',409);const previous=t.deletedAt;if(match[2]==='trash')t.deletedAt=t.deletedAt||Date.now();else delete t.deletedAt;try{await persist()}catch(e){if(previous)t.deletedAt=previous;else delete t.deletedAt;throw e}return json(200,{ok:true,deleted:Boolean(t.deletedAt)})}
    if(t.deletedAt&&method==='POST')return fail('Önce üretimi çöp kutusundan geri al.',409);
    if(method==='GET'&&!match[2])return json(200,t);
    if(method==='POST'&&match[2]==='script'){if(!t.done)return fail('Üretim tamamlandıktan sonra senaryoyu düzenle.',409);let script;try{script=validateScript(await body(req,50000),t.duration)}catch(e){return fail(e.message)}const previous=structuredClone(t);t.script=script;t.editedAt=Date.now();t.outputs.script='Başlık: '+script.title+'\n\nSeslendirme:\n'+script.voiceover+'\n\nSahneler:\n'+JSON.stringify(script.scenes,null,2);t.review={...(t.review||{}),stage:'Senaryo',notes:t.review?.notes||'',checklist:(t.review?.checklist||[]).map(c=>({...c,done:false})),revision:(t.review?.revision||0)+1};try{await persist()}catch(e){Object.assign(t,previous);throw e}return json(200,{script})}
    if(method==='POST'&&match[2]==='review'){let review,d;try{d=await body(req,20000);review=reviewInput(d)}catch(e){return fail(e.message)}if(d.revision!==undefined&&d.revision!==(t.review?.revision||0))return fail('Boss kararı başka sekmede değişti. Raporu yenileyip tekrar dene.',409);review.revision=(t.review?.revision||0)+1;const previous=t.review;t.review=review;try{await persist()}catch(e){t.review=previous;throw e}return json(200,{review})}
    if(method==='POST'&&match[2]==='cancel'){
     if(!t.done){t.cancelRequested=true;t.status='Durduruluyor';controllers.get(t.id)?.abort();const i=queue.indexOf(t);if(i>=0){queue.splice(i,1);t.done=true;t.status='İptal edildi'}await persist()}return json(200,{ok:true});
    }
    if(method==='POST'&&match[2]==='retry'){
     if(!configured())return fail('Model bağlantısı hazır değil.',503);if(!t.done||t.progress===100)return fail('Yalnızca yarım kalan görev devam ettirilebilir.',409);if(queue.length>=10)return fail('Görev kuyruğu dolu.',409);t.archived=false;enqueue(t);await persist();return json(202,{id:t.id});
    }
    if(method==='POST'&&match[2]==='archive'){if(!t.done)return fail('Önce görevi durdur.',409);t.archived=!t.archived;await persist();return json(200,{archived:t.archived})}
   }
   return false;
  },
  async chat(data,converse){
   if(!configured())return fail('Model bağlantısı hazır değil. Ayarlar ekranındaki motor durumunu kontrol et.',503);
   if(!data||typeof data!=='object'||!['0','1','2','3','4','5','6','team'].includes(data.agent))return fail('Geçersiz sohbet kanalı');
   const text=typeof data.text==='string'?data.text:data.messages?.at(-1)?.content;
   if(typeof text!=='string'||!text.trim()||text.length>12000)return fail('Geçersiz sohbet mesajı');
   const id=typeof data.requestId==='string'&&/^[\w-]{1,100}$/.test(data.requestId)?data.requestId:randomUUID(),history=state.chats[data.agent]??=[];
   const oldUser=history.find(m=>m.requestId===id&&m.role==='user');if(oldUser&&oldUser.content!==text.trim())return fail('Bu istek kimliği farklı bir mesaj için kullanılmış.',409);const previous=history.find(m=>m.requestId===id&&m.role==='assistant');if(previous)return {replies:history.filter(m=>m.requestId===id&&m.role==='assistant').map(m=>({name:m.name,text:m.content,error:m.role==='error'})),duplicate:true};
   if(chatBusy)return fail('Önceki sohbet yanıtını bekle.',429);chatBusy=true;const started=Date.now();
   try{if(!history.some(m=>m.requestId===id&&m.role==='user'))history.push({role:'user',content:text.trim(),at:Date.now(),requestId:id});await persist();
    const latest=data.taskId?state.tasks.find(t=>t.id===data.taskId&&!t.deletedAt):[...state.tasks].reverse().find(t=>t.script&&!t.deletedAt);if(data.taskId&&!latest)return fail('Üretim bağlamı bulunamadı.',404);const messages=history.filter(m=>['user','assistant'].includes(m.role)).slice(-12).map(({role,content})=>({role,content}));
    const replies=await converse(data.agent,messages,respond,latest);for(const reply of replies)history.push({role:reply.error?'error':'assistant',name:reply.name,content:reply.text,at:Date.now(),requestId:id});state.chats[data.agent]=history.slice(-500);await persist();return {replies,elapsedMs:Date.now()-started,mode:data.agent==='team'?'single-call-team':'single-agent'};
   }finally{chatBusy=false}
  }
 };
 if(!test){const timer=setInterval(()=>{void runtime.resumeWaiting().catch(()=>{})},15000);timer.unref?.()}
 return runtime;
}
