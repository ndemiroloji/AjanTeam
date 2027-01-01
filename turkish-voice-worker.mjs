// Ayrı süreçte çalışır: motor çökse bile ofis sunucusu etkilenmez.
// Girdi (stdin, JSON): {scenes:[[{text,words,pause,sid?}]], output, sid, speed, steps, threads}. Çıktı (stdout, JSON): {rate,duration,segments:[{start,end,phrases:[{start,end,words}]}]}.
// Hazır komut satırı aracı ş, ğ ve ı harflerini Windows kod sayfasında kaybettiği için kitaplık doğrudan UTF-8 ile çağrılır.
import {dlopen,getRawPointer,toBuffer} from 'node:ffi';
import {writeFileSync} from 'node:fs';
import path from 'node:path';
let raw='';for await(const chunk of process.stdin)raw+=chunk;
const {scenes,output,sid=0,speed=1,steps=10,threads=3}=JSON.parse(raw),items=scenes?.flatMap((s,scene)=>s.map((p,i)=>({...p,scene,pause:p.pause+(i===s.length-1?.25:0)})));
if(!items?.length||items.some(p=>typeof p.text!=='string'||!p.text.trim()))throw Error('Okunacak metin yok.');
const engine=process.env.TURKISH_VOICE_DIR;process.chdir(path.join(engine,'model'));// Modeller göreli adla açılır; klasör yolundaki Türkçe harfler sorun olmaz.
const keep=[],text=value=>{const b=Buffer.from(value+'\0','utf8');keep.push(b);return getRawPointer(b)};
// c-api.h v2.0.4, 64 bit: SherpaOnnxOfflineTtsConfig 456 bayt, SherpaOnnxGenerationConfig 104 bayt.
const config=Buffer.alloc(456);config.writeInt32LE(threads,56);config.writeBigUInt64LE(text('cpu'),64);
['duration_predictor.int8.onnx','text_encoder.int8.onnx','vector_estimator.int8.onnx','vocoder.int8.onnx','tts.json','unicode_indexer.bin','voice.bin'].forEach((name,i)=>config.writeBigUInt64LE(text(name),368+i*8));
config.writeInt32LE(1,432);config.writeFloatLE(.2,448);
const generation=Buffer.alloc(104);generation.writeFloatLE(.2,0);generation.writeFloatLE(speed,4);generation.writeInt32LE(sid,8);generation.writeInt32LE(steps,40);generation.writeBigUInt64LE(text('{"lang":"tr"}'),48);
dlopen(path.join(engine,'motor','onnxruntime.dll'));// Önce tam yoldan yüklenir ki System32 içindeki eski sürüm seçilmesin.
const {functions:api}=dlopen(path.join(engine,'motor','sherpa-onnx-c-api.dll'),{
 SherpaOnnxCreateOfflineTts:{arguments:['pointer'],return:'pointer'},
 SherpaOnnxOfflineTtsGenerateWithConfig:{arguments:['pointer','pointer','pointer','pointer','pointer'],return:'pointer'},
 SherpaOnnxDestroyOfflineTtsGeneratedAudio:{arguments:['pointer'],return:'void'}
});
const tts=api.SherpaOnnxCreateOfflineTts(getRawPointer(config));if(!tts)throw Error('Ses modeli açılamadı.');
const parts=[];let rate=0;
for(const item of items){generation.writeInt32LE(item.sid??sid,8);const audio=api.SherpaOnnxOfflineTtsGenerateWithConfig(tts,text(item.text.normalize('NFC')),getRawPointer(generation),0n,0n);if(!audio)throw Error('Ses üretilemedi.');
 const head=toBuffer(audio,16,true),n=head.readInt32LE(8);rate=head.readInt32LE(12);if(n<1||rate<8000)throw Error('Ses boş geldi.');
 const bytes=toBuffer(head.readBigUInt64LE(0),n*4,true);parts.push(new Float32Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+n*4)));api.SherpaOnnxDestroyOfflineTtsGeneratedAudio(audio)}
// Baştaki ve sondaki sessizlik kırpılır, ses düzeyi eşitlenir, parçalar arasına noktalama işaretine göre durak konur.
const trimmed=parts.map(p=>{let a=0,b=p.length;while(a<b&&Math.abs(p[a])<.01)a++;while(b>a&&Math.abs(p[b-1])<.01)b--;const pad=Math.round(rate*.04);return p.subarray(Math.max(0,a-pad),Math.min(p.length,b+pad))});
const gains=trimmed.map(p=>{let peak=.01,sum=0;for(const v of p){peak=Math.max(peak,Math.abs(v));sum+=v*v}return Math.min(.89/peak,.13/Math.max(.004,Math.sqrt(sum/p.length)))}),spaces=items.map(x=>Math.round(rate*x.pause)),total=trimmed.reduce((n,p,i)=>n+p.length+spaces[i],0);
const wav=Buffer.alloc(44+total*2);wav.write('RIFF');wav.writeUInt32LE(36+total*2,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(total*2,40);
let at=0;const segments=[];trimmed.forEach((p,k)=>{const start=at/rate;for(let i=0;i<p.length;i++)wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,p[i]*gains[k]))*32767),44+(at+i)*2);const end=(at+p.length)/rate;at+=p.length+spaces[k];const phrase={start,end,words:items[k].words};if(items[k].scene===segments.length)segments.push({start,end:at/rate,phrases:[phrase]});else{const s=segments.at(-1);s.end=at/rate;s.phrases.push(phrase)}});
writeFileSync(output,wav);process.stdout.write(JSON.stringify({rate,duration:total/rate,segments}));
