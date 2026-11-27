s=open('cat3.html').read()
def R(a,b,cnt=1):
    global s
    assert s.count(a)>=1, "MISSING: "+a[:70]
    s=s.replace(a,b) if cnt==0 else s.replace(a,b,cnt)

# ---------- renderer / post ----------
R("import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';",
"""import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const RB=(w,h,d)=>new RoundedBoxGeometry(w,h,d,3,Math.min(0.018,Math.min(w,h,d)*0.3));""")
R("renderer.outputColorSpace=THREE.SRGBColorSpace;","renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;")
R("const effect=new OutlineEffect(renderer,{defaultThickness:0.0055,defaultColor:[0.11,0.08,0.06],defaultAlpha:1});\n","")
R("const camera=new THREE.PerspectiveCamera(34,W/H,0.1,60);",
"""const camera=new THREE.PerspectiveCamera(34,W/H,0.1,60);
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=0.55;
const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4}));
composer.addPass(new RenderPass(scene,camera));
const gtao=new GTAOPass(scene,camera,W,H);gtao.blendIntensity=0.85;gtao.updateGtaoMaterial({radius:0.3,distanceExponent:1.2,thickness:1.5,scale:1.1,samples:12});composer.addPass(gtao);
const bloom=new UnrealBloomPass(new THREE.Vector2(W,H),0.45,0.55,1.05);composer.addPass(bloom);
composer.addPass(new OutputPass());
const effect={render:()=>composer.render()};""")
R("const toon=(c,extra={})=>new THREE.MeshToonMaterial({color:c,gradientMap:grad,...extra});",
"const toon=(c,extra={})=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:0.68,metalness:0,...extra});if(extra.map){m.bumpMap=extra.map;m.bumpScale=1.4;}return m;};")
R("const hemi=new THREE.HemisphereLight('#fff6e6','#b58a5a',1.3);scene.add(hemi);",
"const hemi=new THREE.HemisphereLight('#fff6e6','#b58a5a',0.55);scene.add(hemi);const rim=new THREE.DirectionalLight('#ffe9d0',1.1);rim.position.set(3,4,-3);scene.add(rim);")
R("const sun=new THREE.DirectionalLight('#fff1d6',2.4);","const sun=new THREE.DirectionalLight('#fff1d6',2.7);")
R("sun.shadow.radius=4;","sun.shadow.radius=5;sun.shadow.normalBias=0.02;")
s=s.replace("new THREE.BoxGeometry(","RB(")
R("new THREE.SpriteMaterial({map:t,transparent:true})","new THREE.SpriteMaterial({map:t,transparent:true,toneMapped:false})")

