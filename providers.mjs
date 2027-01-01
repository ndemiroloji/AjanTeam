import {LOCAL_OLLAMA_URL} from './local-endpoint.mjs';
export const GEMINI_MODELS=['gemini-3.5-flash-lite','gemini-3.8-flash'];
// İlk model varsayılandır ve senaryoyu yazar; ikincisi kontrol/yayın gibi hafif işlerde kendi ayrı kotasını kullanır.
export const WRITER_MODEL='gemini-3.8-flash';
export const writerConfig=key=>({provider:'gemini',key,model:WRITER_MODEL,minIntervalMs:6000,maxRetries:2,timeoutMs:120000});
// Hikâye ve fikir yazımı ayrı bir modele verilebilir; kalan bütün işler ana sağlayıcıda kalır.
export function withWriter(main,writer){const pick=o=>o?.writer&&writer()||main,ask=(instructions,input,options={})=>pick(options)(instructions,input,options);ask.modelFor=options=>pick(options).modelFor(options);ask.status=main.status;return ask}
export const GROQ_MODELS=['openai/gpt-oss-120b','openai/gpt-oss-20b','qwen/qwen3.8-27b'];
export const quotaError=until=>Object.assign(Error('API kotası doldu (429). Yaklaşık '+Math.max(1,Math.ceil((until-Date.now())/60000))+' dakika bekle; tamamlanan aşamalar korunur. Ücretli sağlayıcıya geçilmedi.'),{code:'QUOTA',retryAt:until});
export const OLLAMA_MODELS=['qwen2.5:1.5b','qwen2.5:7b','llama3.2:3b'];
export function providerConfig(env=process.env){
 const provider=env.AI_PROVIDER==='groq'?'groq':'ollama';
 return {provider,key:provider==='groq'?env.GROQ_API_KEY:undefined,model:provider==='groq'?(env.GROQ_MODEL||GROQ_MODELS[0]):(env.OLLAMA_MODEL||OLLAMA_MODELS[0]),minIntervalMs:provider==='groq'?6000:0,maxRetries:2,timeoutMs:provider==='ollama'?300000:45000};
}
export function createResponder(config,fetchImpl=fetch){
 let queue=Promise.resolve(),lastStart=0,pending=0;const cooldowns=new Map();
 const modelFor=(options={})=>config.provider==='groq'&&options.light?GROQ_MODELS[1]:config.model;
 const cool=(model,ms,quota=false)=>{const until=Date.now()+ms;cooldowns.set(model,{until,quota});return until};
 const health={phase:'idle',attempt:0,lastStatus:null,lastSuccess:null,error:null};
 const sleep=(ms,signal)=>new Promise((resolve,reject)=>{if(signal?.aborted)return reject(Error('İstek iptal edildi.'));const done=()=>{signal?.removeEventListener('abort',cancel);resolve()},timer=setTimeout(done,ms);const cancel=()=>{clearTimeout(timer);reject(Error('İstek iptal edildi.'))};signal?.addEventListener('abort',cancel,{once:true})});
 async function request(instructions,input,options={}){
  if(options.signal?.aborted)throw Error('İstek iptal edildi.');
  if(!config.key&&config.provider!=='ollama')throw new Error('Groq API anahtarı eksik. Ayarlar ekranındaki gizli alana ücretsiz Groq anahtarını gir.');
  const model=modelFor(options),paused=cooldowns.get(model);let quotaWaits=0;
  if(paused?.quota&&Date.now()<paused.until)throw quotaError(paused.until);
  if(Date.now()<paused?.until)throw new Error('Sağlayıcı geçici olarak kullanılamıyor. Yaklaşık '+Math.ceil((paused.until-Date.now())/1000)+' saniye bekle veya bağlantı panelinden başka modeli seç.');
  const gemini=config.provider==='gemini',chat=['groq','ollama'].includes(config.provider),local=config.provider==='ollama';
  const contents=typeof input==='string'?[{role:'user',parts:[{text:input}]}]:input.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]}));
  const url=chat?(local?LOCAL_OLLAMA_URL+'/v1/chat/completions':'https://api.groq.com/openai/v1/chat/completions'):gemini?`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent`:'https://api.openai.com/v1/responses';
  const format=options.schema?{type:'json_schema',json_schema:{name:'cikti',strict:true,schema:options.schema}}:{type:'json_object'};
  const body=chat?{model,messages:[{role:'system',content:instructions},...(typeof input==='string'?[{role:'user',content:input}]:input)],stream:false,...(!local&&model.startsWith('openai/gpt-oss-')?{reasoning_effort:options.effort||'low'}:!local&&model.startsWith('qwen/')?{reasoning_effort:options.effort||'none'}:{}),max_tokens:options.maxOutputTokens??1800,...(options.json?{response_format:format}:{})}:gemini?{system_instruction:{parts:[{text:instructions}]},contents,generationConfig:{...(config.model==='gemini-3.8-flash'?{thinkingConfig:{thinkingLevel:options.effort||'low'}}:{}),maxOutputTokens:(options.maxOutputTokens??1800)+(options.writer?12000:0),...(options.json?{responseMimeType:'application/json',...(options.schema?{responseJsonSchema:options.schema}:{})}:{})}}:{model:config.model,store:false,instructions,input,max_output_tokens:options.maxOutputTokens??1800};
  const maxRetries=options.maxRetries??config.maxRetries??2;
  health.error=null;
  for(let attempt=0;attempt<=maxRetries;attempt++){
   const delay=Math.max(0,(config.minIntervalMs||0)-(Date.now()-lastStart));if(delay){health.phase='queued';await sleep(delay,options.signal);}
   if(options.signal?.aborted)throw Error('İstek iptal edildi.');lastStart=Date.now();health.phase='requesting';health.attempt=attempt+1;
   let r;
   try{r=await fetchImpl(url,{method:'POST',headers:local?{'Content-Type':'application/json'}:gemini?{'x-goog-api-key':config.key,'Content-Type':'application/json'}:{Authorization:`Bearer ${config.key}`,'Content-Type':'application/json'},body:JSON.stringify(body),signal:options.signal?AbortSignal.any([options.signal,AbortSignal.timeout(options.timeoutMs??config.timeoutMs??45000)]):AbortSignal.timeout(options.timeoutMs??config.timeoutMs??45000)})}catch{
    if(local)throw Error('Yerel model yanıtı tamamlanamadı. İşlemciyle üretim daha uzun sürebilir; motor durumunu kontrol et.');
    if(options.signal?.aborted)throw Error('İstek iptal edildi.');
    if(attempt<maxRetries){health.phase='retrying';await sleep((config.retryBaseMs??2000)*2**attempt,options.signal);continue;}
    cool(model,config.cooldownMs??30000);throw new Error('Ağ bağlantısı veya model yanıtı zaman aşımına uğradı. Bağlantıyı sına veya başka modeli seç.');
   }
   health.lastStatus=r.status??200;
   if(!r.ok){
    if(local){await r.body?.cancel?.();throw Error(r.status===404?'Yerel model kurulu değil. Seçili modeli indir veya mevcut modeli seç.':'Yerel model motoru hata verdi ('+r.status+').');}
    if([500,502,503,504].includes(r.status)&&attempt<maxRetries){health.phase='retrying';await r.body?.cancel?.();const hint=Number(r.headers?.get?.('retry-after'));await sleep(Math.min(15000,Math.max((config.retryBaseMs??2000)*2**attempt,Number.isFinite(hint)?hint*1000:0)),options.signal);continue;}
    if([500,502,503,504].includes(r.status)){cool(model,config.cooldownMs??30000);throw new Error(`Sağlayıcı geçici olarak kullanılamıyor (${r.status}). ${attempt+1} deneme yapıldı. Bağlantı panelinden modeli değiştir veya 30 saniye sonra yeniden dene.`);}
    if(r.status===429){const header=r.headers?.get?.('retry-after'),retry=header?Number(header)*1000:NaN;await r.body?.cancel?.();
     // Dakikalık sınır kısa sürer: bekleyip aynı isteği sürdür. Günlük sınırda işi koruyup sonra devam et.
     if(Number.isFinite(retry)&&retry<=(options.quotaWaitMs??90000)&&quotaWaits<4){quotaWaits++;health.phase='queued';await sleep(retry+(config.quotaPadMs??500),options.signal);attempt--;continue;}
     throw quotaError(cool(model,Math.min(3600000,Math.max(30000,Number.isFinite(retry)?retry:60000)),true));}
    if(r.status===400&&options.json&&!local){let code;try{code=(await r.json())?.error?.code}catch{}if(code==='json_validate_failed')throw Object.assign(Error('Model istenen biçimde yanıt veremedi.'),{code:'FORMAT'});}
    if([400,401,403].includes(r.status))throw new Error(`API erişimi reddedildi (${r.status}). Anahtar, proje doğrulaması ve model erişimini kontrol et.`);
    if(r.status===404)throw new Error('Seçilen model kullanılamıyor (404). Bağlantı panelinden diğer modeli seç.');
    throw new Error(`Model isteği başarısız (${r.status}). Bağlantıyı sına.`);
   }
   let data;try{data=await r.json()}catch{if(options.signal?.aborted)throw Error('İstek iptal edildi.');throw new Error('Model geçersiz yanıt döndürdü.');}
   let text;
   if(chat){const choice=data.choices?.[0];if(choice?.finish_reason!=='stop')throw Object.assign(Error(choice?.finish_reason==='length'?'Yanıt çıktı sınırına ulaştı.':'Model yanıtı tamamlanamadı.'),{code:'FORMAT'});text=choice.message?.content||'';}else if(gemini){const candidate=data.candidates?.[0];if(candidate?.finishReason!=='STOP')throw new Error(candidate?.finishReason==='MAX_TOKENS'?'Yanıt çıktı sınırına ulaştı. Daha dar kapsamlı bir araştırma iste.':'Model yanıtı tamamlanamadı veya içerik engellendi.');text=(candidate.content?.parts||[]).filter(p=>!p.thought&&typeof p.text==='string').map(p=>p.text).join('\n');}
   else{if(data.status!=='completed')throw new Error('Model yanıtı tamamlanamadı. Daha küçük bir görev dene.');text=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');}
   if(!text.trim())throw new Error('Model boş yanıt döndürdü.');health.phase='ready';health.lastSuccess=Date.now();health.error=null;return text;
  }
 }
 const ask=(instructions,input,options={})=>{pending++;const next=queue.then(()=>request(instructions,input,options)).catch(err=>{health.phase=options.signal?.aborted?'idle':'error';health.error=options.signal?.aborted?null:err.message;throw err}).finally(()=>{pending--});queue=next.catch(()=>{});return next;};
 ask.modelFor=modelFor;
 ask.status=()=>({...health,pending,model:config.model,cooldownUntil:cooldowns.get(config.model)?.until||0});
 return ask;
}
