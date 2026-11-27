s=open('cat4.html').read()
def R(a,b):
    global s
    assert a in s,"MISSING: "+a[:80]; s=s.replace(a,b,1)
R("import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';","import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';\nimport { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';")
R("renderer.setSize(W,H);renderer.setPixelRatio(1);","renderer.setSize(W,H);const DPR=window.devicePixelRatio||1;renderer.setPixelRatio(DPR);")
R("composer.addPass(new OutputPass());",r"""composer.addPass(new OutputPass());
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},time:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float time;varying vec2 vUv;
 void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;c=mix(c,c*c*(3.0-2.0*c),0.22);float l=dot(c,vec3(0.299,0.587,0.114));c=mix(vec3(l),c,1.1);c*=vec3(1.025,1.0,0.965);
 vec2 d=(vUv-0.5)*vec2(1.0,0.75);c*=mix(0.8,1.0,smoothstep(0.62,0.18,length(d)));float n=fract(sin(dot(vUv*vec2(12.9898,78.233)+time,vec2(1.0)))*43758.5453);c+=(n-0.5)*0.022;gl_FragColor=vec4(c,1.0);}`});
composer.addPass(grade);composer.setPixelRatio(DPR);""")
R("sun.shadow.mapSize.set(2048,2048);","sun.shadow.mapSize.set(4096,4096);")
R("const fur=(c,map)=>new THREE.MeshPhysicalMaterial({color:c,map:map||null,","const fur=(c,map)=>new THREE.MeshPhysicalMaterial({color:c,map:map||null,bumpMap:map||null,bumpScale:0.9,")

