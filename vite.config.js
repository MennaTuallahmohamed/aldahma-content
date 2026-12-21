import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const target = 'http://127.0.0.1:'+(process.env.API_PORT||4000);
export default defineConfig({base:'./',plugins:[react()],server:{proxy:{'/api':{target,changeOrigin:false},'/uploads':{target,changeOrigin:false}}}});
