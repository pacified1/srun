import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.45;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x020714);
scene.fog=new THREE.FogExp2(0x031329,.018);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,180);
camera.position.set(0,0,0);
const clock=new THREE.Clock();
const cyan=new THREE.MeshBasicMaterial({color:0x20eaff});
const cyanDim=new THREE.MeshBasicMaterial({color:0x087caa,wireframe:true,transparent:true,opacity:.34});
const pink=new THREE.MeshBasicMaterial({color:0xff42c6});
const white=new THREE.MeshBasicMaterial({color:0xdffaff});
const tunnelRadius=13, tunnelLength=145, segment=5.2;
let running=false,dead=false,elapsed=0,distance=0,velocity=1500,gates=1,lane=0,targetLane=0,boosting=false;
const tunnel=new THREE.Group();scene.add(tunnel);
const rings=[];
for(let z=-8;z>-tunnelLength;z-=segment){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(tunnelRadius,.045,5,80),new THREE.MeshBasicMaterial({color:0x36cfff,transparent:true,opacity:.42}));
  ring.position.z=z; tunnel.add(ring);rings.push(ring);
  const inner=new THREE.Mesh(new THREE.TorusGeometry(tunnelRadius-.18,.018,4,80),new THREE.MeshBasicMaterial({color:0xff42c6,transparent:true,opacity:.34}));
  inner.position.z=z-.15; tunnel.add(inner);
}
const panels=[];
for(let z=-10;z>-tunnelLength;z-=segment*2){
  for(let i=0;i<16;i+=2){
    const a=i*Math.PI*2/16;
    const geo=new THREE.BoxGeometry(2.3,3.1,.16);
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:(i%4===0?0x00cfff:0x075c91),transparent:true,opacity:.72}));
    m.position.set(Math.cos(a)*(tunnelRadius-.12),Math.sin(a)*(tunnelRadius-.12),z);
    m.lookAt(0,0,z); tunnel.add(m); panels.push(m);
  }
}
const starsGeo=new THREE.BufferGeometry(),starPositions=[];
for(let i=0;i<950;i++)starPositions.push((Math.random()-.5)*100,(Math.random()-.5)*100,-Math.random()*170);
starsGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
const stars=new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0x9beaff,size:.12,transparent:true,opacity:.8}));
scene.add(stars);

// Bright energy aperture at the far end of the tunnel.
const portal=new THREE.Group();scene.add(portal);portal.position.set(0,0,-112);
for(let i=0;i<9;i++){
  const r=2.1+i*.47;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.055+(i%3)*.025,8,100),new THREE.MeshBasicMaterial({color:i%2?0xff49d2:0x53f4ff,transparent:true,opacity:.85-i*.045}));
  ring.rotation.z=i*.17;portal.add(ring);
}
const core=new THREE.Mesh(new THREE.SphereGeometry(1.25,32,32),new THREE.MeshBasicMaterial({color:0xffffff}));
portal.add(core);
const glow=new THREE.PointLight(0x38dfff,55,48);portal.add(glow);

// Floating orange wireframe hazards.
const hazards=[];
const hazardGeo=new THREE.OctahedronGeometry(1.2,0);
function makeHazard(z){
  const g=new THREE.Group();
  const wire=new THREE.LineSegments(new THREE.EdgesGeometry(hazardGeo),new THREE.LineBasicMaterial({color:0xff8b45,transparent:true,opacity:.95}));
  wire.scale.setScalar(.9+Math.random()*.8);g.add(wire);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(1.05,.025,5,32),new THREE.MeshBasicMaterial({color:0xff4e9d,transparent:true,opacity:.8}));
  halo.rotation.x=Math.PI/2;g.add(halo);
  const a=Math.random()*Math.PI*2,rad=7.2+Math.random()*3.5;
  g.position.set(Math.cos(a)*rad,Math.sin(a)*rad,z);
  g.userData={spin:(Math.random()-.5)*2.5};scene.add(g);hazards.push(g);
}
for(let i=0;i<13;i++)makeHazard(-24-i*10);

const ship=new THREE.Group();scene.add(ship);ship.position.set(0,0,-5);
const shipMat=new THREE.MeshBasicMaterial({color:0x8cfaff,wireframe:true});
const shipBody=new THREE.Mesh(new THREE.ConeGeometry(.8,3.5,4),shipMat);shipBody.rotation.x=Math.PI/2;ship.add(shipBody);
const shipRing=new THREE.Mesh(new THREE.TorusGeometry(1.25,.035,5,40),pink);shipRing.position.z=.4;ship.add(shipRing);