# ---------- textures ----------
R("// ---------- ROOM ----------",r"""// ---------- ROOM ----------
function cvs(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');let sd=5;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};fn(g,rnd,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
const woodFloor=cvs(1024,1024,(g,r,w,h)=>{const n=8,pw=w/n;for(let i=0;i<n;i++){const tone=[200,146,90].map(v=>v+(r()-0.5)*34);g.fillStyle=`rgb(${tone})`;g.fillRect(i*pw,0,pw,h);
  for(let k=0;k<26;k++){g.strokeStyle=`rgba(${r()>.5?90:255},${r()>.5?50:200},20,${0.05+r()*0.08})`;g.lineWidth=1+r()*2.5;g.beginPath();const x0=i*pw+r()*pw;for(let y=0;y<=h;y+=16){const x=x0+Math.sin(y*0.01+k)*6+Math.sin(y*0.043+k*3)*2;y===0?g.moveTo(x,y):g.lineTo(x,y);}g.stroke();}
  if(r()>0.4){const ky=r()*h,kx=i*pw+pw*(0.3+r()*0.4);for(let q=0;q<4;q++){g.strokeStyle='rgba(95,55,25,.22)';g.lineWidth=2;g.beginPath();g.ellipse(kx,ky,6+q*5,14+q*9,0,0,7);g.stroke();}}
  g.fillStyle='rgba(70,40,20,.85)';g.fillRect(i*pw,0,3,h);const j=r()*h;g.fillRect(i*pw,j,pw,3);}});
const wallTex=cvs(512,512,(g,r,w,h)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#efd5b6':'#e8c9a7';g.fillRect(i*32,0,32,h);}
  for(let y=24;y<h;y+=64)for(let i=0;i<16;i+=2){const x=i*32+16+((y/64)%2)*0;g.fillStyle='rgba(214,160,120,.55)';for(let p=0;p<5;p++){g.beginPath();g.ellipse(x+Math.cos(p*1.256)*6,y+Math.sin(p*1.256)*6,4,7,p*1.256,0,7);g.fill();}g.fillStyle='rgba(240,200,120,.8)';g.beginPath();g.arc(x,y,3,0,7);g.fill();}
  for(let k=0;k<4000;k++){g.fillStyle=`rgba(120,80,50,${r()*0.04})`;g.fillRect(r()*w,r()*h,1,1);}});
wallTex.repeat.set(10,5);
const skyTex=cvs(512,640,(g,r,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#6ec0f0');gr.addColorStop(0.65,'#cdeefe');gr.addColorStop(1,'#e9f8ff');g.fillStyle=gr;g.fillRect(0,0,w,h);
  const sg=g.createRadialGradient(120,110,5,120,110,160);sg.addColorStop(0,'rgba(255,250,220,1)');sg.addColorStop(1,'rgba(255,250,220,0)');g.fillStyle=sg;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.9)';for(const [x,y,s] of [[330,120,1],[160,230,0.7],[420,260,0.6]])for(let p=0;p<6;p++){g.beginPath();g.ellipse(x+(p-2.5)*26*s,y+Math.sin(p*2)*8*s,34*s,22*s,0,0,7);g.fill();}
  g.fillStyle='#9fd28a';g.beginPath();g.moveTo(0,470);for(let x=0;x<=w;x+=8)g.lineTo(x,470-Math.sin(x*0.012)*28-Math.sin(x*0.031)*10);g.lineTo(w,h);g.lineTo(0,h);g.fill();
  g.fillStyle='#7dbb68';g.beginPath();g.moveTo(0,520);for(let x=0;x<=w;x+=8)g.lineTo(x,520-Math.sin(x*0.02+2)*18);g.lineTo(w,h);g.lineTo(0,h);g.fill();
  g.fillStyle='#7b5236';g.fillRect(390,360,18,180);g.fillStyle='#4f9a47';for(const [x,y,rr] of [[399,330,60],[360,360,42],[440,365,45],[400,280,40]]){g.beginPath();g.arc(x,y,rr,0,7);g.fill();}
  g.fillStyle='#5fb054';for(const [x,y,rr] of [[385,315,30],[425,340,26]]){g.beginPath();g.arc(x,y,rr,0,7);g.fill();}
  g.fillStyle='#f6f1e6';for(let x=0;x<w;x+=34){g.fillRect(x,540,10,70);}g.fillRect(0,560,w,8);g.fillRect(0,590,w,8);});
const rugTex=cvs(512,512,(g,r,w,h)=>{for(let k=0;k<8;k++){g.fillStyle=['#8fbf9c','#a8cfb0','#7fb08d','#b9dcc0'][k%4];g.beginPath();g.arc(w/2,h/2,w/2-k*30,0,7);g.fill();}
  for(let k=0;k<30000;k++){g.fillStyle=`rgba(${r()>.5?255:40},${r()>.5?255:80},${r()>.5?255:60},${r()*0.07})`;g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}});
const fabricTex=cvs(256,256,(g,r,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){g.fillStyle=`rgba(0,0,0,${0.03+r()*0.03})`;g.fillRect(0,y,w,1);}for(let x=0;x<w;x+=3){g.fillStyle=`rgba(0,0,0,${0.02+r()*0.03})`;g.fillRect(x,0,1,h);}});""")
R("const floorTex=planks('#c8925a','#7a4e2a',8,true);floorTex.repeat.set(6,6);","const floorTex=woodFloor;floorTex.repeat.set(5,5);")
R("mesh(RB(14,7,0.1),toon('#e9c9a8'),0,3.5,0,back,false,true);","mesh(RB(14,7,0.1),toon('#ffffff',{map:wallTex,roughness:0.85}),0,3.5,0,back,false,true);")
R("mesh(RB(14,0.08,0.22),toon('#f6eedf'),0,1.02,0.05,back);","mesh(RB(14,0.08,0.22),toon('#f6eedf'),0,1.02,0.05,back);mesh(RB(14,0.13,0.05),toon('#f8f2e6'),0,0.065,0.125,back,false,true);")
R("for(let i=0;i<40;i++){const x=-4+","for(let i=0;i<0;i++){const x=-4+")
R("const glass=mesh(RB(1.1,1.4,0.06),toon('#bfe3f2',{emissive:'#a9d8ee',emissiveIntensity:.35}),0,0,0,win,false,false);",
r"""const glass=mesh(new THREE.PlaneGeometry(1.1,1.4),new THREE.MeshStandardMaterial({color:'#ffffff',map:skyTex,emissive:'#ffffff',emissiveMap:skyTex,emissiveIntensity:0.85,roughness:1}),0,0,0.01,win,false,false);
mesh(new THREE.PlaneGeometry(1.1,1.4),new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:0.08,roughness:0.02,clearcoat:1,envMapIntensity:3}),0,0,0.03,win,false,false);
mesh(RB(1.42,0.06,0.22),toon('#f7f1e3'),0,-0.8,0.11,win);
const rod=mesh(new THREE.CylinderGeometry(0.018,0.018,1.9,12),toon('#8a5a36'),0,0.95,0.16,win,false,false);rod.rotation.z=Math.PI/2;
for(const sx of [-1,1]){const cg=new THREE.PlaneGeometry(0.42,1.95,28,6);const p=cg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin((x+0.21)*42)*0.025*(0.6+0.4*(0.97-y)/1.95));p.setX(i,x*(1-(0.97-y)*0.06*(sx<0?1:1))+sx*(0.97-y)*0.03);}cg.computeVertexNormals();
  mesh(cg,toon('#a9c4a0',{map:fabricTex,side:THREE.DoubleSide,roughness:0.95}),sx*0.82,0.0,0.17,win,true,true);}""")
