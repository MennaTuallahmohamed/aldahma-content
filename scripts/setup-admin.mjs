import { createInterface } from 'node:readline/promises';
import { saveAccount } from '../server/account.mjs';
const rl=createInterface({input:process.stdin,output:process.stdout});
try{
  const email=process.env.DAHMA_ADMIN_EMAIL || (await rl.question('Content creator email: ')).trim();
  // Keep password out of command history. For interactive setup, suppress echoed characters.
  let password=process.env.DAHMA_ADMIN_PASSWORD;
  if(!password){
    if(!process.stdin.isTTY)throw Error('Use an interactive terminal or supply DAHMA_ADMIN_PASSWORD via the environment.');
    const write=rl._writeToOutput; rl._writeToOutput=()=>{};
    process.stdout.write('Password (12+ characters, hidden): ');
    password=await rl.question('');rl._writeToOutput=write;process.stdout.write('\n');
  }
  await saveAccount(email,password,process.argv.includes('--superadmin')?'admin':'creator');
  console.log('Content creator account saved. Restart the server to revoke previous sessions.');
}catch(e){console.error(e.message);process.exitCode=1}finally{rl.close()}
