// onnxruntime.dll'i ek paket kurmadan kullanır. C API'si bir işlev tablosu verir; tablodaki adresler
// Windows'un kendi DispCallFunc işleviyle çağrılır. Tablo sırası ONNX Runtime'ın 1. sürümünden beri sabittir.
import {dlopen,getRawPointer,toBuffer} from 'node:ffi';
const T={Status:{message:2,release:93},CreateEnv:3,CreateSession:7,Run:9,CreateSessionOptions:10,SetGraphLevel:23,SetThreads:24,CreateTensor:49,TensorData:51,DimensionCount:61,Dimensions:62,ElementCount:64,TypeAndShape:65,CpuMemory:69,ReleaseValue:96,ReleaseShape:99};
const TYPES=new Map([[Float32Array,1],[BigInt64Array,7]]);
export function createOnnx(dll,{threads=4}={}){
 const {functions:ole}=dlopen('oleaut32.dll',{DispCallFunc:{arguments:['pointer','uint64','uint32','uint16','uint32','pointer','pointer','pointer'],return:'int32'}});
 const {functions:ort}=dlopen(dll,{OrtGetApiBase:{arguments:[],return:'pointer'}});
 const VT_I8=20,CC_STDCALL=4,at=view=>getRawPointer(view);
 // Bütün değerler 64 bit tamsayı ya da adres olarak geçer.
 function call(address,...args){const n=args.length,types=Buffer.alloc(Math.max(2,n*2)),variants=Buffer.alloc(Math.max(24,n*24)),pointers=Buffer.alloc(Math.max(8,n*8)),result=Buffer.alloc(24),base=at(variants);
  args.forEach((v,i)=>{types.writeUInt16LE(VT_I8,i*2);variants.writeUInt16LE(VT_I8,i*24);variants.writeBigInt64LE(BigInt.asIntN(64,BigInt(v)),i*24+8);pointers.writeBigUInt64LE(base+BigInt(i*24),i*8)});
  const code=ole.DispCallFunc(0n,address,CC_STDCALL,VT_I8,n,types,pointers,result);if(code)throw Error('Ses kitaplığı çağrılamadı ('+code+').');return result.readBigUInt64LE(8)}
 const cstr=p=>{const bytes=[];for(let i=0n;i<600n;i++){const b=toBuffer(p+i,1,true)[0];if(!b)break;bytes.push(b)}return Buffer.from(bytes).toString('utf8')};
 const api=call(toBuffer(ort.OrtGetApiBase(),8,true).readBigUInt64LE(0),1n);if(!api)throw Error('Ses kitaplığının sürümü uygun değil.');
 const table=toBuffer(api,110*8,true),fn=i=>table.readBigUInt64LE(i*8);
 const check=(index,...args)=>{const status=call(fn(index),...args);if(status){const text=cstr(call(fn(T.Status.message),status));call(fn(T.Status.release),status);throw Error(text)}};
 const out=(index,...args)=>{const p=Buffer.alloc(8);check(index,...args,at(p));return p.readBigUInt64LE(0)};
 const name=Buffer.from('ses\0'),env=out(T.CreateEnv,3n,at(name)),options=out(T.CreateSessionOptions),memory=out(T.CpuMemory,1n,0n);
 check(T.SetThreads,options,BigInt(threads));check(T.SetGraphLevel,options,99n);
 const tensor=(data,dims)=>{const shape=BigInt64Array.from(dims.map(BigInt));return out(T.CreateTensor,memory,at(data),BigInt(data.byteLength),at(shape),BigInt(dims.length),BigInt(TYPES.get(data.constructor)))};
 function read(value){const info=out(T.TypeAndShape,value),rank=Number(out(T.DimensionCount,info)),shape=new BigInt64Array(Math.max(1,rank));check(T.Dimensions,info,at(shape),BigInt(rank));const count=Number(out(T.ElementCount,info));call(fn(T.ReleaseShape),info);const bytes=toBuffer(out(T.TensorData,value),count*4,true);return {dims:[...shape.subarray(0,rank)].map(Number),data:new Float32Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+count*4))}}
 // Çıktılar Float32 kabul edilir; ses modellerinin hepsi böyledir.
 function open(file){const model=Buffer.from(file+'\0','utf16le'),session=out(T.CreateSession,env,at(model),options);
  return (inputs,outputs)=>{const keep=[],names=list=>{const p=Buffer.alloc(list.length*8);list.forEach((n,i)=>{const b=Buffer.from(n+'\0');keep.push(b);p.writeBigUInt64LE(at(b),i*8)});return p},keys=Object.keys(inputs),inNames=names(keys),outNames=names(outputs),values=Buffer.alloc(keys.length*8),results=Buffer.alloc(outputs.length*8),handles=[];
   try{keys.forEach((k,i)=>{const v=tensor(inputs[k].data,inputs[k].dims);handles.push(v);values.writeBigUInt64LE(v,i*8)});
    check(T.Run,session,0n,at(inNames),at(values),BigInt(keys.length),at(outNames),BigInt(outputs.length),at(results));
    return Object.fromEntries(outputs.map((n,i)=>{const v=results.readBigUInt64LE(i*8);handles.push(v);return [n,read(v)]}))}
   finally{for(const h of handles)call(fn(T.ReleaseValue),h);keep.length=0}}}
 return {open};
}
