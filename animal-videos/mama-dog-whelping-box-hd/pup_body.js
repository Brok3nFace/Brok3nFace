const nanPass=new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);bool bad=!(c.r==c.r&&c.g==c.g&&c.b==c.b)||c.r>60000.0||c.g>60000.0||c.b>60000.0;gl_FragColor=bad?vec4(0.0,0.0,0.0,1.0):vec4(min(c.rgb,vec3(6.0)),c.a);}'});
composer.insertPass(nanPass,2);
// ---------- helpers ----------
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
const backOut=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);const UP=V(0,1,0);
function textSprite(txt,col,size=100){const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');
  g.font=`900 ${size}px "Inter Display",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle='#1b1410';g.strokeText(txt,64,68);g.fillStyle=col;g.fillText(txt,64,68);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,toneMapped:false}));s.visible=false;scene.add(s);return s;}
rug.visible=false;

// ---------- DOG FACTORY ----------
function furTex(kind,base,light){const w=512,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  g.fillStyle=base;g.fillRect(0,0,w,h);let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  if(kind==='body'){const gr=g.createRadialGradient(0.25*w,h/2,10,0.25*w,h/2,0.24*w);gr.addColorStop(0,light);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}
  if(kind==='head'){g.globalAlpha=0.9;g.fillStyle=light;g.fillRect(0.235*w,0.12*h,0.03*w,0.42*h);g.globalAlpha=1;}
  for(let i=0;i<2600;i++){g.fillStyle=`rgba(${rnd()>.5?255:150},${rnd()>.5?220:110},${rnd()>.5?150:60},${0.05+rnd()*0.06})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,3+rnd()*5);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const fur=(c,map)=>new THREE.MeshPhysicalMaterial({color:c,map:map||null,bumpMap:map||null,bumpScale:0.9,roughness:0.82,sheen:1,sheenRoughness:0.45,sheenColor:new THREE.Color('#ffe9c8')});
const blk=new THREE.MeshPhysicalMaterial({color:'#120d0a',roughness:0.12,clearcoat:1,clearcoatRoughness:0.05});
const pinkM=toon('#f27a8a',{roughness:0.35});
function eyeTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const gr=g.createRadialGradient(128,165,8,128,128,128);gr.addColorStop(0,'#f2c27a');gr.addColorStop(0.5,'#a8642c');gr.addColorStop(1,'#4a2a12');
  g.fillStyle=gr;g.beginPath();g.arc(128,128,126,0,7);g.fill();
  g.strokeStyle='rgba(255,220,170,.2)';g.lineWidth=4;for(let i=0;i<32;i++){const a=i/32*Math.PI*2;g.beginPath();g.moveTo(128+Math.cos(a)*50,128+Math.sin(a)*50);g.lineTo(128+Math.cos(a)*112,128+Math.sin(a)*112);g.stroke();}
  g.lineWidth=12;g.strokeStyle='#2a170a';g.beginPath();g.arc(128,128,120,0,7);g.stroke();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const irisT=eyeTex();
const decal=(r,mat,z,parent)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,40),mat);m.position.z=z;parent.add(m);return m;};
function makeDog(cfg){const P=!!cfg.pup;const root=new THREE.Group();scene.add(root);root.scale.setScalar(cfg.scale);
  const roll=new THREE.Group();root.add(roll);const body=new THREE.Group();roll.add(body);
  const base=fur('#ffffff',furTex('plain',cfg.base,cfg.light)),light=fur(cfg.light),earM=fur(cfg.ear),dark=fur(cfg.ear);
  const torso=mesh(new THREE.SphereGeometry(0.21,48,32).rotateX(Math.PI/2),fur('#ffffff',furTex('body',cfg.base,cfg.light)),0,0.29,0,body);torso.scale.set(1,0.92,P?1.18:1.5);
  let belly=null;if(!P){belly=mesh(new THREE.SphereGeometry(0.17,32,24),light,0,0.22,0.0,body);belly.scale.set(1.05,0.9,1.5);}
  const chest=mesh(new THREE.SphereGeometry(0.13,20,16),light,0,0.27,P?0.15:0.22,body);chest.scale.set(1,1.15,0.85);
  const legs=[];const lz=P?0.13:0.18;
  for(const [x,z] of [[-0.11,lz],[0.11,lz],[-0.11,-lz],[0.11,-lz]]){const lg=new THREE.Group();body.add(lg);lg.position.set(x,0.2,z);
    mesh(new THREE.CylinderGeometry(0.062,0.046,0.26,14),base,0,-0.07,0,lg);
    const ft=mesh(new THREE.SphereGeometry(0.058,12,10),light,0,-0.19,0.015,lg);ft.scale.set(1,0.6,1.3);if(P)lg.scale.set(1.1,0.55,1.1);legs.push(lg);}
  const head=new THREE.Group();body.add(head);head.position.set(0,P?0.43:0.5,P?0.22:0.27);if(P)head.scale.setScalar(1.35);
  mesh(new THREE.SphereGeometry(0.165,48,32),fur('#ffffff',furTex('head',cfg.base,cfg.light)),0,0,0,head).scale.set(1.05,0.97,0.98);
  const sn=mesh(new THREE.SphereGeometry(0.085,24,18),light,0,-0.055,P?0.12:0.135,head);sn.scale.set(1.05,0.8,P?1.0:1.3);
  const nose=mesh(new THREE.SphereGeometry(0.033,16,12),P?toon('#e89aa0',{roughness:0.4}):blk,0,-0.02,P?0.205:0.243,head,false,false);nose.scale.set(1.35,0.95,0.9);
  if(!P)for(const s of [-1,1]){const m=mesh(new THREE.TorusGeometry(0.021,0.005,6,14,Math.PI),new THREE.MeshBasicMaterial({color:'#5a3426'}),s*0.021,-0.083,0.229,head,false,false);m.rotation.set(-0.3,0,Math.PI);}
  const tongue=mesh(new THREE.SphereGeometry(0.03,14,10),pinkM,0,-0.112,0.2,head,false,false);tongue.scale.set(1,0.32,1.4);tongue.rotation.x=0.9;tongue.visible=false;
  const ears=[];
  for(const s of [-1,1]){const e=new THREE.Group();head.add(e);e.position.set(s*0.14,0.075,-0.01);
    const o=mesh(new THREE.SphereGeometry(0.075,20,14),earM,s*0.012,-0.08,0,e);o.scale.set(0.42,P?0.95:1.25,0.9);e.rotation.z=s*0.12;ears.push(e);}
  const brows=[];if(!P)for(const s of [-1,1]){const b=mesh(RB(0.05,0.013,0.012),dark,s*0.068,0.098,0.135,head,false,false);b.rotation.y=s*0.3;brows.push(b);}
  const lidMat=new THREE.MeshPhysicalMaterial({color:cfg.base,roughness:0.82,sheen:1,sheenColor:new THREE.Color('#ffe9c8'),side:THREE.DoubleSide});
  const eyes=[];
  for(const s of [-1,1]){const e=new THREE.Group();head.add(e);e.position.set(s*0.068,0.03,0.13);e.rotation.y=s*0.3;e.rotation.z=-s*0.05;
    const bs=mesh(new THREE.SphereGeometry(0.05,24,18),blk,0,0,0,e,false,false);bs.scale.set(1,1.08,0.45);
    const look=new THREE.Group();e.add(look);look.scale.set(1,1.08,1);
    decal(0.045,new THREE.MeshBasicMaterial({map:irisT}),0.0232,look);
    const pupil=decal(0.029,new THREE.MeshBasicMaterial({color:'#0d0a08'}),0.0242,look);
    const h1=decal(0.016,new THREE.MeshBasicMaterial({color:'#ffffff'}),0.0252,e);h1.position.set(-0.015,0.022,0.0252);
    const h2=decal(0.007,new THREE.MeshBasicMaterial({color:'#ffffff'}),0.0252,e);h2.position.set(0.016,-0.018,0.0252);
    const lidP=new THREE.Group();e.add(lidP);
    mesh(new THREE.SphereGeometry(0.055,28,14,0,Math.PI*2,0,Math.PI/2),lidMat,0,0,0,lidP,false,false);lidP.scale.set(1.06,1.14,0.5);
    if(P){lidP.rotation.x=1.75;look.visible=h1.visible=h2.visible=false;const ln=mesh(RB(0.06,0.006,0.01),new THREE.MeshBasicMaterial({color:'#5a3426'}),0,-0.004,0.03,e,false,false);ln.rotation.z=s*0.15;}
    eyes.push({e,look,pupil,lidP,h1,h2});}
  const tailMesh=mesh(new THREE.BufferGeometry(),base,0,0,0,body);const tailTip=mesh(new THREE.SphereGeometry(0.044,14,10),light,0,0,0,body);
  return {root,roll,body,torso,belly,legs,head,ears,eyes,brows,tongue,tailMesh,tailTip,P};}