function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));}
addEventListener('resize',resize);
function steer(v){targetLane=THREE.MathUtils.clamp(targetLane+v,-7.5,7.5);}
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')steer(-2.4);if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')steer(2.4);if(e.code==='Space'){boosting=true;e.preventDefault();}});
addEventListener('keyup',e=>{if(e.code==='Space')boosting=false;});
document.querySelector('#left').addEventListener('pointerdown',()=>steer(-2.4));
document.querySelector('#right').addEventListener('pointerdown',()=>steer(2.4));
document.querySelector('#boost').addEventListener('pointerdown',()=>boosting=true);
document.querySelector('#boost').addEventListener('pointerup',()=>boosting=false);
document.querySelector('#boost').addEventListener('pointerleave',()=>boosting=false);
let touchX=null;
canvas.addEventListener('pointerdown',e=>{touchX=e.clientX});
canvas.addEventListener('pointerup',e=>{if(touchX!==null){const dx=e.clientX-touchX;if(Math.abs(dx)>18)steer(dx>0?2.2:-2.2);touchX=null;}});
const audio=document.querySelector('#bgm');
const mute=document.querySelector('#mute');
mute.addEventListener('click',()=>{audio.muted=!audio.muted;mute.innerHTML=audio.muted?'♫ <span>MUSIC OFF</span>':'♫ <span>MUSIC ON</span>';});
function start(){document.querySelector('#overlay').classList.add('hidden');document.querySelector('#gameover').classList.add('hidden');audio.play().catch(()=>{});running=true;dead=false;elapsed=0;distance=0;velocity=1500;gates=1;targetLane=0;lane=0;hazards.forEach((h,i)=>{h.position.z=-24-i*10;});}
document.querySelector('#start').addEventListener('click',start);
document.querySelector('#restart').addEventListener('click',start);

function endGame(){running=false;dead=true;document.querySelector('#final-score').textContent='DISTANCE '+String(Math.floor(distance)).padStart(6,'0');document.querySelector('#gameover').classList.remove('hidden');}
function update(dt){
 if(!running)return;
 elapsed+=dt;
 const boost=boosting?1.9:1;
 velocity=THREE.MathUtils.lerp(velocity,1500*boost,dt*2);
 const move=dt*(boost?36:27);
 distance+=move*12;
 lane=THREE.MathUtils.damp(lane,targetLane,7,dt);
 ship.position.x=lane*.55;
 ship.rotation.z=THREE.MathUtils.damp(ship.rotation.z,-(targetLane-lane)*.055,6,dt);
 camera.fov=THREE.MathUtils.damp(camera.fov,boosting?91:76,4,dt);camera.updateProjectionMatrix();
 tunnel.position.z+=move;
 rings.forEach(r=>{if(r.position.z+tunnel.position.z>3)r.position.z-=tunnelLength;});
 panels.forEach(p=>{if(p.position.z+tunnel.position.z>3)p.position.z-=tunnelLength;});
 if(tunnel.position.z>segment)tunnel.position.z=0;
 hazards.forEach(h=>{
   h.position.z+=move;h.rotation.x+=dt*h.userData.spin;h.rotation.y+=dt*1.2;
   if(h.position.z>2){h.position.z=-125-Math.random()*35;const a=Math.random()*Math.PI*2,rad=7+Math.random()*4;h.position.x=Math.cos(a)*rad;h.position.y=Math.sin(a)*rad;gates+=Math.random()>.65?1:0;}
   const dx=h.position.x-ship.position.x,dy=h.position.y;
   if(h.position.z>-4&&h.position.z<0&&Math.hypot(dx,dy)<1.65)endGame();
 });
 portal.rotation.z+=dt*.22;portal.rotation.y=Math.sin(elapsed*.35)*.12;
 stars.position.z+=move*.22;if(stars.position.z>20)stars.position.z=0;
 document.querySelector('#speed').textContent=String(Math.floor(velocity)).padStart(4,'0');
 document.querySelector('#gates').textContent='x'+String(gates).padStart(2,'0');
 document.querySelector('#score').textContent='DISTANCE '+String(Math.floor(distance)).padStart(6,'0');
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera);}
animate();
