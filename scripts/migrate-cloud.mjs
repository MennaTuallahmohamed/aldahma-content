// Upload existing local content and account hashes into an EMPTY cloud project.
// Run locally before starting the Render Web Service. Credentials only in environment.
import fs from 'node:fs/promises';
import path from 'node:path';
import {isCloud,readRemote,writeRemote,remoteExists,uploadRemote} from '../server/cloud.mjs';
import {dataDir,uploadsDir} from '../server/store.mjs';
if(!isCloud)throw Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.');
const types={jpg:'image/jpeg',png:'image/png',webp:'image/webp',mp4:'video/mp4',webm:'video/webm'};
const kinds=['account','superadmin','content','inquiries','analytics'];
const records={};
for(const kind of kinds){
 try{records[kind]=JSON.parse(await fs.readFile(path.join(dataDir,kind+'.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;}
 if(await readRemote(kind)!==null)throw Error('Cloud already has '+kind+'. Migration stopped to avoid overwriting data.');
}
let files=[];try{files=await fs.readdir(uploadsDir)}catch(e){if(e.code!=='ENOENT')throw e}
for(const file of files){
 if(!/^[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(file))throw Error('Unexpected upload: '+file);
 if((await fs.stat(path.join(uploadsDir,file))).size>45*1024*1024)throw Error('File exceeds cloud limit, compress before migration: '+file);
}
for(const file of files){if(!await remoteExists(file))await uploadRemote(file,await fs.readFile(path.join(uploadsDir,file)),types[file.split('.').pop()]);console.log('Uploaded',file);}
for(const kind of Object.keys(records)){await writeRemote(kind,records[kind]);console.log('Migrated',kind);}
console.log('Migration complete. Local storage has not been changed.');