const mama=makeDog({scale:1.15,base:'#f1cf9b',light:'#fff5e6',ear:'#d79b5c'});
const pupCols=[['#f1cf9b','#fff5e6','#d79b5c'],['#e9b97e','#fff1dc','#c98a4a'],['#f6dcb4','#fff8ee','#e0aa6c'],['#c98a4a','#f3dcc0','#9c6032']];
const pups=pupCols.map(c=>makeDog({scale:0.3,base:c[0],light:c[1],ear:c[2],pup:true}));
pups.forEach(p=>{p.root.visible=false;const tp=[];for(let i=0;i<5;i++)tp.push(V(0,0.33+i*0.012,-0.24-i*0.035));p.tailMesh.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp),10,0.04,8,false);p.tailTip.position.copy(tp[4]);});

// ---------- BUILD PIECES ----------
const builds=[];const G=18;
function build(fn,t0,pos,h0=2.2){const g=new THREE.Group();scene.add(g);if(pos)g.position.copy(pos);const inner=new THREE.Group();g.add(inner);fn(inner);g.visible=false;builds.push({g,t0,h0,inner});return g;}
const boxTex=planks('#f4ead8','#cdb89a',6,true,256,256,false);const boxM=toon('#ffffff',{map:boxTex,roughness:0.6});
const BOX=V(0.3,0,-1.3),BW=1.85,BD=1.5,WH=0.36,T=0.04,FY=0.045;
build(g=>{mesh(new THREE.BoxGeometry(BW,WH,T),boxM,0,WH/2,-BD/2+T/2,g);},3.2,BOX);
build(g=>{mesh(new THREE.BoxGeometry(T,WH,BD),boxM,-BW/2+T/2,WH/2,0,g);},3.45,BOX);
build(g=>{mesh(new THREE.BoxGeometry(T,WH,BD),boxM,BW/2-T/2,WH/2,0,g);},3.7,BOX);
build(g=>{mesh(new THREE.BoxGeometry(BW,0.16,T),boxM,0,0.08,BD/2-T/2,g);const pc=document.createElement('canvas');pc.width=256;pc.height=64;const pg=pc.getContext('2d');pg.fillStyle='#f27a8a';
  for(let i=0;i<5;i++)for(const [x,y,r] of [[0,8,8],[-9,-4,4],[-3,-9,4],[3,-9,4],[9,-4,4]]){pg.beginPath();pg.arc(28+i*50+x,36+y,r,0,7);pg.fill();}
  const pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;mesh(new THREE.PlaneGeometry(0.9,0.225),new THREE.MeshStandardMaterial({map:pt,transparent:true}),0,0.08,BD/2+0.002,g,false,false);},3.95,BOX);
builds.forEach(b=>b.wall=true);
// loose fluffy blanket (cloth)
const flC=cvs(512,512,(g,r,w,h)=>{g.fillStyle='#f6c1cf';g.fillRect(0,0,w,h);for(let k=0;k<40000;k++){g.fillStyle=`rgba(255,255,255,${r()*0.12})`;g.fillRect(r()*w,r()*h,2,2);}
  g.fillStyle='rgba(255,255,255,.7)';for(let y=40;y<h;y+=90)for(let x=40+(y%180?45:0);x<w;x+=90){for(const [dx,dy,rr] of [[0,8,11],[-12,-6,5],[-4,-13,5],[4,-13,5],[12,-6,5]]){g.beginPath();g.arc(x+dx,y+dy,rr,0,7);g.fill();}}});
flC.repeat.set(1.5,1.5);
const blG=new THREE.PlaneGeometry(1.95,1.62,56,48);blG.rotateX(-Math.PI/2);const blBase=blG.attributes.position.array.slice();
const blanket=mesh(blG,toon('#ffffff',{map:flC,roughness:1,side:THREE.DoubleSide}),BOX.x,0.045,BOX.z,scene,true,true);blanket.visible=false;
function blanketShape(t,bump){const p=blG.attributes.position;const fall=t<4.3?0:cl((t-4.3)/0.55);const air=1-fall;
  for(let i=0;i<p.count;i++){const x=blBase[i*3],z=blBase[i*3+2];
    let y=0.018*Math.sin(x*9+z*4)+0.014*Math.sin(z*13-x*3)+0.012*Math.sin(x*21+1);
    const ex=Math.max(0,Math.abs(x)-0.86),ez=Math.max(0,Math.abs(z)-0.68);const edge=Math.max(ex,ez);let cx=x,cz=z;
    if(edge>0){y+=edge*1.6+0.02*Math.sin((x+z)*30);cx=Math.sign(x)*Math.min(Math.abs(x),0.86+ex*0.25);cz=Math.sign(z)*Math.min(Math.abs(z),0.68+ez*0.25);}
    y+=air*(0.06*Math.sin(x*4+t*9)+0.05*Math.sin(z*5-t*7));
    if(bump){const d2=(x-bump.x)**2+(z-bump.z)**2;y+=bump.h*Math.exp(-d2/0.011);}
    p.setXYZ(i,cx,y+0.012,cz);}
  p.needsUpdate=true;blG.computeVertexNormals();}
// fitted pad
const padTex=cvs(512,512,(g,r,w,h)=>{g.fillStyle='#a9d8e8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;for(let i=-w;i<w*2;i+=48){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i,h);g.lineTo(i+h,0);g.stroke();}
  g.setLineDash([14,10]);g.strokeStyle='#ffffff';g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);});
