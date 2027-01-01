import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalModel} from '../local-model.mjs';
test('yerel motor kapalı veya model eksikse yapılandırılmış gösterilmez',async()=>{
 let online=false;const local=createLocalModel({root:'.',launch:false,fetchImpl:async url=>{assert.equal(url,'http://127.0.0.1:11434/api/tags');if(!online)throw Error('offline');return {ok:true,json:async()=>({models:[{name:'qwen2.5:1.5b'}]})}}});
 try{await local.check();assert.equal(local.snapshot('qwen2.5:1.5b').configured,false);online=true;await local.check();assert.equal(local.snapshot('qwen2.5:1.5b').configured,true);assert.equal(local.snapshot('qwen2.5:7b').configured,false);assert.match(local.snapshot('missing').error,/indirilmemiş/)}finally{local.close()}
});
