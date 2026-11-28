const nanPass=new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);bool bad=!(c.r==c.r&&c.g==c.g&&c.b==c.b)||c.r>60000.0||c.g>60000.0||c.b>60000.0;gl_FragColor=bad?vec4(0.0,0.0,0.0,1.0):vec4(min(c.rgb,vec3(6.0)),c.a);}'});
composer.insertPass(nanPass,2);
// ---------- helpers ----------
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
const backOut=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);const UP=V(0,1,0);
const G=18;
function spriteFrom(draw,w=128,h=128){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,toneMapped:false,depthTest:false}));s.renderOrder=10;s.visible=false;s.userData.ar=w/h;scene.add(s);return s;}
function textSprite(txt,col,size=100,w=128){return spriteFrom((g,W,H)=>{g.font=`900 ${size}px "Inter Display",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.lineJoin='round';g.strokeStyle='#1b1410';g.strokeText(txt,W/2,H/2+4);g.fillStyle=col;g.fillText(txt,W/2,H/2+4);},w,128);}
function setS(s,sc){s.scale.set(sc*(s.userData.ar||1),sc,1);}
rug.visible=false;

bloom.strength=0.22;bloom.threshold=1.1;
{const ft=cvs(1024,1024,(g,r,w,h)=>{const n=8,pw=w/n;for(let i=0;i<n;i++){const tone=[214,160,104].map(v=>v+(r()-0.5)*18);g.fillStyle=`rgb(${tone})`;g.fillRect(i*pw,0,pw,h);
  g.fillStyle='rgba(255,235,200,.18)';g.fillRect(i*pw+6,0,10,h);g.fillStyle='rgba(110,65,30,.55)';g.fillRect(i*pw,0,4,h);const j=r()*h;g.fillRect(i*pw,j,pw,4);}});ft.repeat.set(5,5);
 scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===14){o.material.map=ft;o.material.bumpMap=null;o.material.roughness=0.55;o.material.needsUpdate=true;}});}

// ---------- SEAL ----------
const SC=0.85;
function sealTex(){const w=512,h=512,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  // u (x) = angle around body (0 = belly), v (y) = along body
  for(let x=0;x<w;x++){const a=x/w*Math.PI*2;const belly=Math.pow(Math.max(0,Math.cos(a)),2);const r=lerp(118,198,belly),gg=lerp(132,204,belly),b=lerp(146,206,belly);g.fillStyle=`rgb(${r|0},${gg|0},${b|0})`;g.fillRect(x,0,1,h);}
  let sd=21;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  g.filter='blur(2.5px)';for(let i=0;i<110;i++){const x=rnd()*w,y=rnd()*h;const a=x/w*Math.PI*2;if(Math.cos(a)>0.45)continue;g.fillStyle=`rgba(78,86,100,${0.3+rnd()*0.2})`;g.beginPath();g.ellipse(x,y,3+rnd()*5,3+rnd()*4,rnd()*3,0,7);g.fill();}g.filter='none';
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const sealT=sealTex();
const skinM=new THREE.MeshPhysicalMaterial({color:'#ffffff',map:sealT,roughness:0.5,clearcoat:0.35,clearcoatRoughness:0.5,sheen:0.8,sheenRoughness:0.5,sheenColor:new THREE.Color('#eef4fa')});
const greyM=new THREE.MeshPhysicalMaterial({color:'#8a95a3',roughness:0.4,clearcoat:0.4});
const darkM=new THREE.MeshPhysicalMaterial({color:'#5d6673',roughness:0.42,clearcoat:0.3});
const muzM=new THREE.MeshPhysicalMaterial({color:'#c9d0d6',roughness:0.5,clearcoat:0.3});
const blk=new THREE.MeshPhysicalMaterial({color:'#0c0b0d',roughness:0.08,clearcoat:1,clearcoatRoughness:0.04});
const pinkM=toon('#f27a8a',{roughness:0.35});
const decal=(r,mat,z,parent)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,40),mat);m.position.z=z;parent.add(m);return m;};
// body: lathe along z (tail -0.52 .. neck 0.46)
const prof=[[0.004,-0.54],[0.05,-0.5],[0.09,-0.44],[0.135,-0.34],[0.17,-0.22],[0.195,-0.08],[0.2,0.02],[0.192,0.14],[0.17,0.25],[0.145,0.34],[0.125,0.41],[0.11,0.46],[0.06,0.5],[0.004,0.52]];
const lathe=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),48);lathe.rotateX(Math.PI/2);
{const p=lathe.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*0.86);}
const latheBase=lathe.attributes.position.array.slice();
const YC=0.172;
const seal={root:new THREE.Group()};scene.add(seal.root);seal.root.scale.setScalar(SC);seal.root.rotation.order='YXZ';
seal.body=new THREE.Group();seal.root.add(seal.body);
seal.torso=mesh(lathe,skinM,0,YC,0,seal.body);
seal.head=new THREE.Group();seal.body.add(seal.head);
mesh(new THREE.SphereGeometry(0.15,48,32),skinM,0,0,0,seal.head).scale.set(1.02,0.95,1.0);
{const pads=[];for(const s of [-1,1]){const pd=mesh(new THREE.SphereGeometry(0.056,24,16),muzM,s*0.042,-0.045,0.115,seal.head);pd.scale.set(1,0.85,0.9);pads.push(pd);
   for(let k=0;k<6;k++){const d=mesh(new THREE.SphereGeometry(0.0055,6,4),darkM,s*(0.03+(k%3)*0.016),-0.03-Math.floor(k/3)*0.018,0.165-(k%3)*0.006,seal.head,false,false);}
   for(let k=0;k<3;k++){const y0=-0.035-k*0.013;const c=new THREE.QuadraticBezierCurve3(V(s*0.07,y0,0.14),V(s*0.105,y0+0.004,0.135),V(s*0.13,y0-0.012+(k-1)*0.012,0.115));mesh(new THREE.TubeGeometry(c,8,0.0018,4,false),toon('#e9ecef',{roughness:0.4}),0,0,0,seal.head,false,false);}}
 seal.pads=pads;}
const nose=mesh(new THREE.SphereGeometry(0.026,16,12),blk,0,-0.005,0.155,seal.head,false,false);nose.scale.set(1.5,0.9,0.8);
seal.mouth=mesh(new THREE.SphereGeometry(0.04,20,12),toon('#4a1f22'),0,-0.095,0.1,seal.head,false,false);seal.mouth.scale.set(1,0.1,0.6);
seal.tongue=mesh(new THREE.SphereGeometry(0.024,14,10),pinkM,0,-0.1,0.115,seal.head,false,false);seal.tongue.scale.set(1,0.35,1.3);seal.tongue.visible=false;
seal.eyes=[];
const lidMat=new THREE.MeshPhysicalMaterial({color:'#8d98a5',roughness:0.4,clearcoat:0.4,side:THREE.DoubleSide});
for(const s of [-1,1]){const e=new THREE.Group();seal.head.add(e);e.position.set(s*0.072,0.035,0.105);e.rotation.y=s*0.42;
  const bs=mesh(new THREE.SphereGeometry(0.048,28,20),blk,0,0,0,e,false,false);bs.scale.set(1,1.05,0.55);
  const h1=decal(0.015,new THREE.MeshBasicMaterial({color:'#ffffff'}),0.028,e);h1.position.set(-0.014,0.018,0.028);
  const h2=decal(0.007,new THREE.MeshBasicMaterial({color:'#ffffff'}),0.028,e);h2.position.set(0.014,-0.016,0.028);
  const lidP=new THREE.Group();e.add(lidP);mesh(new THREE.SphereGeometry(0.053,28,14,0,Math.PI*2,0,Math.PI/2),lidMat,0,0,0,lidP,false,false);lidP.scale.set(1.06,1.1,0.62);
  const lowP=new THREE.Group();e.add(lowP);mesh(new THREE.SphereGeometry(0.053,28,14,0,Math.PI*2,0,Math.PI/2),lidMat,0,0,0,lowP,false,false);lowP.scale.set(1.06,1.1,0.62);
  seal.eyes.push({e,lidP,lowP,h1,h2,bs});}
seal.brows=[];for(const s of [-1,1]){const b=mesh(RB(0.045,0.012,0.012),darkM,s*0.072,0.1,0.12,seal.head,false,false);b.rotation.y=s*0.35;seal.brows.push(b);}
// flippers
const fGeo=new THREE.SphereGeometry(1,20,14);
seal.ff=[];for(const s of [-1,1]){const p=new THREE.Group();seal.body.add(p);const f=mesh(fGeo,greyM,0,-0.085,0.02,p);f.scale.set(0.032,0.1,0.062);f.rotation.z=s*0.15;
  for(let k=0;k<4;k++){const c=mesh(new THREE.SphereGeometry(0.008,6,4),darkM,s*0.004+(k-1.5)*0.012*s*0,-0.178,0.035+(k-1.5)*0.022,p,false,false);}
  seal.ff.push(p);}
seal.rf=[];for(const s of [-1,1]){const p=new THREE.Group();seal.body.add(p);const f=mesh(fGeo,greyM,0,0,-0.1,p);f.scale.set(0.025,0.075,0.115);
  const f2=mesh(fGeo,darkM,0,0,-0.19,p);f2.scale.set(0.02,0.09,0.03);seal.rf.push(p);}

// spine offset (local, unscaled): returns [dx,dy]
let SP={gal:0,galPh:0,swim:0,swimPh:0,up:0,banana:0,squash:0};
function spine(a){const {gal,galPh,swim,swimPh,up,banana}=SP;
  let dx=swim*0.055*Math.sin(swimPh-a*6.5)*(0.55-a)/1.05;
  let dy=gal*0.055*Math.max(0,Math.sin(galPh-a*5.5))+up*Math.pow(sstep(-0.05,0.5,a),1.6)*0.3+banana*Math.pow(sstep(-0.18,-0.56,a),1.4)*0.14;
  return [dx,dy];}
function deformSeal(){const p=lathe.attributes.position;const sq=SP.squash;
  for(let i=0;i<p.count;i++){const x=latheBase[i*3],y=latheBase[i*3+1],a=latheBase[i*3+2];const [dx,dy]=spine(a);
    p.setXYZ(i,(x)*(1-sq*0.5)+dx,y*(1+sq)+dy,a*(1-sq*0.25));}
  p.needsUpdate=true;lathe.computeVertexNormals();}
const sp3=a=>{const [dx,dy]=spine(a);return V(dx,YC+dy,a);};

// ---------- WORLD ----------
const PC=V(0.3,0,-1.3),PW=1.9,PD=1.55,PH=0.42,PT=0.06,WY=0.34;
const tileT=cvs(512,512,(g,r,w,h)=>{g.fillStyle='#f4fbff';g.fillRect(0,0,w,h);const n=8,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=r();g.fillStyle=v<0.12?'#5ab8e0':v<0.3?'#8fd3ef':'#a9def3';g.fillRect(i*s+3,j*s+3,s-6,s-6);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(i*s+6,j*s+6,s-24,6);}});
tileT.repeat.set(3,3);
const tileM=toon('#ffffff',{map:tileT,roughness:0.25});const copM=toon('#f7f4ec',{roughness:0.5});
const builds=[];
function build(fn,t0,pos,h0=2.2){const g=new THREE.Group();scene.add(g);if(pos)g.position.copy(pos);const inner=new THREE.Group();g.add(inner);fn(inner);g.visible=false;builds.push({g,t0,h0,inner});return g;}
// bathtub
const TUB=V(0.3,0,-1.3);
const tub=build(g=>{const wm=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:0.15,clearcoat:1,side:THREE.DoubleSide});
  const sh=new THREE.Group();g.add(sh);sh.scale.set(1.75,1,1);
  mesh(new THREE.CylinderGeometry(0.22,0.18,0.3,48,1,true),wm,0,0.24,0,sh);
  mesh(new THREE.CircleGeometry(0.18,48).rotateX(-Math.PI/2),wm,0,0.091,0,sh);
  mesh(new THREE.TorusGeometry(0.22,0.022,10,48).rotateX(Math.PI/2),wm,0,0.39,0,sh);
  const gm=toon('#d8b24a',{metalness:0.8,roughness:0.3});for(const [x,z] of [[-0.24,-0.12],[0.24,-0.12],[-0.24,0.12],[0.24,0.12]]){const f=mesh(new THREE.SphereGeometry(0.04,14,10),gm,x,0.045,z,g);f.scale.set(1,1.2,1);}
  const wt=mesh(new THREE.CircleGeometry(0.205,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#7fd0f0',transparent:true,opacity:0.7,roughness:0.05}),0,0.33,0,sh,false,false);
  const fau=mesh(new THREE.CylinderGeometry(0.012,0.012,0.12,10),gm,-0.36,0.44,0,g);},3.1,TUB);
// pool
const wallB=[];
wallB.push(build(g=>{mesh(new THREE.BoxGeometry(PW,PH,PT),tileM,0,PH/2,-PD/2+PT/2,g);mesh(RB(PW+0.04,0.04,PT+0.06),copM,0,PH+0.02,-PD/2+PT/2,g);},9.75,PC));
wallB.push(build(g=>{mesh(new THREE.BoxGeometry(PT,PH,PD),tileM,-PW/2+PT/2,PH/2,0,g);mesh(RB(PT+0.06,0.04,PD+0.04),copM,-PW/2+PT/2,PH+0.02,0,g);},10.0,PC));
wallB.push(build(g=>{mesh(new THREE.BoxGeometry(PT,PH,PD),tileM,PW/2-PT/2,PH/2,0,g);mesh(RB(PT+0.06,0.04,PD+0.04),copM,PW/2-PT/2,PH+0.02,0,g);},10.25,PC));
wallB.push(build(g=>{mesh(new THREE.BoxGeometry(PW,PH,PT),tileM,0,PH/2,PD/2-PT/2,g);mesh(RB(PW+0.04,0.04,PT+0.06),copM,0,PH+0.02,PD/2-PT/2,g);
  const pc=document.createElement('canvas');pc.width=512;pc.height=96;const pg=pc.getContext('2d');pg.font='900 64px "Inter Display",sans-serif';pg.textAlign='center';pg.textBaseline='middle';pg.lineWidth=10;pg.strokeStyle='#1b4f72';pg.strokeText('SEAL POOL',256,52);pg.fillStyle='#ffffff';pg.fillText('SEAL POOL',256,52);
  const pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;mesh(new THREE.PlaneGeometry(0.75,0.14),new THREE.MeshStandardMaterial({map:pt,transparent:true,roughness:0.6}),0,0.22,PD/2+0.002,g,false,false);},10.5,PC));
const floorTile=build(g=>{mesh(new THREE.PlaneGeometry(PW-0.02,PD-0.02).rotateX(-Math.PI/2),tileM,0,0.006,0,g,false,true);},9.6,PC,0);
// water
const wnC=document.createElement('canvas');wnC.width=wnC.height=256;{const g=wnC.getContext('2d');const im=g.createImageData(256,256);
  const H=(x,y)=>Math.sin(x*0.098+Math.sin(y*0.049)*1.5)*0.6+Math.sin(y*0.122+x*0.024)*0.5+Math.sin((x+y)*0.196)*0.25+Math.sin((x-y)*0.147+1)*0.3;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const dx=H(x+1,y)-H(x-1,y),dy=H(x,y+1)-H(x,y-1);const n=V(-dx*2,-dy*2,1).normalize();const i=(y*256+x)*4;im.data[i]=(n.x*0.5+0.5)*255;im.data[i+1]=(n.y*0.5+0.5)*255;im.data[i+2]=(n.z*0.5+0.5)*255;im.data[i+3]=255;}
  g.putImageData(im,0,0);}
const wnT=new THREE.CanvasTexture(wnC);wnT.wrapS=wnT.wrapT=THREE.RepeatWrapping;wnT.repeat.set(2.5,2);
const waterM=new THREE.MeshStandardMaterial({color:'#3fb6e0',transparent:true,opacity:0.55,roughness:0.06,metalness:0.1,normalMap:wnT,normalScale:new THREE.Vector2(0.5,0.5),depthWrite:false,envMapIntensity:1.6});
const water=mesh(new THREE.PlaneGeometry(PW-PT*2,PD-PT*2).rotateX(-Math.PI/2),waterM,PC.x,WY,PC.z,scene,false,false);water.visible=false;water.renderOrder=2;
const waterSide=mesh(new THREE.PlaneGeometry(PW-PT*2,1),new THREE.MeshStandardMaterial({color:'#2a9fd0',transparent:true,opacity:0.35,depthWrite:false}),PC.x,WY/2,PC.z+PD/2-PT-0.002,scene,false,false);waterSide.visible=false;

const causC=document.createElement('canvas');causC.width=causC.height=256;{const g=causC.getContext('2d');g.strokeStyle='rgba(255,255,255,0.9)';g.lineWidth=3;g.lineCap='round';
  let sd=3;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const pts=[];for(let i=0;i<22;i++)pts.push([rnd()*256,rnd()*256]);
  for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)for(const ox of [-256,0,256])for(const oy of [-256,0,256]){const [x1,y1]=pts[i],[x2,y2]=[pts[j][0]+ox,pts[j][1]+oy];const d=Math.hypot(x2-x1,y2-y1);if(d<62){g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo((x1+x2)/2+8,(y1+y2)/2-8,x2,y2);g.stroke();}}}
const causT=new THREE.CanvasTexture(causC);causT.wrapS=causT.wrapT=THREE.RepeatWrapping;causT.repeat.set(3,2.5);
const caustic=mesh(new THREE.PlaneGeometry(PW-PT*2,PD-PT*2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:causT,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,color:'#bfefff'}),PC.x,0.012,PC.z,scene,false,false);

const cWater=new THREE.Color('#3fb6e0'),cDirty=new THREE.Color('#6f7d33');
// poop specks
const specks=[];for(let i=0;i<9;i++){const m=mesh(new THREE.SphereGeometry(0.022,10,8),toon('#5a3f22'),PC.x-0.6+((i*0.37)%1.2),WY+0.003,PC.z-0.5+((i*0.53)%1.0),scene,false,false);m.scale.set(1.3,0.4,1);m.visible=false;specks.push(m);}
// filter pump (behind left)
const FPOS=V(PC.x-0.5,0,PC.z-PD/2-0.17);
const pipeM=toon('#dfe4ea',{metalness:0.5,roughness:0.3});
function pipeTo(g,x0,top,zIn){const c=new THREE.CatmullRomCurve3([V(x0,top,0),V(x0,top+0.16,0.04),V(x0,PH+0.1,0.2),V(x0,PH+0.05,zIn),V(x0,WY-0.05,zIn+0.02)]);mesh(new THREE.TubeGeometry(c,40,0.022,10,false),pipeM,0,0,0,g);}
const filterB=build(g=>{mesh(RB(0.36,0.46,0.22),toon('#3c7fb8',{roughness:0.45}),0,0.23,0,g);mesh(RB(0.38,0.05,0.24),toon('#2e6596'),0,0.47,0,g);
  const gc=document.createElement('canvas');gc.width=gc.height=128;const gg=gc.getContext('2d');gg.fillStyle='#fff';gg.beginPath();gg.arc(64,64,60,0,7);gg.fill();gg.strokeStyle='#1b1410';gg.lineWidth=6;gg.stroke();gg.strokeStyle='#e0453a';gg.lineWidth=7;gg.beginPath();gg.moveTo(64,64);gg.lineTo(100,40);gg.stroke();
  const gt=new THREE.CanvasTexture(gc);gt.colorSpace=THREE.SRGBColorSpace;mesh(new THREE.CircleGeometry(0.07,32),new THREE.MeshBasicMaterial({map:gt}),-0.06,0.28,0.112,g,false,false);
  const lc=document.createElement('canvas');lc.width=256;lc.height=64;const lg=lc.getContext('2d');lg.font='900 46px "Inter Display",sans-serif';lg.textAlign='center';lg.fillStyle='#ffffff';lg.fillText('FILTER',128,48);const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;
  mesh(new THREE.PlaneGeometry(0.26,0.065),new THREE.MeshBasicMaterial({map:lt,transparent:true}),0,0.1,0.112,g,false,false);
  seal.fLed=mesh(new THREE.SphereGeometry(0.016,10,8),new THREE.MeshBasicMaterial({color:'#5cff7a'}),0.1,0.33,0.11,g,false,false);
  pipeTo(g,0.08,0.49,0.32);},18.7,FPOS);
// chiller (behind right)
const CPOS=V(PC.x+0.48,0,PC.z-PD/2-0.17);
const chillB=build(g=>{mesh(RB(0.38,0.5,0.22),toon('#f2f6fa',{roughness:0.4}),0,0.25,0,g);mesh(RB(0.4,0.05,0.24),toon('#bfd3e3'),0,0.51,0,g);
  const sc=document.createElement('canvas');sc.width=sc.height=128;const sg=sc.getContext('2d');sg.strokeStyle='#2f8fd8';sg.lineWidth=9;sg.lineCap='round';for(let i=0;i<3;i++){const a=i*Math.PI/3;sg.beginPath();sg.moveTo(64-Math.cos(a)*50,64-Math.sin(a)*50);sg.lineTo(64+Math.cos(a)*50,64+Math.sin(a)*50);sg.stroke();
    for(const s of [-1,1])for(const q of [-1,1]){const bx=64+Math.cos(a)*32*s,by=64+Math.sin(a)*32*s;sg.beginPath();sg.moveTo(bx,by);sg.lineTo(bx+Math.cos(a+q*0.8)*14*s,by+Math.sin(a+q*0.8)*14*s);sg.stroke();}}
  const st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;mesh(new THREE.CircleGeometry(0.09,32),new THREE.MeshBasicMaterial({map:st,transparent:true}),0,0.32,0.112,g,false,false);
  const lc=document.createElement('canvas');lc.width=256;lc.height=64;const lg=lc.getContext('2d');lg.font='900 44px "Inter Display",sans-serif';lg.textAlign='center';lg.fillStyle='#2f8fd8';lg.fillText('CHILLER',128,48);const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;
  mesh(new THREE.PlaneGeometry(0.28,0.07),new THREE.MeshBasicMaterial({map:lt,transparent:true}),0,0.12,0.112,g,false,false);
  for(let i=0;i<5;i++)mesh(RB(0.3,0.012,0.01),toon('#9fb4c6'),0,0.05+i*0.0,0.113,g,false,false).position.y=0.42+i*0.0;
  seal.cLed=mesh(new THREE.SphereGeometry(0.016,10,8),new THREE.MeshBasicMaterial({color:'#6cc8ff'}),0.13,0.45,0.11,g,false,false);
  pipeTo(g,-0.1,0.53,0.32);},26.2,CPOS);
// ice cubes
const iceM=new THREE.MeshPhysicalMaterial({color:'#e6f8ff',roughness:0.08,transparent:true,opacity:0.8,clearcoat:1,emissive:'#bfe9ff',emissiveIntensity:0.15});
const ICE=[[-0.65,-0.5],[0.15,-0.6],[-0.72,0.45],[0.28,0.52],[-0.32,-0.62]].map(([x,z],i)=>({m:mesh(RB(0.09,0.08,0.09),iceM,0,0,0,scene,true,false),x:PC.x+x,z:PC.z+z,t0:27.0+i*0.14}));
ICE.forEach(c=>c.m.visible=false);
// rocks (haul-out) right side
const RX=PC.x+0.66;
const rockM=toon('#968c7f',{roughness:0.7}),rockM2=toon('#82786b',{roughness:0.7});
function rock(g,x,y,z,sx,sy,sz,m,ry=0){const r=mesh(new THREE.SphereGeometry(1,40,28),m,x,y,z,g);r.scale.set(sx,sy,sz);r.rotation.y=ry;
  const p=r.geometry.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);let k=1+0.07*Math.sin(X*3+Z*2+ry)+0.05*Math.sin(Y*4+X*2);const top=Math.max(0,Y);p.setXYZ(i,X*k,(Y>0?Y*(1-0.35*top*top):Y)*k,Z*k);}r.geometry.computeVertexNormals();return r;}
const ROCKY=0.43;
const rockB=[-0.42,0.02,0.46].map((dz,i)=>build(g=>{rock(g,0,0.22,0,0.3,0.23,0.27,i%2?rockM2:rockM,i);rock(g,-0.2,0.18,0.1*(i-1),0.13,0.15,0.12,rockM2,i*2);},33.6+i*0.25,V(RX,0,PC.z+dz)));
// kibble bowl
const KB=V(RX-0.02,ROCKY+0.02,PC.z+0.56);
const bowlB=build(g=>{mesh(new THREE.CylinderGeometry(0.085,0.065,0.05,28),toon('#e0453a',{roughness:0.35}),0,0.025,0,g);
  for(let i=0;i<14;i++)mesh(new THREE.SphereGeometry(0.014,8,6),toon('#9b6431'),Math.cos(i*2.4)*0.05*((i%3)/3+0.3),0.052+(i%2)*0.008,Math.sin(i*2.4)*0.05*((i%3)/3+0.3),g,false,false);},37.15,KB,0);
// fish bucket
const BK=V(PC.x+0.42,0,PC.z+PD/2+0.24);
const fishGeo=new THREE.SphereGeometry(1,16,12);const fishM=new THREE.MeshPhysicalMaterial({color:'#b8c6d4',roughness:0.2,metalness:0.4,clearcoat:1}),finM=toon('#8aa0b6');
function fish(parent){const f=new THREE.Group();parent.add(f);mesh(fishGeo,fishM,0,0,0,f,false,false).scale.set(0.022,0.035,0.075);
  const t=mesh(new THREE.ConeGeometry(0.035,0.05,4),finM,0,0,-0.09,f,false,false);t.rotation.x=-Math.PI/2;t.scale.set(0.3,1,1);
  mesh(new THREE.SphereGeometry(0.006,6,4),blk,0.017,0.01,0.05,f,false,false);mesh(new THREE.SphereGeometry(0.006,6,4),blk,-0.017,0.01,0.05,f,false,false);return f;}
const bucketB=build(g=>{mesh(new THREE.CylinderGeometry(0.15,0.12,0.26,32,1,true),toon('#2f8fd8',{roughness:0.4,side:THREE.DoubleSide}),0,0.13,0,g);mesh(new THREE.CircleGeometry(0.12,32).rotateX(-Math.PI/2),toon('#2f8fd8'),0,0.005,0,g);
  mesh(new THREE.TorusGeometry(0.15,0.012,8,32).rotateX(Math.PI/2),toon('#2577bd'),0,0.26,0,g);
  const h=mesh(new THREE.TorusGeometry(0.15,0.007,6,32,Math.PI),toon('#cfd6dd',{metalness:0.6}),0,0.26,0,g);
  for(let i=0;i<5;i++){const f=fish(g);f.position.set(Math.cos(i*1.3)*0.06,0.24+(i%2)*0.02,Math.sin(i*1.3)*0.06);f.rotation.set(-1.1+(i%3)*0.3,i*1.2,0.3);}},41.15,BK);
const flyFish=[0,1,2].map(()=>{const f=fish(scene);f.visible=false;return f;});
const FISHT=[41.9,42.65,43.4];

// droplets / ripples / puffs
const dropT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(28,26,2,32,32,28);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.5,'rgba(170,225,255,.85)');gr.addColorStop(1,'rgba(120,200,250,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const dustT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,248,235,.9)');gr.addColorStop(0.6,'rgba(245,232,210,.4)');gr.addColorStop(1,'rgba(240,225,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function spriteSet(n,tex){const arr=[];for(let i=0;i<n;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));scene.add(m);m.visible=false;arr.push(m);}return arr;}
const splashes=[];
function splashEv(t0,pos,n=14,pw=1){splashes.push({t0,pos,arr:spriteSet(n,dropT),pw,seed:splashes.length*7.3});}
function drawSplash(t){splashes.forEach(s=>{const tau=t-s.t0;s.arr.forEach((m,k)=>{if(tau<0||tau>0.75){m.visible=false;return;}
  const a=k/s.arr.length*Math.PI*2+s.seed,sp=(0.5+0.5*Math.abs(Math.sin(k*3.7+s.seed)))*s.pw,vy=(1.6+1.2*Math.abs(Math.sin(k*1.9+s.seed)))*s.pw;
  m.visible=true;m.position.set(s.pos.x+Math.cos(a)*sp*tau*0.8,s.pos.y+vy*tau-4.5*tau*tau,s.pos.z+Math.sin(a)*sp*tau*0.8);if(m.position.y<s.pos.y-0.02)m.visible=false;
  m.scale.setScalar(0.045*(1-tau*0.6)*s.pw);m.material.opacity=1-tau/0.75;});});}
const ringGeo=new THREE.RingGeometry(0.9,1,48).rotateX(-Math.PI/2);
const rings=[];function ringEv(t0,x,z,big=1){const m=mesh(ringGeo,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}),x,WY+0.004,z,scene,false,false);m.visible=false;m.renderOrder=3;rings.push({t0,m,big});}
function drawRings(t){rings.forEach(r=>{const tau=t-r.t0;r.m.visible=tau>0&&tau<1.2&&water.visible;if(!r.m.visible)return;r.m.position.y=water.position.y+0.004;r.m.scale.setScalar((0.05+tau*0.35)*r.big);r.m.material.opacity=(1-tau/1.2)*0.55;});}
function puffSet(n=9){return spriteSet(n,dustT);}
function puffAt(arr,c,after,R=0.3,sc=0.2){arr.forEach((m,k)=>{if(after<0||after>0.6){m.visible=false;return;}m.visible=true;const q=after/0.6,ang=k/arr.length*Math.PI*2;
  m.position.set(c.x+Math.cos(ang)*(R*0.3+q*R),c.y+0.03+q*0.1,c.z+Math.sin(ang)*(R*0.25+q*R*0.8));m.scale.setScalar((0.6+q*1.6)*sc);m.material.opacity=(1-q)*0.85;});}
const bPuffs=builds.map(()=>puffSet());const tubPuff=puffSet(10),bowlPuff=puffSet(8);
// bubbles from filter outlet
const bubT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=5;g.beginPath();g.arc(32,32,24,0,7);g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(32,32,22,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(24,22,6,0,7);g.fill();return new THREE.CanvasTexture(c);})();
const bubbles=spriteSet(16,bubT);

// sprites
const ewwS=textSprite('eww','#9be35a',60),qmS=textSprite('?','#ffffff'),exS=textSprite('!','#ff4b4b'),nopeS=textSprite('NOPE','#ff4b4b',58,256),yumS=textSprite('YUM','#ffd23f',58,256);
function thermo(txt,col){return spriteFrom((g,W,H)=>{g.lineWidth=12;g.strokeStyle='#1b1410';g.fillStyle='#ffffff';g.beginPath();g.roundRect(20,14,34,74,17);g.fill();g.stroke();g.beginPath();g.arc(37,96,22,0,7);g.fill();g.stroke();
  g.fillStyle=col;g.beginPath();g.arc(37,96,14,0,7);g.fill();g.fillRect(31,col==='#ff4b4b'?30:64,12,60);
  g.font='900 70px "Inter Display",sans-serif';g.textAlign='left';g.textBaseline='middle';g.lineWidth=14;g.strokeText(txt,74,70);g.fillStyle=col;g.fillText(txt,74,70);},256,128);}
const hotS=thermo('30°','#ff4b4b'),coldS=thermo('10°','#4ab3ff');
const sweatT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#8fd3ff';g.strokeStyle='#1b1410';g.lineWidth=5;g.beginPath();g.moveTo(32,6);g.bezierCurveTo(52,32,54,58,32,58);g.bezierCurveTo(10,58,12,32,32,6);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(26,40,5,0,7);g.fill();return new THREE.CanvasTexture(c);})();
const sweats=spriteSet(2,sweatT);sweats.forEach(s=>{s.material.depthTest=false;s.renderOrder=10;});
const stinkT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.strokeStyle='rgba(140,200,60,.95)';g.lineWidth=8;g.lineCap='round';g.beginPath();for(let y=120;y>8;y-=4){const x=32+Math.sin(y*0.09)*14;y===120?g.moveTo(x,y):g.lineTo(x,y);}g.stroke();return new THREE.CanvasTexture(c);})();
const stinks=spriteSet(4,stinkT);
const snowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='#ffffff';g.lineWidth=5;g.lineCap='round';for(let i=0;i<3;i++){const a=i*Math.PI/3;g.beginPath();g.moveTo(32-Math.cos(a)*26,32-Math.sin(a)*26);g.lineTo(32+Math.cos(a)*26,32+Math.sin(a)*26);g.stroke();}return new THREE.CanvasTexture(c);})();
const snows=spriteSet(8,snowT);
const sparkT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff6c8';g.beginPath();g.moveTo(32,2);g.quadraticCurveTo(36,28,62,32);g.quadraticCurveTo(36,36,32,62);g.quadraticCurveTo(28,36,2,32);g.quadraticCurveTo(28,28,32,2);g.fill();return new THREE.CanvasTexture(c);})();
const sparks=spriteSet(6,sparkT);sparks.forEach(s=>s.material.toneMapped=false);
const hs=new THREE.Shape();hs.moveTo(0,-0.25);hs.bezierCurveTo(-0.5,0.1,-0.25,0.45,0,0.2);hs.bezierCurveTo(0.25,0.45,0.5,0.1,0,-0.25);
const heartGeo=new THREE.ExtrudeGeometry(hs,{depth:0.08,bevelEnabled:true,bevelSize:0.03,bevelThickness:0.03,bevelSegments:3});
const hearts=[0,1,2,3,4,5].map(()=>{const h=mesh(heartGeo,toon('#ff5a6e'),0,0,0,scene,false,false);h.visible=false;return h;});

// ---------- SEAL ACTIONS ----------
const D=()=>({air:false,pos:V(0,0,0),yaw:0,pitch:0,gal:0,galPh:0,swim:0,swimPh:0,up:0,banana:0,headX:0,headY:0,headZ:0,roll:0,eyes:1,happy:0,sad:0,mouth:0,tongue:false,nose:0,clap:0,fan:0,wave:0,ffSwim:0,squint:0,inWater:false});
const yawTo=(A,B)=>Math.atan2(B.x-A.x,B.z-A.z);
const acts=[];const lands=[];
const FLOAT=WY-0.21;
function galumph(t0,t1,A,B,extra){acts.push({t0,t1,f:(u,t)=>{const s=D();const k=u<0.15?u*u/0.3:(u>0.85?1-(1-u)*(1-u)/0.3:(u-0.075))/0.925*1;s.pos=A.clone().lerp(B,cl(k));
  const d=A.distanceTo(s.pos)/SC;s.galPh=d/0.17*Math.PI*2;s.gal=1;s.yaw=yawTo(A,B);s.pos.y+=Math.abs(Math.sin(s.galPh/2))*0.025;s.headX=Math.sin(s.galPh)*0.12;extra&&extra(s,u,t);return s;}});}
function jump(t0,t1,A,B,yaw0,yaw1,extra){const T=t1-t0;lands.push([t1,1]);acts.push({t0,t1,f:(u,t)=>{const s=D();const lt=u*T;
  const c=Math.min(0.14,T*0.25),fl=T-c;const dy=B.y-A.y,vy0=(dy+G*fl*fl/2)/fl;s.yaw=lerp(yaw0,yaw1,ease(cl((lt-c)/fl)));
  if(lt<c){s.pos=A.clone();const k=lt/c;s.squash=-0.2*Math.sin(k*Math.PI/2);s.banana=0.5*k;s.up=0.3*k;}
  else{const tau=lt-c,v=tau/fl;s.air=true;s.pos=A.clone().lerp(B,v);s.pos.y=A.y+vy0*tau-G*tau*tau/2;const vy=vy0-G*tau,vh=Math.hypot(B.x-A.x,B.z-A.z)/fl;
    s.pitch=cl(-Math.atan2(vy,Math.max(vh,0.6))*0.8,-0.9,0.9);s.banana=0.6*(1-v);s.up=0.4*(1-v);s.ffSwim=1;}
  extra&&extra(s,u,t);return s;}});}
function hold(t0,t1,P,yaw,extra){acts.push({t0,t1,f:(u,t)=>{const s=D();s.pos=P.clone();s.yaw=yaw;extra&&extra(s,u,t);return s;}});}
function swimPath(t0,t1,fn,extra){acts.push({t0,t1,f:(u,t)=>{const s=D();const p=fn(u),p2=fn(Math.min(1,u+0.01)),p0=fn(Math.max(0,u-0.01));s.pos=p;s.yaw=yawTo(p0,p2);s.swim=1;s.swimPh=t*11;s.inWater=true;s.up=0.45;s.ffSwim=1;s.pos.y+=Math.sin(t*5)*0.006;extra&&extra(s,u,t);return s;}});}
function floatHold(t0,t1,P,yaw,extra){hold(t0,t1,P,yaw,(s,u,t)=>{s.inWater=true;s.up=0.5;s.pos.y+=Math.sin(t*2.2)*0.012;s.swim=0.18;s.swimPh=t*3;extra&&extra(s,u,t);});}
const S0=V(1.75,0,-0.45),S1=V(0.55,0,-0.4),S2=V(0.3,0,-0.6),TP=V(0.3,0.105,-1.3),S3=V(0.3,0,-0.12);
galumph(0,2.4,S0,S1);
hold(2.4,4.55,S1,-Math.PI/2,(s,u,t)=>{s.yaw=lerp(-Math.PI/2,0,ease(cl((t-2.4)/0.45)));s.headZ=0.22*ease(cl((t-2.6)/0.4));s.up=0.25;s.happy=t<3.3?1:0;
  if(t>3.3){s.headY=lerp(0,0.9,ease(cl((t-3.35)/0.35)));s.headZ=0.22*(1-ease(cl((t-3.35)/0.3)));s.headX=-0.2;}
  if(t>4.1){s.yaw=lerp(0,yawTo(S1,S2),ease(cl((t-4.1)/0.4)));s.headY=0.9*(1-ease(cl((t-4.1)/0.4)));}});
galumph(4.55,5.05,S1,S2);
jump(5.05,5.6,S2,TP,yawTo(S1,S2),Math.PI/2);
hold(5.6,9.0,TP,Math.PI/2,(s,u,t)=>{s.up=0.62;s.banana=1;s.squash=-0.05;const w=t>6.0?1:0;s.galPh=t*9;s.gal=0.15*w;s.headY=-0.75*ease(cl((t-5.9)/0.4));s.sad=t>6.1?1:0;s.headX=-0.1+Math.sin(t*3)*0.05;
  s.headZ=0.15*Math.sin(t*2.3);s.tuck=1;});
jump(9.0,9.6,TP,S3,Math.PI/2,0,(s,u)=>{});
hold(9.6,11.85,S3,0,(s,u,t)=>{s.up=0.3;s.yaw=lerp(0,Math.PI,ease(cl((t-9.75)/0.55)));s.headX=-0.15;if(t>10.9&&t<11.65){s.up=0.75;s.clap=1;s.happy=1;}});
const CC=V(PC.x-0.1,FLOAT,PC.z-0.08),CR=0.32;const W0=V(CC.x+CR,FLOAT,CC.z);
jump(11.85,12.45,S3,W0,Math.PI,Math.PI);
swimPath(12.45,15.0,u=>{const th=Math.PI/2+u*Math.PI*3;return V(CC.x+Math.sin(th)*CR,FLOAT,CC.z+Math.cos(th)*CR);},(s,u,t)=>{s.happy=1;s.roll=u>0.35&&u<0.6?Math.sin((u-0.35)/0.25*Math.PI)*0.6:0;});
const F0=V(PC.x-0.1,FLOAT,PC.z+0.05);
swimPath(15.0,15.55,u=>V(CC.x-CR,FLOAT,CC.z).lerp(F0,ease(u)),()=>{});
floatHold(15.55,22.0,F0,0,(s,u,t)=>{const dirty=t<18.9;if(t>15.9&&dirty){s.nose=ease(cl((t-15.95)/0.3))*(1-ease(cl((t-18.6)/0.3)));s.squint=1;s.sad=1;s.headY=Math.sin(t*1.6)*0.18;}
  if(t>20.3&&t<21.3){s.roll=Math.sin((t-20.3)*Math.PI*2/1.0)*0.0+((t-20.3)/1.0)*Math.PI*2;s.happy=1;}if(t>21.3)s.happy=1;if(t>19.8&&t<20.3)s.happy=1;});
floatHold(22.0,29.5,F0,0,(s,u,t)=>{if(t<27.6){s.sad=0.6;s.tongue=t>22.4;s.mouth=t>22.4?0.55+0.25*Math.sin(t*14):0;s.fan=t>22.8?1:0;s.eyes=0.55;}
  else{s.happy=1;if(t>28.1&&t<29.0)s.roll=((t-28.1)/0.9)*Math.PI*2;}});
const C0=V(PC.x-0.25,FLOAT,PC.z+0.25);
swimPath(29.5,30.1,u=>F0.clone().lerp(C0,ease(u)),(s)=>{s.yaw=0;});
floatHold(30.1,34.25,C0,0,(s,u,t)=>{const at=(a,b)=>{const q=cl((t-a)/(b-a));return q<0.6?ease(q/0.6):1-Math.pow((q-0.6)/0.4,2);};
  const k=Math.max(at(30.2,31.15),at(31.4,32.35));s.up=0.5+k*0.85;s.clap=0;s.ffSwim=k>0.05?1:0;s.headX=-0.2*k;s.pos.z+=0.05*k;s.pos.y+=0.05*k;
  if(t>32.4){s.sad=1;s.eyes=0.6;s.headX=0.15;}if(t>33.6){s.sad=0;s.eyes=1;s.headY=lerp(0,0.9,ease(cl((t-33.6)/0.4)));}});
const R0=V(RX-0.48,FLOAT,PC.z+0.0),RP=V(RX-0.02,ROCKY,PC.z-0.12);
swimPath(34.25,34.85,u=>C0.clone().lerp(R0,ease(u)),()=>{});
jump(34.85,35.4,R0,RP,Math.PI/2,Math.PI/2);
hold(35.4,44.0,RP,Math.PI/2,(s,u,t)=>{s.yaw=lerp(Math.PI/2,0,ease(cl((t-35.45)/0.45)));
  if(t<37.2){s.happy=t>35.9?1:0;s.eyes=t>36.1?0.15:1;s.headX=t>36.1?-0.15:0;s.up=0.15;}
  else if(t<41.0){s.up=0.35;s.eyes=1;
    if(t>37.5&&t<38.4){s.headX=0.35*ease(cl((t-37.5)/0.3));s.up=0.2;}
    if(t>38.4){s.headY=lerp(0,-0.85,ease(cl((t-38.4)/0.25)));s.headX=lerp(0.35,-0.25,ease(cl((t-38.4)/0.25)));s.squint=t<39.4?1:0;}
    if(t>39.4){s.sad=1;s.headY=lerp(-0.85,0,ease(cl((t-39.4)/0.4)));s.headX=0.1;}}
  else{s.up=0.55;s.happy=1;let m=0,hx=-0.1;FISHT.forEach(ft=>{const a=ft+0.5;m=Math.max(m,cl(1-Math.abs(t-(a-0.12))/0.22));if(t>a&&t<a+0.5)hx=-0.1+Math.sin((t-a)*25)*0.08;});s.mouth=m;s.headX=hx-0.25*m;s.happy=m>0.2?0:1;}});
hold(44.0,52,RP,0,(s,u,t)=>{s.up=lerp(0.55,0.95,ease(cl((t-44.0)/0.4)));s.banana=0.6;s.happy=1;s.clap=t>44.3&&t<46.6?1:0;s.wave=t>47.2&&t<49.6?1:0;s.headZ=t>47.2?0.15*Math.sin(t*3):0;s.mouth=t>44.3&&t<46.6?0.35:0;});
function sealState(t){let a=acts.find(a=>t>=a.t0&&t<a.t1);if(!a){a=acts.filter(a=>a.t1<=t).pop()||acts[0];return a.f(1,a.t1);}return a.f((t-a.t0)/(a.t1-a.t0),t);}

// sim: yaw spring + landing squash
const sim={t:-1};
function simReset(){Object.assign(sim,{t:0,yaw:null,yawv:0,sq:0,sqv:0,air:false,lastVy:0,prevY:null});}
function simStep(t,dt){const s=sealState(t);if(sim.yaw===null){sim.yaw=s.yaw;sim.prevY=s.pos.y;}
  const vy=(s.pos.y-sim.prevY)/dt;sim.prevY=s.pos.y;if(sim.air&&!s.air){const imp=Math.min(7,Math.abs(sim.lastVy));sim.sqv-=imp*0.9;}sim.air=s.air;if(s.air)sim.lastVy=vy;
  sim.sqv+=(-170*sim.sq-14*sim.sqv)*dt;sim.sq+=sim.sqv*dt;
  let dy=s.yaw-sim.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;const ww=13;sim.yawv+=(ww*ww*dy-2*ww*sim.yawv)*dt;sim.yaw+=sim.yawv*dt;}
function simTo(t){if(sim.t<0||t<sim.t-1e-6)simReset();const dt=1/240;while(sim.t+dt<=t+1e-9){sim.t+=dt;simStep(sim.t,dt);}}

function poseSeal(t){const s=sealState(t);const R=seal.root;
  R.position.copy(s.pos);R.rotation.y=sim.yaw;R.rotation.x=s.pitch;
  const SQ=(s.squash||0)+sim.sq*0.6;const breath=Math.sin(t*3)*0.012;
  SP={gal:s.gal,galPh:s.galPh,swim:s.swim,swimPh:s.swimPh,up:s.up,banana:s.banana,squash:SQ+breath};deformSeal();
  seal.body.rotation.z=s.roll;seal.body.position.set(YC*Math.sin(s.roll),YC-YC*Math.cos(s.roll)+Math.min(0,SQ)*0.1,0);
  // head
  const n0=sp3(0.42),n1=sp3(0.47);const sl=Math.atan2(n1.y-n0.y,0.05);
  seal.head.position.set(n1.x,n1.y+0.035,0.47+0.04);
  seal.head.rotation.set(-sl*0.75+s.headX+(s.wave?Math.sin(t*6)*0.04:0),s.headY,s.headZ);
  seal.mouth.scale.set(1,0.1+s.mouth*0.6,0.6);seal.mouth.position.y=-0.095-s.mouth*0.012;seal.tongue.visible=s.tongue||s.mouth>0.3;
  seal.pads.forEach((p,i)=>{p.position.y=-0.045+s.mouth*0.012+s.happy*0.006;});
  // eyes
  let blink=0;[1.5,4.4,7.6,13.7,17.2,20.0,24.5,31.0,38.1,43.7,47.0].forEach(b=>{blink=Math.max(blink,1-Math.abs(t-b)/0.08);});
  const close=Math.max(blink,1-s.eyes,s.sad*0.3,s.squint*0.75);
  seal.eyes.forEach((o,i)=>{o.lidP.rotation.x=lerp(-1.35,1.65,cl(close));const hp=s.happy*(1-s.squint);o.lowP.rotation.x=lerp(Math.PI+1.35,Math.PI-0.35,hp*0.75);o.lowP.visible=hp>0.01;
    const op=close<0.86;o.h1.visible=op;o.h2.visible=op;});
  seal.brows.forEach((b,i)=>{const sg=i?1:-1;b.rotation.z=-sg*0.45*s.sad+sg*0.2*s.happy;b.position.y=0.1+s.happy*0.008-s.squint*0.01;});
  // front flippers
  const fp=sp3(0.16);
  seal.ff.forEach((f,i)=>{const sg=i?1:-1;f.position.set(fp.x+sg*0.15,fp.y-0.06,0.16);
    let rx=s.gal?Math.sin(s.galPh+i*0.3)*0.5:0,rz=sg*0.55,ry=0;
    if(s.inWater||s.ffSwim){rx+=Math.sin(t*6+i*Math.PI)*0.35*s.ffSwim;rz=sg*0.9;}
    if(s.fan&&i===1){rx=-2.1;rz=sg*(0.4+0.35*Math.sin(t*16));}
    if(s.nose&&i===1){rx=lerp(rx,-2.35,s.nose);rz=lerp(rz,-0.75,s.nose);ry=-0.3*s.nose;}
    if(s.tuck){rx=-1.25;rz=sg*0.25;}
    if(s.clap){const c=Math.abs(Math.sin(t*9));rx=-1.55;rz=sg*lerp(-0.15,0.75,c);}
    if(s.wave&&i===1){rx=-2.6;rz=sg*(0.9+0.45*Math.sin(t*9));}
    f.rotation.set(rx,ry,rz);f.visible=!s.tuck;});
  // rear flippers
  const tp=sp3(-0.5),tp2=sp3(-0.44);const tsl=Math.atan2(tp.y-tp2.y,0.06);
  seal.rf.forEach((f,i)=>{const sg=i?1:-1;f.position.set(tp.x+sg*0.025,tp.y,-0.48);const sw=(s.swim?Math.sin(s.swimPh-3)*0.5*s.swim:0)+(s.gal?Math.sin(s.galPh)*0.15:0)+(s.tuck?Math.sin(t*14)*0.3*(t>6.3&&t<8.6?1:0):0);
    f.rotation.set(tsl,sg*0.32+sw,sg*0.2);});
  return s;}

// ---------- captions ----------
const capEl=document.getElementById('cap'),tagEl=document.getElementById('tag');
const caps=[
  [0.2,3.0,'','got a pet<br><span class="y">SEAL?!</span>'],
  [3.0,5.8,'','most people just use<br>the <span class="y">bathtub</span>...'],
  [5.8,9.4,'p','WAY too small!<br>seals need to <span class="r">swim</span>'],
  [9.4,14.4,'f','a <span class="y">BIG</span><br>salt-water pool!'],
  [14.4,18.5,'p','seals poop... a LOT<br>water gets <span class="r">dirty!</span>'],
  [18.5,22.0,'f','a strong<br><span class="y">filter pump</span>'],
  [22.0,26.0,'p','way too <span class="r">warm!</span><br>seals love cold water'],
  [26.0,29.5,'f','a <span class="y">chiller</span><br>+ ice!'],
  [29.5,33.5,'p','nowhere to <span class="r">rest</span>...<br>seals need dry land'],
  [33.5,37.0,'f','<span class="y">haul-out</span><br>rocks!'],
  [37.0,41.0,'p','dog food?<br><span class="r">NOPE!</span> seals eat fish'],
  [41.0,44.0,'f','a bucket of<br><span class="y">whole fish</span>'],
  [44.0,46.8,'','the <span class="y">PERFECT</span><br>seal room!'],
  [46.8,50.0,'','but real seals belong<br>in the <span class="y">OCEAN</span>'],
];
function setCaption(t){const c=caps.find(c=>t>=c[0]&&t<c[1]);if(!c){capEl.innerHTML='';tagEl.innerHTML='';return;}
  const p=cl((t-c[0])/0.18);if(capEl.dataset.k!==String(c[0])){capEl.innerHTML=c[3];capEl.dataset.k=c[0];tagEl.innerHTML=c[2]==='p'?'<b class="p">PROBLEM</b>':c[2]==='f'?'<b class="f">FIX</b>':'';}
  capEl.style.transform=`scale(${0.6+0.4*backOut(p)})`;capEl.style.opacity=p;
  const tp=cl((t-c[0])/0.22);tagEl.style.transform=`scale(${backOut(tp)}) rotate(${(1-tp)*-8}deg)`;}

// ---------- camera ----------
const keys=[[0,1.0,0.25,-0.55,4.2,1.5,0.1],[2.5,0.55,0.25,-0.5,2.8,1.05,0.0],[3.3,0.4,0.25,-0.9,4.4,1.9,0.0],[5.7,0.3,0.3,-1.25,3.0,1.55,0.05],
  [9.2,0.3,0.25,-1.05,5.4,2.8,0.0],[12.4,0.3,0.2,-1.3,5.6,3.0,0.0],[14.6,0.1,0.25,-1.3,3.3,2.5,-0.05],[18.6,0.2,0.35,-1.6,5.0,2.6,0.0],
  [22.0,0.15,0.25,-1.3,3.1,2.4,0.05],[26.1,0.4,0.35,-1.6,5.0,2.6,0.0],[29.6,0.05,0.3,-1.0,3.3,1.6,-0.1],[33.6,0.6,0.3,-1.3,5.0,2.6,0.08],
  [37.1,0.95,0.5,-1.05,3.0,1.35,0.15],[41.0,0.9,0.45,-1.0,3.6,1.7,0.1],[44.2,0.45,0.35,-1.25,5.6,2.9,0.03],[50,0.45,0.35,-1.3,6.4,3.3,0.0]];
function camAt(t){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const A=keys[i],B=keys[i+1];const u=ease(cl((t-A[0])/(B[0]-A[0])));
  const k=A.map((v,j)=>lerp(v,B[j],u));const look=V(k[1],k[2],k[3]);
  camera.position.set(look.x+Math.sin(k[6])*k[4]+Math.sin(t*0.9)*0.03,look.y+k[5]+Math.sin(t*0.7)*0.02,look.z+Math.cos(k[6])*k[4]);camera.lookAt(look);}

// events
splashEv(5.55,V(TUB.x,0.36,TUB.z),14,0.8);for(const t of [6.4,7.5,8.4])splashEv(t,V(TUB.x-0.3,0.4,TUB.z),7,0.6);
splashEv(12.42,V(W0.x,WY,W0.z),20,1.2);ringEv(12.42,W0.x,W0.z,1.4);ringEv(12.6,W0.x,W0.z,1.0);
for(const t of [13.0,13.6,14.2,14.8]){const p=sealState(t).pos;ringEv(t,p.x,p.z+0.0,0.6);}
splashEv(31.15,V(C0.x,WY,C0.z+0.3),10,0.7);splashEv(32.35,V(C0.x,WY,C0.z+0.3),10,0.7);ringEv(31.15,C0.x,C0.z+0.3);ringEv(32.35,C0.x,C0.z+0.3);
ICE.forEach(c=>{const tf=Math.sqrt(2*0.9/G);splashEv(c.t0+tf,V(c.x,WY,c.z),6,0.5);ringEv(c.t0+tf,c.x,c.z,0.7);});
splashEv(34.85,V(R0.x,WY,R0.z),10,0.8);ringEv(34.9,R0.x,R0.z);
splashEv(9.05,V(TUB.x,0.4,TUB.z),10,0.7);

window.renderAt=function(t){
  simTo(t);camAt(t);grade.uniforms.time.value=t;
  builds.forEach((b,i)=>{if(!b.base){b.base=b.g.position.clone();b.tilt=[Math.sin(i*7.1)*0.18,Math.cos(i*3.3)*0.14];}
    b.g.visible=t>=b.t0;if(!b.g.visible){bPuffs[i].forEach(m=>m.visible=false);return;}
    let after;
    if(b.h0===0){const u=(t-b.t0)/0.35;const sq=Math.exp(-u*4)*Math.sin(u*9)*0.25;const bb=Math.max(0.001,backOut(cl(u)));b.g.scale.set(bb*(1+sq*0.4),bb*(1-sq),bb*(1+sq*0.4));after=t-b.t0;}
    else{const tf=Math.sqrt(2*b.h0/G),tl=t-b.t0;let off=0,tau=tl-tf;
      if(tl<tf)off=b.h0-G*tl*tl/2;else{let v=G*tf*0.3,tt=tau;while(v>0.25){const tb=2*v/G;if(tt<tb){off=v*tt-G*tt*tt/2;break;}tt-=tb;v*=0.3;}}
      b.g.position.set(b.base.x,b.base.y+off,b.base.z);
      const imp=Math.max(0,tau),sq=tau>0?Math.exp(-imp*9)*Math.sin(imp*30)*0.16:0;b.g.scale.set(1+sq*0.5,1-sq,1+sq*0.5);
      const tw=tau<0?1:Math.exp(-imp*7)*Math.cos(imp*16);b.g.rotation.set(b.tilt[0]*tw*0.5,0,b.tilt[1]*tw*0.5);after=tau;}
    if(b.g!==floorTile)puffAt(bPuffs[i],V(b.base.x,0,b.base.z),after-0.02,b.h0<1?0.25:0.45,0.2);});
  // tub removal
  if(t>9.45){const k=cl((t-9.45)/0.25);tub.scale.setScalar(Math.max(0.001,1-k));if(k>=1)tub.visible=false;}puffAt(tubPuff,V(TUB.x,0.15,TUB.z),t-9.45,0.5,0.3);
  // bowl removal
  if(t>41.0){const k=cl((t-41.0)/0.22);bowlB.scale.setScalar(Math.max(0.001,1-k));if(k>=1)bowlB.visible=false;}puffAt(bowlPuff,KB,t-41.0,0.2,0.15);
  // water
  water.visible=t>10.85;waterSide.visible=water.visible;caustic.visible=water.visible;
  if(water.visible){const f=ease(cl((t-10.85)/1.0));const wy=lerp(0.02,WY,f);water.position.y=wy;waterSide.scale.y=wy;waterSide.position.y=wy/2;
    const dirt=ease(cl((t-14.7)/1.0))*(1-ease(cl((t-19.3)/1.5)));waterM.color.copy(cWater).lerp(cDirty,dirt);waterM.opacity=lerp(0.55,0.9,dirt);
    wnT.offset.set(t*0.03,t*0.02);causT.offset.set(Math.sin(t*0.4)*0.05+t*0.015,Math.cos(t*0.3)*0.05);caustic.material.opacity=0.28*f*(1-dirt);waterM.normalScale.set(0.5+0.3*Math.sin(t*0.7),0.5);}
  specks.forEach((m,i)=>{const a=ease(cl((t-15.0-i*0.08)/0.3))*(1-ease(cl((t-19.4-i*0.1)/0.6)));m.visible=a>0.01;m.scale.set(1.3*a,0.4*a,1*a);m.position.x+=0;m.position.y=WY+0.003+Math.sin(t*2+i)*0.003;});
  // filter bubbles
  const fOn=t>19.1;bubbles.forEach((m,i)=>{const per=0.9,ph=((t-19.1+i*per/bubbles.length)%per)/per;m.visible=fOn&&water.visible;if(!m.visible)return;
    m.position.set(FPOS.x+0.08+Math.sin(i*2.7)*0.08*ph+0.0,WY+0.02+ph*0.02,PC.z-PD/2+0.25+ph*0.5);m.scale.setScalar(0.035*(0.5+ph));m.material.opacity=1-ph;});
  if(seal.fLed)seal.fLed.material.color.set(fOn&&Math.sin(t*6)>0?'#5cff7a':'#1d6b2c');
  if(seal.cLed)seal.cLed.material.color.set(t>26.9&&Math.sin(t*5)>-0.3?'#6cc8ff':'#20506e');
  // ice
  ICE.forEach((c,i)=>{c.m.visible=t>c.t0;if(!c.m.visible)return;const tf=Math.sqrt(2*0.9/G),tl=t-c.t0;let y;
    if(tl<tf)y=WY+0.9-G*tl*tl/2;else{const a=tl-tf;y=WY-0.01-0.04*Math.exp(-a*5)*Math.sin(a*14)+Math.sin(t*2+i)*0.006;}
    const melt=1-0.35*cl((t-30)/15);c.m.position.set(c.x+Math.sin(t*0.5+i)*0.03,y,c.z+Math.cos(t*0.4+i)*0.03);c.m.rotation.set(0.2*i,t*0.3+i,0.1);c.m.scale.setScalar(melt);});
  // flying fish
  const mouthW=seal.head.localToWorld(V(0,-0.08,0.15));
  flyFish.forEach((f,i)=>{const t0=FISHT[i],u=(t-t0)/0.5;f.visible=u>0&&u<1;if(!f.visible)return;const A=V(BK.x,0.35,BK.z),B=mouthW;const p=A.clone().lerp(B,u);p.y+=Math.sin(u*Math.PI)*0.45;f.position.copy(p);f.rotation.set(-0.5+u*1.2,yawTo(A,B),u*6);
    if(u>0.9)f.scale.setScalar(Math.max(0.001,(1-u)*10));else f.scale.setScalar(1);});

  const s=poseSeal(t);
  // sun warmth for heat problem
  const heat=ease(cl((t-22.0)/0.6))*(1-ease(cl((t-27.4)/0.8)));sun.color.setRGB(1,lerp(0.93,0.78,heat),lerp(0.84,0.6,heat));sun.intensity=3.3+heat*0.8;
  drawSplash(t);drawRings(t);
  // swim-time ripples follow seal
  // sprites
  const head=seal.head.localToWorld(V(0,0.12,0));
  const sp=(o,t0,t1,pos,sc)=>{const p=cl((t-t0)/0.2);o.visible=t>t0&&t<t1;if(o.visible){o.position.copy(pos).add(V(0,p*0.06,0));setS(o,sc*backOut(p));}};
  sp(ewwS,16.2,18.6,head.clone().add(V(0.22,0.12,0)),0.2);
  stinks.forEach((m,i)=>{const on=t>15.2&&t<19.6;m.visible=on;if(!on)return;const ph=((t*0.6+i*0.25)%1);m.position.set(PC.x-0.55+i*0.38,WY+0.12+ph*0.25,PC.z-0.2+(i%2)*0.35);m.scale.set(0.09,0.18,1);m.material.opacity=Math.sin(ph*Math.PI)*0.9*cl((t-15.2)/0.4)*(1-cl((t-19.0)/0.6));});
  sp(hotS,22.5,26.6,V(PC.x+0.5,0.95,PC.z-0.1),0.28);sp(coldS,27.6,29.5,V(PC.x+0.25,0.95,PC.z-0.1),0.28);
  sweats.forEach((m,i)=>{const on=t>22.6&&t<27.4;m.visible=on;if(!on)return;const ph=((t*0.9+i*0.5)%1);const p=seal.head.localToWorld(V(i?0.13:-0.12,0.08-ph*0.08,0.02));m.position.copy(p);m.scale.setScalar(0.06);m.material.opacity=1-ph*0.6;});
  snows.forEach((m,i)=>{const on=t>27.0&&t<29.6;m.visible=on;if(!on)return;const ph=((t*0.5+i/8)%1);m.position.set(CPOS.x-0.5+((i*0.37)%1)*1.0,0.6+ph*0.5,CPOS.z+0.5+((i*0.61)%1)*0.5);m.scale.setScalar(0.06*Math.sin(ph*Math.PI));m.material.rotation=t*2+i;});
  sp(qmS,32.45,33.6,head.clone().add(V(0.12,0.08,0)),0.2);
  sp(nopeS,38.45,39.8,head.clone().add(V(-0.25,0.1,0)),0.17);
  sp(yumS,43.7,44.6,head.clone().add(V(0.25,0.1,0)),0.17);
  sp(exS,3.3,4.1,head.clone().add(V(0.0,0.06,0)),0.18);
  sparks.forEach((m,i)=>{const on=(t>36.0&&t<37.2)||(t>44.2&&t<49.8);m.visible=on;if(!on)return;const ph=((t*0.8+i/6)%1);m.position.set(RP.x-0.35+((i*0.43)%1)*0.7,ROCKY+0.25+((i*0.29)%1)*0.4,RP.z-0.2+((i*0.71)%1)*0.5);m.scale.setScalar(0.07*Math.sin(ph*Math.PI));});
  const hs0=[[12.9,V(CC.x,WY+0.4,CC.z)],[13.3,V(CC.x+0.3,WY+0.35,CC.z+0.2)],[21.3,V(F0.x,WY+0.45,F0.z)],[29.0,V(F0.x,WY+0.45,F0.z)],[44.3,V(RP.x,ROCKY+0.7,RP.z+0.1)],[44.6,V(RP.x-0.25,ROCKY+0.6,RP.z)]];
  hearts.forEach((h,i)=>{const [t0,base]=hs0[i];const hp=(t-t0)/0.5;h.visible=hp>0&&hp<2.2;if(!h.visible)return;const sc=0.12*backOut(cl(hp))*(hp>1.8?(2.2-hp)/0.4:1);h.scale.set(sc,sc,sc);h.position.set(base.x,base.y+cl(hp)*0.12,base.z);h.rotation.y=Math.sin(t*3+i)*0.3;});
  setCaption(t);
  effect.render(scene,camera);
};
document.fonts.ready.then(()=>{window.ready=true;});
