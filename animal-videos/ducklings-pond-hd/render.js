const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const root=__dirname, out=path.join(root,process.env.OUT||'frames');fs.mkdirSync(out,{recursive:true});
const only=process.argv[2]?process.argv[2].split(',').map(Number):null;
const FPS=30,DUR=+(process.env.DUR||10);
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':'text/html'});r.end(d);});}).listen(+(process.env.PORT||8765),async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:720,height:1280},deviceScaleFactor:+(process.env.DPR||1)});
  p.on('console',m=>console.log('page:',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:'+(process.env.PORT||8765)+'/'+(process.env.SCENE||'scene.html')+'');await p.waitForFunction('window.ready===true');if(process.env.CLOSE)await p.evaluate(()=>window.CLOSE=true);
  const frames=only||[...Array(FPS*DUR).keys()].filter(f=>f>=+(process.env.START||0)&&f<+(process.env.END||1e9));
  const t0=Date.now();
  for(const f of frames){const t=only?f:f/FPS;
    await p.evaluate(t=>window.renderAt(t),t);
    await p.screenshot({path:path.join(out,only?`test_${t}.png`:`f${String(f).padStart(4,'0')}.png`)});
    if(!only&&f%30===0)console.log('frame',f,((Date.now()-t0)/1000).toFixed(0)+'s');}
  await b.close();srv.close();});
