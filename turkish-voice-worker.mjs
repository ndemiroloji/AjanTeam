// Ayrı süreçte çalışır: motor çökse bile ofis sunucusu etkilenmez.
// Girdi (stdin, JSON): {scenes:[[{text,words,pause,sid?}]], output, sid, speed, steps?, guidance?, threads?}. Çıktı (stdout, JSON): {rate,duration,segments:[{start,end,phrases:[{start,end,words}]}]}.
// Enpe AI TTS (Apache-2.0): encoder harf harf süre ve taslak üretir, decoder gürültüden konuşmayı adım adım kurar, vocos dalgaya çevirir.
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {createOnnx} from './onnx-runtime.mjs';
import {readable} from './turkish-text.mjs';
import {SPEAKERS} from './turkish-voice.mjs';
let raw='';for await(const chunk of process.stdin)raw+=chunk;
const {scenes,output,sid=0,speed=1,threads=4,...wanted}=JSON.parse(raw);
if(!scenes?.length||scenes.some(s=>!s.length||s.some(p=>typeof p.text!=='string'||!p.text.trim())))throw Error('Okunacak metin yok.');
const engine=process.env.TURKISH_VOICE_DIR,config=JSON.parse(readFileSync(path.join(engine,'enpe','config.json'),'utf8'));
const rate=config.sample_rate,HOP=config.hop_length,FFT=config.n_fft,MELS=config.n_mels,BINS=FFT/2+1,steps=wanted.steps||config.recommended_steps,guidance=wanted.guidance||config.recommended_cfg;
const onnx=createOnnx(path.join(engine,'motor','onnxruntime.dll'),{threads}),[encode,decode,vocode]=['encoder','decoder_step','vocos_spec'].map(n=>onnx.open(path.join(engine,'enpe',n+'.onnx')));
const letters=new Map(config.vocab.map((c,i)=>[c,i])),SPACE=letters.get(' ');
// Virgüllerde cümle bölünmez, tonlama korunur: yalnız cümle sonunda veya konuşan değişince yeni parça başlar.
const chunks=scenes.flatMap((list,scene)=>{const out=[];for(const p of list){const last=out.at(-1),joined=last&&last.sid===(p.sid??sid)&&/[,;:]$/.test(last.phrases.at(-1).text.trim());if(joined)last.phrases.push(p);else out.push({scene,sid:p.sid??sid,phrases:[p]})}out.at(-1).last=true;return out});

// Aynı metin her zaman aynı sesi verir.
function noise(length,seed){let a=seed|0;const random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},x=new Float32Array(length);for(let i=0;i<length;i+=2){const r=Math.sqrt(-2*Math.log(Math.max(1e-7,random())))*.667,w=2*Math.PI*random();x[i]=r*Math.cos(w);if(i+1<length)x[i+1]=r*Math.sin(w)}return x}
const hann=Float64Array.from({length:FFT},(_,n)=>.5*(1-Math.cos(2*Math.PI*n/FFT)));
function inverse(re,im){for(let i=1,j=0;i<FFT;i++){let b=FFT>>1;while(j&b){j^=b;b>>=1}j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let size=2;size<=FFT;size<<=1){const half=size>>1,angle=2*Math.PI/size;for(let k=0;k<half;k++){const c=Math.cos(angle*k),s=Math.sin(angle*k);for(let i=k;i<FFT;i+=size){const j=i+half,r=re[j]*c-im[j]*s,q=re[j]*s+im[j]*c;re[j]=re[i]-r;im[j]=im[i]-q;re[i]+=r;im[i]+=q}}}}
function waveform(mag,cos,sin,frames){const length=FFT+(frames-1)*HOP,sum=new Float64Array(length),weight=new Float64Array(length),re=new Float64Array(FFT),im=new Float64Array(FFT);
 for(let t=0;t<frames;t++){for(let k=0;k<BINS;k++){const i=k*frames+t;re[k]=mag[i]*cos[i];im[k]=mag[i]*sin[i];if(k&&k<BINS-1){re[FFT-k]=re[k];im[FFT-k]=-im[k]}}inverse(re,im);for(let n=0;n<FFT;n++){sum[t*HOP+n]+=re[n]/FFT*hann[n];weight[t*HOP+n]+=hann[n]**2}}
 return Float32Array.from({length:length-FFT},(_,i)=>{const w=weight[i+FFT/2];return w>1e-8?sum[i+FFT/2]/w:0})}

