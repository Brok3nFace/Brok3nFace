const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const root=__dirname;const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':'text/html'});r.end(d);});}).listen(8790,async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  for(const [mode,w,h] of [['logo',1024,1024],['banner',2560,1440]]){
    const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));
    await p.goto('http://localhost:8790/brand.html');await p.waitForFunction('window.ready===true');
    await p.evaluate(m=>window.renderBrand(m),mode);await p.waitForFunction('window.brandDone===true');
    await p.screenshot({path:path.join(root,`${mode}.png`),clip:{x:0,y:0,width:w,height:h}});await p.close();}
  await b.close();srv.close();});
