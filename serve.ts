// Local static hosting, without a build step or dependencies.
import {createServer} from 'node:http';
import {readFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
const root=fileURLToPath(new URL('./game/',import.meta.url));
const flag=process.argv.indexOf('--port');
const port=flag<0?8080:Number(process.argv[flag+1]);
const mime:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
createServer((req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url??'/','http://localhost').pathname);const path=resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));if(!path.startsWith(resolve(root)+sep)){res.writeHead(403).end();return;}if(!statSync(path).isFile())throw Error('not file');res.writeHead(200,{'content-type':mime[extname(path)]??'application/octet-stream','cache-control':'no-store'});res.end(readFileSync(path));}catch{res.writeHead(404).end('Not found');}}).listen(port,'127.0.0.1',()=>console.log(`SCRAPSTORM ready on port ${port}`));