function speak(chunk){
 // Her parçanın harf aralığı tutulur: stop, sondaki noktalamanın başladığı yerdir.
 const ids=[],spans=[];chunk.phrases.forEach((p,i)=>{let text=readable(p.text);if(!i&&!text.includes(' ')&&text.length<18)text=', '+text;// Tek sözcüklük parçanın başına nefes payı konur.
  if(i===chunk.phrases.length-1&&!/[.,!?;:]$/.test(text))text+='.';if(ids.length)ids.push(SPACE);const from=ids.length;for(const c of text)if(letters.has(c))ids.push(letters.get(c));let stop=ids.length;while(stop>from&&/[.,!?;:]/.test(config.vocab[ids[stop-1]]))stop--;spans.push({from,stop,to:ids.length})});
 if(!ids.some(i=>/^\p{L}$/u.test(config.vocab[i])))throw Error('Parçada okunacak harf yok.');
 const voice=config.voice_map[SPEAKERS[chunk.sid]];if(voice===undefined)throw Error('Ses bulunamadı.');
 const {mu_x,log_dur,spk_dec}=encode({tokens:{data:BigInt64Array.from(ids,BigInt),dims:[1,ids.length]},spk_id:{data:BigInt64Array.of(BigInt(voice)),dims:[1]}},['mu_x','log_dur','spk_dec']);
 const lengths=Array.from(log_dur.data,v=>Math.max(1,Math.round(Math.exp(v)/speed)));
 // Cümle içindeki virgülde en az istenen durak kadar beklenir.
 spans.slice(0,-1).forEach((s,i)=>{const need=Math.round(chunk.phrases[i].pause*rate/HOP),have=lengths.slice(s.stop,s.to+1).reduce((a,b)=>a+b,0);if(need>have)lengths[s.to-1]+=need-have});
 const starts=[0];for(const n of lengths)starts.push(starts.at(-1)+n);const frames=starts.at(-1),size=MELS*frames,dims=[1,MELS,frames],mu=new Float32Array(size);
 lengths.forEach((n,i)=>{for(let c=0;c<MELS;c++)mu.fill(mu_x.data[i*MELS+c],c*frames+starts[i],c*frames+starts[i]+n)});
 const x=noise(size,ids.reduce((h,i)=>Math.imul(h,31)+i|0,voice)),sway=config.sway_s,time=i=>{const u=i/steps;return i===0?0:i===steps?1:u+sway*(Math.cos(.5*Math.PI*u)-1+u)},X={data:x,dims},MU={data:mu,dims},MU0={data:new Float32Array(size),dims},SPK0={data:new Float32Array(spk_dec.data.length),dims:spk_dec.dims};
 for(let s=0;s<steps;s++){const t={data:Float32Array.of(time(s)),dims:[1]},step=time(s+1)-time(s),told=decode({x_t:X,mu_y:MU,t,spk_dec},['vel']).vel.data,free=guidance===1?told:decode({x_t:X,mu_y:MU0,t,spk_dec:SPK0},['vel']).vel.data;for(let i=0;i<size;i++)x[i]+=step*(free[i]+guidance*(told[i]-free[i]))}
 const mel=Float32Array.from(x,(v,i)=>{const c=Math.floor(i/frames);return Math.max(-4.5,Math.min(4.5,v))*config.mel_std[c]+config.mel_mean[c]}),{mag,cos_p,sin_p}=vocode({mel:{data:mel,dims}},['mag','cos_p','sin_p']),wave=waveform(mag.data,cos_p.data,sin_p.data,frames);
 return {wave,marks:spans.map(s=>[starts[s.from]*HOP,starts[s.stop]*HOP])};
}
// Baştaki ve sondaki sessizlik kırpılır, ses düzeyi eşitlenir, cümleler arasına noktalama işaretine göre durak konur.
const parts=chunks.map(chunk=>{const {wave,marks}=speak(chunk);if(!wave.every(Number.isFinite))throw Error('Ses üretilemedi.');let peak=0;for(const v of wave)peak=Math.max(peak,Math.abs(v));if(peak<.01)throw Error('Ses boş geldi.');
 let a=0,b=wave.length;while(Math.abs(wave[a])<peak*.02)a++;while(Math.abs(wave[b-1])<peak*.02)b--;const pad=Math.round(rate*.04);a=Math.max(0,a-pad);b=Math.min(wave.length,b+pad);const cut=wave.slice(a,b),fade=Math.round(rate*.008);for(let i=0;i<fade;i++){cut[i]*=i/fade;cut[cut.length-1-i]*=i/fade}
 let sum=0,loud=0;for(const v of cut)if(Math.abs(v)>peak*.02){sum+=v*v;loud++}const gain=Math.min(.89/peak,.14/Math.sqrt(sum/loud));
 return {wave:cut.map(v=>v*gain),marks:marks.map(([s,e],i)=>[i?Math.max(0,s-a):0,i===marks.length-1?b-a:Math.min(b-a,e-a)]),space:Math.round(rate*(chunk.phrases.at(-1).pause+(chunk.last?.25:0)))}});
const total=parts.reduce((n,p)=>n+p.wave.length+p.space,0),wav=Buffer.alloc(44+total*2);wav.write('RIFF');wav.writeUInt32LE(36+total*2,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(total*2,40);
let at=0;const segments=[];parts.forEach((p,k)=>{const {scene,phrases}=chunks[k];p.wave.forEach((v,i)=>wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+(at+i)*2));
 const made=p.marks.map(([s,e],i)=>({start:(at+s)/rate,end:(at+e)/rate,words:phrases[i].words})),start=at/rate;at+=p.wave.length+p.space;if(scene===segments.length)segments.push({start,end:at/rate,phrases:made});else{const s=segments.at(-1);s.end=at/rate;s.phrases.push(...made)}});
writeFileSync(output,wav);process.stdout.write(JSON.stringify({rate,duration:total/rate,segments}));