# ---------- fur + tabby textures ----------
R("const orange=toon('#f39a4a'),orangeD=toon('#d9702a'),cream=toon('#fff3e2'),pinkM=toon('#f59aa6'),blk=toon('#1c1410');",
r"""function furTex(kind){const w=512,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  g.fillStyle='#f39a4a';g.fillRect(0,0,w,h);let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  if(kind==='body'){const gr=g.createRadialGradient(0.25*w,h/2,10,0.25*w,h/2,0.22*w);gr.addColorStop(0,'#ffe9cf');gr.addColorStop(1,'rgba(243,154,74,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.lineCap='round';for(let k=0;k<7;k++){const y=h*(0.2+k*0.1);g.strokeStyle='rgba(196,92,28,.85)';g.lineWidth=13-Math.abs(k-3)*1.5;g.beginPath();
      for(let x=0.52;x<=0.98;x+=0.02){const yy=y+Math.sin(x*28+k)*5;x===0.52?g.moveTo(x*w,yy):g.lineTo(x*w,yy);}g.stroke();}}
  if(kind==='tail'){for(let k=0;k<6;k++){g.fillStyle='rgba(196,92,28,.85)';g.fillRect((0.1+k*0.14)*w,0,0.06*w,h);}g.fillStyle='#c45c1c';g.fillRect(0.9*w,0,0.1*w,h);}
  if(kind==='head'){g.strokeStyle='rgba(196,92,28,.9)';g.lineCap='round';for(const [dx,l,wd] of [[-0.035,0.13,9],[0,0.16,10],[0.035,0.13,9]]){g.lineWidth=wd;g.beginPath();g.moveTo((0.25+dx)*w,0.06*h);g.lineTo((0.25+dx*1.3)*w,(0.06+l)*h);g.stroke();}
    for(const sx of [-1,1])for(let k=0;k<2;k++){g.lineWidth=7;g.beginPath();g.moveTo((0.25+sx*0.13)*w,(0.42+k*0.07)*h);g.lineTo((0.25+sx*0.19)*w,(0.4+k*0.07)*h);g.stroke();}}
  for(let i=0;i<2500;i++){g.fillStyle=`rgba(${rnd()>.5?255:120},${rnd()>.5?200:70},40,${0.05+rnd()*0.06})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,3+rnd()*5);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const fur=(c,map)=>new THREE.MeshPhysicalMaterial({color:c,map:map||null,roughness:0.82,sheen:1,sheenRoughness:0.45,sheenColor:new THREE.Color('#ffdcb0')});
const orange=fur('#ffffff',furTex('plain')),orangeD=fur('#d9702a'),cream=fur('#fff3e2'),pinkM=toon('#f59aa6',{roughness:0.5}),blk=new THREE.MeshPhysicalMaterial({color:'#120d0a',roughness:0.12,clearcoat:1,clearcoatRoughness:0.05});
const bodyFur=fur('#ffffff',furTex('body')),headFur=fur('#ffffff',furTex('head')),tailFur=fur('#ffffff',furTex('tail'));""")
R("const torso=mesh(new THREE.SphereGeometry(0.2,32,24),orange,0,0.27,0,body);",
  "const torso=mesh(new THREE.SphereGeometry(0.2,48,32).rotateX(Math.PI/2),bodyFur,0,0.27,0,body);")
R("for(let i=0;i<3;i++){const st=","for(let i=0;i<0;i++){const st=")
R("const skull=mesh(new THREE.SphereGeometry(0.16,32,24),orange,0,0,0,head);","const skull=mesh(new THREE.SphereGeometry(0.16,48,32),headFur,0,0,0,head);")
R("hst.rotation.x=-0.5;","hst.rotation.x=-0.5;hst.visible=false;")
R("const tailMesh=mesh(new THREE.BufferGeometry(),orange,0,0,0,body);","const tailMesh=mesh(new THREE.BufferGeometry(),tailFur,0,0,0,body);")
# cornea gloss
R("  const lidP=new THREE.Group();e.add(lidP);",
"  const cor=mesh(new THREE.SphereGeometry(0.058,32,20),new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:0.1,roughness:0.03,clearcoat:1,envMapIntensity:2.5}),0,0,0,e,false,false);cor.scale.set(1,1.14,0.5);\n  const lidP=new THREE.Group();e.add(lidP);")
R("const lidMat=toon('#f39a4a',{side:THREE.DoubleSide});","const lidMat=new THREE.MeshPhysicalMaterial({color:'#f39a4a',roughness:0.82,sheen:1,sheenColor:new THREE.Color('#ffdcb0'),side:THREE.DoubleSide});")

# ---------- house: taller door so the cat fits ----------
R("const w=0.52,h=0.6,d=0.46,T=0.045","const w=0.54,h=0.78,d=0.48,T=0.045")
R("hole.moveTo(-0.15,0);hole.lineTo(0.15,0);hole.lineTo(0.15,0.3);hole.absarc(0,0.3,0.15,0,Math.PI,false);hole.lineTo(-0.15,0);",
  "hole.moveTo(-0.16,0);hole.lineTo(0.16,0);hole.lineTo(0.16,0.4);hole.absarc(0,0.4,0.16,0,Math.PI,false);hole.lineTo(-0.16,0);")
R("heart.position.set(HOUSE.x,HOUSE.y+0.85+","heart.position.set(HOUSE.x,HOUSE.y+1.02+")
s=s.replace("const builds=[];","const builds=[];const G=18;",1)