const pad=mesh(RB(BW-0.085,0.025,BD-0.085),toon('#ffffff',{map:padTex,roughness:0.9}),BOX.x,0.016,BOX.z,scene,false,true);pad.visible=false;
// heat lamp over the front-left corner
const LC=V(BOX.x-0.62,0,BOX.z+0.42),LSTAND=V(BOX.x-1.12,0,BOX.z+0.92);
const lampStand=build(g=>{const mt=toon('#3a3f4a',{metalness:0.6,roughness:0.35});mesh(new THREE.CylinderGeometry(0.14,0.16,0.04,28),mt,0,0.02,0,g);
  mesh(new THREE.CylinderGeometry(0.018,0.018,1.15,12),mt,0,0.6,0,g);const d=LC.clone().sub(LSTAND).setY(0),L=d.length();
  const arm=mesh(new THREE.CylinderGeometry(0.014,0.014,L,10),mt,d.x/2,1.17,d.z/2,g);arm.quaternion.setFromUnitVectors(UP,d.clone().normalize());},13.2,LSTAND);
const LH=LC.clone().setY(1.0);
const lampHead=build(g=>{mesh(new THREE.CylinderGeometry(0.008,0.008,0.17,8),toon('#3a3f4a'),0,0.085,0,g);
  mesh(new THREE.CylinderGeometry(0.06,0.17,0.17,32,1,true),toon('#c9cdd6',{metalness:0.8,roughness:0.25,side:THREE.DoubleSide}),0,-0.06,0,g);},13.6,LH,0.9);
const bulb=mesh(new THREE.SphereGeometry(0.07,20,14),new THREE.MeshStandardMaterial({color:'#7a2a14',emissive:'#ff5a1f',emissiveIntensity:0}),0,-0.08,0,lampHead.children[0],false,false);
const coneM=new THREE.MeshBasicMaterial({color:'#ff9a4a',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const cone=mesh(new THREE.ConeGeometry(0.42,0.9,40,1,true),coneM,LC.x,0.5,LC.z,scene,false,false);
const glowFloorC=document.createElement('canvas');glowFloorC.width=glowFloorC.height=128;{const g=glowFloorC.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,170,90,1)');gr.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);}
const floorGlow=mesh(new THREE.PlaneGeometry(1.0,1.0),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glowFloorC),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),LC.x,0.075,LC.z,scene,false,false);floorGlow.rotation.x=-Math.PI/2;
const heatL=new THREE.PointLight('#ff8a3a',0,2.2,1.5);heatL.position.set(LC.x,0.85,LC.z);scene.add(heatL);
// pig rails (back, left, right)
const railM=toon('#ffffff',{roughness:0.35});
function rail(g,len,along){const r=mesh(new THREE.CylinderGeometry(0.024,0.024,len,16),railM,0,0,0,g);if(along==='x')r.rotation.z=Math.PI/2;else r.rotation.x=Math.PI/2;
  for(const k of [-0.42,0,0.42]){const b=mesh(RB(0.03,0.03,0.13),toon('#d8dde4'),along==='x'?k*len:0,0,along==='x'?0:k*len,g);if(along!=='x')b.rotation.y=Math.PI/2;}}
const RY=0.245,RO=0.12;
build(g=>{rail(g,BW-0.12,'x');g.children[1].position.z=-0.06;g.children[2].position.z=-0.06;g.children[3].position.z=-0.06;},21.0,V(BOX.x,RY,BOX.z-BD/2+T+RO));
build(g=>{rail(g,BD-0.12,'z');[1,2,3].forEach(i=>g.children[i].position.x=-0.06);},21.3,V(BOX.x-BW/2+T+RO,RY,BOX.z));
build(g=>{rail(g,BD-0.12,'z');[1,2,3].forEach(i=>g.children[i].position.x=0.06);},21.6,V(BOX.x+BW/2-T-RO,RY,BOX.z));
// deep bowl (problem 4) and wall bowl (fix 4)
const DB=V(BOX.x-0.02,FY,BOX.z+0.38);
const deepBowl=build(g=>{mesh(new THREE.CylinderGeometry(0.13,0.11,0.17,32,1,true),toon('#c3c7d1',{metalness:0.7,roughness:0.25,side:THREE.DoubleSide}),0,0.085,0,g);
  mesh(new THREE.CylinderGeometry(0.11,0.11,0.01,32),toon('#c3c7d1',{metalness:0.7}),0,0.005,0,g);
  mesh(new THREE.TorusGeometry(0.13,0.012,8,32),toon('#dfe3ea',{metalness:0.7,roughness:0.2}),0,0.17,0,g).rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(0.125,0.125,0.01,32),toon('#6cc3f0',{emissive:'#3aa0d8',emissiveIntensity:.25,roughness:0.05}),0,0.145,0,g);},32.2,DB,0.9);
const R1=V(BOX.x+0.47,FY,BOX.z-0.1);
const WB=V(BOX.x+BW/2-0.06,0.43,R1.z);
const wallBowl=build(g=>{mesh(RB(0.05,0.12,0.12),toon('#e0453a'),0.06,-0.04,0,g);
  mesh(new THREE.CylinderGeometry(0.11,0.08,0.08,28),toon('#e0453a',{roughness:0.35}),-0.03,0.0,0,g);
  mesh(new THREE.CylinderGeometry(0.095,0.095,0.01,28),toon('#6cc3f0',{emissive:'#3aa0d8',emissiveIntensity:.25,roughness:0.05}),-0.03,0.035,0,g);},36.4,WB,0);
// fairy lights on the back wall
const lightPts=[V(-0.6,0.95,-2.2),V(-0.2,0.78,-2.2),V(0.3,0.92,-2.2),V(0.8,0.78,-2.2),V(1.2,0.95,-2.2)];
const lCurve=new THREE.CatmullRomCurve3(lightPts);
const fairy=new THREE.Group();scene.add(fairy);fairy.visible=false;
mesh(new THREE.TubeGeometry(lCurve,60,0.006,5,false),toon('#3d5a3a'),0,0,0,fairy,false,false);
const bulbs=[];const glowC=document.createElement('canvas');glowC.width=glowC.height=64;{const g=glowC.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,230,160,1)');gr.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);}
const glowT=new THREE.CanvasTexture(glowC);
for(let i=0;i<14;i++){const p=lCurve.getPoint(i/13);const col=['#ffd86b','#ff8fa3','#8fe3ff','#b6ff8f'][i%4];
  const b=mesh(new THREE.SphereGeometry(0.022,10,8),new THREE.MeshBasicMaterial({color:col}),p.x,p.y,p.z,fairy,false,false);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));gl.position.copy(p);gl.scale.setScalar(0.22);fairy.add(gl);bulbs.push({b,gl});}
const warm=new THREE.PointLight('#ffb766',0,4,1.5);warm.position.set(0.5,1.4,-1.0);scene.add(warm);

