// Local CSP verification only. Never forwards requests to a production service.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const root=path.resolve(process.argv[2]||'dist/zytonaa-portfolio/browser');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const hashes=[...new Set(index.match(/'sha256-[^']+'/g)||[])];
if(!hashes.length)throw Error('Build with production autoCsp before running this server');
const policy=`default-src 'self'; script-src 'strict-dynamic' ${hashes.join(' ')}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: http://localhost:5002; connect-src 'self' http://localhost:5002; frame-src 'self' http://localhost:5002 https://www.google.com https://maps.google.com; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.pdf':'application/pdf'};
// Precompress text build assets once before accepting requests. Uploads stay on the API.
const encoded=new Map();
function prepare(directory){for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
 const file=path.join(directory,entry.name);
 if(entry.isDirectory())prepare(file);
 else if(/\.(?:html|js|css|json|svg)$/.test(file)){
  const raw=fs.readFileSync(file);
  encoded.set(file,{raw,gzip:zlib.gzipSync(raw),br:zlib.brotliCompressSync(raw,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:6}})});
 }
}}
prepare(root);
const server=http.createServer((req,res)=>{
 res.setHeader(process.env.STEP7_CSP_REPORT_ONLY==='1'?'Content-Security-Policy-Report-Only':'Content-Security-Policy',policy);
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');res.setHeader('X-Frame-Options','SAMEORIGIN');
 if(req.url==='/__step7_csp_probe'){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  // Negative fixture: parser-inserted attacker markup, not trusted DevTools JS.
  res.end(index.replace('</head>','<script>window.__injected=true</script></head>'));return;
 }
 let file;try{file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost:4202').pathname));}catch{res.writeHead(400);res.end();return;}
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(404);res.end();return;}
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())file=path.join(root,'index.html');
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
 res.setHeader('Cache-Control',/[-][\w-]{8,}\.(?:js|css|woff2?)$/.test(path.basename(file))?'public, max-age=31536000, immutable':'no-store');
 const variants=encoded.get(file);
 if(variants){
  res.setHeader('Vary','Accept-Encoding');
  const accept=req.headers['accept-encoding']||'';
  // Explicit q=0 excludes an encoding; never serve a representation the client refused.
  const qualities=new Map(accept.split(',').map(part=>{const [name,...options]=part.trim().split(';');const q=options.find(x=>x.trim().startsWith('q='));return [name.trim(),q?Number(q.trim().slice(2)):1];}));
  const quality=name=>qualities.get(name)??qualities.get('*')??0;
  const coding=quality('br')>0&&quality('br')>=quality('gzip')?'br':quality('gzip')>0?'gzip':null;
  if(coding)res.setHeader('Content-Encoding',coding);
  const body=variants[coding||'raw'];res.setHeader('Content-Length',body.length);res.end(req.method==='HEAD'?undefined:body);
 }else if(req.method==='HEAD'){res.end();}else{fs.createReadStream(file).pipe(res);}
});
const port=Number(process.env.STEP8_PORT||4202);
if(!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid local port');
server.listen(port,'127.0.0.1',()=>console.log('Local optimized CSP acceptance at http://127.0.0.1:'+server.address().port));