# ---------- physics: ballistic jumps, distance-driven gait ----------
R("const D=()=>({pos:V(0,0,0),","const D=()=>({air:false,stride:0.42,stance:0.6,pos:V(0,0,0),")
R("function walk(t0,t1,A,B,extra){acts.push({t0,t1,f:(u,t)=>{const s=D();s.pos=A.clone().lerp(B,u);s.yaw=yawTo(A,B);s.walk=t*14;extra&&extra(s,u,t);return s;}});}",
"function walk(t0,t1,A,B,extra,run){acts.push({t0,t1,f:(u,t)=>{const s=D();const k=u<0.12?u*u/0.24/0.12*0.12:(u>0.88?1-(1-u)*(1-u)/0.24:u-0.06);s.pos=A.clone().lerp(B,cl(k/0.88));if(run){s.stride=0.55;s.stance=0.45;}s.walk=0.0001+A.distanceTo(s.pos)/s.stride*Math.PI*2;s.yaw=yawTo(A,B);extra&&extra(s,u,t);return s;}});}")
R("""  const c=0.12,l=0.12,fl=T-c-l;
  if(lt<c){s.pos=A.clone();s.squash=-0.18*Math.sin(lt/c*Math.PI);}
  else if(lt<c+fl){const v=(lt-c)/fl;s.pos=A.clone().lerp(B,ease(v));s.pos.y=lerp(A.y,B.y,v)+Math.sin(v*Math.PI)*h;s.stretch=Math.sin(v*Math.PI);s.pitch=-0.35*Math.cos(v*Math.PI)*Math.sign(B.y-A.y||1);}
  else{s.pos=B.clone();s.squash=-0.14*Math.sin(cl((lt-c-fl)/l)*Math.PI);}""",
"""  const c=Math.min(0.15,T*0.3),l=Math.min(0.1,T*0.2),fl=T-c-l;const dy=B.y-A.y,vy0=(dy+G*fl*fl/2)/fl;
  if(lt<c){s.pos=A.clone();const k=lt/c;s.squash=-0.22*Math.sin(k*Math.PI/2);s.pitch=(dy>0.3?-0.25:0.1)*k;s.sit=0;}
  else if(lt<c+fl){const tau=lt-c,v=tau/fl;s.air=true;s.pos=A.clone().lerp(B,v);s.pos.y=A.y+vy0*tau-G*tau*tau/2;
    const vy=vy0-G*tau,vh=Math.hypot(B.x-A.x,B.z-A.z)/fl;s.pitch=cl(-Math.atan2(vy,Math.max(vh,0.8))*0.7,-0.9,0.9);s.stretch=cl(Math.hypot(vy,vh)/5,0,1)*(v<0.85?1:(1-v)/0.15);}
  else{s.pos=B.clone();}""")
# wall jump -> ballistic
R("""acts.push({t0:6.4,t1:7.15,f:(u,t)=>{const s=D();s.yaw=yawTo(FL,V(-1.45,0,-2.4));
  const up=u<0.45?u/0.45:1-(u-0.45)/0.55;s.pos=W0.clone().lerp(WAPEX,Math.min(1,u/0.45)*(u<0.45?1:1-(u-0.45)/0.55*0.6));
  s.pos.y=Math.sin(up*Math.PI/2)*0.95;s.stand=u<0.45?u/0.45*0.9:0.9*(1-(u-0.45)/0.55);s.paw=u>0.3&&u<0.7?1:0;return s;}});""",
"""acts.push({t0:6.4,t1:7.15,f:(u,t)=>{const s=D();s.yaw=yawTo(FL,V(-1.45,0,-2.4));const lt=t-6.4,vy0=Math.sqrt(2*G*0.95),tu=vy0/G;const LND=V(-1.13,0,-1.89);
  if(lt<2*tu){s.air=true;s.pos.y=Math.max(0,vy0*lt-G*lt*lt/2);if(lt<tu)s.pos.copy(W0.clone().lerp(WAPEX,lt/tu)).setY(vy0*lt-G*lt*lt/2);else{const p=WAPEX.clone().lerp(LND,(lt-tu)/tu);s.pos.set(p.x,Math.max(0,vy0*lt-G*lt*lt/2),p.z);}
    s.stand=lt<tu?0.95*Math.min(1,lt/(tu*0.6)):0.95*(1-(lt-tu)/tu);s.paw=lt>tu*0.6&&lt<tu*1.25?1:0;}
  else{s.pos=LND.clone();}return s;}});""")