// puffs
const dustT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,248,235,.9)');gr.addColorStop(0.6,'rgba(245,232,210,.4)');gr.addColorStop(1,'rgba(240,225,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function puffSet(n=9){const arr=[];for(let i=0;i<n;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dustT,transparent:true,depthWrite:false}));scene.add(m);m.visible=false;arr.push(m);}return arr;}
const puffs=builds.map(()=>puffSet());
function puffAt(arr,c,after,R=0.3,sc=0.2){arr.forEach((m,k)=>{if(after<0||after>0.6){m.visible=false;return;}m.visible=true;const q=after/0.6,ang=k/arr.length*Math.PI*2;
  m.position.set(c.x+Math.cos(ang)*(R*0.3+q*R),c.y+0.03+q*0.1,c.z+Math.sin(ang)*(R*0.25+q*R*0.8));m.scale.setScalar((0.6+q*1.6)*sc);m.material.opacity=(1-q)*0.85;});}
const ipuffs=pups.map(()=>puffSet(6)),birthPuffs=pups.map(()=>puffSet(8)),blPuff=puffSet(10),dbPuff=puffSet(8);

// sprites
const brr2=textSprite('brrr','#8fd3ff',50),brr=textSprite('brrr','#8fd3ff',50),ex1=textSprite('!','#ff4b4b'),ex2=textSprite('!','#ff4b4b'),qm=textSprite('?','#ffffff'),zs=[0,1,2].map(()=>textSprite('z','#ffffff'));
const hs=new THREE.Shape();hs.moveTo(0,-0.25);hs.bezierCurveTo(-0.5,0.1,-0.25,0.45,0,0.2);hs.bezierCurveTo(0.25,0.45,0.5,0.1,0,-0.25);
const heartGeo=new THREE.ExtrudeGeometry(hs,{depth:0.08,bevelEnabled:true,bevelSize:0.03,bevelThickness:0.03,bevelSegments:3});
const hearts=[0,1,2,3,4].map(()=>{const h=mesh(heartGeo,toon('#ff5a6e'),0,0,0,scene,false,false);h.visible=false;return h;});

// ---------- MAMA ACTIONS ----------
const D=()=>({air:false,stride:0.36,stance:0.62,pos:V(0,0,0),yaw:0,walk:0,squash:0,stretch:0,pitch:0,sit:0,lie:0,side:0,headX:0,headY:0,headZ:0,earBack:0,eyes:1,poof:0,wag:0.3,pant:0,sad:0,drink:0});
const yawTo=(A,B)=>Math.atan2(B.x-A.x,B.z-A.z);
const acts=[];
function walk(t0,t1,A,B,extra){acts.push({t0,t1,f:(u,t)=>{const s=D();const ac=0.18,vm=1/(1-ac),k=u<ac?vm*u*u/(2*ac):(u>1-ac?1-vm*(1-u)*(1-u)/(2*ac):vm*(u-ac/2));s.pos=A.clone().lerp(B,cl(k));s.walk=0.0001+A.distanceTo(s.pos)/s.stride*Math.PI*2;s.yaw=yawTo(A,B);extra&&extra(s,u,t);return s;}});}
function jump(t0,t1,A,B,yaw,extra){acts.push({t0,t1,f:(u,t)=>{const s=D();const T=t1-t0,lt=u*T;s.yaw=yaw??yawTo(A,B);
  const c=Math.min(0.15,T*0.3),l=Math.min(0.1,T*0.2),fl=T-c-l;const dy=B.y-A.y,vy0=(dy+G*fl*fl/2)/fl;
  if(lt<c){s.pos=A.clone();const k=lt/c;s.squash=-0.2*Math.sin(k*Math.PI/2);s.pitch=0.1*k;}
  else if(lt<c+fl){const tau=lt-c,v=tau/fl;s.air=true;s.pos=A.clone().lerp(B,v);s.pos.y=A.y+vy0*tau-G*tau*tau/2;
    const vy=vy0-G*tau,vh=Math.hypot(B.x-A.x,B.z-A.z)/fl;s.pitch=cl(-Math.atan2(vy,Math.max(vh,0.8))*0.7,-0.9,0.9);s.stretch=cl(Math.hypot(vy,vh)/5,0,1)*(v<0.85?1:(1-v)/0.15);}
  else{s.pos=B.clone();}
  extra&&extra(s,u,t);return s;}});}
function hold(t0,t1,P,yaw,extra){acts.push({t0,t1,f:(u,t)=>{const s=D();s.pos=P.clone();s.yaw=yaw;extra&&extra(s,u,t);return s;}});}
const START=V(2.1,0,-0.2),A0=V(1.55,0,-0.45),A1=V(0.3,0,-0.12),M0=V(0.3,FY,-1.35);
const R0=V(BOX.x+0.55,FY,BOX.z-0.1);
walk(0,2.6,START,A0,(s,u,t)=>{s.wag=0.5;});
hold(2.6,5.6,A0,-0.35,(s,u,t)=>{s.sit=ease(cl((t-2.6)/0.4));s.headY=-0.75*ease(cl((t-2.8)/0.4));s.headX=0.15;s.wag=0.4;s.pant=1;if(t>5.3)s.sit=1-ease(cl((t-5.3)/0.3));});
walk(5.6,6.35,A0,A1);
jump(6.35,6.85,A1,M0,Math.PI);
hold(6.85,16.2,M0,Math.PI,(s,u,t)=>{const k=ease(cl((t-6.9)/0.45));s.yaw=lerp(Math.PI,Math.PI/2,k);s.side=ease(cl((t-7.0)/0.5));s.headX=-0.1;s.wag=t>7.6?0.5:0;
  if(t>9.2&&t<13.2){s.sad=1;s.headX=-0.25;s.headY=Math.sin(t*1.5)*0.2;}if(t>15.8)s.side=1-ease(cl((t-15.8)/0.4));});
walk(16.2,16.9,M0,R0,(s)=>{s.wag=0.3;});
hold(16.9,18.7,R0,0,(s,u,t)=>{const k=ease(cl((t-16.9)/0.25));s.yaw=lerp(yawTo(M0,R0),0,k);const d=t<18.3?0.75*ease(cl((t-17.3)/0.9)):0.75*(1-ease(cl((t-18.3)/0.25)));s.side=d;s.pos.x=R0.x+0.06*d;
  if(t>18.3){s.poof=1;s.earBack=1;const tau=t-18.32;if(tau>0&&tau<0.3){s.pos.y+=G*0.3/2*tau-G*tau*tau/2;s.air=true;}}});
hold(18.7,22.3,R0,0,(s,u,t)=>{s.headX=0.45;s.headY=0.55;s.sad=1;s.earBack=1-cl((t-19.5)/0.8);s.wag=t>21.8?0.4:0;s.headY=lerp(0.55,0.0,ease(cl((t-21.0)/0.6)));s.headX=lerp(0.45,0.0,ease(cl((t-21.0)/0.6)));});
hold(22.3,36.6,R0,0,(s,u,t)=>{const k=ease(cl((t-22.3)/0.9));s.side=k;s.pos.x=lerp(R0.x,R1.x,k);s.headX=-0.1;s.wag=0.4;
  if(t>25.5&&t<29.3){s.headX=-0.3;s.sad=1;s.headY=Math.sin(t*1.4)*0.25;}
  if(t>34.6&&t<36.1){s.sad=1;s.headX=-0.35;}
  if(t>36.15)s.side=1-ease(cl((t-36.15)/0.4));});
