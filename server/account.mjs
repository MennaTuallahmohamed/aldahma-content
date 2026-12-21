import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readRecord,writeRecord } from './store.mjs';
export async function saveAccount(email,password,role='creator'){
 if(!['creator','admin'].includes(role)||typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<12||password.length>1024)throw Error('Enter a valid email and a password of at least 12 characters.');
 const salt=randomBytes(24).toString('hex'),hash=scryptSync(password,salt,64).toString('hex');
 const other=await getAccount(role==='creator'?'admin':'creator');
 if(other?.email===email.toLowerCase())throw Error('Use a different email for each role.');
 await writeRecord(role==='creator'?'account':'superadmin',{email:email.toLowerCase(),salt,hash,role});
}
export const getAccount=async(role='creator')=>{const a=await readRecord(role==='admin'?'superadmin':'account');return a?{...a,role}:null};
export async function findAccount(email){for(const role of ['creator','admin']){const a=await getAccount(role);if(a?.email===email)return a}return null}
export function passwordMatches(account,password){if(!account||typeof password!=='string'||password.length>1024)return false;const a=Buffer.from(account.hash,'hex'),b=scryptSync(password,account.salt,64);return a.length===b.length&&timingSafeEqual(a,b);}
