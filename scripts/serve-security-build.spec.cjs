const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),zlib=require('node:zlib'),{spawn}=require('node:child_process');

test('local optimized server preserves CSP and bytes while compressing and caching only fingerprinted assets',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'step8-static-'));
 const html="<meta http-equiv=\"Content-Security-Policy\" content=\"script-src 'sha256-syntheticFixture='\"><main>Visible content</main>";
 const javascript='/* public build asset */'.repeat(100);
 fs.writeFileSync(path.join(root,'index.html'),html);fs.writeFileSync(path.join(root,'main-ABCD1234.js'),javascript);fs.writeFileSync(path.join(root,'unhashed.js'),javascript);
 const server=spawn(process.execPath,[path.join(__dirname,'serve-security-build.cjs'),root],{env:{...process.env,STEP8_PORT:'0'},windowsHide:true,stdio:['ignore','pipe','pipe']});
 try{
  const port=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Server startup timeout')),10000);server.stdout.on('data',chunk=>{const match=String(chunk).match(/127\.0\.0\.1:(\d+)/);if(match){clearTimeout(timeout);resolve(Number(match[1]));}});server.on('exit',()=>reject(Error('Server exited')));});
  const get=(url,encoding,method='GET')=>new Promise((resolve,reject)=>{const request=http.request({hostname:'127.0.0.1',port,path:url,method,headers:{'Accept-Encoding':encoding}},response=>{const chunks=[];response.on('data',c=>chunks.push(c));response.on('end',()=>resolve({headers:response.headers,body:Buffer.concat(chunks),status:response.statusCode}));});request.on('error',reject);request.end();});
  for(const [encoding,decode] of [['br',zlib.brotliDecompressSync],['gzip',zlib.gunzipSync]]){
   const response=await get('/main-ABCD1234.js',encoding);assert.equal(response.headers['content-encoding'],encoding);assert.equal(decode(response.body).toString(),javascript);
   assert.match(response.headers['cache-control'],/immutable/);assert.equal(response.headers.vary,'Accept-Encoding');assert.match(response.headers['content-security-policy'],/strict-dynamic/);
  }
  const plain=await get('/main-ABCD1234.js','br;q=0, gzip;q=0');assert.equal(plain.headers['content-encoding'],undefined);assert.equal(plain.body.toString(),javascript);
  const preferred=await get('/main-ABCD1234.js','br;q=0.5,gzip;q=1');assert.equal(preferred.headers['content-encoding'],'gzip');
  assert.equal((await get('/unhashed.js','identity')).headers['cache-control'],'no-store');
  const index=await get('/products','gzip');assert.equal(zlib.gunzipSync(index.body).toString(),html);assert.equal(index.headers['cache-control'],'no-store');
  const head=await get('/main-ABCD1234.js','br','HEAD');assert.equal(head.body.length,0);assert.ok(Number(head.headers['content-length'])>0);
  const probe=await get('/__step7_csp_probe','br');assert.equal(probe.headers['cache-control'],'no-store');
 }finally{
  if(server.exitCode===null){const closed=new Promise(resolve=>server.once('exit',resolve));server.kill();await closed;}
  // Only this explicitly verified temporary fixture directory is removed.
  const resolved=path.resolve(root);assert.equal(path.dirname(resolved),path.resolve(os.tmpdir()));assert.ok(path.basename(resolved).startsWith('step8-static-'));fs.rmSync(resolved,{recursive:true});
 }
});