hold(36.6,39.0,R1,Math.PI/2,(s,u,t)=>{s.yaw=lerp(0,Math.PI/2,ease(cl((t-36.6)/0.4)));s.sit=ease(cl((t-36.7)/0.4));const dr=t>37.3&&t<38.5;s.headX=dr?0.15+Math.sin(t*12)*0.06:-0.15;s.tongue=dr;s.wag=0.6;
  if(t>38.6){s.sit=1-ease(cl((t-38.6)/0.3));}});
hold(39.0,45,R1,0,(s,u,t)=>{s.yaw=lerp(Math.PI/2,0,ease(cl((t-39.0)/0.4)));s.side=ease(cl((t-39.2)/0.7));s.headX=-0.05;s.wag=t<42?0.5:0;s.eyes=1-cl((t-42.6)/0.6)*0.92;});
function catState(t){let a=acts.find(a=>t>=a.t0&&t<a.t1);if(!a){a=acts.filter(a=>a.t1<=t).pop()||acts[0];return a.f(1,a.t1);}return a.f((t-a.t0)/(a.t1-a.t0),t);}
const pv=V(0,0.04,-0.2),AX=V(1,0,0);

// ---------- PUPS ----------
const born=[7.7,8.05,8.4,8.75];
const B0=[V(0.06,FY,-1.02),V(0.24,FY,-0.99),V(0.42,FY,-1.0),V(0.6,FY,-1.03)];
const LCP=[V(LC.x+0.06,FY,LC.z-0.1),V(LC.x-0.1,FY,LC.z+0.02),V(LC.x+0.1,FY,LC.z+0.08),V(LC.x-0.06,FY,LC.z-0.12)];
const WALLP=V(BOX.x+BW/2-T-0.1,FY,BOX.z-0.12),RAILP=V(BOX.x+BW/2-T-0.06,FY,BOX.z-0.15);
const NURSE=[V(R1.x-0.3,FY,R1.z-0.22),V(R1.x-0.31,FY,R1.z+0.0),V(R1.x-0.3,FY,R1.z+0.2)];
// moves: [t0,t1,to]
const moves=[
  [[15.9,16.9,WALLP],[22.0,22.6,RAILP]],
  [[14.4,15.8,LCP[1]],[24.4,25.1,V(BOX.x-0.32,FY,BOX.z+0.05)],[25.1,28.6,V(BOX.x-0.1,FY,BOX.z-0.35)],[30.6,31.9,LCP[1]],[39.4,41.6,NURSE[0]]],
  [[14.6,16.0,LCP[2]],[32.8,34.2,V(DB.x-0.2,FY,DB.z+0.02)],[36.3,37.6,LCP[2]],[39.6,41.8,NURSE[1]]],
  [[14.5,15.9,LCP[3]],[39.5,41.7,NURSE[2]]]];
const restYaw=[Math.PI,Math.PI,Math.PI,Math.PI];
const OUTP=[V(BOX.x+1.06,0,BOX.z+0.05),V(BOX.x-1.03,0,BOX.z+0.7),V(BOX.x+0.22,0,BOX.z+1.2),V(BOX.x+1.08,0,BOX.z+0.9)];
let TN=0;
function introPup(i){const t=TN,c0=9.3+i*0.18,c1=11.6+i*0.12,h0=13.75+i*0.22,h1=h0+0.6;const A=B0[i],O=OUTP[i];
  const yOn=p=>{const ex=Math.max(0,Math.abs(p.x-BOX.x)-0.95),ez=Math.max(0,Math.abs(p.z-BOX.z)-0.79);return FY*(1-cl(Math.max(ex,ez)/0.08));};
  if(t<c0)return {p:A.clone(),yaw:[Math.PI,0.4,Math.PI,-0.4][i],moving:false};
  if(t<c1){const u=(t-c0)/(c1-c0),k=u*u*(3-2*u);const p=A.clone().lerp(O,k);p.y=yOn(p);return {p,yaw:yawTo(A,O),moving:true};}
  if(t<h0){const p=O.clone();p.y=0;return {p,yaw:yawTo(A,O)+Math.sin(t*2+i)*0.3,moving:false,cold:true};}
  if(t<h1){const u=(t-h0)/(h1-h0);const p=O.clone().lerp(A,u);p.y=lerp(0,FY,u)+0.5*4*u*(1-u);return {p,yaw:yawTo(O,A),moving:false,hop:u};}
  return {p:A.clone(),yaw:[Math.PI,0.4,Math.PI,-0.4][i],moving:false};}
function pupState(i,t){if(TN>=9.0&&TN<15.5)return introPup(i);let p=B0[i].clone(),yaw=[Math.PI,0.4,Math.PI,-0.4][i],moving=false,from=B0[i];
  for(const [t0,t1,to] of moves[i]){if(t<t0)break;const A=from;if(t<t1){const u=cl((t-t0)/(t1-t0));const k=u*u*(3-2*u);
      if(i===1&&t0===25.1){const q=k;p=A.clone().lerp(to,q);p.x+=Math.sin(q*Math.PI*2)*0.12;}else p=A.clone().lerp(to,k);
      yaw=yawTo(A,to);moving=true;return {p,yaw,moving};}
    p=to.clone();yaw=yawTo(A,to);from=to;}
  if(i===0&&t>16.9&&t<22.0)yaw=Math.PI/2+0.4;if(i===0&&t>22.6)yaw=Math.PI;
  if(t>41.6&&i>0)yaw=Math.PI/2;
  return {p,yaw,moving};}

// ---------- captions ----------
const capEl=document.getElementById('cap'),tagEl=document.getElementById('tag');
const caps=[
  [0.2,2.6,'','Mama is about to<br>have <span class="y">puppies!</span>'],
  [2.6,5.6,'','most people just use<br>a <span class="y">blanket</span>...'],
  [5.6,9.0,'','surprise...<br><span class="y">4 puppies!</span>'],
  [9.0,12.5,'p','but newborns crawl<br>away and get <span class="r">cold!</span>'],
  [12.5,15.5,'f','add <span class="y">walls</span>:<br>a whelping box'],
  [15.5,19.5,'p','still not <span class="r">warm</span><br>enough for newborns'],
  [19.5,22.5,'f','a heat lamp over<br><span class="y">ONE corner</span>'],
  [22.5,27.5,'p','mama lies down... and<br>almost <span class="r">squishes</span> him!'],
  [27.5,30.8,'f','<span class="y">pig rails!</span><br>he slides underneath'],
  [30.8,35.8,'p','loose blankets...<br>he\'s <span class="r">stuck</span> under it!'],
  [35.8,38.7,'f','a <span class="y">fitted pad</span><br>tight to the walls'],
  [38.7,42.5,'p','a deep bowl...<br>puppies can <span class="r">drown!</span>'],
  [42.5,45.5,'f','water up <span class="y">high</span><br>for mama only'],
  [45.5,51.5,'','the <span class="y">SAFEST</span><br>puppy nursery'],
];
function setCaption(t){const c=caps.find(c=>t>=c[0]&&t<c[1]);if(!c){capEl.innerHTML='';tagEl.innerHTML='';return;}
  const p=cl((t-c[0])/0.18);if(capEl.dataset.k!==String(c[0])){capEl.innerHTML=c[3];capEl.dataset.k=c[0];tagEl.innerHTML=c[2]==='p'?'<b class="p">PROBLEM</b>':c[2]==='f'?'<b class="f">FIX</b>':'';}
  capEl.style.transform=`scale(${0.6+0.4*backOut(p)})`;capEl.style.opacity=p;
  const tp=cl((t-c[0])/0.22);tagEl.style.transform=`scale(${backOut(tp)}) rotate(${(1-tp)*-8}deg)`;}