R("s.squash=-0.15*Math.sin(cl((t-7.15)/0.2)*Math.PI);s.sit=","s.sit=")
R("hold(20.7,21.05,SP,Math.PI*0.6,(s,u,t)=>{s.poof=ease(cl(u*3));s.pos.y+=Math.sin(u*Math.PI)*0.18;s.earBack=1;});",
  "hold(20.7,21.05,SP,Math.PI*0.6,(s,u,t)=>{s.poof=ease(cl(u*3));const tau=u*0.35,v0=G*0.35/2;s.pos.y+=v0*tau-G*tau*tau/2;s.air=u>0.02&&u<0.98;s.earBack=1;});")
# hiding route that goes around the plant pot
R("const FH=V(-0.2,0,-1.35),HIDE=V(-1.78,0,-2.2);","const FH=V(-0.2,0,-1.35),HIDE=V(-2.3,0,-2.12),HW=V(-2.2,0,-1.5);")
R("walk(21.4,22.0,FH,HIDE,(s,u,t)=>{s.poof=1;s.earBack=1;s.walk=t*22;});",
  "walk(21.4,21.78,FH,HW,(s)=>{s.poof=1;s.earBack=1;},true);walk(21.78,22.0,HW,HIDE,(s)=>{s.poof=1;s.earBack=1;},true);")
R("hold(22.0,25.3,HIDE,0.4,","hold(22.0,25.3,HIDE,Math.PI/2,")
R("walk(25.3,26.3,HIDE,HF);","walk(25.3,25.6,HIDE,HW);walk(25.6,26.3,HW,HF);")
R("[22.4,-1.0,0.55,-1.75,5.6,1.2,-0.25]","[22.4,-1.5,0.55,-1.75,5.4,1.2,-0.3]")

# ---------- falling build pieces with gravity + bounce ----------
R("  builds.forEach((b,i)=>{const u=(t-b.t0)/0.3;b.g.visible=u>=0;if(u<0){puffs[i].forEach(m=>m.visible=false);return;}\n    b.g.scale.setScalar(Math.max(0.001,backOut(cl(u))));\n    const after=t-b.t0;if(!b.c)b.c=bounds(b.g).getCenter(V());",
"""  builds.forEach((b,i)=>{if(!b.base){b.base=b.g.position.clone();b.h0=b.g===house?0:(b.g.position.distanceTo(BOWL)<0.01?0.9:2.2);b.tilt=[Math.sin(i*7.1)*0.18,Math.cos(i*3.3)*0.14];}
    b.g.visible=t>=b.t0;if(!b.g.visible){puffs[i].forEach(m=>m.visible=false);return;}
    let after;
    if(b.h0===0){const u=(t-b.t0)/0.35;const sq=Math.exp(-u*4)*Math.sin(u*9)*0.25;b.g.scale.set(Math.max(0.001,backOut(cl(u)))*(1+sq*0.4),Math.max(0.001,backOut(cl(u)))*(1-sq),Math.max(0.001,backOut(cl(u)))*(1+sq*0.4));after=t-b.t0;}
    else{const tf=Math.sqrt(2*b.h0/G),tl=t-b.t0;let off=0,tau=tl-tf;
      if(tl<tf)off=b.h0-G*tl*tl/2;else{let v=G*tf*0.3,tt=tau;while(v>0.25){const tb=2*v/G;if(tt<tb){off=v*tt-G*tt*tt/2;break;}tt-=tb;v*=0.3;}}
      b.g.position.set(b.base.x,b.base.y+off,b.base.z);
      const imp=Math.max(0,tau),sq=tau>0?Math.exp(-imp*9)*Math.sin(imp*30)*0.16:0;b.g.scale.set(1+sq*0.5,1-sq,1+sq*0.5);
      const tw=tau<0?1:Math.exp(-imp*7)*Math.cos(imp*16);b.g.rotation.set(b.tilt[0]*tw,0,b.tilt[1]*tw);
      after=tau;}
    if(!b.c&&after>=0){b.c=b.base.clone();b.c.y=b.base.y+0.05;}if(!b.c){puffs[i].forEach(m=>m.visible=false);return;}""")
