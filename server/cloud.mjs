// Optional cloud persistence. Never import this module into frontend code.
const url=(process.env.SUPABASE_URL||'').replace(/\/$/,'');
const key=process.env.SUPABASE_SERVICE_ROLE_KEY||'';
if(Boolean(url)!==Boolean(key))throw Error('Set both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (server only).');
if(url&&!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url))throw Error('Invalid SUPABASE_URL');
export const isCloud=Boolean(url&&key);
const headers=()=>({apikey:key,Authorization:'Bearer '+key});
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