// ---------- camera ----------
const keys=[[0,1.0,0.4,-0.9,6.2,1.6,-0.05],[2.6,0.6,0.25,-1.15,6.0,2.6,0.0],[5.8,0.4,0.2,-1.15,5.6,2.7,0.0],[7.4,0.33,0.12,-1.05,3.3,1.8,0.04],[9.6,0.3,0.1,-1.0,3.1,1.7,0.0],
  [12.8,0.0,0.35,-1.0,4.8,2.4,-0.12],[15.4,-0.15,0.12,-0.95,3.2,1.9,-0.12],[16.7,0.75,0.15,-1.25,3.6,2.1,0.18],[18.5,0.85,0.15,-1.3,3.2,1.9,0.22],
  [21.0,0.45,0.25,-1.3,5.2,2.6,0.05],[22.9,0.95,0.12,-1.35,2.7,1.3,0.45],[24.3,0.05,0.12,-1.25,3.4,2.2,-0.06],[29.3,0.25,0.12,-1.3,4.6,2.8,0.0],
  [32.4,0.15,0.12,-0.95,3.1,1.8,-0.06],[35.8,0.75,0.3,-1.25,4.6,2.3,0.14],[39.0,0.5,0.15,-1.35,3.8,2.3,0.05],[45,0.45,0.2,-1.35,4.6,2.5,0.08]];
function keyAt(t){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const A=keys[i],B=keys[i+1];const u=ease(cl((t-A[0])/(B[0]-A[0])));return A.map((v,j)=>lerp(v,B[j],u));}
const k9=keyAt(9.0);const ikeys=[[9.0,...k9.slice(1)],[10.3,0.32,0.05,-0.85,6.6,3.4,0.0],[12.6,0.32,0.1,-1.05,6.4,3.2,0.0],[14.6,0.33,0.1,-1.05,4.2,2.4,0.02],[15.5,...k9.slice(1)]];
function camIntro(t){let i=0;while(i<ikeys.length-2&&t>ikeys[i+1][0])i++;const A=ikeys[i],B=ikeys[i+1];const u=ease(cl((t-A[0])/(B[0]-A[0])));const k=A.map((v,j)=>lerp(v,B[j],u));const look=V(k[1],k[2],k[3]);
  camera.position.set(look.x+Math.sin(k[6])*k[4]+Math.sin(t*0.9)*0.03,look.y+k[5]+Math.sin(t*0.7)*0.02,look.z+Math.cos(k[6])*k[4]);camera.lookAt(look);}
function camAt(t){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const A=keys[i],B=keys[i+1];const u=ease(cl((t-A[0])/(B[0]-A[0])));
  const k=A.map((v,j)=>lerp(v,B[j],u));const look=V(k[1],k[2],k[3]);
  camera.position.set(look.x+Math.sin(k[6])*k[4]+Math.sin(t*0.9)*0.03,look.y+k[5]+Math.sin(t*0.7)*0.02,look.z+Math.cos(k[6])*k[4]);camera.lookAt(look);}

const hemiDay=new THREE.Color('#fff6e6'),hemiNight=new THREE.Color('#8a86b8'),sunDay=new THREE.Color('#fff1d6'),sunNight=new THREE.Color('#ff9d5c');
const glassDay=new THREE.Color('#ffffff'),glassNight=new THREE.Color('#2b3a6b');

const sim={t:-1};
function simReset(){Object.assign(sim,{t:0,prev:null,vel:V(0,0,0),sq:0,sqv:0,ear:0,earv:0,ts:[0,0,0],tsv:[0,0,0],tb:[0,0,0],tbv:[0,0,0],air:false,lastVy:0,yaw:null,yawv:0});}
function simStep(t,dt){const s=catState(t);const p=s.pos.clone();if(!sim.prev){sim.prev=p.clone();sim.yaw=s.yaw;}
  const v=p.clone().sub(sim.prev).divideScalar(dt);const a=v.clone().sub(sim.vel).divideScalar(dt);if(a.length()>120)a.setLength(120);sim.prev=p;sim.vel=v;
  if(sim.air&&!s.air){const imp=Math.min(7,Math.abs(sim.lastVy));sim.sqv-=imp*0.9;sim.earv+=imp*2.2;}
  sim.air=s.air;if(s.air)sim.lastVy=v.y;
  sim.sqv+=(-170*sim.sq-15*sim.sqv)*dt;sim.sq+=sim.sqv*dt;
  let dy=s.yaw-sim.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;const ww=14;sim.yawv+=(ww*ww*dy-2*ww*sim.yawv)*dt;sim.yaw+=sim.yawv*dt;
  const th=-sim.yaw,ax=a.x*Math.cos(th)+a.z*Math.sin(th),az=-a.x*Math.sin(th)+a.z*Math.cos(th);
  sim.earv+=(-90*sim.ear-6*sim.earv-a.y*0.35-az*0.15)*dt;sim.ear+=sim.earv*dt;sim.ear=cl(sim.ear,-0.7,0.9);
  for(let i=0;i<3;i++){const k=[80,60,45][i],c=[6,5,4.2][i];
    const tS=i===0?cl(-ax*0.02-sim.yawv*0.05,-1,1):sim.ts[i-1],tB=i===0?cl(-a.y*0.012+az*0.008,-1,1):sim.tb[i-1];
    sim.tsv[i]+=(k*(tS-sim.ts[i])-c*sim.tsv[i])*dt;sim.ts[i]+=sim.tsv[i]*dt;sim.tbv[i]+=(k*(tB-sim.tb[i])-c*sim.tbv[i])*dt;sim.tb[i]+=sim.tbv[i]*dt;}}
function simTo(t){if(sim.t<0||t<sim.t-1e-6)simReset();const dt=1/240;while(sim.t+dt<=t+1e-9){sim.t+=dt;simStep(sim.t,dt);}}
function gait(ph,stance){const p=((ph/(2*Math.PI))%1+1)%1;if(p<stance)return [lerp(-1,1,p/stance),0];const q=(p-stance)/(1-stance);return [lerp(1,-1,(1-Math.cos(q*Math.PI))/2),Math.sin(q*Math.PI)];}