R("m.position.set(b.c.x+Math.cos(ang)*(0.25+q*0.45),b.c.y+Math.sin(ang)*(0.15+q*0.3),b.c.z+0.3);",
  "m.position.set(b.c.x+Math.cos(ang)*(0.3+q*0.55),b.c.y+0.04+q*0.12+Math.abs(Math.sin(ang))*0.05,b.c.z+Math.sin(ang)*(0.25+q*0.4));")

# ---------- bowl: tipping rigid body ----------
R("  const fp=ease(cl((t-30.3)/0.35));ob.rotation.z=fp*Math.PI*0.95;ob.position.x=-0.13-fp*0.22;oldBowl.visible=t<31.3;",
"""  {let th=0,w=0;if(t>30.3){w=7.6;const dt=1/480;for(let x=30.3;x<t;x+=dt){w+=30*Math.sin(th-1.15)*dt;w*=0.9995;th+=w*dt;if(th>=Math.PI){th=Math.PI;w=-w*0.32;if(Math.abs(w)<0.4)w=0;}if(th<0){th=0;w=0;}}}
   ob.rotation.z=th;ob.position.x=-0.13-th*0.045;ob.position.y=0.07*(1-Math.cos(th))/2*0+Math.max(0,Math.sin(th))*0.0+(th>Math.PI*0.5?0.07*(th-Math.PI*0.5)/(Math.PI*0.5):0);oldBowl.visible=t<31.3;}""")
R("  bulbs.forEach((b,i)=>{const on=","  bulbs.forEach((b,i)=>{if(!b.hdr){b.b.material.color.multiplyScalar(6);b.gl.material.toneMapped=false;b.hdr=1;}const on=")

# ---------- secondary motion simulation ----------
R("window.renderAt=function(t){",
r"""const sim={t:-1};
function simReset(){Object.assign(sim,{t:0,prev:null,vel:V(0,0,0),sq:0,sqv:0,ear:0,earv:0,ts:[0,0,0],tsv:[0,0,0],tb:[0,0,0],tbv:[0,0,0],air:false,lastVy:0,yaw:null,yawv:0});}
function simStep(t,dt){const s=catState(t);const p=s.pos.clone();if(!sim.prev){sim.prev=p.clone();sim.yaw=s.yaw;}
  const v=p.clone().sub(sim.prev).divideScalar(dt);const a=v.clone().sub(sim.vel).divideScalar(dt);if(a.length()>120)a.setLength(120);sim.prev=p;sim.vel=v;
  if(sim.air&&!s.air){const imp=Math.min(7,Math.abs(sim.lastVy));sim.sqv-=imp*0.9;sim.earv+=imp*2.2;}
  sim.air=s.air;if(s.air)sim.lastVy=v.y;
  sim.sqv+=(-170*sim.sq-15*sim.sqv)*dt;sim.sq+=sim.sqv*dt;
  let dy=s.yaw-sim.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;const ww=16;sim.yawv+=(ww*ww*dy-2*ww*sim.yawv)*dt;sim.yaw+=sim.yawv*dt;
  const th=-sim.yaw,ax=a.x*Math.cos(th)+a.z*Math.sin(th),az=-a.x*Math.sin(th)+a.z*Math.cos(th);
  sim.earv+=(-110*sim.ear-8*sim.earv-a.y*0.35-az*0.15)*dt;sim.ear+=sim.earv*dt;sim.ear=cl(sim.ear,-0.7,0.9);
  for(let i=0;i<3;i++){const k=[80,60,45][i],c=[6,5,4.2][i];
    const tS=i===0?cl(-ax*0.02-sim.yawv*0.05,-1,1):sim.ts[i-1],tB=i===0?cl(-a.y*0.012+az*0.008,-1,1):sim.tb[i-1];
    sim.tsv[i]+=(k*(tS-sim.ts[i])-c*sim.tsv[i])*dt;sim.ts[i]+=sim.tsv[i]*dt;sim.tbv[i]+=(k*(tB-sim.tb[i])-c*sim.tbv[i])*dt;sim.tb[i]+=sim.tbv[i]*dt;}}
function simTo(t){if(sim.t<0||t<sim.t-1e-6)simReset();const dt=1/240;while(sim.t+dt<=t+1e-9){sim.t+=dt;simStep(sim.t,dt);}}
function gait(ph,stance){const p=((ph/(2*Math.PI))%1+1)%1;if(p<stance)return [lerp(-1,1,p/stance),0];const q=(p-stance)/(1-stance);return [lerp(1,-1,(1-Math.cos(q*Math.PI))/2),Math.sin(q*Math.PI)];}
window.renderAt=function(t){
  simTo(t);""")
