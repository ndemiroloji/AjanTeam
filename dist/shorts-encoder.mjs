// Videoyu kare kare işler: her kare dosyaya girer, bilgisayar yavaşlarsa yalnız işlem uzar, görüntü takılmaz.
export const FPS=30;
const RATE=48000,WIDTH=1080,HEIGHT=1920;
const uint=(n,size=1)=>{const out=[];while(n>0||out.length<size){out.unshift(n%256);n=Math.floor(n/256)}return Uint8Array.from(out)};
const float=n=>{const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,n);return b};
const text=s=>new TextEncoder().encode(s);
const sizeOf=parts=>parts.reduce((n,p)=>n+p.length,0);
// EBML öğesi: kimlik + 4 baytlık uzunluk + içerik. Parçalar kopyalanmadan dizi olarak taşınır.
const el=(id,...parts)=>{const body=parts.flat(),n=sizeOf(body);return [Uint8Array.from([...uint(id),0x10|n>>>24,n>>>16&255,n>>>8&255,n&255]),...body]};
const opusHead=channels=>Uint8Array.from([...text('OpusHead'),1,channels,0x38,1,0x80,0xbb,0,0,0,0,0]);
// Parçalar: {data, key, time} (time milisaniye). Her görüntü anahtar karesi yeni küme açar; ileri sarma bu kümelere atlar.
export function webmFile({video,audio=[],seconds,codec='V_VP9',channels=1,head=opusHead(channels)}){
 const clusters=[];
 for(const c of [...video.map(c=>({...c,track:1})),...audio.map(c=>({...c,track:2,key:true}))].sort((a,b)=>a.time-b.time||a.track-b.track)){
  if(!clusters.length||c.track===1&&c.key)clusters.push({time:c.time,blocks:[]});
  const now=clusters.at(-1),at=c.time-now.time;now.blocks.push(el(0xa3,Uint8Array.from([0x80|c.track,at>>8&255,at&255,c.key?0x80:0]),c.data))}
 const info=el(0x1549a966,el(0x2ad7b1,uint(1000000)),el(0x4489,float(seconds*1000)),el(0x4d80,text('Shorts Ofisi')),el(0x5741,text('Shorts Ofisi')));
 const entry=(n,type,name,...rest)=>el(0xae,el(0xd7,uint(n)),el(0x73c5,uint(n)),el(0x83,uint(type)),el(0x9c,uint(0)),el(0x86,text(name)),...rest);
 const tracks=el(0x1654ae6b,entry(1,1,codec,el(0x23e383,uint(Math.round(1e9/FPS))),el(0xe0,el(0xb0,uint(WIDTH)),el(0xba,uint(HEIGHT)))),
  ...(audio.length?[entry(2,2,'A_OPUS',el(0x63a2,head),el(0x56aa,uint(Math.round((head[10]+head[11]*256)*1e9/RATE))),el(0x56bb,uint(80000000)),el(0xe1,el(0xb5,float(RATE)),el(0x9f,uint(channels))))]:[]));
 const bodies=clusters.map(c=>el(0x1f43b675,el(0xe7,uint(c.time)),...c.blocks));
 const cues=starts=>el(0x1c53bb6b,...clusters.map((c,i)=>el(0xbb,el(0xb3,uint(c.time,4)),el(0xb7,el(0xf7,uint(1)),el(0xf1,uint(starts[i],4))))));
 let at=sizeOf(info)+sizeOf(tracks)+sizeOf(cues(clusters.map(()=>0)));const starts=bodies.map(b=>{const here=at;at+=sizeOf(b);return here});
 const start=el(0x1a45dfa3,el(0x4286,uint(1)),el(0x42f7,uint(1)),el(0x42f2,uint(4)),el(0x42f3,uint(8)),el(0x4282,text('webm')),el(0x4287,uint(4)),el(0x4285,uint(2)));
 return new Blob([...start,...el(0x18538067,info,tracks,cues(starts),...bodies)],{type:'video/webm'});
}
const pack=chunk=>{const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);return {data,key:chunk.type==='key',time:Math.max(0,Math.round(chunk.timestamp/1000))}};
async function encodeSound(sound,duration,broken,error){
 const channels=Math.min(2,sound.numberOfChannels),mix=new OfflineAudioContext(channels,Math.ceil(duration*RATE),RATE),source=mix.createBufferSource();source.buffer=sound;source.connect(mix.destination);source.start();
 const pcm=await mix.startRendering(),audio=[];let head;
 const encoder=new AudioEncoder({output:(chunk,meta)=>{const d=meta?.decoderConfig?.description;if(d&&!head)head=new Uint8Array(d.buffer?d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength):d.slice(0));audio.push(pack(chunk))},error});
 encoder.configure({codec:'opus',sampleRate:RATE,numberOfChannels:channels,bitrate:128000});
 for(let at=0;at<pcm.length;at+=RATE){const n=Math.min(RATE,pcm.length-at),data=new Float32Array(n*channels);for(let c=0;c<channels;c++)data.set(pcm.getChannelData(c).subarray(at,at+n),c*n);const part=new AudioData({format:'f32-planar',sampleRate:RATE,numberOfFrames:n,numberOfChannels:channels,timestamp:Math.round(at*1e6/RATE),data});encoder.encode(part);part.close()}
 await Promise.race([encoder.flush(),broken]);encoder.close();return {audio,channels,...(head?{head}:{})};
}
export async function encodeVideo({duration,draw,sound=null,onProgress=()=>{},stopped=()=>false}){
 if(!globalThis.VideoEncoder||!globalThis.AudioEncoder)throw Error('Bu tarayıcı video hazırlamayı desteklemiyor. Güncel Chrome veya Edge kullan.');
 const bitrate=Math.min(6000000,Math.round(230000000/duration)),total=Math.max(1,Math.round(duration*FPS));let config,codec;
 for(const [name,id] of [['vp09.00.40.08','V_VP9'],['vp8','V_VP8']]){const c={codec:name,width:WIDTH,height:HEIGHT,bitrate,framerate:FPS,latencyMode:'quality'};if((await VideoEncoder.isConfigSupported(c).catch(()=>({}))).supported){config=c;codec=id;break}}
 if(!config)throw Error('Bu tarayıcıda WebM kodlayıcısı yok. Güncel Chrome veya Edge kullan.');
 const canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 let fail;const broken=new Promise((_,reject)=>{fail=reject});broken.catch(()=>{});const error=()=>fail(Error('Video kodlama başarısız.'));
 // Kareler arasında sayfaya nefes verir; zamanlayıcıların aksine sekme arkadayken yavaşlamaz.
 const {port1,port2}=new MessageChannel(),breathe=()=>new Promise(r=>{port1.onmessage=r;port2.postMessage(0)});
 const video=[],encoder=new VideoEncoder({output:chunk=>video.push(pack(chunk)),error});
 try{encoder.configure(config);const track=sound?await encodeSound(sound,duration,broken,error):{};
  for(let i=0;i<total;i++){
   if(stopped())throw Error('Video kaydı durduruldu.');
   while(encoder.encodeQueueSize>3)await Promise.race([new Promise(r=>encoder.addEventListener('dequeue',r,{once:true})),broken]);
   if(encoder.state==='closed')await broken;
   draw(ctx,i/FPS);const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});encoder.encode(frame,{keyFrame:i%(FPS*5)===0});frame.close();
   if(i%FPS===0)onProgress(i/FPS);await breathe()}
  await Promise.race([encoder.flush(),broken]);
  if(video.length!==total)throw Error('Video eksik kaydedildi ('+video.length+' / '+total+' kare).');
  return webmFile({video,...track,seconds:duration,codec});
 }finally{port1.close();if(encoder.state!=='closed')encoder.close()}
}
