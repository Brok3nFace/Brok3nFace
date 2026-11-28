const nanPass=new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);bool bad=!(c.r==c.r&&c.g==c.g&&c.b==c.b)||c.r>60000.0||c.g>60000.0||c.b>60000.0;gl_FragColor=bad?vec4(0.0,0.0,0.0,1.0):vec4(min(c.rgb,vec3(6.0)),c.a);}'});
composer.insertPass(nanPass,2);
bloom.strength=0.22;bloom.threshold=1.1;
gtao.updateGtaoMaterial({radius:0.12,distanceExponent:1.2,thickness:0.6,scale:1.0,samples:12});
// ---------- helpers ----------
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
const backOut=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);const UP=V(0,1,0);
const G=18;
function cvs(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');let sd=5;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};fn(g,rnd,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
function spriteFrom(draw,w=128,h=128){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,toneMapped:false,depthTest:false}));s.renderOrder=10;s.visible=false;s.userData.ar=w/h;scene.add(s);return s;}
function textSprite(txt,col,size=100,w=128){return spriteFrom((g,W,H)=>{g.font=`900 ${size}px "Inter Display",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.lineJoin='round';g.strokeStyle='#1b1410';g.strokeText(txt,W/2,H/2+4);g.fillStyle=col;g.fillText(txt,W/2,H/2+4);},w,128);}
function setS(s,sc){s.scale.set(sc*(s.userData.ar||1),sc,1);}
const lerpA=(a,b,t)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return a+d*t;};

// ---------- OUTDOOR WORLD ----------
scene.background=new THREE.Color('#bfe6ff');
hemi.color.set('#e9f6ff');hemi.groundColor.set('#7fae5a');hemi.intensity=0.55;
sun.position.set(-3,6,3);sun.intensity=3.4;sun.color.set('#fff3dc');rim.intensity=0.9;scene.environmentIntensity=0.45;
const PC=V(0.15,0,-1.0),RXp=0.6,RZp=0.46,WL=-0.06,BOT=-0.15;
const grassT=cvs(1024,1024,(g,r,w,h)=>{g.fillStyle='#86bd67';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'rgba(255,255,220,.035)':'rgba(30,80,20,.025)';g.fillRect(0,i*h/8,w,h/8);}
  for(let k=0;k<5000;k++){const x=r()*w,y=r()*h;g.strokeStyle=`rgba(${r()>.5?190:60},${r()>.5?230:130},${r()>.5?120:50},${0.12+r()*0.15})`;g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-0.5)*5,y-5-r()*7);g.stroke();}
  for(let k=0;k<60;k++){const x=r()*w,y=r()*h;g.fillStyle=r()>.5?'#ffffff':'#ffe066';for(let p=0;p<5;p++){g.beginPath();g.arc(x+Math.cos(p*1.256)*4,y+Math.sin(p*1.256)*4,3,0,7);g.fill();}g.fillStyle='#f5b52a';g.beginPath();g.arc(x,y,2.5,0,7);g.fill();}});
const GS=1.6;grassT.repeat.set(1/GS,1/GS);
const grassM=toon('#ffffff',{map:grassT,roughness:0.9});
const groundFull=mesh(new THREE.PlaneGeometry(16,16).rotateX(-Math.PI/2),grassM.clone(),0,0,0,scene,false,true);groundFull.material.map=grassT.clone();groundFull.material.map.repeat.set(16/GS,16/GS);groundFull.material.map.needsUpdate=true;
let groundHole;{const sh=new THREE.Shape();sh.moveTo(-8,-8);sh.lineTo(8,-8);sh.lineTo(8,8);sh.lineTo(-8,8);sh.lineTo(-8,-8);
  const hole=new THREE.Path();hole.absellipse(PC.x,-PC.z,RXp,RZp,0,Math.PI*2,true,0);sh.holes.push(hole);
  const geo=new THREE.ShapeGeometry(sh,96);geo.rotateX(-Math.PI/2);groundHole=mesh(geo,grassM,0,0,0,scene,false,true);groundHole.visible=false;}
// sky dome day/night
const skyDay=cvs(512,512,(g,r,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5fb8f2');gr.addColorStop(0.5,'#a9dcfb');gr.addColorStop(1,'#e4f5ff');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.95)';for(const [x,y,s] of [[120,150,1],[340,110,0.8],[420,230,0.6],[200,260,0.55]])for(let p=0;p<6;p++){g.beginPath();g.ellipse(x+(p-2.5)*24*s,y+Math.sin(p*2)*7*s,32*s,20*s,0,0,7);g.fill();}});
const skyNight=cvs(512,512,(g,r,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0c1236');gr.addColorStop(0.6,'#26306a');gr.addColorStop(1,'#4a4f8c');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let k=0;k<220;k++){g.fillStyle=`rgba(255,255,240,${0.4+r()*0.6})`;g.beginPath();g.arc(r()*w,r()*h*0.75,r()*1.6+0.4,0,7);g.fill();}});
const skyD=mesh(new THREE.SphereGeometry(30,32,16),new THREE.MeshBasicMaterial({map:skyDay,side:THREE.BackSide,depthWrite:false,fog:false}),0,0,0,scene,false,false);
const skyN=mesh(new THREE.SphereGeometry(29,32,16),new THREE.MeshBasicMaterial({map:skyNight,side:THREE.BackSide,depthWrite:false,transparent:true,opacity:0}),0,0,0,scene,false,false);
skyD.renderOrder=-2;skyN.renderOrder=-1;
const moonS=spriteFrom((g,W,H)=>{const gr=g.createRadialGradient(64,64,20,64,64,64);gr.addColorStop(0,'rgba(255,250,220,1)');gr.addColorStop(0.45,'rgba(255,248,215,1)');gr.addColorStop(0.5,'rgba(255,240,200,.35)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);});
moonS.material.depthTest=true;moonS.renderOrder=-1;
// picket fence
const woodM=toon('#f6f1e6',{roughness:0.6});
{const fz=-2.6;for(let x=-3;x<=3.01;x+=0.16){const p=mesh(RB(0.1,0.62,0.03),woodM,x,0.31,fz);const tip=mesh(new THREE.ConeGeometry(0.07,0.07,4),woodM,x,0.655,fz);tip.rotation.y=Math.PI/4;tip.scale.z=0.3;}
  for(const y of [0.18,0.48])mesh(RB(6.2,0.06,0.025),woodM,0,y,fz-0.03);}
// bushes + tree
const bushM=[toon('#4f9e45',{roughness:0.8}),toon('#5fb352',{roughness:0.8}),toon('#46903f',{roughness:0.8})];
const bushes=[];for(let i=0;i<14;i++){const x=-2.6+i*0.4+Math.sin(i*3.1)*0.08,r=0.22+0.08*Math.abs(Math.sin(i*1.7));const b=mesh(new THREE.SphereGeometry(r,24,16),bushM[i%3],x,r*0.75,-2.32+Math.sin(i*2.3)*0.06);b.scale.y=0.85;bushes.push(b);
  if(i%3===0)for(let k=0;k<4;k++){const f=mesh(new THREE.SphereGeometry(0.022,8,6),toon(k%2?'#ff7aa2':'#ffd23f'),x+Math.cos(k*1.7+i)*r*0.7,r*0.75+Math.sin(k*2.1)*r*0.45,-2.32+r*0.62,scene,false,false);}}
{const tr=new THREE.Group();scene.add(tr);tr.position.set(-1.55,0,-2.05);mesh(new THREE.CylinderGeometry(0.09,0.13,1.3,16),toon('#8a5a36'),0,0.65,0,tr);
  for(const [x,y,z,r] of [[0,1.55,0,0.55],[-0.35,1.3,0.1,0.38],[0.35,1.35,0.05,0.4],[0.05,1.95,-0.05,0.38]])mesh(new THREE.SphereGeometry(r,28,18),bushM[1],x,y,z,tr);}

// ---------- BUILD PIECES ----------
const builds=[];
function build(fn,t0,pos,h0=2.2){const g=new THREE.Group();scene.add(g);if(pos)g.position.copy(pos);const inner=new THREE.Group();g.add(inner);fn(inner);g.visible=false;builds.push({g,t0,h0,inner});return g;}
// deep bucket
const BKT=V(PC.x,0,PC.z),BR=0.24,BH=0.3,BWL=0.22;
const galvT=cvs(256,256,(g,r,w,h)=>{g.fillStyle='#b9c2cb';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,y,w,6);g.fillStyle='rgba(60,70,80,.18)';g.fillRect(0,y+6,w,4);}});
const bucket=build(g=>{const m=toon('#ffffff',{map:galvT,metalness:0.6,roughness:0.35,side:THREE.DoubleSide});mesh(new THREE.CylinderGeometry(BR,BR*0.86,BH,48,1,true),m,0,BH/2,0,g);
  mesh(new THREE.CircleGeometry(BR*0.86,48).rotateX(-Math.PI/2),m,0,0.004,0,g);mesh(new THREE.TorusGeometry(BR,0.012,8,48).rotateX(Math.PI/2),toon('#d5dce2',{metalness:0.7,roughness:0.25}),0,BH,0,g);
  for(const s of [-1,1]){const hd=mesh(new THREE.TorusGeometry(0.05,0.008,6,16,Math.PI),toon('#9aa4ad',{metalness:0.7}),s*(BR+0.01),BH-0.05,0,g);hd.rotation.y=Math.PI/2;}
  mesh(new THREE.CircleGeometry(BR-0.006,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#4f8fb0',transparent:true,opacity:0.82,roughness:0.05,depthWrite:false}),0,BWL,0,g,false,false).renderOrder=2;},3.0,BKT);
// pond basin
const linerM=toon('#4b5a3c',{roughness:0.6,side:THREE.DoubleSide});
const pebT=cvs(512,512,(g,r,w,h)=>{g.fillStyle='#8c7a5c';g.fillRect(0,0,w,h);for(let k=0;k<700;k++){const x=r()*w,y=r()*h,rr=4+r()*9;g.fillStyle=['#a8977a','#9b8b70','#c2b496','#7f7058'][k%4];g.beginPath();g.ellipse(x,y,rr,rr*0.75,r()*3,0,7);g.fill();}});
pebT.repeat.set(2,2);
const basin=new THREE.Group();scene.add(basin);basin.position.copy(PC);basin.visible=false;
{const wall=mesh(new THREE.CylinderGeometry(1,0.86,-BOT,64,1,true),linerM,0,BOT/2,0,basin,false,true);wall.scale.set(RXp,1,RZp);
 const bot=mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),toon('#ffffff',{map:pebT,roughness:0.8}),0,BOT+0.002,0,basin,false,true);bot.scale.set(RXp*0.86,1,RZp*0.86);}
// caustics
const causC=document.createElement('canvas');causC.width=causC.height=256;{const g=causC.getContext('2d');g.strokeStyle='rgba(255,255,255,0.9)';g.lineWidth=3;g.lineCap='round';
  let sd=3;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const pts=[];for(let i=0;i<22;i++)pts.push([rnd()*256,rnd()*256]);
  for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)for(const ox of [-256,0,256])for(const oy of [-256,0,256]){const [x1,y1]=pts[i],[x2,y2]=[pts[j][0]+ox,pts[j][1]+oy];const d=Math.hypot(x2-x1,y2-y1);if(d<62){g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo((x1+x2)/2+8,(y1+y2)/2-8,x2,y2);g.stroke();}}}
const causT=new THREE.CanvasTexture(causC);causT.wrapS=causT.wrapT=THREE.RepeatWrapping;causT.repeat.set(2,1.6);
const caustic=mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:causT,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,color:'#d8fbff'}),PC.x,BOT+0.006,PC.z,scene,false,false);caustic.scale.set(RXp*0.86,1,RZp*0.86);caustic.visible=false;
// water
const wnC=document.createElement('canvas');wnC.width=wnC.height=256;{const g=wnC.getContext('2d');const im=g.createImageData(256,256);
  const H=(x,y)=>Math.sin(x*0.098+Math.sin(y*0.049)*1.5)*0.6+Math.sin(y*0.122+x*0.024)*0.5+Math.sin((x+y)*0.196)*0.25+Math.sin((x-y)*0.147+1)*0.3;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const dx=H(x+1,y)-H(x-1,y),dy=H(x,y+1)-H(x,y-1);const n=V(-dx*2,-dy*2,1).normalize();const i=(y*256+x)*4;im.data[i]=(n.x*0.5+0.5)*255;im.data[i+1]=(n.y*0.5+0.5)*255;im.data[i+2]=(n.z*0.5+0.5)*255;im.data[i+3]=255;}
  g.putImageData(im,0,0);}
const wnT=new THREE.CanvasTexture(wnC);wnT.wrapS=wnT.wrapT=THREE.RepeatWrapping;wnT.repeat.set(2,1.6);
const waterM=new THREE.MeshStandardMaterial({color:'#5cc6e8',transparent:true,opacity:0.55,roughness:0.05,metalness:0.1,normalMap:wnT,normalScale:new THREE.Vector2(0.45,0.45),depthWrite:false,envMapIntensity:1.6});
const water=mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),waterM,PC.x,WL,PC.z,scene,false,false);water.renderOrder=2;water.visible=false;
// stones around the pond (gap at the right for the ramp)
const stoneMs=[toon('#b8b0a2',{roughness:0.7}),toon('#a39a8b',{roughness:0.7}),toon('#c9c1b2',{roughness:0.7})];
const stones=[];const NS=20;
for(let k=0;k<NS;k++){const a=k/NS*Math.PI*2;if(Math.abs(Math.sin(a/2))<0.14)continue;
  const p=V(PC.x+Math.cos(a)*(RXp+0.035),0,PC.z+Math.sin(a)*(RZp+0.035));
  const b=build(g=>{const r=mesh(new THREE.SphereGeometry(1,28,18),stoneMs[k%3],0,0.025,0,g);r.scale.set(0.085,0.06,0.07);r.rotation.y=-a+Math.sin(k)*0.3;
    const q=r.geometry.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i);const kk=1+0.08*Math.sin(X*3+k)+0.05*Math.sin(Z*4+k*2);q.setXYZ(i,X*kk,Y*kk,Z*kk);}r.geometry.computeVertexNormals();},10.75+stones.length*0.055,p,0.9);
  stones.push(b);}
// ramp
const RA=V(PC.x+RXp-0.27,BOT+0.02,PC.z),RBp=V(PC.x+RXp+0.2,0.012,PC.z);
const plankT=cvs(256,64,(g,r,w,h)=>{g.fillStyle='#c98f52';g.fillRect(0,0,w,h);for(let k=0;k<30;k++){g.strokeStyle=`rgba(120,70,30,${0.1+r()*0.1})`;g.lineWidth=1.5;g.beginPath();const y=r()*h;g.moveTo(0,y);g.bezierCurveTo(w/3,y+4,w*2/3,y-4,w,y);g.stroke();}});
const ramp=build(g=>{const d=RBp.clone().sub(RA),L=d.length();const pv=new THREE.Group();g.add(pv);pv.position.copy(RA.clone().add(RBp).multiplyScalar(0.5).sub(V(PC.x+RXp,0,PC.z)));
  pv.rotation.z=Math.atan2(d.y,d.x);mesh(RB(L,0.014,0.13),toon('#ffffff',{map:plankT,roughness:0.65}),0,0,0,pv);
  for(let i=0;i<6;i++)mesh(RB(0.012,0.01,0.12),toon('#a8743f'),-L/2+0.05+i*(L-0.1)/5,0.011,0,pv);},18.8,V(PC.x+RXp,0,PC.z),0.9);
const rampY=x=>lerp(RA.y,RBp.y,cl((x-RA.x)/(RBp.x-RA.x)))+0.012;
// bread + feeder
const BRD=V(PC.x+0.15,0,PC.z+0.84);
const bread=new THREE.Group();scene.add(bread);bread.visible=false;
{const crust=toon('#c8823e',{roughness:0.7}),crumb=toon('#f3dfb1',{roughness:0.95});const sh=new THREE.Shape();sh.moveTo(-0.07,-0.06);sh.lineTo(0.07,-0.06);sh.lineTo(0.07,0.03);sh.bezierCurveTo(0.08,0.07,0.05,0.085,0.03,0.07);sh.bezierCurveTo(0.01,0.09,-0.01,0.09,-0.03,0.07);sh.bezierCurveTo(-0.05,0.085,-0.08,0.07,-0.07,0.03);sh.lineTo(-0.07,-0.06);
 const geo=new THREE.ExtrudeGeometry(sh,{depth:0.016,bevelEnabled:true,bevelSize:0.006,bevelThickness:0.004,bevelSegments:3});geo.center();const b=mesh(geo,[crumb,crust],0,0.012,0,bread);b.rotation.x=-Math.PI/2;
 const crumbs=[];for(let i=0;i<8;i++){crumbs.push(mesh(new THREE.SphereGeometry(0.007,6,5),crumb,Math.cos(i*2.3)*0.1,0.005,Math.sin(i*2.3)*0.09,bread,false,false));}}
const feeder=build(g=>{mesh(RB(0.26,0.035,0.17),toon('#e0453a',{roughness:0.4}),0,0.0175,0,g);mesh(RB(0.23,0.01,0.14),toon('#c9a15e',{roughness:0.95}),0,0.033,0,g);
  for(let i=0;i<40;i++)mesh(new THREE.SphereGeometry(0.0055,6,4),toon(i%3?'#b8894a':'#d9b06a'),((i*0.37)%1-0.5)*0.21,0.038,((i*0.61)%1-0.5)*0.12,g,false,false);
  for(let i=0;i<10;i++)mesh(new THREE.SphereGeometry(0.009,10,8),toon('#6cc04a',{roughness:0.4}),((i*0.43)%1-0.5)*0.19,0.043,((i*0.71)%1-0.5)*0.11,g,false,false);
  for(let i=0;i<3;i++){const l=mesh(new THREE.SphereGeometry(0.03,12,8),toon('#8ed65f',{roughness:0.6}),-0.06+i*0.06,0.042,0.02*(i-1),g,false,false);l.scale.set(1,0.15,0.7);l.rotation.y=i;}},26.35,BRD,0);
// duck house
const HP=V(PC.x+0.62,0,PC.z-0.8);
let door,winM;
const house=build(g=>{const wallT=planks('#e85b4a','#b9433a',6,true,256,256,false);const wm=toon('#ffffff',{map:wallT,roughness:0.6});
  mesh(RB(0.44,0.3,0.34),wm,0,0.15,0,g);const roofM=toon('#6b4a35',{roughness:0.6});
  for(const s of [-1,1]){const r=mesh(RB(0.27,0.025,0.42),roofM,s*0.11,0.37,0,g);r.rotation.z=-s*0.62;}
  const gab=new THREE.Shape();gab.moveTo(-0.22,0);gab.lineTo(0.22,0);gab.lineTo(0,0.16);gab.lineTo(-0.22,0);
  for(const z of [0.17,-0.17])mesh(new THREE.ShapeGeometry(gab),toon('#f6efe2',{side:THREE.DoubleSide}),0,0.3,z,g);
  mesh(new THREE.CircleGeometry(0.075,32,0,Math.PI),new THREE.MeshBasicMaterial({color:'#1f1712'}),0,0.075,0.1715,g,false,false);mesh(new THREE.PlaneGeometry(0.15,0.075),new THREE.MeshBasicMaterial({color:'#1f1712'}),0,0.0375,0.1715,g,false,false);
  const dp=new THREE.Group();g.add(dp);dp.position.set(-0.078,0,0.178);door=dp;
  const ds=new THREE.Shape();ds.moveTo(0,0);ds.lineTo(0.156,0);ds.lineTo(0.156,0.075);ds.absarc(0.078,0.075,0.078,0,Math.PI,false);ds.lineTo(0,0);
  mesh(new THREE.ExtrudeGeometry(ds,{depth:0.012,bevelEnabled:false}),toon('#f6efe2'),0,0,0,dp);
  winM=new THREE.MeshStandardMaterial({color:'#3a3a52',emissive:'#ffb85c',emissiveIntensity:0});
  for(const s of [-1,1])mesh(new THREE.PlaneGeometry(0.07,0.07),winM,0.2205*s,0.18,0,g,false,false).rotation.y=s*Math.PI/2;
  mesh(RB(0.17,0.01,0.12),toon('#c98f52'),0,0.012,0.23,g);},33.7,HP);
const houseL=new THREE.PointLight('#ffb85c',0,1.6,1.6);houseL.position.set(HP.x,0.25,HP.z+0.3);scene.add(houseL);

// ---------- DUCKLING ----------
function fluffTex(){return cvs(256,256,(g,r,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let k=0;k<5000;k++){g.strokeStyle=`rgba(${r()>.5?255:200},${r()>.5?240:190},${r()>.5?200:120},${0.15+r()*0.2})`;g.lineWidth=1.5;g.beginPath();const x=r()*w,y=r()*h;g.moveTo(x,y);g.lineTo(x+(r()-0.5)*4,y+3+r()*5);g.stroke();}});}
const fT=fluffTex();
const DRY=new THREE.Color('#ffd84a'),WET=new THREE.Color('#b8952f'),billM=toon('#ff9a2e',{roughness:0.35}),footM=toon('#ff8c1f',{roughness:0.45});
const eyeM=new THREE.MeshPhysicalMaterial({color:'#0c0b0d',roughness:0.08,clearcoat:1});
function makeDuck(){const d={root:new THREE.Group()};scene.add(d.root);d.root.rotation.order='YXZ';
  d.mat=new THREE.MeshPhysicalMaterial({color:'#ffd84a',map:fT,bumpMap:fT,bumpScale:0.6,roughness:0.92,sheen:1,sheenRoughness:0.4,sheenColor:new THREE.Color('#fff7c4')});
  d.body=new THREE.Group();d.root.add(d.body);
  const b=mesh(new THREE.SphereGeometry(0.06,32,24),d.mat,0,0.068,0,d.body);b.scale.set(1,0.9,1.22);d.belly=b;
  const tl=mesh(new THREE.SphereGeometry(0.02,12,8),d.mat,0,0.09,-0.072,d.body);tl.scale.set(0.9,0.8,1.4);tl.rotation.x=0.6;
  d.wings=[];for(const s of [-1,1]){const p=new THREE.Group();d.body.add(p);p.position.set(s*0.056,0.082,0.0);const w=mesh(new THREE.SphereGeometry(1,16,12),d.mat,0,-0.01,-0.012,p);w.scale.set(0.014,0.026,0.04);w.rotation.x=0.3;d.wings.push(p);}
  d.head=new THREE.Group();d.body.add(d.head);d.head.position.set(0,0.132,0.048);
  mesh(new THREE.SphereGeometry(0.046,32,24),d.mat,0,0,0,d.head);
  for(let k=0;k<3;k++){const f=mesh(new THREE.SphereGeometry(0.01,8,6),d.mat,(k-1)*0.008,0.045,-0.004+k*0.003,d.head,false,false);f.scale.set(0.6,1.4,0.6);f.rotation.z=(k-1)*0.5;}
  const ub=mesh(new THREE.SphereGeometry(1,20,12),billM,0,-0.006,0.046,d.head);ub.scale.set(0.026,0.009,0.03);
  d.lb=new THREE.Group();d.head.add(d.lb);d.lb.position.set(0,-0.013,0.03);const lb=mesh(new THREE.SphereGeometry(1,16,10),billM,0,0,0.016,d.lb);lb.scale.set(0.022,0.006,0.024);
  d.eyes=[];for(const s of [-1,1]){const e=new THREE.Group();d.head.add(e);e.position.set(s*0.024,0.012,0.036);e.rotation.y=s*0.45;
    mesh(new THREE.SphereGeometry(0.0095,16,12),eyeM,0,0,0,e,false,false).scale.set(1,1.1,0.7);
    const h=mesh(new THREE.CircleGeometry(0.0034,12),new THREE.MeshBasicMaterial({color:'#ffffff'}),-0.003,0.004,0.0072,e,false,false);d.eyes.push(e);}
  d.legs=[];for(const s of [-1,1]){const l=new THREE.Group();d.body.add(l);l.position.set(s*0.022,0.03,0.005);mesh(new THREE.CylinderGeometry(0.0045,0.0045,0.03,6),footM,0,-0.015,0,l);
    const ft=mesh(new THREE.SphereGeometry(1,12,8),footM,0,-0.03,0.012,l);ft.scale.set(0.016,0.0035,0.02);d.legs.push(l);}
  return d;}
const ducks=[0,1,2,3].map(()=>makeDuck());

// ---------- DUCK PLANS ----------
const plans=[[],[],[],[]];
function K(t,pos,m,stag=0,ex={}){for(let i=0;i<4;i++){const p=Array.isArray(pos[0])?pos[i]:pos;const e={};for(const k in ex)e[k]=Array.isArray(ex[k])?ex[k][i]:ex[k];plans[i].push({t:t+i*stag,x:p[0],z:p[1],m,...e});}}
function KI(i,t,p,m,ex={}){plans[i].push({t,x:p[0],z:p[1],m,...ex});}
const P=(dx,dz)=>[PC.x+dx,PC.z+dz];
const toward=(ps,c)=>ps.map(p=>Math.atan2(c[0]-p[0],c[1]-p[1]));
// walk in
K(0,[[1.5,-0.42],[1.72,-0.42],[1.94,-0.42],[2.16,-0.42]],'g');
const G1=[[-0.12,-0.4],[0.1,-0.38],[0.32,-0.4],[0.54,-0.38]];
K(2.4,G1,'g');K(2.8,G1,'g',0,{yaw:0});
const BIN=[P(-0.08,0.07),P(0.08,0.08),P(-0.07,-0.07),P(0.08,-0.06)];
K(4.4,G1,'g',0.22,{yaw:Math.PI});K(4.85,BIN,'b',0.22,{yaw:[0.3,-0.3,0.5,-0.5],hop:0.24});
K(9.6,BIN,'b',0,{yaw:[0.3,-0.3,0.5,-0.5]});
const G2=[[-0.22,-0.3],[0.04,-0.25],[0.3,-0.3],[0.56,-0.25]];
K(10.05,G2,'g',0.18,{yaw:0,hop:0.24});
K(12.75,G2,'g',0,{yaw:Math.PI});
// circle swim
const CRX=0.36,CRZ=0.25,cpos=(th)=>P(Math.cos(th)*CRX,Math.sin(th)*CRZ);
const thS=[1.9,2.45,3.0,3.55];
for(let i=0;i<4;i++)KI(i,13.2+i*0.12,cpos(thS[i]),'w',{hop:0.12});
for(let s=1;s<=10;s++){const t=13.6+s*0.17;for(let i=0;i<4;i++)KI(i,t,cpos(thS[i]+s*0.3),'w',{lin:s>1&&s<10});}
// steep edge problem
const E0=P(-0.06,0.33),W2=[E0,P(0.18,0.12),P(-0.24,0.05),P(0.05,-0.12)];
K(15.4,W2,'w',0,{yaw:[0,-0.6,0.5,-0.3]});K(18.9,W2,'w',0,{yaw:[0,-0.6,0.5,-0.3]});

// ramp out
const RAx=[RA.x+0.03,RA.z],RBx=[RBp.x,RBp.z];
const G3=[[RBp.x+0.2,PC.z+0.2],[RBp.x+0.04,PC.z+0.32],[RBp.x+0.32,PC.z+0.38],[RBp.x+0.14,PC.z+0.5]];
for(let i=0;i<4;i++){const t=19.4+i*0.38;KI(i,t,RAx,'w');KI(i,t+0.55,RBx,'r',{nohop:true});KI(i,t+0.85,G3[i],'g',{nohop:true});KI(i,t+1.0,G3[i],'g',{yaw:-0.4});}
K(22.6,G3,'g',0,{yaw:-0.4});
// bread
const BC=[BRD.x,BRD.z],BP=[[BC[0]-0.14,BC[1]-0.03],[BC[0]+0.14,BC[1]-0.04],[BC[0]-0.07,BC[1]+0.14],[BC[0]+0.1,BC[1]+0.13]];
K(23.35,BP,'g',0.08,{yaw:toward(BP,BC)});K(29.8,BP,'g',0,{yaw:toward(BP,BC)});
// night huddle
const HC=[BC[0]+0.36,BC[1]-0.08],HU=[[HC[0]-0.05,HC[1]],[HC[0]+0.05,HC[1]+0.01],[HC[0],HC[1]+0.07],[HC[0]+0.02,HC[1]-0.07]];
K(30.5,HU,'g',0.06,{yaw:Math.PI});K(34.3,HU,'g',0,{yaw:Math.PI});
// into the house
const P1=[1.08,-0.55],P2=[1.02,-1.3],D0=[HP.x,HP.z+0.34],D1=[HP.x,HP.z+0.02];
K(34.8,P1,'g',0.32);K(35.35,P2,'g',0.32);K(35.75,D0,'g',0.32);K(36.05,D1,'g',0.32);
function Ymode(m,x,z){if(m==='g')return 0;if(m==='w')return WL-0.052;if(m==='b')return BWL-0.052;if(m==='r')return rampY(x);return 0;}
plans.forEach(pl=>{pl.sort((a,b)=>a.t-b.t);let dir=Math.PI/2*-1;pl.forEach((k,j)=>{if(j===0){k.dirIn=k.yaw??-Math.PI/2;return;}const a=pl[j-1];const mv=Math.hypot(k.x-a.x,k.z-a.z)>0.01;
  const tgt=mv?Math.atan2(k.x-a.x,k.z-a.z):(k.yaw??a.dirIn);a.segDir=tgt;a.mv=mv;k.dirIn=mv?tgt:(k.yaw??a.dirIn);});});
function duckAt(i,t){const pl=plans[i];if(t<=pl[0].t){const k=pl[0];return {x:k.x,z:k.z,y:Ymode(k.m,k.x,k.z),yaw:k.dirIn,mv:false,m:k.m};}
  let j=0;while(j<pl.length-1&&t>=pl[j+1].t)j++;if(j>=pl.length-1){const k=pl[pl.length-1];return {x:k.x,z:k.z,y:Ymode(k.m,k.x,k.z),yaw:k.dirIn,mv:false,m:k.m};}
  const a=pl[j],b=pl[j+1],T=b.t-a.t,u=cl((t-a.t)/T),k=b.lin?u:u*u*(3-2*u);const x=lerp(a.x,b.x,k),z=lerp(a.z,b.z,k);
  const ya=Ymode(a.m,a.x,a.z),yb=Ymode(b.m,b.x,b.z);let y,hopping=false;
  if(a.m===b.m&&!b.hop)y=Ymode(a.m,x,z);else if(b.nohop)y=b.m==='r'||a.m==='r'?(b.m==='g'?lerp(ya,yb,k):Math.max(Ymode('w'),rampY(x))):lerp(ya,yb,k);else{y=lerp(ya,yb,u)+(b.hop||0.12)*4*u*(1-u);hopping=u>0&&u<1;}
  let yaw;if(a.mv)yaw=lerpA(a.dirIn,a.segDir,cl((t-a.t)/0.18));else yaw=lerpA(a.dirIn,a.segDir,ease(cl((t-a.t)/0.3)));
  return {x,z,y,yaw,mv:a.mv&&!hopping&&u<1,hop:hopping?u:null,m:(u<0.5?a.m:b.m)};}

// ---------- particles / sprites ----------
const dropT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(28,26,2,32,32,28);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.5,'rgba(170,225,255,.85)');gr.addColorStop(1,'rgba(120,200,250,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const dustT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,248,235,.9)');gr.addColorStop(0.6,'rgba(245,232,210,.4)');gr.addColorStop(1,'rgba(240,225,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const dirtT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(140,100,60,.95)');gr.addColorStop(0.6,'rgba(150,110,70,.45)');gr.addColorStop(1,'rgba(150,110,70,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function spriteSet(n,tex){const arr=[];for(let i=0;i<n;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));scene.add(m);m.visible=false;arr.push(m);}return arr;}
const splashes=[];function splashEv(t0,pos,n=10,pw=0.5){splashes.push({t0,pos,arr:spriteSet(n,dropT),pw,seed:splashes.length*7.3});}
function drawSplash(t){splashes.forEach(s=>{const tau=t-s.t0;s.arr.forEach((m,k)=>{if(tau<0||tau>0.6){m.visible=false;return;}
  const a=k/s.arr.length*Math.PI*2+s.seed,sp=(0.5+0.5*Math.abs(Math.sin(k*3.7+s.seed)))*s.pw,vy=(1.3+1.0*Math.abs(Math.sin(k*1.9+s.seed)))*s.pw;
  m.visible=true;m.position.set(s.pos.x+Math.cos(a)*sp*tau*0.6,s.pos.y+vy*tau-4.5*tau*tau,s.pos.z+Math.sin(a)*sp*tau*0.6);if(m.position.y<s.pos.y-0.01)m.visible=false;
  m.scale.setScalar(0.028*(1-tau*0.6)*(0.6+s.pw));m.material.opacity=1-tau/0.6;});});}
const ringGeo=new THREE.RingGeometry(0.85,1,48).rotateX(-Math.PI/2);
const rings=[];function ringEv(t0,x,z,y,big=1){const m=mesh(ringGeo,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}),x,y+0.003,z,scene,false,false);m.visible=false;m.renderOrder=3;rings.push({t0,m,big});}
function drawRings(t){rings.forEach(r=>{const tau=t-r.t0;r.m.visible=tau>0&&tau<1.0;if(!r.m.visible)return;r.m.scale.setScalar((0.02+tau*0.16)*r.big);r.m.material.opacity=(1-tau)*0.6;});}
function puffAt(arr,c,after,R=0.3,sc=0.2){arr.forEach((m,k)=>{if(after<0||after>0.6){m.visible=false;return;}m.visible=true;const q=after/0.6,ang=k/arr.length*Math.PI*2;
  m.position.set(c.x+Math.cos(ang)*(R*0.3+q*R),c.y+0.03+q*0.1,c.z+Math.sin(ang)*(R*0.25+q*R*0.8));m.scale.setScalar((0.6+q*1.6)*sc);m.material.opacity=(1-q)*0.85;});}
const bPuffs=builds.map(()=>spriteSet(7,dustT));const bucketPuff=spriteSet(10,dustT),breadPuff=spriteSet(8,dustT),digPuff=spriteSet(14,dirtT);
const brrS=textSprite('brrr','#8fd3ff',50),exS=textSprite('!','#ff4b4b'),ex2=textSprite('!','#ff4b4b'),qmS=textSprite('?','#ffffff'),xS=textSprite('X','#ff4b4b',90);
const zs=[0,1,2].map(()=>textSprite('z','#ffffff'));
const eyesS=spriteFrom((g,W,H)=>{for(const x of [44,84]){const gr=g.createRadialGradient(x,64,0,x,64,22);gr.addColorStop(0,'rgba(255,255,170,1)');gr.addColorStop(0.35,'rgba(255,230,90,.9)');gr.addColorStop(1,'rgba(255,200,60,0)');g.fillStyle=gr;g.fillRect(x-22,40,44,48);g.fillStyle='#1b1410';g.beginPath();g.ellipse(x,64,2.5,7,0,0,7);g.fill();}});
eyesS.material.depthTest=true;
const fireT=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,190,1)');gr.addColorStop(1,'rgba(200,255,120,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})();
const flies=spriteSet(10,fireT);flies.forEach(f=>{f.material.toneMapped=false;f.material.blending=THREE.AdditiveBlending;});
const hs=new THREE.Shape();hs.moveTo(0,-0.25);hs.bezierCurveTo(-0.5,0.1,-0.25,0.45,0,0.2);hs.bezierCurveTo(0.25,0.45,0.5,0.1,0,-0.25);
const heartGeo=new THREE.ExtrudeGeometry(hs,{depth:0.08,bevelEnabled:true,bevelSize:0.03,bevelThickness:0.03,bevelSegments:3});
const hearts=[0,1,2,3,4].map(()=>{const h=mesh(heartGeo,toon('#ff5a6e'),0,0,0,scene,false,false);h.visible=false;return h;});

// events
for(let i=0;i<4;i++){splashEv(4.85+i*0.22,V(BIN[i][0],BWL,BIN[i][1]),8,0.4);}
for(let i=0;i<4;i++){const p=cpos(thS[i]);splashEv(13.2+i*0.12,V(p[0],WL,p[1]),8,0.4);ringEv(13.2+i*0.12,p[0],p[1],WL,1);}
for(const t of [16.35,17.75]){splashEv(t,V(E0[0],WL,E0[1]+0.03),9,0.45);ringEv(t,E0[0],E0[1]+0.03,WL,1.2);}
for(const t of [14.1,14.6])for(let i=0;i<4;i++){const p=duckAt(i,t);ringEv(t+i*0.05,p.x,p.z,WL,0.8);}

// ---------- captions ----------
const capEl=document.getElementById('cap'),tagEl=document.getElementById('tag');
const caps=[
  [0.2,2.8,'','baby<br><span class="y">DUCKLINGS!</span>'],
  [2.8,5.6,'','most people just use<br>a deep <span class="y">bucket</span>...'],
  [5.6,9.6,'p','babies aren\'t <span class="r">waterproof</span><br>yet! soaked & cold'],
  [9.6,14.4,'f','a <span class="y">shallow</span><br>pond!'],
  [14.4,18.6,'p','steep edges...<br>they <span class="r">can\'t get out!</span>'],
  [18.6,22.0,'f','add a<br><span class="y">ramp</span>'],
  [22.0,26.2,'p','bread? <span class="r">NO!</span><br>it causes angel wing'],
  [26.2,29.6,'f','<span class="y">duck starter</span><br>+ peas & greens'],
  [29.6,33.6,'p','at night...<br><span class="r">foxes & cats!</span>'],
  [33.6,37.0,'f','a safe<br><span class="y">duck house</span>'],
  [37.0,41.5,'','the <span class="y">PERFECT</span><br>duckling pond!'],
];
function setCaption(t){const c=caps.find(c=>t>=c[0]&&t<c[1]);if(!c){capEl.innerHTML='';tagEl.innerHTML='';return;}
  const p=cl((t-c[0])/0.18);if(capEl.dataset.k!==String(c[0])){capEl.innerHTML=c[3];capEl.dataset.k=c[0];tagEl.innerHTML=c[2]==='p'?'<b class="p">PROBLEM</b>':c[2]==='f'?'<b class="f">FIX</b>':'';}
  capEl.style.transform=`scale(${0.6+0.4*backOut(p)})`;capEl.style.opacity=p;
  const tp=cl((t-c[0])/0.22);tagEl.style.transform=`scale(${backOut(tp)}) rotate(${(1-tp)*-8}deg)`;}

// ---------- camera ----------
const keys=[[0,0.9,0.05,-0.42,2.6,1.0,0.1],[2.5,0.22,0.06,-0.42,1.6,0.7,0.0],[3.5,0.15,0.12,-0.75,3.0,1.6,0.0],[5.6,0.15,0.2,-0.98,1.6,1.15,0.05],
  [9.6,0.15,0.03,-0.82,3.6,2.2,0.0],[12.7,0.15,0.0,-0.95,3.2,2.1,0.0],[14.8,0.05,-0.02,-0.72,1.9,1.15,-0.05],[18.6,0.62,0.0,-0.88,2.4,1.45,0.22],
  [21.4,0.86,0.03,-0.6,2.1,1.15,0.25],[22.4,0.33,0.05,-0.3,2.1,1.35,0.05],[26.2,0.33,0.05,-0.25,1.9,1.2,0.1],[29.7,0.3,0.15,-0.75,3.6,1.8,-0.05],
  [33.6,0.62,0.12,-1.15,2.8,1.6,0.15],[37.0,0.35,0.12,-1.1,3.6,2.1,0.05],[41.5,0.3,0.12,-1.1,4.3,2.5,0.0]];
function camAt(t){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const A=keys[i],B=keys[i+1];const u=ease(cl((t-A[0])/(B[0]-A[0])));
  const k=A.map((v,j)=>lerp(v,B[j],u));const look=V(k[1],k[2],k[3]);
  camera.position.set(look.x+Math.sin(k[6])*k[4]+Math.sin(t*0.9)*0.02,look.y+k[5]+Math.sin(t*0.7)*0.015,look.z+Math.cos(k[6])*k[4]);camera.lookAt(look);}

const sunDay=new THREE.Color('#fff3dc'),sunNight=new THREE.Color('#8fa4ff'),hemiDay=new THREE.Color('#e9f6ff'),hemiNight=new THREE.Color('#5a64b0');
window.renderAt=function(t){camAt(t);grade.uniforms.time.value=t;
  // builds
  builds.forEach((b,i)=>{if(!b.base){b.base=b.g.position.clone();b.tilt=[Math.sin(i*7.1)*0.18,Math.cos(i*3.3)*0.14];}
    b.g.visible=t>=b.t0;if(!b.g.visible){bPuffs[i].forEach(m=>m.visible=false);return;}
    let after;
    if(b.h0===0){const u=(t-b.t0)/0.35;const sq=Math.exp(-u*4)*Math.sin(u*9)*0.25;const bb=Math.max(0.001,backOut(cl(u)));b.g.scale.set(bb*(1+sq*0.4),bb*(1-sq),bb*(1+sq*0.4));after=t-b.t0;}
    else{const tf=Math.sqrt(2*b.h0/G),tl=t-b.t0;let off=0,tau=tl-tf;
      if(tl<tf)off=b.h0-G*tl*tl/2;else{let v=G*tf*0.3,tt=tau;while(v>0.25){const tb=2*v/G;if(tt<tb){off=v*tt-G*tt*tt/2;break;}tt-=tb;v*=0.3;}}
      b.g.position.set(b.base.x,b.base.y+off,b.base.z);
      const imp=Math.max(0,tau),sq=tau>0?Math.exp(-imp*9)*Math.sin(imp*30)*0.16:0;b.g.scale.set(1+sq*0.5,1-sq,1+sq*0.5);
      const tw=tau<0?1:Math.exp(-imp*7)*Math.cos(imp*16);b.g.rotation.set(b.tilt[0]*tw*0.5,0,b.tilt[1]*tw*0.5);after=tau;}
    const small=stones.includes(b.g);puffAt(bPuffs[i],V(b.base.x,0,b.base.z),after-0.02,small?0.08:(b.h0<1?0.18:0.35),small?0.07:0.16);});
  // bucket removal / dig
  if(t>10.35){const k=cl((t-10.35)/0.25);bucket.scale.setScalar(Math.max(0.001,1-k));if(k>=1)bucket.visible=false;}puffAt(bucketPuff,V(BKT.x,0.1,BKT.z),t-10.35,0.4,0.22);
  const dug=t>10.55;groundFull.visible=!dug;groundHole.visible=dug;basin.visible=dug;puffAt(digPuff,V(PC.x,0.02,PC.z),t-10.5,0.5,0.24);
  // water
  water.visible=t>11.75;caustic.visible=water.visible;
  if(water.visible){const f=ease(cl((t-11.75)/0.8));const wy=lerp(BOT+0.005,WL,f);water.position.y=wy;const sc=lerp(0.86,1.0,f);water.scale.set(RXp*sc,1,RZp*sc);
    wnT.offset.set(t*0.03,t*0.02);causT.offset.set(Math.sin(t*0.4)*0.05+t*0.015,Math.cos(t*0.3)*0.05);caustic.material.opacity=0.3*f*(1-nightK(t)*0.7);}
  // bread
  const bt0=22.2,bl=22.65;bread.visible=t>bt0&&t<26.2;
  if(bread.visible){const u=cl((t-bt0)/(bl-bt0));const A=V(BRD.x-0.9,1.2,BRD.z+0.3);const p=A.clone().lerp(BRD,u);p.y=lerp(A.y,0,u)+Math.sin(u*Math.PI)*0.3;
    const tau=t-bl;if(tau>0){p.y=Math.abs(Math.sin(tau*14))*0.03*Math.exp(-tau*6);}bread.position.copy(p);bread.rotation.set(u<1?u*8:0,u*2,u<1?u*3:0);
    const eat=cl((t-23.5)/2.6);bread.scale.setScalar(1-eat*0.3);}
  puffAt(breadPuff,BRD,t-26.2,0.2,0.14);
  // night
  const nk=nightK(t);skyN.material.opacity=nk;hemi.color.copy(hemiDay).lerp(hemiNight,nk);hemi.intensity=lerp(0.55,0.2,nk);
  sun.color.copy(sunDay).lerp(sunNight,nk);sun.intensity=lerp(3.4,0.55,nk);renderer.toneMappingExposure=lerp(0.92,0.62,nk);rim.intensity=lerp(0.9,0.5,nk);scene.environmentIntensity=lerp(0.45,0.18,nk);
  moonS.visible=nk>0.01;moonS.position.set(-1.2,3.2,-6);moonS.scale.setScalar(0.9);moonS.material.opacity=nk;
  const win=ease(cl((t-37.0)/0.3));winM.emissiveIntensity=win*1.1;houseL.intensity=win*0.9;
  if(door)door.rotation.y=t<37.0?-1.9:lerp(-1.9,0,backOut(cl((t-37.0)/0.3)));
  flies.forEach((f,i)=>{f.visible=nk>0.3;if(!f.visible)return;f.position.set(-1.2+((i*0.37)%1)*2.6+Math.sin(t*0.7+i)*0.1,0.35+((i*0.53)%1)*0.5+Math.sin(t*1.3+i*2)*0.05,-2.0+((i*0.29)%1)*0.4);f.scale.setScalar(0.05*(0.6+0.4*Math.sin(t*4+i*1.7))*nk);});
  // ducks
  const ds=ducks.map((d,i)=>poseDuck(d,i,t));
  drawSplash(t);drawRings(t);
  // sprites
  const sp=(o,t0,t1,pos,sc)=>{const p=cl((t-t0)/0.2);o.visible=t>t0&&t<t1;if(o.visible){o.position.copy(pos).add(V(0,p*0.04,0));setS(o,sc*backOut(p));}};
  sp(brrS,6.4,9.6,V(PC.x+0.02,0.48,PC.z),0.16);
  sp(exS,16.0,17.9,V(E0[0],0.17,E0[1]),0.12);
  sp(ex2,24.7,26.1,ducks[2].root.position.clone().add(V(0,0.2,0)),0.12);
  sp(xS,22.75,23.6,V(BRD.x,0.18,BRD.z),0.14);
  sp(qmS,30.2,32.2,V(HC[0],0.2,HC[1]),0.13);
  const ey=t>30.6&&t<33.8;eyesS.visible=ey;if(ey){const bl2=Math.abs(t-31.9)<0.06||Math.abs(t-32.9)<0.06;eyesS.position.set(-0.6,0.24,-1.9);eyesS.scale.set(0.32,bl2?0.03:0.32,1);eyesS.material.opacity=cl((t-30.6)/0.4);}
  zs.forEach((z,i)=>{const p=((t-37.3-i*0.55)%1.65)/1.65;z.visible=t>37.3+i*0.55;if(!z.visible)return;z.position.set(HP.x+0.1+p*0.15,0.5+p*0.35,HP.z+0.05);z.scale.setScalar(0.06+p*0.07);z.material.opacity=p<0.8?1:(1-p)*5;});
  const hb=[[14.0,V(PC.x,0.25,PC.z)],[21.4,V(G3[1][0],0.25,G3[1][1])],[27.6,V(BRD.x,0.25,BRD.z)],[28.1,V(BRD.x+0.15,0.22,BRD.z+0.05)],[37.4,V(HP.x-0.12,0.55,HP.z+0.1)]];
  hearts.forEach((h,i)=>{const [t0,base]=hb[i];const hp=(t-t0)/0.5;h.visible=hp>0&&hp<2.2;if(!h.visible)return;const sc=0.06*backOut(cl(hp))*(hp>1.8?(2.2-hp)/0.4:1);h.scale.set(sc,sc,sc);h.position.set(base.x,base.y+cl(hp)*0.08,base.z);h.rotation.y=Math.sin(t*3+i)*0.3;});
  setCaption(t);
  effect.render(scene,camera);
};
function nightK(t){return ease(cl((t-29.6)/0.9));}
function poseDuck(d,i,t){const st=duckAt(i,t);const R=d.root;R.position.set(st.x,st.y,st.z);R.rotation.y=st.yaw;
  const inB=st.m==='b'&&t<10.05,inW=st.m==='w'||st.m==='r'&&st.y<WL-0.03;
  // soaked in the bucket
  const soak=ease(cl((t-5.7)/1.2))*(1-ease(cl((t-10.6)/1.5)));d.mat.color.copy(DRY).lerp(WET,soak);d.mat.roughness=lerp(0.92,0.35,soak);d.mat.sheen=lerp(1,0.2,soak);
  if(inB)R.position.y-=0.035*ease(cl((t-6.0-i*0.2)/1.0))+Math.max(0,Math.sin(t*5+i))*0.006;
  d.body.scale.set(1-soak*0.12,1-soak*0.06,1-soak*0.08);
  const ph=t*16+i*1.3;const walk=st.mv&&(st.m==='g'||st.m==='r');const swim=(st.m==='w'||inB)&&st.hop===null;
  let bz=0,bx=0,by=0,hx=0.05,hy=0,hz=0,peep=0,wing=0.0,wingL=0,sleep=0;
  if(walk){bz=Math.sin(ph)*0.16;by=Math.abs(Math.sin(ph))*0.008;d.legs.forEach((l,k)=>{l.rotation.x=Math.sin(ph+k*Math.PI)*0.7;});hx=Math.sin(ph*2)*0.08;}
  else if(swim){by=Math.sin(t*3+i)*0.004;bz=Math.sin(t*2+i)*0.05;d.legs.forEach((l,k)=>{l.rotation.x=Math.sin(t*12+k*Math.PI)*0.9;});}
  else d.legs.forEach(l=>l.rotation.x=0);
  if(st.hop!==null){wing=Math.sin(st.hop*Math.PI*6)*0.9;d.legs.forEach(l=>l.rotation.x=-0.6);}
  // idle head looks
  hy=Math.sin(t*0.9+i*2)*0.35;hz=Math.sin(t*1.3+i)*0.12;
  // peeps
  const peeps=[0.8,1.6,2.3,3.0,6.7,7.4,8.2,8.9,13.8,15.8,16.6,17.2,20.5,22.9,27.0,30.9,31.6,32.3];peeps.forEach((p,k)=>{if((k+i)%2===0){const q=t-(p+i*0.11);if(q>0&&q<0.18)peep=Math.sin(q/0.18*Math.PI);}});
  // bucket struggle
  if(inB&&t>6.0){wing=Math.max(wing,Math.abs(Math.sin(t*9+i))*0.8);hx=-0.35;R.position.x+=Math.sin(t*60+i)*0.0025;}
  // steep edge attempts (duck 0)
  if(i===0&&t>15.4&&t<18.0){for(const [a,b] of [[15.7,16.35],[17.1,17.75]]){if(t>a&&t<b){const q=(t-a)/(b-a);const k=q<0.55?Math.sin(q/0.55*Math.PI/2):1-Math.pow((q-0.55)/0.45,2);R.position.y+=0.085*k;R.position.z+=0.035*k;d.body.rotation.x=-0.7*k;wing=Math.abs(Math.sin(t*30))*1.1*k;}}}
  else d.body.rotation.x=0;
  // shake off water
  const shk=t>21.0+i*0.38&&t<21.6+i*0.38;if(shk){d.body.rotation.y=Math.sin(t*50)*0.35;wing=0.6;}else d.body.rotation.y=0;
  if(t>10.1+i*0.18&&t<10.6+i*0.18){d.body.rotation.y=Math.sin(t*50)*0.35;}
  // pecking
  const pk=(t>23.45+i*0.08&&t<26.1)||(t>26.6&&t<29.5);if(pk&&!st.mv){const q=((t*(i%2?3.1:3.6)+i*0.3)%1);const k=q<0.3?Math.sin(q/0.3*Math.PI):0;hx=0.3+0.85*k;by=-0.004*k;d.body.rotation.x=0.35*k;hy=0;}
  // angel wing on duck 2
  if(i===2&&t>24.6&&t<26.25)wingL=1;
  // huddle shiver
  if(t>30.6&&t<34.4){R.position.x+=Math.sin(t*70+i)*0.0018;hx=-0.15;hy=0;}
  // house: hide inside
  if(t>35.5&&st.z<HP.z+0.15)R.visible=false;else R.visible=true;
  // eyes close (sleep at end not visible) / blink
  let blink=0;[1.2,3.9,9.2,12.4,19.0,24.0,28.5,33.0].forEach(b=>{blink=Math.max(blink,1-Math.abs(t-b-i*0.07)/0.07);});
  d.eyes.forEach(e=>e.scale.y=Math.max(0.12,1-blink));
  d.body.position.y=by;d.body.rotation.z=bz;d.head.rotation.set(hx,hy,hz);d.lb.rotation.x=peep*0.5;
  d.wings.forEach((w,k)=>{const sg=k?1:-1;w.rotation.z=sg*wing;w.rotation.x=0;if(k===1&&wingL){w.rotation.z=1.3;w.rotation.x=-0.9;w.rotation.y=0.6;}else w.rotation.y=0;});
  return st;}
document.fonts.ready.then(()=>{window.ready=true;});