R("  cat.position.copy(s.pos);cat.rotation.y=s.yaw;","  cat.position.copy(s.pos);cat.rotation.y=sim.yaw;const SQ=s.squash+sim.sq;")
R("body.position.set(0,off.y*(s.stand>0||s.sit>0?1:0)+Math.abs(Math.sin(s.walk))*0.025-s.lie*0.12,",
  "body.position.set(0,off.y*(s.stand>0||s.sit>0?1:0)+(s.walk?Math.abs(Math.sin(s.walk*2))*0.018:0)-s.lie*0.12+Math.min(0,SQ)*0.12,")
R("body.scale.set((1-s.squash*0.3+s.lie*0.15)*poof,(1+s.squash+breath)*(1-s.lie*0.25)*poof,(1+s.stretch*0.18-s.squash*0.2-s.lie*0.15)*poof);",
  "body.scale.set((1-SQ*0.35+s.lie*0.15)*poof,(1+SQ+breath)*(1-s.lie*0.25)*poof,(1+s.stretch*0.16-SQ*0.25-s.lie*0.15)*poof);")
R("  legs.forEach((l,i)=>{const ph=(i===0||i===3)?0:Math.PI;let rx=Math.sin(s.walk+ph)*0.55*(s.walk?1:0)+s.stretch*(i<2?-0.8:0.8);",
  "  const AMP=Math.asin(cl(s.stance*s.stride/0.38,0,0.95));\n  legs.forEach((l,i)=>{const ph=[0.25,0.75,0,0.5][i]*Math.PI*2;const gt=s.walk?gait(s.walk+ph,s.stance):[0,0];let rx=gt[0]*AMP+s.stretch*(i<2?-0.9:0.9)+(SQ<0?-SQ*(i<2?0.6:-0.6):0);")
R("    l.rotation.x=rx;l.scale.y=1-s.lie*0.95+0.001;});","    l.rotation.x=rx;l.scale.y=(1-s.lie*0.95+0.001)*(1-gt[1]*0.22)*(1+Math.min(0,SQ)*0.6);});")
R("e.rotation.x=-s.earBack*0.5+tw*0.6;});","e.rotation.x=-s.earBack*0.5+tw*0.6+sim.ear*0.6;});")
R("""  const tp=[];for(let i=0;i<10;i++){const u=i/9;const sway=Math.sin(t*3-i*0.5)*0.12*(1-s.lie);
    let x=sway*u*2,y=0.27+u*0.32*(1-s.lie)+Math.sin(u*2)*0.05,z=-0.3-u*0.12;""",
"""  const tp=[];let cx=0,cy=0.3,cz=-0.3;for(let i=0;i<10;i++){const u=i/9,sg=Math.min(2,Math.floor(u*3));
    const pitch=0.45+u*1.55+sim.tb[sg]*(0.5+u)-s.poof*0.3*u,yawA=Math.sin(t*2.3-i*0.45)*0.22*u+sim.ts[sg]*(0.6+u*1.2);
    if(i>0){cx+=Math.sin(yawA)*Math.cos(pitch)*0.052;cy+=Math.sin(pitch)*0.052;cz+=-Math.cos(yawA)*Math.cos(pitch)*0.052;}
    let x=cx,y=cy,z=cz;""")
open('cat4.html','w').write(s)
print("ok", s.count("RB("))
