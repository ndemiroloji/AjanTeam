import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

test('taşınabilir model kontrolü ve yanıtları aynı özel loopback portuna gider',()=>{
  const script=`
    import {providerConfig,createResponder} from './providers.mjs';
    import {createLocalModel} from './local-model.mjs';
    const urls=[];
    const local=createLocalModel({root:'.',launch:false,fetchImpl:async url=>{
      urls.push(url);return {ok:true,json:async()=>({models:[{name:'qwen2.5:1.5b'}]})};
    }});
    try{
      await local.check();
      const ask=createResponder(providerConfig({AI_PROVIDER:'ollama'}),async url=>{
        urls.push(url);return {ok:true,json:async()=>({choices:[{finish_reason:'stop',message:{content:'Hazır'}}]})};
      });
      await ask('Test','Selam');
      console.log(JSON.stringify({urls,configured:local.snapshot('qwen2.5:1.5b').configured}));
    }finally{local.close()}
  `;
  const result=spawnSync(process.execPath,['--input-type=module','-e',script],{
    cwd:new URL('..',import.meta.url),encoding:'utf8',env:{...process.env,OFFICE_OLLAMA_PORT:'11439'}
  });
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(JSON.parse(result.stdout),{
    urls:['http://127.0.0.1:11439/api/tags','http://127.0.0.1:11439/v1/chat/completions'],configured:true
  });
});