function poseMama(t){const m=mama,s=catState(t);
  m.root.position.copy(s.pos);m.root.rotation.y=sim.yaw;const SQ=s.squash+sim.sq;
  const breath=Math.sin(t*(s.pant?8:3))*(s.pant?0.014:0.01);
  const pitchTot=s.pitch-s.sit*0.5;
  const r=pv.clone().applyAxisAngle(AX,pitchTot);const off=pv.clone().sub(r);
  m.body.position.set(0,off.y*(s.sit>0?1:0)+(s.walk?Math.abs(Math.sin(s.walk*2))*0.016:0)+Math.min(0,SQ)*0.12,off.z*(s.sit>0?1:0));
  m.body.rotation.x=pitchTot;m.body.scale.set(1-SQ*0.35,1+SQ+breath,1+s.stretch*0.16-SQ*0.25);
  const ph=-1.35*s.side;m.roll.rotation.z=ph;m.roll.position.set(0.29*Math.sin(ph),lerp(0.29,0.205,s.side)-0.29*Math.cos(ph),0);
  const preg=1-ease(cl((t-7.6)/1.2));m.belly.scale.set(1.05+preg*0.25,0.9+preg*0.35,1.5);m.belly.position.y=0.22-preg*0.04;
  const AMP=Math.asin(cl(s.stance*s.stride/0.38,0,0.95));
  m.legs.forEach((l,i)=>{const p2=[0.25,0.75,0,0.5][i]*Math.PI*2;const gt=s.walk?gait(s.walk+p2,s.stance):[0,0];let rx=gt[0]*AMP+s.stretch*(i<2?-0.9:0.9)+(SQ<0?-SQ*(i<2?0.6:-0.6):0);
    if(i>=2)rx+=s.sit*1.0;if(i<2)rx+=s.sit*0.5;rx+=s.side*(i<2?-0.35:0.35);l.rotation.x=rx;l.scale.y=(1-gt[1]*0.22)*(1+Math.min(0,SQ)*0.6);});
  m.head.rotation.set(s.headX+s.sit*0.5-s.side*0.1,s.headY+s.side*0.15,s.headZ+s.side*0.9);
  m.head.position.set(0,0.5,0.27);
  m.ears.forEach((e,i)=>{const sg=i?1:-1;const flap=(s.walk?Math.abs(Math.sin(s.walk))*0.12:0)+Math.max(0,sim.ear)*0.9;e.rotation.z=sg*(0.12+s.earBack*0.15+flap);e.rotation.x=s.earBack*0.55-Math.min(0,sim.ear)*0.4;});
  m.brows.forEach((b,i)=>{const sg=i?1:-1;b.rotation.z=-sg*0.4*s.sad+sg*0.15*s.poof;b.position.y=0.098+s.poof*0.012;});
  m.tongue.visible=s.pant>0||!!s.tongue;
  if(s.walk){m.body.rotation.z=Math.sin(s.walk)*0.05;m.head.rotation.z+=-Math.sin(s.walk)*0.06;}else m.body.rotation.z=0;
  let blink=0;[1.3,4.4,8.9,11.6,14.2,17.0,20.1,23.6,27.2,31.0,34.0,38.0,40.5].forEach(b=>{blink=Math.max(blink,1-Math.abs(t-b)/0.09);});
  const close=Math.max(blink,1-s.eyes,s.sad*0.28,s.earBack*0.2);
  const sac=Math.floor(t*1.3),gx=Math.sin(sac*12.9898)*0.006,gy=Math.cos(sac*78.233)*0.004;
  m.eyes.forEach(o=>{o.lidP.rotation.x=lerp(-1.3,1.75,cl(close));const op=close<0.86;o.look.visible=op;o.h1.visible=op;o.h2.visible=op;o.look.position.set(gx,gy,0);o.pupil.scale.setScalar(lerp(0.78,1.12,Math.max(s.poof,s.sad*0.9)));});
  const tp=[];let cx=0,cy=0.36,cz=-0.29;const wagA=Math.sin(t*12)*0.7*s.wag;
  for(let i=0;i<8;i++){const u=i/7,sg=Math.min(2,Math.floor(u*3));let pitch=lerp(0.35+u*0.35,-1.0,s.poof)+sim.tb[sg]*(0.5+u);pitch=lerp(pitch,-0.2,s.side*0.6+s.sit*0.6);
    const yawA=wagA*(0.4+u*0.8)+sim.ts[sg]*(0.6+u*1.2);if(i>0){cx+=Math.sin(yawA)*Math.cos(pitch)*0.05;cy+=Math.sin(pitch)*0.05;cz+=-Math.cos(yawA)*Math.cos(pitch)*0.05;}tp.push(V(cx,cy,cz));}
  m.tailMesh.geometry.dispose();m.tailMesh.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp),20,0.042,12,false);m.tailTip.position.copy(tp[7]);
  return s;}

function posePup(i,t){const p=pups[i];const st=pupState(i,t);const vis=t>=born[i];p.root.visible=vis;if(!vis)return st;
  const bs=backOut(cl((t-born[i])/0.4));p.root.scale.setScalar(0.3*Math.max(0.001,bs));
  p.root.position.copy(st.p);p.root.rotation.y=st.yaw;
  const ph=t*13+i*1.7,mv=st.moving?1:0;
  const shiv=(TN>=9.0&&TN<15.5)?(st.cold?1:0):((t>9.0&&t<(i===0?16.0:14.5+i*0.1))?1:0);
  p.body.position.set(Math.sin(t*75+i)*0.012*shiv,-0.09+Math.abs(Math.sin(ph))*0.012*mv,0);
  p.body.rotation.set(0,Math.sin(ph)*0.18*mv,Math.sin(ph)*0.12*mv);
  p.legs.forEach((l,k)=>{l.rotation.x=mv?Math.sin(ph+[0,Math.PI,Math.PI,0][k])*0.8:(k<2?-0.5:0.4);l.rotation.z=(k%2?-1:1)*0.35;});
  const nurse=t>41.6&&i>0;
  p.head.rotation.set(0.15+(mv?Math.sin(ph*2)*0.08:0)+(nurse?Math.sin(t*9+i)*0.1:0)+Math.sin(t*1.3+i)*0.05,(mv?0:Math.sin(t*0.8+i*2)*0.25),Math.sin(t*1.1+i)*0.08);
  p.body.scale.set(1,1+Math.sin(t*5+i)*0.03,1);
  return st;}

