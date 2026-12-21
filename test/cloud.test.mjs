import test from 'node:test';
import assert from 'node:assert/strict';
test('cloud persistence and upload adapter use private REST credentials; public file URLs omit secrets',async()=>{
 const original=globalThis.fetch,env={SUPABASE_URL:process.env.SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY:process.env.SUPABASE_SERVICE_ROLE_KEY};
 process.env.SUPABASE_URL='https://testproject.supabase.co';process.env.SUPABASE_SERVICE_ROLE_KEY='unit-test-not-real';
 const seen=[],rows=new Map(),files=new Set();
 globalThis.fetch=async(url,o={})=>{
  seen.push({url,o});const u=new URL(url);
  if(u.pathname==='/rest/v1/dahma_state'){
   assert.equal(o.headers.apikey,'unit-test-not-real');assert.equal(o.headers.Authorization,'Bearer unit-test-not-real');
   if(o.method==='POST'){const {kind,payload}=JSON.parse(o.body);rows.set(kind,payload);return new Response(null,{status:201})}
   const kind=u.searchParams.get('kind').slice(3);return Response.json(rows.has(kind)?[{payload:rows.get(kind)}]:[]);
  }
  const file=u.pathname.split('/').at(-1);
  if(o.method==='POST'){assert.equal(o.headers['x-upsert'],'false');files.add(file);return new Response(null,{status:201})}
  if(o.method==='HEAD'){assert.equal(o.headers,undefined);return new Response(null,{status:files.has(file)?200:404})}
  throw Error('Unexpected request');
 };
 try{const c=await import('../server/cloud.mjs?test');assert.ok(c.isCloud);assert.equal(await c.readRemote('content'),null);await c.writeRemote('content',{test:1});assert.deepEqual(await c.readRemote('content'),{test:1});await c.uploadRemote('test.jpg',Buffer.from('fake'),'image/jpeg');assert.equal(await c.remoteExists('test.jpg'),true);assert.equal(await c.remoteExists('missing.jpg'),false);assert.ok(!c.publicMediaUrl('test.jpg').includes('unit-test'));assert.equal(seen.length,6)}finally{globalThis.fetch=original;for(const [k,v] of Object.entries(env))if(v===undefined)delete process.env[k];else process.env[k]=v}
});
