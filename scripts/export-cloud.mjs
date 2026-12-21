// Export into a fresh local directory, never overwrite an existing backup.
import fs from 'node:fs/promises';
import path from 'node:path';
import {isCloud,readRemote,publicMediaUrl} from '../server/cloud.mjs';
if(!isCloud)throw Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.');
const dir=path.resolve(process.argv[2]||'cloud-backup-'+new Date().toISOString().replace(/[:.]/g,'-'));
await fs.mkdir(dir,{mode:0o700});
const files=new Set();
function walk(v){if(typeof v==='string'&&/^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(v))files.add(v.slice(9));else if(v&&typeof v==='object')Object.values(v).forEach(walk)}
for(const kind of ['account','superadmin','content','inquiries','analytics']){const value=await readRemote(kind);if(value!==null){await fs.writeFile(path.join(dir,kind+'.json'),JSON.stringify(value,null,2),{mode:0o600});if(kind==='content')walk(value)}}
await fs.mkdir(path.join(dir,'uploads'));
for(const file of files){const r=await fetch(publicMediaUrl(file),{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('Cannot download '+file);await fs.writeFile(path.join(dir,'uploads',file),Buffer.from(await r.arrayBuffer()))}
console.log('Exported private backup to',dir);
