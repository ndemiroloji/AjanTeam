// Model çıktıları için kesin JSON şemaları ve senaryo kalite denetimi.
import {validateScript} from './dist/shorts-domain.mjs';
const text={type:'string'},number={type:'number'},list=items=>({type:'array',items});
const object=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
export const IDEA_SCHEMA=object({title:text,brief:text,kind:{type:'string',enum:['story','tutorial','list','explainer']}});
export const IDEAS_SCHEMA=object({ideas:list(object({title:text,notes:text,kind:{type:'string',enum:['story','tutorial','list','explainer']}}))});
export const SCRIPT_SCHEMA=object({title:text,hooks:list(text),scenes:list(object({start:number,end:number,narration:text,visual:text,onScreen:text,edit:text})),cta:text});
export const PUBLISH_SCHEMA=object({titles:list(text),description:text,hashtags:list(text),pinnedComment:text,checklist:list(text),musicNotes:text,imagePrompts:list(text)});
export const RETENTION_SCHEMA=object({approved:{type:'boolean'},summary:text,issues:list(text)});

const words=s=>String(s).toLocaleLowerCase('tr').match(/[\p{L}\p{N}]+/gu)||[];
// Modeller ara sıra başka dilden kelime karıştırıyor; Türkçede olmayan harf taşıyan ilk kelimeyi bulur.
export const foreignWord=text=>(String(text).match(/[\p{L}\p{M}]+/gu)||[]).find(w=>/[^a-zA-ZçğıöşüÇĞİÖŞÜâîûÂÎÛ]/u.test(w));
export function checkTurkish(script){const bad=foreignWord([script.title,script.voiceover,...script.scenes.map(s=>s.onScreen)].join(' '));if(bad)throw Error('Metinde Türkçe olmayan bir kelime var: "'+bad+'". Her kelimeyi Türkçe yaz.');return script}
export const minimumWords=duration=>Math.ceil(duration*1.2);

// Sahne metinleri sağlam ama zamanlar tutarsızsa süre, metin uzunluğuna göre paylaştırılır.
export function repairTimes(data,duration){
 const scenes=data?.scenes;
 if(!Array.isArray(scenes)||scenes.length<2||scenes.some(s=>!s||typeof s.narration!=='string'||!s.narration.trim()))return data;
 let end=0;
 const valid=scenes.every(s=>{const ok=Number.isFinite(s.start)&&Number.isFinite(s.end)&&Math.abs(s.start-end)<=.11&&s.end>s.start;end=s.end;return ok})&&Math.abs(end-duration)<=.11;
 if(valid)return data;
 const weights=scenes.map(s=>Math.max(3,words(s.narration).length)),total=weights.reduce((a,b)=>a+b,0);
 let used=0;
 return {...data,scenes:scenes.map((s,i)=>{const start=Math.round(used/total*duration*10)/10;used+=weights[i];return {...s,start,end:i===scenes.length-1?duration:Math.round(used/total*duration*10)/10}})};
}

export function checkScriptQuality(script,duration){
 const all=words(script.voiceover);
 if(all.length<minimumWords(duration))throw Error(`Seslendirme çok kısa (${all.length} kelime). En az ${minimumWords(duration)} kelimelik, baştan sona ilerleyen bir anlatım yaz.`);
 const sentences=script.voiceover.split(/[.!?…]+/).map(s=>words(s).join(' ')).filter(s=>s.split(' ').length>=3);
 const repeated=sentences.find((s,i)=>sentences.indexOf(s)!==i);
 if(repeated)throw Error('Aynı cümle tekrarlanıyor: "'+repeated.slice(0,120)+'". Her cümle hikâyeyi ilerletsin.');
 const triples=all.slice(2).map((_,i)=>all.slice(i,i+3).join(' '));
 if(triples.length>=15&&1-new Set(triples).size/triples.length>.15)throw Error('Seslendirmede aynı ifadeler dönüp duruyor. Yeni bilgi ve olaylarla yeniden yaz.');
 if(all.length>=30&&new Set(all).size/all.length<.45)throw Error('Seslendirmenin kelime çeşitliliği çok düşük. Somut ayrıntılarla yeniden yaz.');
 const labels=/^\s*(kanca|sahne|seslendirme|görsel|başlık|kapanış|cta)\s*(\d+\s*)?[:\-–]/i;
 if([script.title,...script.scenes.flatMap(s=>[s.narration,s.onScreen])].some(s=>labels.test(s)))throw Error('Anlatımın içinde "Kanca:" veya "Sahne 1:" gibi etiketler var. Yalnızca izleyicinin duyacağı metni yaz.');
 return script;
}
export const modelScript=(data,duration)=>checkScriptQuality(validateScript(repairTimes(data,duration),duration),duration);
