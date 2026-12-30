import fs from "node:fs";
import { join, sep } from "node:path";
const assets = {};
for (const file of fs.readdirSync("out", { recursive: true })) {
  const diskPath = join("out", file);
  if (fs.statSync(diskPath).isFile()) {
    const urlPath = "/" + file.split(sep).join("/");
    assets[urlPath] = fs.readFileSync(diskPath, "base64");
  }
}
fs.mkdirSync("dist/server", { recursive: true });
for (const f of [".openai", "drizzle"])
  if (fs.existsSync(f)) fs.cpSync(f, "dist/" + f, { recursive: true });
fs.writeFileSync(
  "dist/server/index.js",
  fs.readFileSync("api.js", "utf8") +
    "\nconst assets=" +
    JSON.stringify(assets) +
    `
export default {async fetch(req,env){
 let path=new URL(req.url).pathname
 if(path==='/api')return api(req,env)
 if(path==='/')path='/index.html'
 if(!Object.hasOwn(assets,path))return new Response('Missing',{status:404})
 let type={html:'text/html;charset=utf-8',js:'text/javascript',css:'text/css',woff2:'font/woff2',woff:'font/woff',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',ico:'image/x-icon',mp4:'video/mp4',svg:'image/svg+xml',py:'text/plain;charset=utf-8',txt:'text/plain;charset=utf-8',json:'application/json',zip:'application/zip'}[path.split('.').pop()]||'application/octet-stream'
 let binary=atob(assets[path]),bytes=new Uint8Array(binary.length);for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)
 let headers={'Content-Type':type,'Cache-Control':path.endsWith('html') || path.startsWith('/python/')?'no-store':'private, max-age=3600','Accept-Ranges':'bytes'}
 let range=req.headers.get('range')?.match(/bytes=([0-9]*)-([0-9]*)/)
 if(range&&(range[1]||range[2])){
 let start=range[1]?+range[1]:Math.max(0,bytes.length-+range[2]),end=range[1]&&range[2]?Math.min(bytes.length-1,+range[2]):bytes.length-1
 if(start>end||start>=bytes.length)return new Response('Range not satisfiable',{status:416,headers:{'Content-Range':'bytes */'+bytes.length}})
 headers['Content-Range']='bytes '+start+'-'+end+'/'+bytes.length
 headers['Content-Length']=String(end-start+1)
 return new Response(req.method==='HEAD'?null:bytes.slice(start,end+1),{headers,status:206})
 }
 headers['Content-Length']=String(bytes.length)
 return new Response(req.method==='HEAD'?null:bytes,{headers})
}}`,
);
