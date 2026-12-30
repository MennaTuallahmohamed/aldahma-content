// Optional cloud persistence. Never import this module into frontend code.
const url=(process.env.SUPABASE_URL||'').replace(/\/$/,'');
const key=process.env.SUPABASE_SERVICE_ROLE_KEY||'';
if(Boolean(url)!==Boolean(key))throw Error('Set both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (server only).');
if(url&&!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url))throw Error('Invalid SUPABASE_URL');
export const isCloud=Boolean(url&&key);
const headers=()=>key.startsWith('sb_secret_')?{apikey:key}:{apikey:key,Authorization:'Bearer '+key};
async function request(path,options={}){
 const response=await fetch(url+path,{...options,headers:{...headers(),...options.headers},signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw Error('Cloud storage request failed: HTTP '+response.status+' ('+path.split('?')[0]+')');
 return response;
}
export async function readRemote(kind){
 const r=await request('/rest/v1/dahma_state?kind=eq.'+encodeURIComponent(kind)+'&select=payload');
 return (await r.json())[0]?.payload??null;
}
export async function writeRemote(kind,payload){
 await request('/rest/v1/dahma_state?on_conflict=kind',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({kind,payload})});
}
const objectPath=name=>'/storage/v1/object/dahma-media/'+encodeURIComponent(name);
export const publicMediaUrl=name=>url+'/storage/v1/object/public/dahma-media/'+encodeURIComponent(name);
export async function uploadRemote(name,buffer,mime){
 await request(objectPath(name),{method:'POST',headers:{'Content-Type':mime,'x-upsert':'false','cache-control':'31536000'},body:buffer});
}
export async function remoteExists(name){
 const response=await fetch(publicMediaUrl(name),{method:'HEAD',signal:AbortSignal.timeout(20000)});
 if(response.status===404||response.status===400)return false;
 if(!response.ok)throw Error('Cloud media unavailable: '+response.status);
 return true;
}
export async function removeRemote(name){
 const response=await fetch(url+objectPath(name),{method:'DELETE',headers:headers(),signal:AbortSignal.timeout(20000)});
 if(!response.ok&&response.status!==404&&response.status!==400)throw Error('Cloud media delete failed: HTTP '+response.status);
}
export async function downloadRemote(name){
 const response=await fetch(publicMediaUrl(name),{signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw Error('Cloud media unavailable: '+response.status);
 return Buffer.from(await response.arrayBuffer());
}

// Optimistic concurrency across serverless instances.
export async function readRemoteVersion(kind){
 const r=await request('/rest/v1/dahma_state?kind=eq.'+encodeURIComponent(kind)+'&select=payload,version');
 const row=(await r.json())[0];return row?{payload:row.payload,version:row.version}:null;
}
export async function writeRemoteVersion(kind,payload,version){
 const base='/rest/v1/dahma_state';
 const r=version===null
  ?await request(base+'?on_conflict=kind&select=version',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates,return=representation'},body:JSON.stringify({kind,payload})})
  :await request(base+'?kind=eq.'+encodeURIComponent(kind)+'&version=eq.'+encodeURIComponent(version)+'&select=version',{method:'PATCH',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({payload})});
 const result=await r.json();if(!result.length)throw Object.assign(Error('تم تعديل البيانات من جلسة أخرى. حدّث الصفحة وحاول مجددًا.'),{status:409});
 return result[0].version;
}
const sessionPath='/rest/v1/dahma_sessions';
export async function insertSession(row){
 await request(sessionPath,{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)});
}
export async function loadSession(hash){
 const r=await request(sessionPath+'?token_hash=eq.'+encodeURIComponent(hash)+'&select=email,role,account_hash,expires_at');
 return (await r.json())[0]||null;
}
export async function deleteSession(hash){
 await request(sessionPath+'?token_hash=eq.'+encodeURIComponent(hash),{method:'DELETE'});
}
export async function deleteRoleSessions(role){
 await request(sessionPath+'?role=eq.'+encodeURIComponent(role),{method:'DELETE'});
}
export async function takeLimit(bucket,limit,seconds){
 const r=await request('/rest/v1/rpc/dahma_take_limit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({p_bucket:bucket,p_limit:limit,p_seconds:seconds})});
 return await r.json();
}
export async function cleanupCloud(){
 const now=encodeURIComponent(new Date().toISOString());
 await Promise.all([request(sessionPath+'?expires_at=lt.'+now,{method:'DELETE'}),request('/rest/v1/dahma_limits?expires_at=lt.'+now,{method:'DELETE'})]);
}
export async function signUpload(name){
 const r=await request('/storage/v1/object/upload/sign/dahma-media/'+encodeURIComponent(name),{method:'POST',headers:{'Content-Type':'application/json','x-upsert':'false'},body:'{}'});
 const data=await r.json();
 // Supabase returns a storage-relative signed upload URL. Validate before giving it to the browser.
 const raw=data.url||data.signedURL||data.signedUrl;
 if(typeof raw!=='string')throw Error('Storage did not return signed URL');
 const candidate=raw.startsWith('http')?raw:raw.startsWith('/storage/v1/')?url+raw:raw.startsWith('/')?url+'/storage/v1'+raw:url+'/storage/v1/'+raw;
 const signed=new URL(candidate);
 if(signed.origin!==url||signed.pathname!=='/storage/v1/object/upload/sign/dahma-media/'+encodeURIComponent(name)||!signed.searchParams.get('token'))throw Error('Unexpected upload URL from storage');
 return signed.toString();
}
export async function inspectRemote(name){
 const src=publicMediaUrl(name);
 const response=await fetch(src,{method:'HEAD',signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Object.assign(Error('الملف لم يصل إلى التخزين بعد'),{status:400});
 const size=Number(response.headers.get('content-length')),type=response.headers.get('content-type')?.split(';')[0];
 if(!Number.isSafeInteger(size)||size<=0)throw Error('Invalid storage size');
 const r=await fetch(src,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(20000)});
 if(!r.ok||!r.body)throw Error('Cannot inspect uploaded media');
 // Read at most 32 bytes even if the storage gateway ignores the Range header.
 const reader=r.body.getReader();let bytes=Buffer.alloc(0);
 try{while(bytes.length<32){const {done,value}=await reader.read();if(done)break;bytes=Buffer.concat([bytes,Buffer.from(value.subarray(0,32-bytes.length))])}}finally{await reader.cancel().catch(()=>{})}
 return {size,type,bytes};
}

// ---- Supabase Auth لحسابات العملاء (من السيرفر فقط؛ المتصفح لا يرى أي مفتاح) ----
export const authUrl=()=>url+'/auth/v1';
export async function gotrue(path,{method='POST',body,bearer,query=''}={}){
 const response=await fetch(url+'/auth/v1'+path+query,{method,headers:{apikey:key,...(bearer?{Authorization:'Bearer '+bearer}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)});
 const text=await response.text();let data={};try{data=text?JSON.parse(text):{}}catch{}
 return {ok:response.ok,status:response.status,data};
}

// ---- صور التقييمات: bucket خاص (private)، لا تظهر للعامة إلا بعد اعتماد مريم ----
const privatePath=name=>'/storage/v1/object/dahma-review-media/'+encodeURIComponent(name);
export async function putPrivate(name,buffer,mime){await request(privatePath(name),{method:'POST',headers:{'Content-Type':mime,'x-upsert':'false'},body:buffer})}
export async function getPrivate(name){const r=await request(privatePath(name));return Buffer.from(await r.arrayBuffer())}
export async function removePrivate(name){const r=await fetch(url+privatePath(name),{method:'DELETE',headers:headers(),signal:AbortSignal.timeout(20000)});if(!r.ok&&r.status!==404&&r.status!==400)throw Error('Private media delete failed: HTTP '+r.status)}