R("const glassDay=new THREE.Color('#bfe3f2')","const glassDay=new THREE.Color('#ffffff')")
R("glass.material.emissiveIntensity=lerp(.35,0.05,dk);","glass.material.emissiveIntensity=lerp(0.85,0.12,dk);")
# plant with real leaves, terracotta pot
R("const pot=mesh(new THREE.CylinderGeometry(0.22,0.16,0.4,24),toon('#5b8fb9'),-1.75,0.2,-1.9);",
r"""const pot=mesh(new THREE.CylinderGeometry(0.22,0.16,0.4,32),toon('#c9673f',{roughness:0.8}),-1.75,0.2,-1.9);
const potRim=mesh(new THREE.TorusGeometry(0.215,0.03,10,32),toon('#b85a35',{roughness:0.8}),-1.75,0.4,-1.9);potRim.rotation.x=Math.PI/2;
mesh(new THREE.CylinderGeometry(0.2,0.2,0.02,32),toon('#5a3a26'),-1.75,0.38,-1.9);
{const ls=new THREE.Shape();ls.moveTo(0,0);ls.bezierCurveTo(0.09,0.06,0.1,0.22,0,0.34);ls.bezierCurveTo(-0.1,0.22,-0.09,0.06,0,0);
 const lg=new THREE.ShapeGeometry(ls,10);const lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const x=lp.getX(i),y=lp.getY(i);lp.setZ(i,-x*x*3.2+y*y*0.6);}lg.computeVertexNormals();
 for(let i=0;i<16;i++){const a=i*2.399,el=0.35+(i%5)*0.14,len=0.75+(i%3)*0.2;const lm=mesh(lg,toon(i%3?'#4f9a47':'#62b155',{side:THREE.DoubleSide,roughness:0.55}),-1.75,0.38,-1.9);
  lm.rotation.set(0,a,0,'YXZ');lm.rotateX(-(Math.PI/2-el));lm.scale.setScalar(len);
  const st=mesh(new THREE.CylinderGeometry(0.006,0.008,0.18*len,6),toon('#3e7a36'),-1.75,0.38,-1.9,scene,false,false);st.rotation.copy(lm.rotation);st.translateY(0.09*len);}}""")
