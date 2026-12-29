import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root=fileURLToPath(new URL('.',import.meta.url));
const files={'/':['index.html','text/html; charset=utf-8'],'/index.html':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/styles.css':['styles.css','text/css; charset=utf-8']};
const names={title:'Page title',description:'Meta description',canonical:'Canonical URL',h1:'Main heading',robots:'Robots directive',language:'Document language',alt:'Image alt attributes',actions:'Link and button names',forms:'Form control labels',viewport:'Mobile viewport',dimensions:'Image dimensions',scripts:'Potential blocking scripts',size:'HTML document size'};
const headers={'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store'};
function json(res,code,obj){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8',...headers});res.end(JSON.stringify(obj))}
export function buildPrompt(body){
 const {model,findings}=body??{};
 if(typeof model!=='string'||!/^[a-zA-Z0-9_.:-]{1,80}$/.test(model)||/cloud/i.test(model)||!Array.isArray(findings)||findings.length!==Object.keys(names).length||new Set(findings.map(f=>f?.id)).size!==findings.length||findings.some(f=>!Object.hasOwn(names,f?.id)||!['pass','warn','issue'].includes(f.status)))throw Error('Choose an installed non-cloud model and run a valid audit first.');
 const checks=findings.map(f=>names[f.id]+': '+f.status).join('\n');
 return {model,stream:false,system:'You are a professional website audit assistant. These are limited static HTML checks, not runtime performance or indexing measurements. Explain uncertain findings honestly. Never fabricate site-specific facts. Recommend a concise prioritized action plan and code examples where useful. Do not prescribe changes to checks that passed.',prompt:'Create a repair plan from these check statuses only:\n'+checks,options:{temperature:0.2,num_predict:700}};
}
export function createServer({generate=async payload=>{
 const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(120000),redirect:'error'});
 if(!r.ok)throw Error('Model unavailable. Start Ollama and ensure the selected local model is installed.');
 const data=await r.json();if(typeof data.response!=='string'||!data.response.trim())throw Error('The model returned no usable plan.');return data.response.slice(0,24000);
}}={}){
 return http.createServer(async(req,res)=>{
 const host=req.headers.host||'', origin=req.headers.origin; 
 if(!/^(127\.0\.0\.1|localhost):\d+$/.test(host)||origin&&origin!=='http://'+host){json(res,403,{error:'Local requests only.'});return}
 const path=req.url;
 if(req.method==='GET'&&Object.hasOwn(files,path)){const [file,type]=files[path];res.writeHead(200,{'Content-Type':type,...headers});res.end(await readFile(resolve(root,file)));return}
 if(path!=='/api/plan'||req.method!=='POST'){json(res,404,{error:'Not found.'});return}
 if(origin!=='http://'+host||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')){json(res,403,{error:'Same-origin JSON request required.'});return}
 let raw='',size=0;
 for await(const chunk of req){size+=chunk.length;if(size>12000){json(res,413,{error:'Request too large.'});return}raw+=chunk}
 let payload;try{payload=buildPrompt(JSON.parse(raw))}catch{json(res,400,{error:'Invalid audit or model. Choose a local model and run the audit again.'});return}
 try{json(res,200,{plan:await generate(payload)})}catch{json(res,503,{error:'Local AI unavailable. Start Ollama, install a local model and retry. Your static audit is still available.'})}
 });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))createServer().listen(8787,'127.0.0.1',()=>console.log('SiteLens → http://127.0.0.1:8787'));
