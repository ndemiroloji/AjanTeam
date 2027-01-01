// Seslendirme + programın kendi ürettiği fon müziği ve sahne efektleri. Hazır kayıt kullanılmaz, telif sorunu doğurmaz.
import {retroProp} from './shorts-props.mjs';
export const RATE=44100;
const CHORDS=[[48,64,67,72],[45,60,64,69],[41,60,65,69],[43,59,62,67]];
const freq=n=>440*2**((n-69)/12);
// Hangi anda hangi efektin çalacağı: aynı nesne arka arkaya gelirse efekt tekrarlanmaz.
export function soundCues(task){let last='';const out=[];for(const s of task.script.scenes){const name=retroProp(s.visual)?.name||'';if(name&&name!==last)out.push({at:s.start,name});last=name}return out}
function tone(ctx,out,at,{f,to=f,type='sine',length=.3,gain=.1,attack=.005}){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+length);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(gain,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+length);o.connect(g).connect(out);o.start(at);o.stop(at+length+.02)}
function noise(ctx,out,at,{length=.3,gain=.1,f=1500,q=.8,type='bandpass'}){const b=ctx.createBuffer(1,Math.ceil(length*RATE),RATE),d=b.getChannelData(0);let seed=Math.floor(at*1000)+7;for(let i=0;i<d.length;i++){seed=(seed*16807)%2147483647;d[i]=(seed/1073741823.5-1)*(1-i/d.length)}const s=ctx.createBufferSource(),l=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;l.type=type;l.frequency.value=f;l.Q.value=q;g.gain.value=gain;s.connect(l).connect(g).connect(out);s.start(at)}
const knock=(c,o,t)=>{for(const d of [0,.17,.34]){tone(c,o,t+d,{f:170,to:80,length:.11,gain:.5});noise(c,o,t+d,{length:.05,gain:.25,f:900})}};
const ring=(c,o,t)=>{for(const burst of [0,.75])for(let i=0;i<11;i++)for(const f of [1180,1560])tone(c,o,t+burst+i*.045,{f,length:.09,gain:.13})};
const clink=(c,o,t)=>{for(const [d,f] of [[0,2350],[.09,3100]])tone(c,o,t+d,{f,length:.5,gain:.16})};
const paper=(c,o,t)=>{for(const d of [0,.12])noise(c,o,t+d,{length:.2,gain:.3,f:3600})};
const crackle=(c,o,t)=>{for(let i=0;i<14;i++)noise(c,o,t+i*.09+(i*37%11)*.006,{length:.03,gain:.25+(i%3)*.12,f:1400+(i*53%9)*260})};
const thump=(c,o,t)=>{for(const d of [0,.34])tone(c,o,t+d,{f:210,to:55,length:.2,gain:.6})};
const bark=(c,o,t)=>{for(const d of [0,.26]){tone(c,o,t+d,{f:420,to:190,type:'sawtooth',length:.15,gain:.17});noise(c,o,t+d,{length:.12,gain:.2,f:900})}};
const click=(c,o,t)=>{for(const d of [0,.08])noise(c,o,t+d,{length:.035,gain:.6,f:2600})};
const tuning=(c,o,t)=>{noise(c,o,t,{length:.9,gain:.2,f:1900});tone(c,o,t+.1,{f:500,to:1700,length:.6,gain:.05})};
const sparkle=(c,o,t)=>{[84,88,91,96].forEach((n,i)=>tone(c,o,t+i*.07,{f:freq(n),length:.45,gain:.1}))};
const wind=(c,o,t)=>noise(c,o,t,{length:1.3,gain:.3,f:480});
const pop=(c,o,t)=>tone(c,o,t,{f:320,to:640,length:.12,gain:.25});
const EFFECTS={rotaryPhone:ring,lacePhone:ring,door:knock,cup:clink,cabinet:clink,teaGlass:clink,soup:clink,notebook:paper,letter:paper,photo:paper,calendar:paper,bread:paper,stove:crackle,school:wind,nightWindow:wind,candle:wind,ball:thump,oldBalls:thump,slippers:thump,dog:bark,filmCamera:click,cassette:click,radio:tuning,tubeTV:tuning,holidayShoes:sparkle,candy:sparkle,shopWindow:sparkle};
function music(ctx,out,duration){const beat=.42,bar=beat*8;for(let b=0,t=0;t<duration-.5;b++,t+=bar){const c=CHORDS[b%4];tone(ctx,out,t,{f:freq(c[0]),type:'triangle',length:bar*.9,gain:.5,attack:.05});[1,2,3,2,1,3,2,3].forEach((k,i)=>{const at=t+i*beat;if(at<duration-.5&&!(b%2&&i===6))tone(ctx,out,at,{f:freq(c[k]),type:'triangle',length:.95,gain:.36})})}}
export async function mixSound(task,voice,{bed=true,Context=globalThis.OfflineAudioContext}={}){
 const duration=task.duration,ctx=new Context(1,Math.ceil(duration*RATE),RATE);
 const source=ctx.createBufferSource();source.buffer=voice;source.playbackRate.value=voice.duration/duration;source.connect(ctx.destination);source.start();
 if(bed){const level=ctx.createGain(),soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=1700;level.gain.setValueAtTime(.0001,0);level.gain.linearRampToValueAtTime(.085,1.2);level.gain.setValueAtTime(.085,Math.max(1.3,duration-2));level.gain.linearRampToValueAtTime(.0001,duration);soft.connect(level).connect(ctx.destination);music(ctx,soft,duration);
  const fx=ctx.createGain();fx.gain.value=.34;fx.connect(ctx.destination);for(const s of task.script.scenes)if(/yağmur/i.test(s.visual))noise(ctx,fx,s.start,{length:s.end-s.start,gain:.12,f:2600,q:.3});for(const cue of soundCues(task))(EFFECTS[cue.name]||pop)(ctx,fx,cue.at)}
 return ctx.startRendering();
}
export function wavBlob(buffer){const d=buffer.getChannelData(0),out=new DataView(new ArrayBuffer(44+d.length*2)),text=(at,s)=>[...s].forEach((c,i)=>out.setUint8(at+i,c.charCodeAt(0)));text(0,'RIFF');out.setUint32(4,36+d.length*2,true);text(8,'WAVEfmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,1,true);out.setUint32(24,buffer.sampleRate,true);out.setUint32(28,buffer.sampleRate*2,true);out.setUint16(32,2,true);out.setUint16(34,16,true);text(36,'data');out.setUint32(40,d.length*2,true);for(let i=0;i<d.length;i++)out.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);return new Blob([out.buffer],{type:'audio/wav'})}
// Tarayıcı kaydı WebM dosyasına toplam süreyi yazmaz; oynatıcıda süre ve ileri sarma için Info bölümüne eklenir.
export function withDuration(bytes,seconds){
 const at=(()=>{for(let i=0;i<Math.min(bytes.length-5,4096);i++)if(bytes[i]===0x15&&bytes[i+1]===0x49&&bytes[i+2]===0xa9&&bytes[i+3]===0x66)return i+4;return -1})();if(at<0)return bytes;
 let length=1,mask=0x80;while(length<9&&!(bytes[at]&mask)){mask>>=1;length++}if(length>8)return bytes;let size=bytes[at]&(mask-1);for(let i=1;i<length;i++)size=size*256+bytes[at+i];
 const body=at+length,end=body+size;if(end>bytes.length)return bytes;for(let i=body;i<end-1;i++)if(bytes[i]===0x44&&bytes[i+1]===0x89)return bytes;
 const extra=new Uint8Array(11);extra.set([0x44,0x89,0x88]);new DataView(extra.buffer).setFloat64(3,seconds*1000);
 const next=size+11,head=new Uint8Array([0x10|(next>>>24&15),next>>>16&255,next>>>8&255,next&255]),out=new Uint8Array(at+4+next+bytes.length-end);
 out.set(bytes.subarray(0,at));out.set(head,at);out.set(extra,at+4);out.set(bytes.subarray(body),at+15);return out;
}
