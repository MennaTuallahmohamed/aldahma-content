// One Vercel Node function handles API and media redirect requests. Static site stays on Vite CDN.
import { handleRequest } from '../server/index.mjs';
export default async function handler(req,res){
 const incoming=new URL(req.url,'http://localhost');
 const route=incoming.searchParams.get('__dahma_path')??req.query?.__dahma_path;
 const media=incoming.searchParams.get('__dahma_media')??req.query?.__dahma_media;
 incoming.searchParams.delete('__dahma_path');incoming.searchParams.delete('__dahma_media');
 if(typeof route==='string'&&/^[a-zA-Z0-9/_-]{1,160}$/.test(route)){incoming.pathname='/api/'+route.replace(/^\/+/, '');}
 else if(typeof media==='string'&&/^[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(media)){incoming.pathname='/uploads/'+media;}
 else if(!incoming.pathname.startsWith('/api/')&&!incoming.pathname.startsWith('/uploads/')){res.statusCode=404;return res.end('Not found');}
 if(incoming.pathname==='/api/dispatch'){res.statusCode=404;return res.end('Not found');}
 return handleRequest(req,res,incoming.pathname+incoming.search);
}