R("for(let i=0;i<9;i++){const l=mesh(new THREE.SphereGeometry(0.13,16,12)","for(let i=0;i<0;i++){const l=mesh(new THREE.SphereGeometry(0.13,16,12)")
R("const rug=mesh(new THREE.CylinderGeometry(1.2,1.2,0.02,48),toon('#9cc5a3'),","const rug=mesh(new THREE.CylinderGeometry(1.2,1.2,0.025,64),toon('#ffffff',{map:rugTex,roughness:1}),")
# props: picture frames, side table + lamp
R("// side wall right",r"""// framed pictures
const art1=cvs(256,320,(g,r,w,h)=>{g.fillStyle='#f4ead8';g.fillRect(0,0,w,h);g.fillStyle='#f39a4a';g.beginPath();g.arc(128,190,62,0,7);g.fill();g.beginPath();g.arc(128,118,44,0,7);g.fill();
  g.beginPath();g.moveTo(94,92);g.lineTo(100,48);g.lineTo(122,82);g.fill();g.beginPath();g.moveTo(162,92);g.lineTo(156,48);g.lineTo(134,82);g.fill();g.strokeStyle='#f39a4a';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(180,230);g.quadraticCurveTo(230,200,210,140);g.stroke();
  g.fillStyle='#2b1d14';g.beginPath();g.arc(112,116,6,0,7);g.arc(144,116,6,0,7);g.fill();});
const art2=cvs(256,256,(g,r,w,h)=>{g.fillStyle='#dfeee6';g.fillRect(0,0,w,h);g.fillStyle='#e8826e';for(const [x,y,rr] of [[128,150,40],[80,96,17],[110,72,17],[146,72,17],[176,96,17]]){g.beginPath();g.arc(x,y,rr,0,7);g.fill();}});
for(const [x,y,fw,fh,tex] of [[-0.25,2.62,0.42,0.52,art1],[0.38,2.4,0.34,0.34,art2]]){mesh(RB(fw,fh,0.04),toon('#6b4428',{roughness:0.5}),x,y,0.08,back);
  mesh(new THREE.PlaneGeometry(fw-0.07,fh-0.07),toon('#ffffff',{map:tex,roughness:0.9}),x,y,0.102,back,false,false);}
// side table + lamp
const tbl=new THREE.Group();scene.add(tbl);tbl.position.set(2.15,0,-2.0);
mesh(RB(0.55,0.05,0.42),toon('#ffffff',{map:planks('#b9804a','#8a5630',3,false,256,256,false),roughness:0.5}),0,0.6,0,tbl);
for(const [x,z] of [[-0.23,-0.17],[0.23,-0.17],[-0.23,0.17],[0.23,0.17]])mesh(new THREE.CylinderGeometry(0.02,0.015,0.6,10),toon('#8a5630'),x,0.3,z,tbl);
mesh(new THREE.CylinderGeometry(0.08,0.1,0.04,24),toon('#e9e2d6',{roughness:0.3}),0.08,0.645,0,tbl);mesh(new THREE.CylinderGeometry(0.012,0.012,0.4,10),toon('#c9a24a',{metalness:0.7,roughness:0.3}),0.08,0.86,0,tbl);
const shade=mesh(new THREE.CylinderGeometry(0.1,0.17,0.2,32,1,true),new THREE.MeshStandardMaterial({color:'#f6e8cf',emissive:'#ffcf8a',emissiveIntensity:0,side:THREE.DoubleSide,roughness:0.9}),0.08,1.1,0,tbl);
const lampL=new THREE.PointLight('#ffc27a',0,3,1.6);lampL.position.set(2.23,1.02,-2.0);scene.add(lampL);
for(let i=0;i<3;i++)mesh(RB(0.06,0.24-i*0.03,0.18),toon(['#d9624b','#5aa0d6','#f0c24a'][i],{roughness:0.6}),-0.16+i*0.065,0.745-i*0.015,0,tbl);
// side wall right""")
R("  warm.intensity=dk*3;","  warm.intensity=dk*3;shade.material.emissiveIntensity=dk*1.6;lampL.intensity=dk*2.2;grade.uniforms.time.value=t;")
# soft dust sprites
R("const puffs=builds.map(()=>{const arr=[];for(let i=0;i<7;i++){const m=mesh(new THREE.SphereGeometry(0.06,12,8),toon('#fff8ea',{transparent:true,opacity:1}),0,0,0,scene,false,false);",
r"""const dustT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,248,235,.9)');gr.addColorStop(0.6,'rgba(245,232,210,.4)');gr.addColorStop(1,'rgba(240,225,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const puffs=builds.map(()=>{const arr=[];for(let i=0;i<9;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dustT,transparent:true,depthWrite:false,opacity:1}));scene.add(m);""")
s=s.replace("m.position.set(b.c.x+Math.cos(ang)*(0.3+q*0.55),b.c.y+0.04+q*0.12+Math.abs(Math.sin(ang))*0.05,b.c.z+Math.sin(ang)*(0.25+q*0.4));m.scale.setScalar(0.6+q*1.4);m.material.opacity=1-q;",
 "m.position.set(b.c.x+Math.cos(ang)*(0.3+q*0.55),b.c.y+0.04+q*0.12+Math.abs(Math.sin(ang))*0.05,b.c.z+Math.sin(ang)*(0.25+q*0.4));m.scale.setScalar((0.6+q*1.6)*0.2);m.material.opacity=(1-q)*0.85;")
s=s.replace("const q=(after-0.05)/0.6,ang=k/7*Math.PI*2+i;","const q=(after-0.05)/0.6,ang=k/9*Math.PI*2+i;")
open('cat5.html','w').write(s);print('ok')
