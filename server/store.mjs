import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { freshContent, upgradeContent } from '../src/content-model.js';
import {isCloud,readRemote,writeRemote,uploadRemote,remoteExists,removeRemote,downloadRemote,readRemoteVersion,writeRemoteVersion,putPrivate,getPrivate,removePrivate} from './cloud.mjs';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const dataDir = path.resolve(process.env.DAHMA_DATA_DIR || path.join(root, 'storage'));
export const uploadsDir = path.join(dataDir,'uploads');
export const accountPath=path.join(dataDir,'account.json');
export const storePath=path.join(dataDir,'content.json');
export const serverless=process.env.VERCEL==='1'||process.env.DAHMA_SERVERLESS==='1';
const versionKey=Symbol('dbVersion');
// السجلات اللي بيكتب فيها الزوار والإدارة في نفس الوقت: كتابة بشرط النسخة (CAS) عشان محدش يمسح شغل التاني
const casKinds=['content','inquiries','analytics','reviews'];
function mark(v,version){if(v&&typeof v==='object')Object.defineProperty(v,versionKey,{value:version,writable:true,enumerable:false});return v}

export async function readRecord(kind,fallback=null){
 if(isCloud){if(serverless&&casKinds.includes(kind)){const row=await readRemoteVersion(kind);return mark(row?.payload??fallback,row?.version??null)}return (await readRemote(kind))??fallback;}
 try{return JSON.parse(await fs.readFile(path.join(dataDir,kind+'.json'),'utf8'))}catch(e){if(e.code==='ENOENT')return fallback;throw e}
}
export async function writeRecord(kind,value){
 if(isCloud){
  if(serverless&&casKinds.includes(kind)&&value?.[versionKey]!==undefined){
   const version=await writeRemoteVersion(kind,value,value[versionKey]);mark(value,version);return;
  }
  return writeRemote(kind,value);
 }
 await fs.mkdir(dataDir,{recursive:true});
 const file=path.join(dataDir,kind+'.json'),temp=file+'.'+process.pid+'.tmp';
 await fs.writeFile(temp,JSON.stringify(value,null,2),{mode:0o600});await fs.rename(temp,file);
}
export async function initStore(){
 if(!isCloud)await fs.mkdir(uploadsDir,{recursive:true});
 if(!await readRecord('content'))await writeStore({draft:freshContent(),published:freshContent(),revision:0,publishedRevision:0,updatedAt:null,publishedAt:null});
}
export async function readStore(){
 const s=await readRecord('content');
 if(!s)throw Object.assign(Error('لم يتم نقل محتوى المشروع إلى قاعدة البيانات'),{status:503});
 return mark({...s,draft:upgradeContent(s.draft),published:upgradeContent(s.published),history:s.history||[],activity:s.activity||[],trash:s.trash||{},scheduled:s.scheduled?{...s.scheduled,snapshot:upgradeContent(s.scheduled.snapshot)}:null},s[versionKey]);
}
export const writeStore=value=>writeRecord('content',value);
export const readInquiries=()=>readRecord('inquiries',[]);
export const writeInquiries=value=>writeRecord('inquiries',value);
export const readAnalytics=()=>readRecord('analytics',{});
export const writeAnalytics=value=>writeRecord('analytics',value);
export async function putMedia(name,buffer,mime){if(isCloud)return uploadRemote(name,buffer,mime);await fs.writeFile(path.join(uploadsDir,name),buffer,{flag:'wx'})}
export async function removeMedia(name){known.delete(name);if(isCloud)return removeRemote(name);await fs.rm(path.join(uploadsDir,name),{force:true})}
export const readMedia=name=>isCloud?downloadRemote(name):fs.readFile(path.join(uploadsDir,name));
const known=new Set(); // الحفظ التلقائي متكرر؛ الملف السحابي يتراجع مرة واحدة
export async function mediaExists(name){if(isCloud){if(known.has(name))return true;const ok=await remoteExists(name);if(ok)known.add(name);return ok}try{await fs.access(path.join(uploadsDir,name));return true}catch(e){if(e.code==='ENOENT')return false;throw e}}
export const readReviews=()=>readRecord('reviews',[]);
export const writeReviews=value=>writeRecord('reviews',value);
const reviewDir=path.join(dataDir,'review-uploads');
export async function putReviewMedia(name,buffer,mime){if(isCloud)return putPrivate(name,buffer,mime);await fs.mkdir(reviewDir,{recursive:true});await fs.writeFile(path.join(reviewDir,name),buffer,{flag:'wx'})}
export const readReviewMedia=name=>isCloud?getPrivate(name):fs.readFile(path.join(reviewDir,name));
export async function removeReviewMedia(name){if(isCloud)return removePrivate(name);await fs.rm(path.join(reviewDir,name),{force:true})}