window.renderAt=function(tn){TN=tn;const t=tn<9?tn:(tn<15.5?9.0:tn-6.5);
  simTo(t);if(tn>=9&&tn<15.5)camIntro(tn);else camAt(t);
  const dk=ease(cl((t-39.2)/1.4));
  hemi.intensity=lerp(0.4,0.2,dk);hemi.color.copy(hemiDay).lerp(hemiNight,dk);
  sun.intensity=lerp(3.3,0.8,dk);rim.intensity=lerp(1.1,0.35,dk);scene.environmentIntensity=lerp(0.35,0.14,dk);sun.color.copy(sunDay).lerp(sunNight,dk);
  glass.material.color.copy(glassDay).lerp(glassNight,dk);glass.material.emissiveIntensity=lerp(0.85,0.12,dk);
  const tReal=t;builds.forEach((b,i)=>{const t=b.wall?(TN<15.5?TN-9.4:tReal):tReal;if(!b.base){b.base=b.g.position.clone();b.tilt=[Math.sin(i*7.1)*0.18,Math.cos(i*3.3)*0.14];}
    b.g.visible=t>=b.t0;if(!b.g.visible){puffs[i].forEach(m=>m.visible=false);return;}
    let after;
    if(b.h0===0){const u=(t-b.t0)/0.35;const sq=Math.exp(-u*4)*Math.sin(u*9)*0.25;const bb=Math.max(0.001,backOut(cl(u)));b.g.scale.set(bb*(1+sq*0.4),bb*(1-sq),bb*(1+sq*0.4));after=t-b.t0;}
    else{const tf=Math.sqrt(2*b.h0/G),tl=t-b.t0;let off=0,tau=tl-tf;
      if(tl<tf)off=b.h0-G*tl*tl/2;else{let v=G*tf*0.3,tt=tau;while(v>0.25){const tb=2*v/G;if(tt<tb){off=v*tt-G*tt*tt/2;break;}tt-=tb;v*=0.3;}}
      b.g.position.set(b.base.x,b.base.y+off,b.base.z);
      const imp=Math.max(0,tau),sq=tau>0?Math.exp(-imp*9)*Math.sin(imp*30)*0.16:0;b.g.scale.set(1+sq*0.5,1-sq,1+sq*0.5);
      const tw=tau<0?1:Math.exp(-imp*7)*Math.cos(imp*16);b.g.rotation.set(b.tilt[0]*tw*0.5,0,b.tilt[1]*tw*0.5);after=tau;}
    puffAt(puffs[i],V(b.base.x,Math.max(0,b.base.y-0.2),b.base.z),after-0.02,b.g===lampHead||b.h0<1?0.25:0.45,0.2);});
  // deep bowl removal
  if(t>36.0){const k=cl((t-36.0)/0.25);deepBowl.scale.setScalar(Math.max(0.001,1-k));}puffAt(dbPuff,DB,t-36.0,0.3,0.18);
  // blanket
  blanket.visible=t>=4.3&&t<29.6;
  if(blanket.visible){let bump=null;if(t>25.0&&t<30.0){const st=pupState(1,Math.min(t,29.4));bump={x:st.p.x-BOX.x,z:st.p.z-BOX.z,h:0.085*cl((t-25.0)/0.25)};}
    blanketShape(t,bump);const fall=t<4.3?0:cl((t-4.3)/0.55);blanket.position.y=0.035+(1-fall*fall)*0.9;
    if(t>29.3){const k=cl((t-29.3)/0.3);blanket.scale.set(1-k*0.9,1+k*2,1-k*0.9);blanket.position.y+=k*0.4;}else blanket.scale.set(1,1,1);}
  puffAt(blPuff,V(BOX.x,0.1,BOX.z),t-29.4,0.7,0.3);
  pad.visible=t>29.45;if(pad.visible){const k=backOut(cl((t-29.45)/0.4));pad.scale.set(Math.max(0.01,k),1,Math.max(0.01,k));}
  // lamp
  const on=ease(cl((t-14.2)/0.3))*(1+0.04*Math.sin(t*20));
  bulb.material.emissiveIntensity=on*2;coneM.opacity=on*0.022;floorGlow.material.opacity=on*0.55;heatL.intensity=on*(2.2+dk*1.5);
  // fairy
  fairy.visible=t>39.6;
  bulbs.forEach((b,i)=>{if(!b.hdr){b.b.material.color.multiplyScalar(6);b.gl.material.toneMapped=false;b.hdr=1;}const o=cl((t-39.6-i*0.06)/0.15);b.b.scale.setScalar(Math.max(0.001,backOut(o)));b.gl.material.opacity=o*(0.75+0.25*Math.sin(t*4+i*1.3))*dk;});
  warm.intensity=dk*2.4;shade.material.emissiveIntensity=dk*1.6;lampL.intensity=dk*2.2;grade.uniforms.time.value=t;

  const s=poseMama(t);
  const ps=pups.map((p,i)=>posePup(i,t));
  // pup0 squish + under-rail
  {const p=pups[0];if(t>17.9&&t<18.55){const k=Math.sin(cl((t-17.9)/0.65)*Math.PI);p.body.scale.set(1+k*0.25,1-k*0.35,1);}}
  pups[1].root.visible=pups[1].root.visible&&!(t>25.05&&t<30.2);
  if(t>30.2&&t<30.6){const k=backOut(cl((t-30.2)/0.3));pups[1].root.scale.setScalar(0.3*Math.max(0.001,k));}
  // pup2 leans over deep bowl
  if(t>34.2&&t<36.1){const p=pups[2];const k=Math.sin(cl((t-34.2)/1.9)*Math.PI);p.body.rotation.x=0.55*k;p.body.position.y+=0.03*k;}
  birthPuffs.forEach((arr,i)=>puffAt(arr,B0[i],t-born[i],0.15,0.12));

  // sprites
  const sp=(o,t0,t1,pos,sc)=>{const p=cl((t-t0)/0.2);o.visible=t>t0&&t<t1;if(o.visible){o.position.copy(pos).add(V(0,p*0.06,0));o.scale.setScalar(sc*backOut(p));}};
  sp(brr,9.3,13.4,V(0.33,0.24,-0.8),0.26);
  sp(ex1,18.25,19.6,pups[0].root.position.clone().add(V(0,0.32,0)),0.26);
  sp(qm,26.0,29.2,V(BOX.x-0.1,0.38,BOX.z-0.2),0.26);
  sp(ex2,34.9,36.1,pups[2].root.position.clone().add(V(0,0.32,0)),0.26);
  const hw=mama.head.localToWorld(V(0,0.2,0.05));
  zs.forEach((z,i)=>{const p=((t-43.0-i*0.55)%1.65)/1.65;z.visible=t>43.0+i*0.55;if(!z.visible)return;z.position.set(hw.x+0.1+p*0.2,hw.y+0.15+p*0.4,hw.z+0.1);z.scale.setScalar(0.12+p*0.12);z.material.opacity=p<0.8?1:(1-p)*5;});
  hearts.forEach((h,i)=>{const t0=i<4?born[i]+0.25:41.8;const hp=(t-t0)/0.5;h.visible=hp>0&&hp<2.2;if(!h.visible)return;
    const base=i<4?B0[i]:V(R1.x-0.2,FY,R1.z);const sc=(i<4?0.07:0.16)*backOut(cl(hp))*(hp>1.8?(2.2-hp)/0.4:1);h.scale.set(sc,sc,sc);h.position.set(base.x,base.y+(i<4?0.42:0.75)+cl(hp)*0.12,base.z);h.rotation.y=Math.sin(t*3+i)*0.3;});
  brr2.visible=TN>11.7&&TN<13.7;if(brr2.visible){const p=cl((TN-11.7)/0.2);brr2.position.set(BOX.x+0.1,0.35+p*0.05,BOX.z+1.25);brr2.scale.setScalar(0.3*backOut(p));}
  ipuffs.forEach((arr,i)=>puffAt(arr,B0[i],TN-(13.75+i*0.22+0.6),0.15,0.12));
  setCaption(TN);
  effect.render(scene,camera);
};
document.fonts.ready.then(()=>{window.ready=true;});
