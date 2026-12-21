import {spawn} from 'node:child_process';
const env={...process.env,API_PORT:process.env.API_PORT||'4000'};
const api=spawn(process.execPath,['server/index.mjs'],{stdio:'inherit',env});
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0',...process.argv.slice(2)],{stdio:'inherit',env});
function stop(){api.kill();vite.kill();} process.on('SIGINT',stop);process.on('SIGTERM',stop);api.on('exit',stop);vite.on('exit',stop);
