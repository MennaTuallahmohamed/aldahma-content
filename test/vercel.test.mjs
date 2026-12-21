import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {scryptSync} from 'node:crypto';
import {freshContent} from '../src/content-model.js';

test('Vercel mode uses durable sessions, CAS, direct uploads and redirects',async t=>{
 const initial=freshContent(),account={email:'creator@example.com',salt:'test-salt',hash:scryptSync('TestOnly12345678','test-salt',64).toString('hex'),role:'creator'};
 const rows=new Map([['content',{payload:{draft:structuredClone(initial),published:structuredClone(initial),revision:0,publishedRevision:0,updatedAt:null,publishedAt:null},version:0}],['account',{payload:account,version:0}]]);
 const sessions=new Map(),limits=new Map(),files=new Map(),signs=new Set();
 const original=globalThis.fetch;
 const env={SUPABASE_URL:process.env.SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY:process.env.SUPABASE_SERVICE_ROLE_KEY,DAHMA_SERVERLESS:process.env.DAHMA_SERVERLESS};
 process.env.SUPABASE_URL='https://mock.supabase.co';process.env.SUPABASE_SERVICE_ROLE_KEY='sb_secret_unit_test';process.env.DAHMA_SERVERLESS='1';
 globalThis.fetch=async(input,o={})=>{
  const u=new URL(input);if(u.host!=='mock.supabase.co')return original(input,o);
  const m=o.method||'GET',query=k=>u.searchParams.get(k)?.replace(/^eq\./,'');
  if(u.pathname.startsWith('/rest/')||u.pathname.includes('/object/upload/sign/')){
   assert.equal(o.headers.apikey,'sb_secret_unit_test');assert.equal(o.headers.Authorization,undefined);
  }
  if(u.pathname==='/rest/v1/dahma_state'){
   const kind=query('kind');
   if(m==='GET'){const row=rows.get(kind);return Response.json(row?[structuredClone(row)]:[]);}
   if(m==='PATCH'){const row=rows.get(kind);if(!row||String(row.version)!==query('version'))return Response.json([]);row.payload=JSON.parse(o.body).payload;row.version++;return Response.json([{version:row.version}]);}
   if(m==='POST'){const d=JSON.parse(o.body),row=rows.get(d.kind);if(row&&o.headers.Prefer.includes('ignore-duplicates'))return Response.json([]);const version=(row?.version??-1)+1;rows.set(d.kind,{payload:d.payload,version});return o.headers.Prefer.includes('return=representation')?Response.json([{version}]):new Response(null,{status:201});}
  }
  if(u.pathname==='/rest/v1/dahma_sessions'){
   const hash=query('token_hash');
   if(m==='POST'){const row=JSON.parse(o.body);sessions.set(row.token_hash,row);return new Response(null,{status:201});}
   if(m==='GET')return Response.json(sessions.has(hash)?[sessions.get(hash)]:[]);
   if(m==='DELETE'){if(hash)sessions.delete(hash);else if(query('role'))for(const [key,row] of sessions)if(row.role===query('role'))sessions.delete(key);return new Response(null,{status:204});}
  }
  if(u.pathname==='/rest/v1/dahma_limits')return new Response(null,{status:204});
  if(u.pathname==='/rest/v1/rpc/dahma_take_limit'){const d=JSON.parse(o.body);const n=(limits.get(d.p_bucket)||0)+1;limits.set(d.p_bucket,n);return Response.json(n<=d.p_limit);}
  if(u.pathname.startsWith('/storage/v1/object/upload/sign/')){const file=u.pathname.split('/').at(-1);signs.add(file);return Response.json({url:'/object/upload/sign/dahma-media/'+file+'?token=fake-one-file-token'});}
  if(u.pathname.startsWith('/storage/v1/object/public/')){
   const file=u.pathname.split('/').at(-1),b=files.get(file);if(!b)return new Response(null,{status:404});
   const headers={'content-length':String(b.length),'content-type':'image/jpeg'};return new Response(m==='HEAD'?null:b,{status:200,headers});
  }
  throw Error('Unexpected cloud call: '+u.pathname+' '+m);
 };
 t.after(()=>{globalThis.fetch=original;for(const [k,v] of Object.entries(env))if(v===undefined)delete process.env[k];else process.env[k]=v});
 const instanceA=(await import('../server/index.mjs?instanceA')).handleRequest;
 const instanceB=(await import('../server/index.mjs?instanceB')).handleRequest;
 let instance=instanceA;
 const server=http.createServer((req,res)=>instance(req,res));
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>server.close());
 const base='http://127.0.0.1:'+server.address().port;let cookie='';
 const call=(p,m='GET',d,extra={})=>original(base+p,{method:m,headers:{...(cookie?{cookie}:{}),...(d?{'content-type':'application/json'}:{}),...extra},body:d?JSON.stringify(d):undefined,redirect:'manual'});
 const dispatch=(await import('../api/dispatch.js')).default;
 instance=dispatch;
 const health=await call('/api/dispatch?__dahma_path=health');assert.equal(health.status,200);assert.equal((await health.json()).storage,'cloud');instance=instanceA;
 assert.equal((await call('/api/admin/content')).status,401);
 assert.equal((await call('/api/login','POST',{email:account.email,password:'bad'})).status,401);
 const login=await call('/api/login','POST',{email:account.email,password:'TestOnly12345678'});assert.equal(login.status,200);assert.match(login.headers.get('set-cookie'),/HttpOnly.*Secure/);cookie=login.headers.get('set-cookie').split(';')[0];
 assert.equal(sessions.size,1);instance=instanceB;
 const session=await (await call('/api/session')).json();assert.equal(session.authenticated,true);assert.equal(session.directUpload,true);
 assert.equal((await call('/api/admin/accounts')).status,403);
 const bytes=Buffer.from([255,216,255,224,0,0,4,5]);
 const signed=await call('/api/admin/upload/sign','POST',{name:'sample.jpg',mime:'image/jpeg',size:bytes.length});assert.equal(signed.status,200);
 const {url,ticket}=await signed.json();assert.ok(url.includes('fake-one-file-token'));assert.ok(!url.includes('sb_secret'));const file=new URL(url).pathname.split('/').at(-1);assert.ok(signs.has(file));
 files.set(file,bytes);
 assert.equal((await call('/api/admin/upload/finish','POST',{ticket:ticket+'1'})).status,400);
 const finish=await call('/api/admin/upload/finish','POST',{ticket});assert.equal(finish.status,201);const media=await finish.json();
 assert.equal((await call(media.src)).status,302);instance=dispatch;assert.equal((await call('/api/dispatch?__dahma_media='+file)).status,302);instance=instanceB;
 const raw=await call('/api/admin/media/raw?src='+encodeURIComponent(media.src));assert.equal(raw.status,302);
 const draft=await (await call('/api/admin/content')).json();draft.draft.media.push(media);draft.draft.home.title='New cloud draft';draft.draft.home.slides[0].src=media.src;
 const save=await call('/api/admin/content','PUT',{revision:draft.revision,content:draft.draft});assert.equal(save.status,200);
 assert.notEqual((await (await call('/api/content')).json()).content.home.title,'New cloud draft');
 assert.equal((await call('/api/admin/content','PUT',{revision:draft.revision,content:draft.draft})).status,409);
 const next=await save.json();assert.equal((await call('/api/admin/content','POST',{revision:next.revision,content:next.draft})).status,200);
 assert.equal((await (await call('/api/content')).json()).content.home.title,'New cloud draft');
 // Stale writers cannot replace a later cloud snapshot, even across separate function instances.
 const store=await import('../server/store.mjs');const first=await store.readStore(),stale=await store.readStore();first.draft.home.title='CAS test';await store.writeStore(first);stale.draft.home.title='Stale content';
 await assert.rejects(store.writeStore(stale),e=>e.status===409);
 assert.equal((await call('/api/logout','POST')).status,200);instance=instanceA;assert.equal((await call('/api/admin/content')).status,401);
});
