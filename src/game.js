{
const $=id=>document.getElementById(id);
const S=()=>innerWidth<640?2:3;
const setS=()=>document.documentElement.style.setProperty('--s',S());
setS();
addEventListener('pointerdown',()=>{if(typeof aud==='function'){aud();}},{once:false});
for(const b of document.querySelectorAll('.btn')){b.addEventListener('click',()=>{if(window.__play)window.__play('random/click',.5);});b.style.backgroundImage=`url(${b.disabled?TX.btn_off:TX.btn})`;
  b.addEventListener('mouseenter',()=>{if(!b.disabled)b.style.backgroundImage=`url(${TX.btn_hover})`});
  b.addEventListener('mouseleave',()=>{if(!b.disabled)b.style.backgroundImage=`url(${TX.btn})`});}
$('menu').style.backgroundImage=`url(${TX.menu_bg})`;
$('hbimg').src=TX.hotbar;$('sel').src=TX.sel;
for(const id of ['chA','chL','chR'])$(id).src=TX.cross;

if(!window.THREE){$('bPlay').textContent='Could not load 3D engine';}
else start();

function start(){
const T=THREE, touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
if(touch)document.body.classList.add('touch');
const renderer=new T.WebGLRenderer({canvas:$('c'),antialias:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.xr.enabled=true;
let xrOn=false,xrSession=null,ctrlR=null,ctrlL=null,turned=false,bWas=false;
const _q=new THREE.Quaternion();
function aim(o,d){if(xrOn&&ctrlR){ctrlR.getWorldPosition(o);d.set(0,0,-1).applyQuaternion(ctrlR.getWorldQuaternion(_q));}else{camera.getWorldPosition(o);camera.getWorldDirection(d);}}
const scene=new T.Scene();
// sound
const AC=window.AudioContext||window.webkitAudioContext;let actx=null;const sbuf={};
function aud(){try{if(!actx&&AC)actx=new AC();if(actx&&actx.state==='suspended')actx.resume();}catch(e){}return actx;}
function loadS(p){if(!sbuf[p])sbuf[p]=fetch('sounds/'+p+'.ogg').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((res,rej)=>actx.decodeAudioData(b,res,rej))).catch(()=>null);return sbuf[p];}
window.__play=(p,v)=>{aud();play(p,v);};
document.addEventListener('pointerdown',function f(){aud();if(state==='menu')music('menu');},{once:true});
const _cw=new THREE.Vector3(),_cd=new THREE.Vector3();
function play(p,vol=1,pitch=1,pos=null){const a=actx;if(!a)return;loadS(p).then(buf=>{if(!buf)return;const s=a.createBufferSource();s.buffer=buf;s.playbackRate.value=pitch;const gn=a.createGain();let v=vol,out=a.destination;
  if(pos){camera.getWorldPosition(_cw);const d=_cw.distanceTo(pos);v*=Math.max(0,1-d/16);if(v<.01)return;if(a.createStereoPanner){const pn=a.createStereoPanner();camera.getWorldDirection(_cd);const rx=-_cd.z,rz=_cd.x,l=Math.hypot(rx,rz)||1;const tx=pos.x-_cw.x,tz=pos.z-_cw.z,tl=Math.hypot(tx,tz)||1;pn.pan.value=Math.max(-1,Math.min(1,(tx*rx+tz*rz)/l/tl))*.8;pn.connect(out);out=pn;}}
  gn.gain.value=v*(window.__sfx??1);s.connect(gn);gn.connect(out);s.start();});}
const rn=n=>1+Math.floor(Math.random()*n);
const STEPN={grass:6,gravel:4,stone:6,wood:6,cloth:4};
const matOf=t=>({grass:'grass',dirt:'gravel',stone:'stone',cobblestone:'stone',planks:'wood',log:'wood',crafting_table:'wood',leaves:'grass',missing:'stone',chest:'wood',wool:'cloth',farmland:'gravel',crop_wheat:'grass',bed_foot:'wood',bed_head:'wood'}[t]||'stone');
const digS=(t,pos,v=1)=>play('dig/'+matOf(t)+rn(4),v,.8+Math.random()*.2,pos);
const stepS=t=>{const m=matOf(t);play('step/'+m+rn(STEPN[m]),.25,1);};
const mus=new Audio();mus.volume=.35;let musT=40,musWant=null;
function music(which){if(which===musWant)return;musWant=which;try{mus.pause();}catch(e){}
  if(which==='menu'){mus.src='sounds/music/menu/menu1.ogg';mus.loop=true;mus.play().catch(()=>{});}else{musT=20+Math.random()*40;}}
mus.addEventListener('ended',()=>{musT=60+Math.random()*120;});
function musicTick(dt){if(musWant!=='game'||!mus.paused)return;musT-=dt;if(musT<=0){musT=9999;const t=['calm1','hal1','piano1'][Math.floor(Math.random()*3)];mus.src='sounds/music/game/'+t+'.ogg';mus.loop=false;mus.play().catch(()=>{musT=30;});}}

const FOG=0xc98466;
scene.fog=new T.Fog(FOG,10,34);
const camera=new T.PerspectiveCamera(75,1,0.05,400);camera.rotation.order='YXZ';
const rig=new T.Group();scene.add(rig);rig.add(camera);
const eyeCam=new T.PerspectiveCamera(90,1,0.05,400);eyeCam.rotation.order='YXZ';

const loader=new T.TextureLoader();
const tex=src=>{const t=loader.load(src);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.generateMipmaps=false;return t};
const L=src=>new T.MeshLambertMaterial({map:tex(src)});
const M={ct_top:null,grass_top:L(TX.grass_top),grass_side:L(TX.grass_side),dirt:L(TX.dirt),stone:L(TX.stone),cobblestone:L(TX.cobblestone),planks:L(TX.planks),log:L(TX.log),log_top:L(TX.log_top),
  leaves:new T.MeshLambertMaterial({map:tex(TX.leaves),alphaTest:.5,side:T.DoubleSide}),
  plant:new T.MeshLambertMaterial({map:tex(TX.tallgrass),alphaTest:.5,side:T.DoubleSide})};
const TYPES={
  grass:{name:'Grass Block',mat:[M.grass_side,M.grass_side,M.grass_top,M.dirt,M.grass_side,M.grass_side],icon:[TX.grass_top,TX.grass_side,TX.grass_side]},
  dirt:{name:'Dirt',mat:M.dirt,icon:[TX.dirt,TX.dirt,TX.dirt]},
  stone:{name:'Stone',mat:M.stone,icon:[TX.stone,TX.stone,TX.stone]},
  cobblestone:{name:'Cobblestone',mat:M.cobblestone,icon:[TX.cobblestone,TX.cobblestone,TX.cobblestone]},
  planks:{name:'Oak Wood Planks',mat:M.planks,icon:[TX.planks,TX.planks,TX.planks]},
  log:{name:'Oak Wood',mat:[M.log,M.log,M.log_top,M.log_top,M.log,M.log],icon:[TX.log_top,TX.log,TX.log]},
  missing:{name:'tile.missing.name',mat:null,icon:[TX.missing,TX.missing,TX.missing]},
  crafting_table:{name:'Crafting Table',mat:null,icon:[TX.ct_top,TX.ct_front,TX.ct_side]},
  leaves:{name:'Oak Leaves',mat:M.leaves,icon:[TX.leaves,TX.leaves,TX.leaves]}};
for(const[o,nm]of[['bedrock','Bedrock'],['coal_ore','Coal Ore'],['iron_ore','Iron Ore'],['gold_ore','Gold Ore'],['diamond_ore','Diamond Ore'],['redstone_ore','Redstone Ore'],['lapis_ore','Lapis Lazuli Ore']])TYPES[o]={name:nm,mat:L(TX[o]),icon:[TX[o],TX[o],TX[o]]};
TYPES.missing.mat=L(TX.missing);M.missing=TYPES.missing.mat;{const ct=L(TX.ct_top),cf=L(TX.ct_front),cs=L(TX.ct_side);TYPES.crafting_table.mat=[cf,cs,ct,M.planks,cf,cs];}
{const fs=L(TX.furnace_side),ft=L(TX.furnace_top),ff=L(TX.furnace_front_off),fn=L(TX.furnace_front_on);
  TYPES.furnace={name:'Furnace',mat:[fs,fs,ft,ft,ff,fs],icon:[TX.furnace_top,TX.furnace_front_off,TX.furnace_side]};
  TYPES.furnace_lit={name:'Furnace',mat:[fs,fs,ft,ft,fn,fs],icon:[TX.furnace_top,TX.furnace_front_on,TX.furnace_side]};}
for(const[o,nm]of[['end_stone','End Stone'],['obsidian','Obsidian'],['stonebrick','Stone Bricks'],['stonebrick_mossy','Mossy Stone Bricks'],['stonebrick_cracked','Cracked Stone Bricks']])TYPES[o]={name:nm,mat:L(TX[o]),icon:[TX[o],TX[o],TX[o]]};
{const s=L(TX.endframe_side),tp=L(TX.endframe_top),te=L(TX.endframe_top_eye),es=L(TX.end_stone);
  TYPES.end_portal_frame={name:'End Portal',mat:[s,s,tp,es,s,s],icon:[TX.endframe_top,TX.endframe_side,TX.endframe_side]};
  TYPES.end_portal_frame_eye={name:'End Portal',mat:[s,s,te,es,s,s],icon:[TX.endframe_top_eye,TX.endframe_side,TX.endframe_side]};}
TYPES.end_portal={name:'End Portal',mat:null,flat:true};
for(const[o,nm]of[['netherrack','Netherrack'],['nether_brick','Nether Brick'],['soul_sand','Soul Sand'],['glowstone','Glowstone'],['quartz_ore','Nether Quartz Ore'],['dragon_egg','Dragon Egg']])TYPES[o]={name:nm,mat:L(TX[o]),icon:[TX[o],TX[o],TX[o]]};
TYPES.mob_spawner={name:'Monster Spawner',mat:new T.MeshLambertMaterial({map:tex(TX.mob_spawner),alphaTest:.5,side:T.DoubleSide}),icon:[TX.mob_spawner,TX.mob_spawner,TX.mob_spawner]};
const lavaTex=tex(TX.lava);lavaTex.repeat.set(1,1/20);const nportTex=tex(TX.nportal);nportTex.repeat.set(1,1/32);
TYPES.lava={name:'Lava',mat:new T.MeshBasicMaterial({map:lavaTex}),nolit:true,icon:[TX.lava,TX.lava,TX.lava]};
TYPES.nether_portal={name:'Portal',mat:null,flat:true};
TYPES.torch={name:'Torch',mat:null,flat:true};
TYPES.wool={name:'Wool',mat:L(TX.wool),icon:[TX.wool,TX.wool,TX.wool]};
{const fd=L(TX.farmland_dry);TYPES.farmland={name:'Farmland',mat:[M.dirt,M.dirt,fd,M.dirt,M.dirt,M.dirt],icon:[TX.farmland_dry,TX.dirt,TX.dirt]};}
TYPES.crop_wheat={name:'Crops',mat:null,flat:true};TYPES.bed_foot={name:'Bed',mat:null,flat:true};TYPES.bed_head={name:'Bed',mat:null,flat:true};
const cube=id=>!!TYPES[id]&&!TYPES[id].flat;
// light: instanceColor.r = sky light, .g = block light (0..1). uSky scales sky light with time of day.
const LU={uSky:{value:1},uLoc:{value:new T.Color(1,1,1)}};
function litMat(m){m.onBeforeCompile=s=>{s.uniforms.uSky=LU.uSky;s.uniforms.uLoc=LU.uLoc;
  s.fragmentShader='uniform float uSky;uniform vec3 uLoc;\nfloat lcf(float l){float f=clamp(l/15.,0.,1.);return f/((1.-f)*3.+1.);}\n'+s.fragmentShader.replace('#include <color_fragment>',
  '#ifdef USE_COLOR\nfloat sk=lcf(vColor.r*15.*uSky),bk=lcf(vColor.g*15.);vec3 F=max(vec3(pow(sk,.8)),pow(bk,.95)*vec3(1.,.88,.7));diffuseColor.rgb*=max(F,vec3(.06));\n#else\ndiffuseColor.rgb*=uLoc;\n#endif');};return m;}
{const ls=new Set([M.plant]);for(const t in TYPES){const m=TYPES[t].mat;if(m&&!TYPES[t].nolit)(Array.isArray(m)?m:[m]).forEach(x=>ls.add(x));}ls.forEach(litMat);}

// world
const N=40,MAXY=64,world=new Map(),plants=new Set();
const key=(x,y,z)=>x+','+y+','+z;
const has=(x,y,z)=>{if(y<0)return true;const t=world.get(key(x,y,z));return !!t&&t!=='torch'&&t!=='end_portal'&&t!=='nether_portal'&&t!=='lava'&&t!=='crop_wheat';};
let seed=1993;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const H=(x,z)=>Math.floor(34+2*Math.sin(x*.21)+1.5*Math.cos(z*.17)+1.5*Math.sin((x+z)*.11));
for(let x=0;x<N;x++)for(let z=0;z<N;z++){const h=H(x,z);for(let y=0;y<=h;y++){let t=y===h?'grass':y>h-4?'dirt':'stone';if(y===0||(y<5&&rnd()<(5-y)/5))t='bedrock';world.set(key(x,y,z),t);}}
for(const[t,cnt,ymax,size]of[['coal_ore',125,60,14],['iron_ore',110,40,8],['lapis_ore',6,22,6],['gold_ore',12,20,8],['redstone_ore',40,12,7],['diamond_ore',6,11,7]])
  for(let i=0;i<cnt;i++){let x=Math.floor(rnd()*N),y=1+Math.floor(rnd()*ymax),z=Math.floor(rnd()*N);for(let s=0;s<size;s++){const k=key(x,y,z);if(world.get(k)==='stone')world.set(k,t);const r=Math.floor(rnd()*6);if(r===0)x++;else if(r===1)x--;else if(r===2)y++;else if(r===3)y--;else if(r===4)z++;else z--;}}
const cave=(x,y,z)=>Math.sin(x*.23+Math.sin(z*.17)*1.7)+Math.sin(z*.21+Math.sin(y*.29)*1.5)+Math.sin(y*.31+Math.sin(x*.19)*1.3);
for(let x=0;x<N;x++)for(let z=0;z<N;z++){const h=H(x,z);for(let y=6;y<h-5;y++)if(cave(x,y,z)>2.05){const k=key(x,y,z);if(world.get(k)!=='bedrock')world.delete(k);}}
const setIf=(x,y,z,t)=>{if(!world.has(key(x,y,z)))world.set(key(x,y,z),t)};
// end test: portal room under the hill (no rnd() here, keeps the rest of the seed identical)
const PR={x:9,y:8,z:31},RING=[];for(let i=-1;i<=1;i++)RING.push([PR.x+i,PR.z-2],[PR.x+i,PR.z+2],[PR.x-2,PR.z+i],[PR.x+2,PR.z+i]);
for(let x=PR.x-5;x<=PR.x+5;x++)for(let z=PR.z-5;z<=PR.z+5;z++)for(let y=PR.y-1;y<=PR.y+6;y++){const edge=Math.abs(x-PR.x)===5||Math.abs(z-PR.z)===5||y===PR.y-1||y===PR.y+6,h=(x*7+z*13+y*5)%11;
  if(edge)world.set(key(x,y,z),h===0?'stonebrick_cracked':h<3?'stonebrick_mossy':'stonebrick');else world.delete(key(x,y,z));}
RING.forEach(([x,z],i)=>world.set(key(x,PR.y,z),[2,7,9,10].includes(i)?'end_portal_frame':'end_portal_frame_eye'));
const NP={x:PR.x,y:PR.y+1,z:PR.z+4};for(let x=NP.x-1;x<=NP.x+2;x++)for(let y=NP.y-1;y<=NP.y+3;y++)if(x===NP.x-1||x===NP.x+2||y===NP.y-1||y===NP.y+3)world.set(key(x,y,NP.z),'obsidian');
const roomChestPos=[PR.x+3,PR.y,PR.z-3];world.set(key(...roomChestPos),'chest');
const trees=[];
for(let i=0;i<9;i++){const x=3+Math.floor(rnd()*(N-6)),z=3+Math.floor(rnd()*(N-6));if(Math.abs(x-N/2)<3&&Math.abs(z-N/2)<3)continue;trees.push([x,z]);
  const h=H(x,z),th=4+Math.floor(rnd()*2);for(let y=1;y<=th;y++)world.set(key(x,h+y,z),'log');
  const top=h+th;
  for(let dy=-1;dy<=0;dy++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){if(Math.abs(dx)==2&&Math.abs(dz)==2&&rnd()<.6)continue;setIf(x+dx,top+dy,z+dz,'leaves');}
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(dx&&dz&&rnd()<.5)continue;setIf(x+dx,top+1,z+dz,'leaves');}
  for(const[dx,dz]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])setIf(x+dx,top+2,z+dz,'leaves');}
for(const[x,z]of[[33,7],[34,7],[33,8],[6,34]]){const h=H(x,z);world.set(key(x,h,z),'missing');}
{const h=H(30,30);world.set(key(30,h+4,30),'missing');}
const SPX=Math.floor(N/2),SPZ=Math.floor(N/2);
const chestPos=[SPX+2,H(SPX+2,SPZ-1)+1,SPZ-1];world.set(key(...chestPos),'chest');
for(let x=0;x<N;x++)for(let z=0;z<N;z++){const h=H(x,z);if(Math.abs(x-SPX)<=3&&Math.abs(z-SPZ)<=3)continue;if(rnd()<.13&&!world.has(key(x,h+1,z)))plants.add(key(x,h+1,z));}
// edits (for saving)
let edits=new Map();const facing=new Map(),attach=new Map(),furn=new Map(),portalSet=new Set(),nportSet=new Set(),bedSet=new Set(),cropSet=new Set(),crops=new Map(),BDIR=[[1,0],[0,1],[-1,0],[0,-1]];
// light grid
const LA=N*MAXY*N,opq=new Uint8Array(LA),skyL=new Uint8Array(LA),blkL=new Uint8Array(LA),torchSet=new Set(),emitSet=new Set();
const li=(x,y,z)=>(x*MAXY+y)*N+z,inW=(x,y,z)=>x>=0&&z>=0&&x<N&&z<N&&y>=0&&y<MAXY;
const OPQ=t=>!t||t==='torch'||t==='chest'||t==='crop_wheat'||t==='bed_foot'||t==='bed_head'||t==='end_portal'||t==='nether_portal'||t==='mob_spawner'?0:t==='leaves'?1:2,EMIT={torch:14,furnace_lit:13,end_portal:15,glowstone:15,lava:15,nether_portal:11};
function syncCell(k,x,y,z,t){if(inW(x,y,z))opq[li(x,y,z)]=OPQ(t);if(t==='torch')torchSet.add(k);else torchSet.delete(k);if(t==='end_portal')portalSet.add(k);else portalSet.delete(k);if(t==='nether_portal')nportSet.add(k);else nportSet.delete(k);if(t==='bed_foot')bedSet.add(k);else bedSet.delete(k);if(t==='crop_wheat')cropSet.add(k);else cropSet.delete(k);if(EMIT[t])emitSet.add(k);else emitSet.delete(k);}
function syncOpq(){opq.fill(0);torchSet.clear();bedSet.clear();cropSet.clear();emitSet.clear();portalSet.clear();nportSet.clear();for(const[k,t]of world){const[x,y,z]=k.split(',').map(Number);syncCell(k,x,y,z,t);}}
function spread(q,A){let h=0;while(h<q.length){const i=q[h++],v=A[i];if(v<=1)continue;const z=i%N,xy=(i-z)/N,y=xy%MAXY,x=(xy-y)/MAXY;
  const go=j=>{const o=opq[j];if(o===2)return;const nv=v-1-o;if(nv>A[j]){A[j]=nv;q.push(j);}};
  if(x>0)go(i-MAXY*N);if(x<N-1)go(i+MAXY*N);if(y>0)go(i-N);if(y<MAXY-1)go(i+N);if(z>0)go(i-1);if(z<N-1)go(i+1);}}
function computeLight(){skyL.fill(0);blkL.fill(0);const q=[];
  for(let x=0;x<N;x++)for(let z=0;z<N;z++)for(let y=MAXY-1;y>=0;y--){const i=li(x,y,z);if(opq[i])break;skyL[i]=15;q.push(i);}
  for(let a=0;a<N;a++)for(let y=0;y<MAXY;y++)for(const[x,z]of[[0,a],[N-1,a],[a,0],[a,N-1]]){const i=li(x,y,z);if(!opq[i]&&skyL[i]<14){skyL[i]=14;q.push(i);}}
  spread(q,skyL);const q2=[];
  for(const k of emitSet){const[x,y,z]=k.split(',').map(Number);if(!inW(x,y,z))continue;const i=li(x,y,z);blkL[i]=EMIT[world.get(k)]||0;q2.push(i);}
  spread(q2,blkL);}
// light seen by a block's faces (packed sky*16+block)
function dispL(x,y,z){let s=0,b=0;const nb=(x,y,z)=>{if(y>=MAXY||x<0||z<0||x>=N||z>=N){if(y>=0&&s<15)s=15;return;}if(y<0)return;const i=li(x,y,z);if(opq[i]===2)return;if(skyL[i]>s)s=skyL[i];if(blkL[i]>b)b=blkL[i];};
  if(inW(x,y,z)&&opq[li(x,y,z)]<2)nb(x,y,z);nb(x+1,y,z);nb(x-1,y,z);nb(x,y+1,z);nb(x,y-1,z);nb(x,y,z+1);nb(x,y,z-1);return s*16+b;}
function lightAt(x,y,z){x=Math.floor(x);y=Math.floor(y);z=Math.floor(z);if(!inW(x,y,z))return y<0?0:240;const i=li(x,y,z);return opq[i]<2?skyL[i]*16+blkL[i]:dispL(x,y,z);}
const lcf=l=>{const f=Math.max(0,Math.min(1,l/15));return f/((1-f)*3+1);};
function lightCol(x,y,z,c){const p=lightAt(x,y,z),sk=lcf((p>>4)*LU.uSky.value),bk=lcf(p&15),S=Math.pow(sk,.8),B=Math.pow(bk,.95),f=v=>Math.max(v,.06);c.setRGB(f(Math.max(S,B)),f(Math.max(S,B*.88)),f(Math.max(S,B*.7)));return c;}
function setB(x,y,z,t){const k=key(x,y,z);if(t)world.set(k,t);else world.delete(k);edits.set(k,t||'');syncCell(k,x,y,z,t);if(!t||t==='torch'||!t.startsWith('furnace')){facing.delete(k);}if(t!=='torch')attach.delete(k);if(t!=='crop_wheat')crops.delete(k);}

// meshes (8x8 chunks)
const box=new T.BoxGeometry(1,1,1),mx=new T.Matrix4(),CH=8,NCH=Math.ceil(N/CH),cmesh={};
const cross=(()=>{const g=new T.BufferGeometry(),p=[],u=[],n=[],idx=[];
  for(const a of[Math.PI/4,-Math.PI/4]){const c=Math.cos(a)*.5,s=Math.sin(a)*.5,o=p.length/3;
    p.push(-c,0,-s, c,0,s, c,1,s, -c,1,-s);u.push(0,0,1,0,1,1,0,1);for(let i=0;i<4;i++)n.push(0,1,0);idx.push(o,o+1,o+2,o,o+2,o+3);}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(idx);return g})();
const plantMesh=new T.InstancedMesh(cross,M.plant,N*N);plantMesh.frustumCulled=false;scene.add(plantMesh);
const open=(x,y,z)=>{const t=y<0?'stone':world.get(key(x,y,z));return !t||t==='leaves'||t==='chest'||t==='torch'||t==='crop_wheat'||t==='bed_foot'||t==='bed_head'||t==='end_portal'||t==='nether_portal'||t==='mob_spawner'};
const portTex=tex(TX.end_portal);portTex.wrapS=portTex.wrapT=T.RepeatWrapping;portTex.magFilter=T.NearestFilter;
const portMat=new T.ShaderMaterial({uniforms:{map:{value:portTex},t:{value:0}},side:T.DoubleSide,
  vertexShader:'varying vec2 vW;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform sampler2D map;uniform float t;varying vec2 vW;void main(){vec3 c=vec3(.02,.04,.05);for(int i=0;i<4;i++){float f=float(i),a=f*1.7+.3;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 uv=r*vW*(.09+f*.045)+vec2(t*.011*(f+1.),t*.007);c+=texture2D(map,uv).r*vec3(.08+f*.06,.3-f*.03,.28+f*.07)*.7;}gl_FragColor=vec4(c,1.);}'});
const portalMesh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),portMat,64);portalMesh.count=0;portalMesh.frustumCulled=false;scene.add(portalMesh);
const nportMesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:nportTex,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}),64);nportMesh.count=0;nportMesh.frustumCulled=false;scene.add(nportMesh);
const torchGeo=(()=>{const g=new T.BoxGeometry(2/16,10/16,2/16),uv=g.attributes.uv,u0=7/16,u1=9/16;
  for(let f=0;f<6;f++){const vt=f===2?.625:f===3?.125:.625,vb=f===2?.5:0;for(let k=0;k<4;k++)uv.setXY(f*4+k,k%2?u1:u0,k<2?vt:vb);}uv.needsUpdate=true;return g;})();
const torchMesh=new T.InstancedMesh(torchGeo,new T.MeshBasicMaterial({map:tex(TX.torch)}),512);torchMesh.frustumCulled=false;torchMesh.count=0;scene.add(torchMesh);
const cropGeo=(()=>{const g=new T.BufferGeometry(),p=[],u=[],idx=[];const q=(a,b,c,d)=>{const o=p.length/3;p.push(...a,...b,...c,...d);u.push(0,0,1,0,1,1,0,1);idx.push(o,o+1,o+2,o,o+2,o+3);};
  for(const o of[-.25,.25]){q([o,0,-.5],[o,0,.5],[o,1,.5],[o,1,-.5]);q([-.5,0,o],[.5,0,o],[.5,1,o],[-.5,1,o]);}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(new Array(p.length).fill(0).map((_,i)=>i%3===1?1:0),3));g.setIndex(idx);return g;})();
const cropMesh=[...Array(8)].map((_,i)=>{const m=new T.InstancedMesh(cropGeo,litMat(new T.MeshLambertMaterial({map:tex(TX['wheat'+i]),alphaTest:.5,side:T.DoubleSide})),256);m.count=0;m.frustumCulled=false;m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(256*3).fill(1),3);scene.add(m);return m;});
function rebuildCrops(){cropMesh.forEach(m=>{m.count=0;m.userData.pos=[];});for(const k of cropSet){const[x,y,z]=k.split(',').map(Number),m=cropMesh[Math.min(7,crops.get(k)||0)];if(m.count>=256)continue;mx.makeTranslation(x+.5,y,z+.5);m.setMatrixAt(m.count++,mx);m.userData.pos.push(x,y,z);}
  cropMesh.forEach(m=>{m.instanceMatrix.needsUpdate=true;colorMesh(m,true);});}
// beds: local +x points from the foot half to the head half
const bedM={};for(const n of['bed_head_top','bed_feet_top','bed_head_side','bed_feet_side','bed_head_end','bed_feet_end'])bedM[n]=litMat(new T.MeshLambertMaterial({map:tex(TX[n]),alphaTest:.5,side:T.DoubleSide}));
function bedGeo(head){const g=new T.BufferGeometry(),p=[],u=[],idx=[],h=9/16;let gs=0;const q=(a,b,c,d,uv)=>{const o=p.length/3;p.push(...a,...b,...c,...d);u.push(...uv);idx.push(o,o+1,o+2,o,o+2,o+3);};
  q([-.5,h,.5],[.5,h,.5],[.5,h,-.5],[-.5,h,-.5],[0,0,1,0,1,1,0,1]);g.addGroup(0,6,0);
  q([-.5,0,.5],[.5,0,.5],[.5,1,.5],[-.5,1,.5],[0,0,1,0,1,1,0,1]);q([.5,0,-.5],[-.5,0,-.5],[-.5,1,-.5],[.5,1,-.5],[1,0,0,0,0,1,1,1]);g.addGroup(6,12,1);
  const e=head?.5:-.5;q([e,0,.5],[e,0,-.5],[e,1,-.5],[e,1,.5],[0,0,1,0,1,1,0,1]);g.addGroup(18,6,2);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();
  const n=head?'head':'feet';return{g,m:[bedM['bed_'+n+'_top'],bedM['bed_'+n+'_side'],bedM['bed_'+n+'_end']]};}
const bedG={head:bedGeo(true),feet:bedGeo(false)},bedGrp=new T.Group();scene.add(bedGrp);
function rebuildBeds(){while(bedGrp.children.length)bedGrp.remove(bedGrp.children[0]);
  for(const k of bedSet){const[x,y,z]=k.split(',').map(Number),[dx,dz]=BDIR[facing.get(k)||0],g=new T.Group();g.position.set(x+.5,y,z+.5);g.rotation.y=Math.atan2(-dz,dx);
    g.add(new T.Mesh(bedG.feet.g,bedG.feet.m));const hm=new T.Mesh(bedG.head.g,bedG.head.m);hm.position.x=1;g.add(hm);bedGrp.add(g);}}
const _ax=new T.Vector3(),_m2=new T.Matrix4();
function colorMesh(m,own){const P=m.userData.pos,n=m.count;if(!P||!m.instanceColor)return;const a=m.instanceColor.array;
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let p;if(own){p=inW(x,y,z)?skyL[li(x,y,z)]*16+blkL[li(x,y,z)]:240;}else p=dispL(x,y,z);a[i*3]=(p>>4)/15;a[i*3+1]=(p&15)/15;a[i*3+2]=1;}m.instanceColor.needsUpdate=true;}
function recolorAll(){for(const c in cmesh)for(const t in cmesh[c]){const m=cmesh[c][t];if(m.visible)colorMesh(m);}colorMesh(plantMesh,true);}
function rebuildChunk(cx,cz){const lists={};
  for(let x=cx*CH;x<Math.min(N,cx*CH+CH);x++)for(let z=cz*CH;z<Math.min(N,cz*CH+CH);z++)for(let y=0;y<MAXY;y++){const t=world.get(key(x,y,z));if(!t||!TYPES[t]||!TYPES[t].mat)continue;
    if(t!=='leaves'&&!(open(x+1,y,z)||open(x-1,y,z)||open(x,y+1,z)||open(x,y-1,z)||open(x,y,z+1)||open(x,y,z-1)))continue;(lists[t]||(lists[t]=[])).push(x,y,z);}
  const cm=cmesh[cx+','+cz]||(cmesh[cx+','+cz]={});
  for(const t in TYPES){if(!TYPES[t].mat)continue;const Ls=lists[t]||[],n=Ls.length/3;let m=cm[t];if(!n){if(m){m.count=0;m.visible=false;}continue;}
    if(!m||m.userData.cap<n){if(m){scene.remove(m);if(m.dispose)m.dispose();}const cap=Math.ceil(n*1.5)+16;m=new T.InstancedMesh(box,TYPES[t].mat,cap);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.userData.cap=cap;m.frustumCulled=false;scene.add(m);cm[t]=m;}
    m.visible=true;for(let i=0;i<n;i++){const k=key(Ls[i*3],Ls[i*3+1],Ls[i*3+2]),f=facing.get(k);if(f)mx.makeRotationY(f*Math.PI/2);else mx.identity();mx.setPosition(Ls[i*3]+.5,Ls[i*3+1]+.5,Ls[i*3+2]+.5);m.setMatrixAt(i,mx);}m.count=n;m.userData.pos=Ls;m.instanceMatrix.needsUpdate=true;}}
function rebuild(x,z){computeLight();
  if(x===undefined){for(let cx=0;cx<NCH;cx++)for(let cz=0;cz<NCH;cz++)rebuildChunk(cx,cz);}
  else{const cx=Math.floor(x/CH),cz=Math.floor(z/CH);rebuildChunk(cx,cz);if(x%CH===0&&cx>0)rebuildChunk(cx-1,cz);if(x%CH===CH-1&&cx<NCH-1)rebuildChunk(cx+1,cz);if(z%CH===0&&cz>0)rebuildChunk(cx,cz-1);if(z%CH===CH-1&&cz<NCH-1)rebuildChunk(cx,cz+1);}
  plantMesh.count=0;const pp=[];for(const k of plants){const[x,y,z]=k.split(',').map(Number);pp.push(x,y,z);mx.makeTranslation(x+.5,y,z+.5);plantMesh.setMatrixAt(plantMesh.count++,mx);}
  plantMesh.userData.pos=pp;plantMesh.instanceMatrix.needsUpdate=true;rebuildCrops();rebuildBeds();
  torchMesh.count=0;for(const k of torchSet){if(torchMesh.count>=512)break;const[x,y,z]=k.split(',').map(Number),a=attach.get(k);
    if(a&&(a[0]||a[1])){_ax.set(-a[1],0,a[0]);mx.makeRotationAxis(_ax,.4);mx.setPosition(x+.5+a[0]*.33,y+.5,z+.5+a[1]*.33);}else mx.makeTranslation(x+.5,y+5/16,z+.5);
    torchMesh.setMatrixAt(torchMesh.count++,mx);}torchMesh.instanceMatrix.needsUpdate=true;
  portalMesh.count=0;for(const k of portalSet){if(portalMesh.count>=64)break;const[x,y,z]=k.split(',').map(Number);mx.makeTranslation(x+.5,y+.75,z+.5);portalMesh.setMatrixAt(portalMesh.count++,mx);}portalMesh.instanceMatrix.needsUpdate=true;
  nportMesh.count=0;for(const k of nportSet){if(nportMesh.count>=64)break;const[x,y,z]=k.split(',').map(Number);mx.makeTranslation(x+.5,y+.5,z+.5);nportMesh.setMatrixAt(nportMesh.count++,mx);}nportMesh.instanceMatrix.needsUpdate=true;
  recolorAll();}
plantMesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*N*3).fill(1),3);
syncOpq();rebuild();


// light + sky
scene.add(new T.AmbientLight(0xffe2cc,.62));
const sunDir=new T.Vector3(-.8,.18,-.55).normalize();
const dl=new T.DirectionalLight(0xffb27a,.6);dl.position.copy(sunDir);scene.add(dl);
const fill=new T.DirectionalLight(0x8090ff,.18);fill.position.set(.6,.5,.7);scene.add(fill);
const skyG=new T.SphereGeometry(200,24,16),col=[],cA=new T.Color(0x232454),cB=new T.Color(0x8a5a8c),cC=new T.Color(FOG),tmp=new T.Color();
const sp=skyG.attributes.position;
for(let i=0;i<sp.count;i++){const y=sp.getY(i)/200;if(y>.25)tmp.copy(cB).lerp(cA,Math.min(1,(y-.25)/.6));else tmp.copy(cC).lerp(cB,Math.max(0,y/.25));col.push(tmp.r,tmp.g,tmp.b);}
skyG.setAttribute('color',new T.Float32BufferAttribute(col,3));
const sky=new T.Mesh(skyG,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-2;scene.add(sky);
const sun=new T.Mesh(new T.PlaneGeometry(22,22),new T.MeshBasicMaterial({color:0xffc070,fog:false,depthWrite:false}));sun.renderOrder=-1;scene.add(sun);
const cloudTex=tex(TX.clouds);cloudTex.wrapS=cloudTex.wrapT=T.RepeatWrapping;
const cloudMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{map:{value:cloudTex},off:{value:new T.Vector2()},col:{value:new T.Color(1,1,1)},cam:{value:new T.Vector2()}},
  vertexShader:'varying vec2 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform sampler2D map;uniform vec2 off;uniform vec3 col;uniform vec2 cam;varying vec2 vW;void main(){vec4 t=texture2D(map,(vW+off)/3072.);float d=length(vW-cam);float a=t.a*.8*(1.-smoothstep(110.,260.,d));if(a<.02)discard;gl_FragColor=vec4(col*t.rgb,a);}'});
const clouds=new T.Mesh(new T.PlaneGeometry(600,600),cloudMat);clouds.rotation.x=-Math.PI/2;clouds.renderOrder=-1;scene.add(clouds);
const crackT=[...Array(10)].map((_,i)=>tex(TX['crack'+i]));
const crack=new T.Mesh(new T.BoxGeometry(1.006,1.006,1.006),new T.MeshBasicMaterial({map:crackT[0],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,opacity:.85}));crack.visible=false;scene.add(crack);
const outline=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.004,1.004,1.004)),new T.LineBasicMaterial({color:0x000000,transparent:true,opacity:.5}));outline.visible=false;scene.add(outline);

// items, inventory, crafting
const FOOD={bread:5,mutton_raw:2,mutton_cooked:6,porkchop_raw:3,beef_raw:3,rotten_flesh:4,porkchop_cooked:8,beef_cooked:8};let food=20,foodT=0,starveT=0,eatCD=0;
function eat(){const s=inv[slot];if(!s||eatCD>0||mode!=='survival'||food>=20)return;eatCD=1.6;[0,200,400,600].forEach((t,i)=>setTimeout(()=>play('random/eat'+rn(3),.5,.9+Math.random()*.2),t));
  setTimeout(()=>{food=Math.min(20,food+FOOD[s.id]);s.n--;if(!s.n&&inv[slot]===s)inv[slot]=null;play('random/burp',.5);drawInv();drawHP();},800);}
const ITEMS={stick:'Stick',wood_pickaxe:'Wooden Pickaxe',stone_pickaxe:'Stone Pickaxe',wood_axe:'Wooden Axe',stone_axe:'Stone Axe',wood_shovel:'Wooden Shovel',stone_shovel:'Stone Shovel',wood_sword:'Wooden Sword',stone_sword:'Stone Sword',porkchop_raw:'Raw Porkchop',beef_raw:'Raw Beef',written_book:'test notes',coal:'Coal',diamond:'Diamond',redstone:'Redstone',lapis:'Lapis Lazuli',rotten_flesh:'Rotten Flesh',bone:'Bone',string:'String',arrow:'Arrow',egg_pig:'Spawn Pig',egg_sheep:'Spawn Sheep',bed:'Bed',wheat:'Wheat',wheat_seeds:'Seeds',bread:'Bread',wood_hoe:'Wooden Hoe',stone_hoe:'Stone Hoe',iron_hoe:'Iron Hoe',diamond_hoe:'Diamond Hoe',mutton_raw:'Raw Mutton',mutton_cooked:'Cooked Mutton',egg_cow:'Spawn Cow',egg_zombie:'Spawn Zombie',egg_skeleton:'Spawn Skeleton',egg_spider:'Spawn Spider',iron_ingot:'Iron Ingot',gold_ingot:'Gold Ingot',iron_pickaxe:'Iron Pickaxe',iron_axe:'Iron Axe',iron_shovel:'Iron Shovel',iron_sword:'Iron Sword',diamond_pickaxe:'Diamond Pickaxe',diamond_axe:'Diamond Axe',diamond_shovel:'Diamond Shovel',diamond_sword:'Diamond Sword',porkchop_cooked:'Cooked Porkchop',beef_cooked:'Steak'};
const isBlock=id=>!!TYPES[id];
const NAME=id=>isBlock(id)?TYPES[id].name:ITEMS[id];
const maxStack=id=>/_(pickaxe|axe|shovel|sword|hoe)$/.test(id)||/book/.test(id)||id==='flint_and_steel'||id==='bed'?1:id==='ender_pearl'?16:64;
Object.assign(ITEMS,{blaze_rod:'Blaze Rod',blaze_powder:'Blaze Powder',flint_and_steel:'Flint and Steel',quartz:'Nether Quartz',ender_pearl:'Ender Pearl',ender_eye:'Eye of Ender',book_room:'portal room',book_rec:'rec'});TX.i_book_room=TX.i_book_rec=TX.i_written_book;
const iconCache={},iconWait={};
function iconURL(id,cb){if(iconCache[id])return cb(iconCache[id]);if(!cube(id)){iconCache[id]=TX['i_'+id];return cb(iconCache[id]);}
  if(iconWait[id])return iconWait[id].push(cb);iconWait[id]=[cb];
  const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const im=TYPES[id].icon.map(s=>{const m=new Image();m.src=s;return m});let n=0;
  const draw=()=>{if(++n<3)return;
    [[1,.5,-1,.5,16,0,0],[1,.5,0,1,0,8,.22],[1,-.5,0,1,16,16,.42]].forEach(([a,b,cc,d,e,f,sh],k)=>{g.setTransform(a,b,cc,d,e,f);g.drawImage(im[k],0,0,16,16);if(sh){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(0,0,0,${sh})`;g.fillRect(0,0,16,16);g.globalCompositeOperation='source-over';}});
    iconCache[id]=c.toDataURL();iconWait[id].forEach(f=>f(iconCache[id]));};
  im.forEach(m=>{if(m.complete&&m.naturalWidth)draw();else m.onload=draw;});}
const inv=new Array(36).fill(null);let cursor=null,gui=null,gw=2,grid=new Array(9).fill(null);
let slot=0,nameT,mode='survival';
const CREATIVE=['grass','dirt','stone','cobblestone','planks','log','leaves','crafting_table','furnace','torch'];
function addItem(id,n){for(const pass of[0,1])for(let i=0;i<36&&n>0;i++){const s=inv[i];
    if(pass===0&&s&&s.id===id&&s.n<maxStack(id)){const m=Math.min(n,maxStack(id)-s.n);s.n+=m;n-=m;}
    if(pass===1&&!s){const m=Math.min(n,maxStack(id));inv[i]={id,n:m};n-=m;}}
  return n;}
const hbCells=[];
for(let i=0;i<9;i++){const d=document.createElement('div');d.className='slot';d.style.left=`calc(${3+20*i}px*var(--s))`;
  const im=document.createElement('img');im.alt='';const c=document.createElement('div');c.className='cnt';d.append(im,c);$('hb').appendChild(d);hbCells.push({im,c});}
function setIcon(img,s){if(!s){img.hidden=true;img.removeAttribute('src');return;}img.hidden=false;const id=s.id;img.dataset.id=id;iconURL(id,u=>{if(img.dataset.id===id)img.src=u;});}
function drawInv(){if(typeof vrHud==='function')setTimeout(vrHud);hbCells.forEach((h,i)=>{const s=inv[i];setIcon(h.im,s);h.c.textContent=s&&s.n>1&&!(mode==='creative'&&isBlock(s.id))?s.n:'';});if(gui)renderGui();}
const have=()=>{const s=inv[slot];return !!(s&&isBlock(s.id));};
function pick(i){slot=(i+9)%9;setTimeout(vrHud);$('sel').style.left=`calc(${-1+20*slot}px*var(--s))`;const n=$('name');n.textContent=inv[slot]?NAME(inv[slot].id):'';n.style.opacity=1;clearTimeout(nameT);nameT=setTimeout(()=>n.style.opacity=0,1500);}
pick(0);$('name').style.opacity=0;
$('hb').addEventListener('pointerdown',e=>{const r=$('hb').getBoundingClientRect();pick(Math.min(8,Math.floor((e.clientX-r.left)/r.width*9)));e.stopPropagation();});
function setMode(m){mode=m;inv.fill(null);if(m==='creative'){CREATIVE.forEach((id,i)=>inv[i]={id,n:64});['egg_pig','egg_cow','egg_sheep','bed','wheat_seeds','wood_hoe','wool','egg_zombie','egg_skeleton','egg_spider','coal_ore','iron_ore','gold_ore','diamond_ore','redstone_ore','lapis_ore','bedrock','stick','coal','iron_ingot','iron_pickaxe','iron_sword','iron_axe','iron_shovel','diamond_pickaxe'].forEach((id,i)=>inv[9+i]={id,n:maxStack(id)});}drawInv();if(typeof drawHP==='function')drawHP();pick(slot);$('name').style.opacity=0;}

const RECIPES=[{p:['L'],k:{L:'log'},out:'planks',n:4},{p:['P','P'],k:{P:'planks'},out:'stick',n:4},{p:['PP','PP'],k:{P:'planks'},out:'crafting_table',n:1}];
{const k={P:'ender_pearl',R:'blaze_powder'};RECIPES.push({p:['PR'],k,out:'ender_eye',n:1},{p:['P','R'],k,out:'ender_eye',n:1},{p:['R','P'],k,out:'ender_eye',n:1},{p:['B'],k:{B:'blaze_rod'},out:'blaze_powder',n:2});}
RECIPES.push({p:['WWW'],k:{W:'wheat'},out:'bread',n:1},{p:['WWW','PPP'],k:{W:'wool',P:'planks'},out:'bed',n:1},{p:['CCC','C C','CCC'],k:{C:'cobblestone'},out:'furnace',n:1},{p:['C','S'],k:{C:'coal',S:'stick'},out:'torch',n:4});
for(const[m,pre]of[['planks','wood_'],['cobblestone','stone_'],['iron_ingot','iron_'],['diamond','diamond_']]){const k={M:m,S:'stick'};
  RECIPES.push({p:['MM',' S',' S'],k,out:pre+'hoe',n:1},{p:['MMM',' S ',' S '],k,out:pre+'pickaxe',n:1},{p:['MM','MS',' S'],k,out:pre+'axe',n:1},{p:['M','S','S'],k,out:pre+'shovel',n:1},{p:['M','M','S'],k,out:pre+'sword',n:1});}
function craft(){const cells=[];for(let r=0;r<gw;r++)for(let c=0;c<gw;c++){const s=grid[r*gw+c];cells.push(s?s.id:null);}
  let r0=gw,r1=-1,c0=gw,c1=-1;cells.forEach((v,i)=>{if(!v)return;const r=Math.floor(i/gw),c=i%gw;r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c);});
  if(r1<0)return null;const pat=[];for(let r=r0;r<=r1;r++){const row=[];for(let c=c0;c<=c1;c++)row.push(cells[r*gw+c]);pat.push(row);}
  for(const R of RECIPES)for(const p of[R.p,R.p.map(x=>[...x].reverse().join(''))]){
    if(p.length!==pat.length||p[0].length!==pat[0].length)continue;
    let ok=true;for(let r=0;r<p.length&&ok;r++)for(let c=0;c<p[0].length;c++){const ch=p[r][c],v=pat[r][c];if(ch===' '?v!==null:R.k[ch]!==v){ok=false;break;}}
    if(ok)return{id:R.out,n:R.n};}
  return null;}
function clickSlot(arr,i,right){const s=arr[i];
  if(!cursor){if(!s)return;if(right){const h=Math.ceil(s.n/2);cursor={id:s.id,n:h};s.n-=h;if(!s.n)arr[i]=null;}else{cursor=s;arr[i]=null;}}
  else if(!s){if(right){arr[i]={id:cursor.id,n:1};cursor.n--;}else{arr[i]=cursor;cursor=null;}}
  else if(s.id===cursor.id){const room=maxStack(s.id)-s.n,mv=right?Math.min(1,room):Math.min(room,cursor.n);s.n+=mv;cursor.n-=mv;}
  else{arr[i]=cursor;cursor=s;}
  if(cursor&&cursor.n<=0)cursor=null;}
function takeResult(){const o=craft();if(!o)return;gotItem(o.id);if(cursor&&(cursor.id!==o.id||cursor.n+o.n>maxStack(o.id)))return;
  if(cursor)cursor.n+=o.n;else cursor={...o};for(let i=0;i<9;i++){const s=grid[i];if(s){s.n--;if(!s.n)grid[i]=null;}}}
const chestInv=new Array(27).fill(null);chestInv[13]={id:'written_book',n:1};chestInv[3]={id:'stick',n:2};chestInv[22]={id:'missing',n:1};
const roomInv=new Array(27).fill(null);roomInv[13]={id:'book_room',n:1};roomInv[4]={id:'flint_and_steel',n:1};roomInv[20]={id:'torch',n:3};
const endInv=new Array(27).fill(null);endInv[13]={id:'book_rec',n:1};
const CHESTS=new Map([[key(...chestPos),{inv:chestInv,pos:chestPos}],[key(...roomChestPos),{inv:roomInv,pos:roomChestPos}]]);let curChest=CHESTS.get(key(...chestPos));
let page=0;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const BOOKS={written_book:()=>BOOK0,
  book_room:()=>["end test\n\nportal room is down here so nobody falls in by accident. 12 frames.\n\nthe nether test is through the obsidian frame. one chunk. blaze spawner on the bricks.\n\neyes are pearl + blaze powder.\n\n-rk",
    "frames come out of the generator empty.\n\nwhen i got down here, 8 of them already had eyes in."],
  book_rec:()=>["rec/\n\nrec_01  T   41:02\nrec_02  M   12:44\nrec_03  rk  08:10\nrec_04  J   22:37\nrec_05  T   05:51\nrec_06  A   17:20\nrec_07  --  "+mmss(ent.play+3600),
    "rec_07 is the only file that gets longer.\n\nit grows with the build closed. it grew while i was asleep.",
    "brought all seven out here where nobody walks and ran playback on all of them at once.\n\nsix of them look at the void.",
    "leaving this chest here so the next person knows which one it is.\n\nit's the one facing you.\n\n-rk"]};
const BOOK0=["vr test world\n\nseed 1993, 40x40, spawn chunk only. 4 pigs 3 cows.\n\nmade the signs by hand so testers know where to stand :)\n\n-rk",
"mon\n\nadded an end test. portal room is under the hill around 9, 31. it's deep, bring a pickaxe.\n\ndragon is a placeholder.",
"tue\n\ntracking is good! some judder near trees, blaming the leaves as usual.\n\nblock with no texture at 33,7. regenerated the world. still there. fun.",
"wed\n\n7 mobs on load. 8 after ten minutes.\n\nwalked around and counted them by hand. all pigs and cows. no idea which one is new.",
"thu\n\nT asked who was standing by the chest when he spawned in.\n\nhe was the only one on. checked the logs twice.",
"fri\n\nT's recording cuts out at 4:12 but the audio keeps going.\n\nyou can hear walking. he isn't moving in the video. not funny anymore.",
"shelving vr. told everyone it's the facebook thing.\n\nleaving this world alone. don't load it in the headset.\n\n-rk"];
let BOOK=BOOK0;
// furnaces
const SMELT={iron_ore:'iron_ingot',gold_ore:'gold_ingot',cobblestone:'stone',porkchop_raw:'porkchop_cooked',beef_raw:'beef_cooked',mutton_raw:'mutton_cooked',log:'coal'};
const FUEL={coal:80,planks:15,log:15,stick:5,crafting_table:15,wood_hoe:10,wood_pickaxe:10,wood_axe:10,wood_shovel:10,wood_sword:10};
let curF=null,furnSnd=0;
function furnTick(dt){furnSnd-=dt;for(const[k,f]of furn){const s=f.s,out=s[0]&&SMELT[s[0].id],can=!!out&&(!s[2]||(s[2].id===out&&s[2].n<maxStack(out)));let ch=false;
    if(f.burn>0)f.burn-=dt;
    if(f.burn<=0&&can&&s[1]&&FUEL[s[1].id]){f.burn=f.burnMax=FUEL[s[1].id];s[1].n--;if(!s[1].n)s[1]=null;ch=true;}
    if(f.burn>0&&can){f.cook+=dt;if(f.cook>=10){f.cook=0;if(s[2])s[2].n++;else s[2]={id:out,n:1};s[0].n--;if(!s[0].n)s[0]=null;ch=true;}}else f.cook=Math.max(0,f.cook-dt*2);
    const lit=f.burn>0,[x,y,z]=k.split(',').map(Number),bt=world.get(k);
    if(bt&&bt.startsWith('furnace')&&(bt==='furnace_lit')!==lit){setB(x,y,z,lit?'furnace_lit':'furnace');rebuild(x,z);}
    if(lit&&furnSnd<=0&&Math.random()<dt*.5){furnSnd=2;play('fire/fire',.35,.9+Math.random()*.2,new T.Vector3(x+.5,y+.5,z+.5));}
    if(ch&&gui==='furnace'&&curF===k)renderGui();}}
function furnOverlay(g,f){const fl=IMG(TX.fur_flame),ar=IMG(TX.fur_arrow);if(f.burn>0&&f.burnMax&&fl.complete){const h=Math.max(1,Math.ceil(f.burn/f.burnMax*13));g.drawImage(fl,0,14-h,14,h,56,36+14-h,14,h);}
  if(f.cook>0&&ar.complete){const w=Math.ceil(f.cook/10*24);g.drawImage(ar,0,0,w,17,79,34,w,17);}}
let furCv=null;
function furnUI(){if(gui!=='furnace'||!furCv)return;const f=furn.get(curF);if(!f)return;const g=furCv.getContext('2d');g.clearRect(0,0,176,166);g.imageSmoothingEnabled=false;furnOverlay(g,f);}
function takeOnly(arr,i){const s=arr[i];if(!s)return;gotItem(s.id);if(!cursor){cursor=s;arr[i]=null;}else if(cursor.id===s.id&&cursor.n+s.n<=maxStack(s.id)){cursor.n+=s.n;arr[i]=null;}}
const CSP=new URLSearchParams(location.search).has('cutscenes');let vrPg=0;
const guiDims=()=>gui==='vrmenu'?[176,CSP?160:112]:gui==='book'?[192,192]:gui==='chest'?[176,167]:[176,166];
const guiBg=()=>gui==='table'?TX.gui_table:gui==='chest'?TX.gui_chest:gui==='book'?TX.gui_book:gui==='furnace'?TX.gui_furnace:TX.gui_inv;
function guiSlots(){const L=[];const table=gui==='table';
  if(gui==='book'||gui==='vrmenu')return L;
  if(gui==='furnace'){const f=furn.get(curF);if(f)L.push({arr:f.s,i:0,x:56,y:17},{arr:f.s,i:1,x:56,y:53},{arr:f.s,i:2,x:116,y:35,take:true});
    for(let r=0;r<3;r++)for(let c=0;c<9;c++)L.push({arr:inv,i:9+r*9+c,x:8+18*c,y:84+18*r});for(let c=0;c<9;c++)L.push({arr:inv,i:c,x:8+18*c,y:142});return L;}
  if(gui==='chest'){for(let r=0;r<3;r++)for(let c=0;c<9;c++)L.push({arr:curChest.inv,i:r*9+c,x:8+18*c,y:18+18*r});
    for(let r=0;r<3;r++)for(let c=0;c<9;c++)L.push({arr:inv,i:9+r*9+c,x:8+18*c,y:85+18*r});for(let c=0;c<9;c++)L.push({arr:inv,i:c,x:8+18*c,y:143});return L;}
  for(let r=0;r<gw;r++)for(let c=0;c<gw;c++)L.push({arr:grid,i:r*gw+c,x:(table?30:88)+18*c,y:(table?17:26)+18*r});
  L.push({res:true,x:table?124:144,y:table?35:36});
  for(let r=0;r<3;r++)for(let c=0;c<9;c++)L.push({arr:inv,i:9+r*9+c,x:8+18*c,y:84+18*r});
  for(let c=0;c<9;c++)L.push({arr:inv,i:c,x:8+18*c,y:142});return L;}
function cellHTML(s){const d=document.createElement('div');d.className='gs';if(s){d.addEventListener('pointerenter',()=>{const t=$('gtip');t.textContent=NAME(s.id);t.hidden=!!cursor;});d.addEventListener('pointerleave',()=>$('gtip').hidden=true);}const im=document.createElement('img');im.alt='';const c=document.createElement('div');c.className='gc';
  setIcon(im,s);c.textContent=s&&s.n>1?s.n:'';d.append(im,c);return d;}
function renderGui(){setTimeout(renderVrGui);const box=$('gslots');box.textContent='';$('gbg').src=guiBg();const[gw0,gh0]=guiDims();$('gwin').style.width=`calc(${gw0}px*var(--g))`;$('gwin').style.height=`calc(${gh0}px*var(--g))`;
  if(gui==='book'){const t=document.createElement('canvas');t.width=t.height=576;t.className='bcv';const g2=t.getContext('2d');g2.scale(3,3);const pg=`Page ${page+1} of ${BOOK.length}`;mcText(g2,pg,148-mcW(pg),18,'#000');mcWrap(BOOK[page],116).forEach((l,i)=>mcText(g2,l,36,34+i*9,'#000'));const pn=document.createElement('div');
    const nav=(dx,lbl,x)=>{const b=document.createElement('div');b.className='bnav';const n=dx>0?'next':'prev';b.style.backgroundImage=`url(${TX['bk_'+n]})`;b.onpointerenter=()=>b.style.backgroundImage=`url(${TX['bk_'+n+'_h']})`;b.onpointerleave=()=>b.style.backgroundImage=`url(${TX['bk_'+n]})`;b.style.left=`calc(${x}px*var(--g))`;b.addEventListener('pointerdown',e=>{e.stopPropagation();page=Math.max(0,Math.min(BOOK.length-1,page+dx));renderGui();});box.appendChild(b);};
    box.append(t,pn);if(page>0)nav(-1,'',38);if(page<BOOK.length-1)nav(1,'',120);$('gcur').textContent='';return;}$('gtitle').textContent=gui==='table'?'Crafting':'Crafting';
  furCv=null;if(gui==='furnace'){furCv=document.createElement('canvas');furCv.width=176;furCv.height=166;furCv.className='bcv';box.appendChild(furCv);furnUI();}
  for(const sl of guiSlots()){const s=sl.res?craft():sl.arr[sl.i];const d=cellHTML(s);d.style.left=`calc(${sl.x}px*var(--g))`;d.style.top=`calc(${sl.y}px*var(--g))`;
    d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();$('gtip').hidden=true;if(sl.res)takeResult();else if(sl.take)takeOnly(sl.arr,sl.i);else clickSlot(sl.arr,sl.i,e.button===2);renderGui();drawInv0();});
    box.appendChild(d);}
  const gc=$('gcur');gc.textContent='';if(cursor)gc.appendChild(cellHTML(cursor));}
function drawInv0(){const g0=gui;gui=null;drawInv();gui=g0;}
let guiLockFlag=false;
function openGui(t){if(gui||dead)return;if(t==='inv')grant('openInventory');gui=t;page=0;if(t==='chest')play('random/chestopen',.6,1,new T.Vector3(curChest.pos[0]+.5,curChest.pos[1]+.5,curChest.pos[2]+.5));gw=t==='table'?3:2;grid=new Array(9).fill(null);$('gui').hidden=false;if(xrOn){vHover=-1;placePanel();}
  if(locked){guiLockFlag=true;try{document.exitPointerLock()}catch(e){}}renderGui();}
function closeGui(){if(!gui)return;const giveBack=(id,n)=>{const l=addItem(id,n);if(l)spawnDrop(id,l,pos.x,pos.y+1.2,pos.z);};if(gui==='chest')play('random/chestclosed',.6,1,new T.Vector3(curChest.pos[0]+.5,curChest.pos[1]+.5,curChest.pos[2]+.5));for(let i=0;i<9;i++)if(grid[i]){giveBack(grid[i].id,grid[i].n);grid[i]=null;}if(cursor){giveBack(cursor.id,cursor.n);cursor=null;}
  gui=null;curF=null;$('gui').hidden=true;$('gtip').hidden=true;if(typeof vrPanel!=='undefined')vrPanel.visible=false;drawInv();lock();}
$('gui').addEventListener('contextmenu',e=>e.preventDefault());
$('gui').addEventListener('pointermove',e=>{const gc=$('gcur');gc.style.left=e.clientX+'px';gc.style.top=e.clientY+'px';const t=$('gtip');t.style.left=(e.clientX+14)+'px';t.style.top=(e.clientY-30)+'px';});
$('gui').addEventListener('pointerdown',e=>{if(e.target===$('gui'))closeGui();});
// player
const pos=new T.Vector3(N/2+.5,H(N/2,N/2)+1,N/2+.5);let vy=0,ground=false,yaw=Math.PI*0.75,pitch=-.05;
const spawn=pos.clone();
function hit(p){for(let x=Math.floor(p.x-.3);x<=Math.floor(p.x+.3);x++)for(let z=Math.floor(p.z-.3);z<=Math.floor(p.z+.3);z++)for(let y=Math.floor(p.y);y<=Math.floor(p.y+1.79);y++)if(has(x,y,z))return true;return false;}
let stepD=0,hp=20,fallTop=null,regen=0,dead=false;
const hearts=[];for(let i=0;i<10;i++){const h=document.createElement('div');h.className='hrt';h.style.left=`calc(${i*8}px*var(--s))`;h.innerHTML=`<img src="${TX.hbox}" alt=""><img alt="">`;$('hp').appendChild(h);hearts.push(h.lastChild);}
const foods=[];for(let i=0;i<10;i++){const h=document.createElement('div');h.className='hrt';h.style.right=`calc(${i*8}px*var(--s))`;h.innerHTML=`<img src="${TX.food_e}" alt=""><img alt="">`;$('food').appendChild(h);foods.push(h.lastChild);}
function drawHP(){setTimeout(vrHud);foods.forEach((im,i)=>{const v=food-i*2;im.src=v>=2?TX.food_f:v===1?TX.food_h:TX.food_e;im.style.visibility=v>=1?'visible':'hidden';});$('food').hidden=mode!=='survival';hearts.forEach((im,i)=>{const v=hp-i*2;im.src=v>=2?TX.heart:v===1?TX.half:'';im.style.visibility=v>=1?'visible':'hidden';});$('hp').hidden=mode!=='survival';}
function hurt(n,fall){if(mode!=='survival'||n<=0||dead||sleep)return;hp=Math.max(0,hp-n);play(fall?(n>4?'damage/fallbig':'damage/fallsmall'):'damage/hit'+rn(3),.8);drawHP();const f=$('flash');f.style.opacity=.45;setTimeout(()=>f.style.opacity=0,120);if(hp===0){dead=true;$('dead').hidden=false;for(let i=0;i<36;i++)if(inv[i]){spawnDrop(inv[i].id,inv[i].n,pos.x,pos.y+1,pos.z);inv[i]=null;}drawInv();if(xrOn)setTimeout(()=>$('bRes').onclick(),2500);if(document.exitPointerLock)try{document.exitPointerLock()}catch(e){}}}
const keys={};let state='menu',vr=false,locked=false,stick={x:0,y:0},jumpHeld=false;

function ray(){const o=new T.Vector3(),d=new T.Vector3();aim(o,d);
  let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z);const st=[Math.sign(d.x),Math.sign(d.y),Math.sign(d.z)];
  const td=[Math.abs(1/d.x),Math.abs(1/d.y),Math.abs(1/d.z)];
  const tm=[d.x?(st[0]>0?x+1-o.x:o.x-x)*td[0]:Infinity,d.y?(st[1]>0?y+1-o.y:o.y-y)*td[1]:Infinity,d.z?(st[2]>0?z+1-o.z:o.z-z)*td[2]:Infinity];
  let prev=null,t=0;
  while(t<=5){if(y>=0&&world.has(key(x,y,z)))return{x,y,z,prev};if(plants.has(key(x,y,z)))return{x,y,z,prev,plant:true};prev=[x,y,z];
    if(tm[0]<tm[1]&&tm[0]<tm[2]){x+=st[0];t=tm[0];tm[0]+=td[0];}else if(tm[1]<tm[2]){y+=st[1];t=tm[1];tm[1]+=td[1];}else{z+=st[2];t=tm[2];tm[2]+=td[2];}}
  return null;}
const HARD={wool:.8,farmland:.6,crop_wheat:.05,bed_foot:.2,bed_head:.2,grass:.6,dirt:.5,stone:1.5,cobblestone:2,planks:2,log:2,leaves:.2,crafting_table:2.5,missing:1,bedrock:Infinity,furnace:3.5,furnace_lit:3.5,torch:.05,coal_ore:3,iron_ore:3,gold_ore:3,diamond_ore:3,redstone_ore:3,lapis_ore:3};
const TOOLFOR={farmland:'shovel',furnace:'pickaxe',furnace_lit:'pickaxe',grass:'shovel',dirt:'shovel',stone:'pickaxe',cobblestone:'pickaxe',planks:'axe',log:'axe',crafting_table:'axe',missing:'pickaxe',coal_ore:'pickaxe',iron_ore:'pickaxe',gold_ore:'pickaxe',diamond_ore:'pickaxe',redstone_ore:'pickaxe',lapis_ore:'pickaxe'};
const NEEDS={furnace:1,furnace_lit:1,stone:1,cobblestone:1,missing:1,coal_ore:1,iron_ore:2,lapis_ore:2,gold_ore:3,diamond_ore:3,redstone_ore:3};
const tierOf=id=>id.startsWith('wood_')?1:id.startsWith('stone_')?2:id.startsWith('iron_')?3:id.startsWith('diamond_')?4:0;
function breakInfo(t){if(mode==='creative')return{time:0,drop:false};const h=HARD[t]??1,s=inv[slot],id=s?s.id:'',tool=TOOLFOR[t],ok=!!tool&&id.endsWith('_'+tool);
  const speed=ok?[1,2,4,6,8][tierOf(id)]:1,harvest=!NEEDS[t]||(ok&&tierOf(id)>=NEEDS[t]);if(h===Infinity)return{time:Infinity,drop:false};return{time:h*(harvest?1.5:5)/speed,drop:harvest};}
function removeBlock(x,y,z,drop){const k=key(x,y,z),bt=world.get(k);if(!bt||bt==='chest'||(bt==='bedrock'&&mode!=='creative'))return;
  const f=furn.get(k);if(f){for(const s of f.s)if(s)spawnDrop(s.id,s.n,x+.5,y+.5,z+.5);furn.delete(k);}
  if(world.get(key(x,y+1,z))==='crop_wheat')removeBlock(x,y+1,z,true);
  if(bt==='bed_foot'||bt==='bed_head'){const[dx,dz]=BDIR[facing.get(k)||0],sg=bt==='bed_foot'?1:-1;if(world.get(key(x+dx*sg,y,z+dz*sg))===(bt==='bed_foot'?'bed_head':'bed_foot'))setB(x+dx*sg,y,z+dz*sg,null);}
  if(bt==='crop_wheat'&&drop&&mode==='survival'){const ripe=(crops.get(k)||0)>=7;if(ripe)spawnDrop('wheat',1,x+.5,y+.3,z+.5);const ns=ripe?Math.floor(Math.random()*4):1;if(ns)spawnDrop('wheat_seeds',ns,x+.5,y+.3,z+.5);drop=false;}
  for(const[dx,dy,dz]of[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]){const tx=x+dx,ty=y+dy,tz=z+dz,tk=key(tx,ty,tz);if(world.get(tk)!=='torch')continue;const a=attach.get(tk);
    const sx=a&&(a[0]||a[1])?tx+a[0]:tx,sy=a&&(a[0]||a[1])?ty:ty-1,sz=a&&(a[0]||a[1])?tz+a[1]:tz;if(sx===x&&sy===y&&sz===z){setB(tx,ty,tz,null);if(mode==='survival')spawnDrop('torch',1,tx+.5,ty+.3,tz+.5);}}
  const DROPS={farmland:['dirt',1],bed_foot:['bed',1],bed_head:['bed',1],mob_spawner:['',0],lava:['',0],glowstone:['glowstone',1],quartz_ore:['quartz',1],furnace_lit:['furnace',1],grass:['dirt',1],stone:['cobblestone',1],coal_ore:['coal',1],diamond_ore:['diamond',1],redstone_ore:['redstone',4+Math.floor(Math.random()*2)],lapis_ore:['lapis',4+Math.floor(Math.random()*5)]},dd=DROPS[bt]||[bt,1];
  if(drop&&mode==='survival'&&dd[0]&&(bt!=='leaves'||Math.random()<.3))spawnDrop(dd[0],dd[1],x+.5,y+.4,z+.5);setB(x,y,z,null);plants.delete(key(x,y+1,z));rebuild(x,z);drawInv();digS(bt,new T.Vector3(x+.5,y+.5,z+.5));}
let mining=false,mine=null,mineCD=0;
function breakPlant(x,y,z){plants.delete(key(x,y,z));rebuild(x,z);doSwing();digS('grass',new T.Vector3(x+.5,y+.3,z+.5));if(mode==='survival'&&Math.random()<.2)spawnDrop('wheat_seeds',1,x+.5,y+.3,z+.5);}
function useOne(){if(mode==='survival'&&inv[slot]){inv[slot].n--;if(!inv[slot].n)inv[slot]=null;}drawInv();}
function placeBed(r){if(!r||!r.prev)return;const[x,y,z]=r.prev;if(y!==r.y+1)return;const d=new T.Vector3();camera.getWorldDirection(d);const f=Math.abs(d.x)>Math.abs(d.z)?(d.x>0?0:2):(d.z>0?1:3),[dx,dz]=BDIR[f],hx=x+dx,hz=z+dz;
  if(world.has(key(x,y,z))||world.has(key(hx,y,hz))||!has(x,y-1,z)||!has(hx,y-1,hz))return;for(const[cx,cz]of[[x,z],[hx,hz]])if(cx+1>pos.x-.3&&cx<pos.x+.3&&cz+1>pos.z-.3&&cz<pos.z+.3&&y+1>pos.y&&y<pos.y+1.8)return;
  setB(x,y,z,'bed_foot');setB(hx,y,hz,'bed_head');facing.set(key(x,y,z),f);facing.set(key(hx,y,hz),f);plants.delete(key(x,y,z));plants.delete(key(hx,y,hz));useOne();doSwing();digS('planks',new T.Vector3(x+.5,y+.5,z+.5));rebuild(x,z);rebuild(hx,hz);}
function breakB(){if(typeof doSwing==='function')doSwing();const r=ray();{const mh=typeof rayMob==='function'&&rayMob(3.5);if(mh){const o=new T.Vector3(),d=new T.Vector3();aim(o,d);if(!r||mh.d<o.distanceTo(new T.Vector3(r.x+.5,r.y+.5,r.z+.5))){hitMob(mh.m,d.x,d.z);return;}}}mining=true;}
function mineTick(dt){mineCD=Math.max(0,mineCD-dt);if(!mining||gui||dead||state!=='game'||sleep){mine=null;crack.visible=false;return;}
  const r=ray();if(!r){mine=null;crack.visible=false;return;}if(r.plant){if(mineCD>0)return;breakPlant(r.x,r.y,r.z);mineCD=.2;mine=null;crack.visible=false;return;}const k=key(r.x,r.y,r.z),bt=world.get(k);if(bt==='chest'){mine=null;crack.visible=false;return;}
  if(!mine||mine.k!==k)mine={k,r,t:bt,p:0,snd:0,info:breakInfo(bt)};
  if(mine.info.time===Infinity){crack.visible=false;return;}
  if(mine.info.time===0){if(mineCD>0)return;removeBlock(r.x,r.y,r.z,false);mineCD=.25;mine=null;crack.visible=false;return;}
  mine.p+=dt/mine.info.time;mine.snd-=dt;if(mine.snd<=0){mine.snd=.25;digS(bt,new T.Vector3(r.x+.5,r.y+.5,r.z+.5),.35);doSwing();}
  if(mine.p>=1){removeBlock(r.x,r.y,r.z,mine.info.drop);mine=null;crack.visible=false;return;}
  crack.visible=true;crack.position.set(r.x+.5,r.y+.5,r.z+.5);crack.material.map=crackT[Math.min(9,Math.floor(mine.p*10))];}
function placeB(){if(sleep)return;if(inv[slot]&&BOOKS[inv[slot].id]){BOOK=BOOKS[inv[slot].id]();openGui('book');return;}
  if(inv[slot]&&inv[slot].id==='flint_and_steel'){const r=ray();if(r&&world.get(key(r.x,r.y,r.z))==='obsidian'&&dim==='over'&&lightNether(r.x,r.y,r.z))doSwing();return;}
  if(inv[slot]&&inv[slot].id==='ender_eye'){const r=ray();if(r&&world.get(key(r.x,r.y,r.z))==='end_portal_frame'){setB(r.x,r.y,r.z,'end_portal_frame_eye');if(mode==='survival'){inv[slot].n--;if(!inv[slot].n)inv[slot]=null;drawInv();}doSwing();play('mob/endermen/portal',.6,1.4,new T.Vector3(r.x+.5,r.y+.5,r.z+.5));checkPortal();rebuild(r.x,r.z);}return;}if(inv[slot]&&FOOD[inv[slot].id]){eat();return;}if(inv[slot]&&inv[slot].id.startsWith('egg_')){const r=ray();if(r&&r.prev){addMob(inv[slot].id.slice(4),r.prev[0]+.5,r.prev[1],r.prev[2]+.5);if(mode==='survival'){inv[slot].n--;if(!inv[slot].n)inv[slot]=null;drawInv();}doSwing();}return;}let r=ray();if(r&&r.plant)r={x:r.x,y:r.y-1,z:r.z,prev:[r.x,r.y,r.z]};const rb=r&&world.get(key(r.x,r.y,r.z));if(rb&&rb.startsWith('bed_')&&!keys.ShiftLeft){trySleep(r);return;}
  {const it=inv[slot]&&inv[slot].id;
  if(it&&it.endsWith('_hoe')){if(r&&(rb==='grass'||rb==='dirt')&&!world.has(key(r.x,r.y+1,r.z))){setB(r.x,r.y,r.z,'farmland');plants.delete(key(r.x,r.y+1,r.z));rebuild(r.x,r.z);doSwing();play('step/gravel'+rn(4),.8,1,new T.Vector3(r.x+.5,r.y+1,r.z+.5));}return;}
  if(it==='wheat_seeds'){if(r&&rb==='farmland'&&!world.has(key(r.x,r.y+1,r.z))){setB(r.x,r.y+1,r.z,'crop_wheat');crops.set(key(r.x,r.y+1,r.z),0);useOne();rebuild(r.x,r.z);doSwing();digS('grass',new T.Vector3(r.x+.5,r.y+1,r.z+.5),.6);}return;}
  if(it==='bed'){placeBed(r);return;}}
  if(rb==='chest'){curChest=CHESTS.get(key(r.x,r.y,r.z))||curChest;openGui('chest');return;}if(rb==='crafting_table'&&!keys.ShiftLeft){openGui('table');return;}if(rb&&rb.startsWith('furnace')&&!keys.ShiftLeft&&furn.has(key(r.x,r.y,r.z))){curF=key(r.x,r.y,r.z);openGui('furnace');return;}const s=inv[slot];if(!r||!r.prev||!have())return;const t=s.id;const[x,y,z]=r.prev;
  if(y>=MAXY||y<0||world.has(key(x,y,z)))return;
  if(t!=='torch'&&x+1>pos.x-.3&&x<pos.x+.3&&z+1>pos.z-.3&&z<pos.z+.3&&y+1>pos.y&&y<pos.y+1.8)return;
  if(t==='torch'){const dy=r.y-y;if(dy===1||OPQ(rb)<2)return;attach.set(key(x,y,z),dy===-1?[0,0]:[r.x-x,r.z-z]);}
  if(t==='furnace'){const a=Math.round(Math.atan2(pos.x-(x+.5),pos.z-(z+.5))/(Math.PI/2));facing.set(key(x,y,z),((a%4)+4)%4);furn.set(key(x,y,z),{s:[null,null,null],burn:0,burnMax:0,cook:0});}
  if(mode==='survival'){s.n--;if(!s.n)inv[slot]=null;}drawInv();pick(slot);setB(x,y,z,t);doSwing();plants.delete(key(x,y,z));rebuild(x,z);}

// screens
const show=s=>{state=s;music(s==='menu'?'menu':'game');$('menu').hidden=s!=='menu';$('pause').hidden=s!=='pause';$('hud').hidden=s==='menu';};
const lock=()=>{if(touch)return;try{const p=$('c').requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(e){}};
$('bPlay').disabled=false;$('bPlay').textContent='Singleplayer';$('bPlay').style.backgroundImage=`url(${TX.btn})`;
function bootWorld(){if(loaded)return;loaded=true;const w=wlist().find(w=>w.id===curW);setMode(w&&w.mode||'survival');loadGame();nxUpdate();setTimeout(entOnLoad,600);}
function playWorld(){bootWorld();show('game');lock();}
$('bPlay').onclick=()=>{wSel=curW;wRender();scr('worlds');};
$('bMode').onclick=()=>{setMode(mode==='survival'?'creative':'survival');$('bMode').textContent='Game Mode: '+(mode==='survival'?'Survival':'Creative');};
$('bRes').onclick=()=>{if(dim!=='over')goDim('over');hp=20;food=20;dead=false;pos.copy(spawn);vy=0;fallTop=null;$('dead').hidden=true;drawHP();lock();};
drawInv();drawHP();
$('bBack').onclick=()=>{show('game');lock();};
$('bQuit').onclick=()=>{if(dim==='room')goDim('over');saveGame();show('menu');};
const vrBtns=[$('bVR'),$('bVR2')];
const setVR=v=>{vr=v;document.body.classList.toggle('vr',vr);vrBtns.forEach(b=>b.textContent='Headset view: '+(vr?'On':'Off'));};
vrBtns.forEach(b=>b.onclick=()=>setVR(!vr));
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===$('c');if(was&&!locked&&state==='game'&&!dead){if(guiLockFlag){guiLockFlag=false;}else if(!gui)show('pause');}});

addEventListener('keydown',e=>{keys[e.code]=true;
  if(state==='game'&&gui){if(e.code==='KeyE'||e.code==='Escape')closeGui();return;}
  if(state==='game'&&!dead&&e.code==='KeyE'){openGui('inv');return;}
  if(e.code==='Tab'){e.preventDefault();if(state==='game')plist(true);return;}
  if(state!=='game'){if(e.code==='Escape'&&state==='pause'){show('game');lock();}return;}
  if(e.code==='Escape'&&!locked)show('pause');
  if(/^Digit[1-9]$/.test(e.code))pick(+e.code.slice(5)-1);
  if(e.code==='KeyV')setVR(!vr);
  if(e.code==='KeyQ')dropHeld();
  if(e.code==='Space')e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab')plist(false);});
function plist(on){const p=$('plist');if(!on){p.hidden=true;return;}p.textContent='';const rows=['Player'];if(entStage()>=1)rows.push('');for(const r of rows){const d=document.createElement('div');d.textContent=r||'\u00a0';p.appendChild(d);}p.hidden=false;}
addEventListener('wheel',e=>{if(state==='game')pick(slot+(e.deltaY>0?1:-1));},{passive:true});
const cv=$('c');let drag=null;
cv.addEventListener('contextmenu',e=>e.preventDefault());
const look=(dx,dy,k)=>{k*=OPT.sens;yaw-=dx*k;pitch=Math.max(-1.55,Math.min(1.55,pitch-dy*k));};
cv.addEventListener('mousemove',e=>{if(state!=='game')return;if(locked)look(e.movementX,e.movementY,.0024);else if(drag){drag.m+=Math.abs(e.movementX)+Math.abs(e.movementY);if(drag.m>=4)mining=false;look(e.movementX,e.movementY,.005);}});
cv.addEventListener('mousedown',e=>{if(state!=='game'||touch)return;aud();if(locked){e.button===0?breakB():e.button===2&&placeB();}else{drag={b:e.button,m:0};if(e.button===0)breakB();}});
addEventListener('mouseup',()=>{if(drag&&drag.m<4&&drag.b===2)placeB();drag=null;mining=false;});

// touch
if(touch){const lookT={};
  cv.addEventListener('touchstart',e=>{for(const t of e.changedTouches)lookT[t.identifier]=[t.clientX,t.clientY];e.preventDefault();},{passive:false});
  cv.addEventListener('touchmove',e=>{for(const t of e.changedTouches){const p=lookT[t.identifier];if(!p)continue;look(t.clientX-p[0],t.clientY-p[1],.006);lookT[t.identifier]=[t.clientX,t.clientY];}e.preventDefault();},{passive:false});
  cv.addEventListener('touchend',e=>{for(const t of e.changedTouches)delete lookT[t.identifier];});
  const st=$('stick'),kn=$('knob');let sid=null;
  const sm=t=>{const r=st.getBoundingClientRect();let x=(t.clientX-r.left-60)/50,y=(t.clientY-r.top-60)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}stick={x,y};kn.style.transform=`translate(${x*35}px,${y*35}px)`;};
  st.addEventListener('touchstart',e=>{const t=e.changedTouches[0];sid=t.identifier;sm(t);e.preventDefault();},{passive:false});
  st.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===sid)sm(t);e.preventDefault();},{passive:false});
  st.addEventListener('touchend',()=>{sid=null;stick={x:0,y:0};kn.style.transform='';});
  $('tJump').addEventListener('touchstart',e=>{jumpHeld=true;e.preventDefault();},{passive:false});
  $('tJump').addEventListener('touchend',()=>jumpHeld=false);
  $('tBreak').addEventListener('touchstart',e=>{aud();breakB();e.preventDefault();},{passive:false});
  $('tBreak').addEventListener('touchend',()=>mining=false);
  $('tInv').addEventListener('touchstart',e=>{openGui('inv');e.preventDefault();},{passive:false});
  $('tPlace').addEventListener('touchstart',e=>{placeB();e.preventDefault();},{passive:false});}


// models
function mcBox(w,h,d,u,v,TW,TH,inf=0){const g=new T.BoxGeometry((w+inf*2)/16,(h+inf*2)/16,(d+inf*2)/16),uv=g.attributes.uv;
  const R=[[u,v+d,d,h],[u+d+w,v+d,d,h],[u+d,v,w,d],[u+d+w,v,w,d],[u+2*d+w,v+d,w,h],[u+d,v+d,w,h]];
  R.forEach(([x,y,ww,hh],f)=>{const u0=x/TW,u1=(x+ww)/TW,vt=1-y/TH,vb=1-(y+hh)/TH;for(let k=0;k<4;k++)uv.setXY(f*4+k,k%2?u1:u0,k<2?vt:vb);});
  uv.needsUpdate=true;return g;}
const entMat=src=>new T.MeshLambertMaterial({map:tex(src),alphaTest:.5});
const part=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x/16,y/16,z/16);return m;};
function legPivot(geo,mat,x,top,z){const p=new T.Group();p.position.set(x/16,top/16,z/16);const m=new T.Mesh(geo,mat);m.position.y=-geo.parameters.height/2;p.add(m);return p;}
function makePig(){const m=entMat(TX.pig),g=new T.Group(),legs=[];
  const body=part(mcBox(10,16,8,28,8,64,32),m,0,10,0);body.rotation.x=-Math.PI/2;g.add(body);
  g.add(part(mcBox(8,8,8,0,0,64,32),m,0,12,-10));g.add(part(mcBox(4,3,1,16,16,64,32),m,0,10.5,-14.5));
  const lg=mcBox(4,6,4,0,16,64,32);for(const[x,z]of[[-3,7],[3,7],[-3,-5],[3,-5]]){const l=legPivot(lg,m,x,6,z);legs.push(l);g.add(l);}
  return{g,legs,speed:1.1,mat:m,hp:10,w:.9,h:.9,drop:'porkchop_raw',kind:'pig'};}
function makeSheep(){const m=entMat(TX.sheep),fm=entMat(TX.sheep_fur),g=new T.Group(),legs=[];
  const body=part(mcBox(8,16,6,28,8,64,32),m,0,15,0);body.rotation.x=-Math.PI/2;g.add(body);const fb=part(mcBox(8,16,6,28,8,64,32,1.75),fm,0,15,0);fb.rotation.x=-Math.PI/2;g.add(fb);
  g.add(part(mcBox(6,6,8,0,0,64,32),m,0,19,-10));g.add(part(mcBox(6,6,6,0,0,64,32,.6),fm,0,19,-9));
  const lg=mcBox(4,12,4,0,16,64,32),flg=mcBox(4,6,4,0,16,64,32,.5);for(const[x,z]of[[-3,7],[3,7],[-3,-5],[3,-5]]){const l=legPivot(lg,m,x,12,z);const fl=new T.Mesh(flg,fm);fl.position.y=-3/16;l.add(fl);legs.push(l);g.add(l);}
  return{g,legs,speed:.9,mat:m,mat2:fm,hp:8,w:.9,h:1.3,kind:'sheep',drops:[['wool',1,1],['mutton_raw',1,2]]};}
function makeCow(){const m=entMat(TX.cow),g=new T.Group(),legs=[];
  const body=part(mcBox(12,18,10,18,4,64,32),m,0,17,1);body.rotation.x=-Math.PI/2;g.add(body);
  g.add(part(mcBox(8,8,6,0,0,64,32),m,0,20,-11));
  const hr=mcBox(1,3,1,22,0,64,32);g.add(part(hr,m,-4.5,25.5,-11.5));g.add(part(hr,m,4.5,25.5,-11.5));
  const lg=mcBox(4,12,4,0,16,64,32);for(const[x,z]of[[-4,7],[4,7],[-4,-5],[4,-5]]){const l=legPivot(lg,m,x,12,z);legs.push(l);g.add(l);}
  return{g,legs,speed:.9,mat:m,hp:10,w:.9,h:1.4,drop:'beef_raw',kind:'cow'};}
const top=(x,z)=>{x=Math.floor(x);z=Math.floor(z);for(let y=MAXY;y>=0;y--){const t=world.get(key(x,y,z));if(t&&t!=='leaves'&&t!=='torch'&&t!=='end_portal'&&t!=='nether_portal'&&t!=='lava'&&t!=='crop_wheat')return y+1;}return -50;};
function makeBiped(kind,glitch){const sk=kind==='skeleton',th=sk?32:64,m=glitch?new T.MeshLambertMaterial({map:M.missing.map}):entMat(sk?TX.skeleton:TX.zombie),g=new T.Group(),legs=[],arms=[],lw=sk?2:4;
  if(glitch){const b=(w,h,d,x,y,z)=>{const mm=new T.Mesh(new T.BoxGeometry(w/16,h/16,d/16),m);mm.position.set(x/16,y/16,z/16);return mm;};g.add(b(8,8,8,0,28,0));g.add(b(8,12,4,0,18,0));
    for(const s of[-1,1]){const p=new T.Group();p.position.set(s*6/16,22/16,0);const a=b(4,12,4,0,-6,0);p.add(a);arms.push(p);g.add(p);const q=new T.Group();q.position.set(s*2/16,12/16,0);q.add(b(4,12,4,0,-6,0));legs.push(q);g.add(q);}
    return{g,legs,arms,speed:7,mat:m,hp:999,w:.6,h:1.9,kind:'glitch'};}
  g.add(part(mcBox(8,8,8,0,0,64,th),m,0,28,0));g.add(part(mcBox(8,12,4,16,16,64,th),m,0,18,0));
  const ag=mcBox(lw,12,lw,40,16,64,th),lg=mcBox(lw,12,lw,0,16,64,th);
  for(const s of[1,-1]){const a=legPivot(ag,m,s*(4+lw/2),22,0);a.rotation.x=Math.PI/2;arms.push(a);g.add(a);const l=legPivot(lg,m,s*2,12,0);legs.push(l);g.add(l);}
  return sk?{g,legs,arms,speed:2.2,mat:m,hp:20,w:.6,h:1.95,kind:'skeleton',hostile:true,drops:[['bone',0,2],['arrow',0,2]]}
           :{g,legs,arms,speed:2.0,mat:m,hp:20,w:.6,h:1.95,kind:'zombie',hostile:true,drops:[['rotten_flesh',0,2]]};}
function makeSpider(){const m=entMat(TX.spider),g=new T.Group(),legs=[];
  g.add(part(mcBox(8,8,8,32,4,64,32),m,0,9,-7));g.add(part(mcBox(6,6,6,0,0,64,32),m,0,9,0));g.add(part(mcBox(10,8,12,0,12,64,32),m,0,9,9));
  const lg=mcBox(16,2,2,18,0,64,32);[[-1.5,.6],[-.5,.25],[.5,-.25],[1.5,-.6]].forEach(([z,fan])=>{for(const s of[1,-1]){const p=new T.Group();p.position.set(s*4/16,9/16,z/16);const mm=new T.Mesh(lg,m);mm.position.x=s*8/16;p.add(mm);p.rotation.z=-s*.55;p.rotation.y=s*fan;p.userData.by=s*fan;legs.push(p);g.add(p);}});
  return{g,legs,speed:2.6,mat:m,hp:16,w:1.3,h:.9,kind:'spider',hostile:true,drops:[['string',0,2]]};}
const mobs=[];
function makeBlaze(){const m=entMat(TX.blaze),g=new T.Group(),rodG=new T.Group();g.add(part(mcBox(8,8,8,0,0,64,32),m,0,20,0));g.add(rodG);const rg=mcBox(2,8,2,0,16,64,32);
  [[9,14,0],[7,8,.8],[5,2,.3]].forEach(([r,y,a0])=>{for(let i=0;i<4;i++){const a=a0+i*Math.PI/2;rodG.add(part(rg,m,Math.cos(a)*r,y,Math.sin(a)*r));}});
  return{g,legs:[],rodG,speed:2.4,mat:m,hp:20,w:.6,h:1.8,kind:'blaze',fly:true,drops:[['blaze_rod',1,1]]};}
function makeDragon(){const m=entMat(TX.dragon),g=new T.Group(),D=256,s=new T.Group();g.add(s);s.scale.setScalar(.55);const P=(geo,x,y,z)=>s.add(part(geo,m,x,y,z));
  P(mcBox(24,24,64,0,0,D,D),0,36,0);const lg=mcBox(8,24,8,112,104,D,D);for(const x of[-12,12])for(const z of[-24,24])P(lg,x,12,z);
  const sc=mcBox(10,10,10,192,104,D,D);for(let i=0;i<5;i++)P(sc,0,40,-37-i*10);for(let i=0;i<12;i++)P(sc,0,36,37+i*10);
  P(mcBox(16,16,16,112,30,D,D),0,42,-94);P(mcBox(12,5,16,176,44,D,D),0,38,-110);P(mcBox(12,4,16,176,65,D,D),0,33,-110);
  for(const sd of[-1,1]){P(mcBox(56,8,8,112,88,D,D),sd*40,46,-16);P(mcBox(56,.01,56,-56,88,D,D),sd*40,45,12);P(mcBox(56,4,4,112,136,D,D),sd*96,46,-16);P(mcBox(56,.01,56,-56,144,D,D),sd*96,45,12);}
  m.side=T.DoubleSide;m.alphaTest=.5;return{g,legs:[],speed:0,mat:m,hp:1,w:3,h:3,kind:'dragon',drops:[]};}
const fballs=[],fbMat=new T.SpriteMaterial({map:tex(TX.i_fireball)});
function shootFire(m){const o=new T.Vector3(m.x,m.y+1.3,m.z),v=new T.Vector3(pos.x,pos.y+1.2,pos.z).sub(o).normalize().multiplyScalar(11);v.x+=(Math.random()-.5)*1.2;v.z+=(Math.random()-.5)*1.2;
  const sp=new T.Sprite(fbMat);sp.scale.setScalar(.45);sp.position.copy(o);scene.add(sp);fballs.push({s:sp,v,age:0});play('mob/ghast/fireball4',.4,1,o);}
function updateFballs(dt){for(let i=fballs.length-1;i>=0;i--){const f=fballs[i],p=f.s.position;f.age+=dt;p.addScaledVector(f.v,dt);
  const hitP=Math.abs(p.x-pos.x)<.5&&Math.abs(p.z-pos.z)<.5&&p.y>pos.y&&p.y<pos.y+1.9;if(hitP)hurtBy({x:p.x-f.v.x,z:p.z-f.v.z},4);
  if(hitP||f.age>4||has(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))){scene.remove(f.s);fballs.splice(i,1);}}}
function makeEnderman(){const m=entMat(TX.enderman),g=new T.Group(),legs=[],arms=[];
  g.add(part(mcBox(8,12,4,32,16,64,32),m,0,36,0));const head=part(mcBox(8,8,8,0,0,64,32),m,0,46,0);g.add(head);
  const eyes=new T.Mesh(head.geometry,new T.MeshBasicMaterial({map:tex(TX.enderman_eyes),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));eyes.scale.setScalar(1.02);head.add(eyes);
  const lg=mcBox(2,30,2,56,0,64,32);for(const s of[1,-1]){const a=legPivot(lg,m,s*5,41,0);arms.push(a);g.add(a);const l=legPivot(lg,m,s*2,30,0);legs.push(l);g.add(l);}
  return{g,legs,arms,head,speed:1.6,mat:m,hp:40,w:.6,h:2.9,kind:'enderman',drops:[['ender_pearl',1,1]]};}
function endTP(m,cx,cz,r){for(let i=0;i<24;i++){const x=cx+(Math.random()-.5)*2*r,z=cz+(Math.random()-.5)*2*r;if(x<.5||z<.5||x>N-.5||z>N-.5)continue;const fl=floorsAt(x,z).filter(f=>Math.abs(f-m.y)<10&&!world.has(key(Math.floor(x),f+2,Math.floor(z))));if(!fl.length)continue;
    play('mob/endermen/portal'+(Math.random()<.5?'':'2'),.7,1,new T.Vector3(m.x,m.y+1,m.z));m.x=x;m.z=z;m.y=fl[0];m.vy=0;m.kx=m.kz=0;play('mob/endermen/portal',.7,1,new T.Vector3(x,m.y+1,z));return true;}return false;}
function addMob(kind,x,y,z){const mob=kind==='sheep'?makeSheep():kind==='dragon'?makeDragon():kind==='blaze'?makeBlaze():kind==='enderman'?makeEnderman():kind==='pig'?makePig():kind==='cow'?makeCow():kind==='spider'?makeSpider():makeBiped(kind,kind==='glitch');
  Object.assign(mob,{x,z,y:y??top(x,z),kx:0,kz:0,flee:0,red:0,yaw:Math.random()*6.28,t:0,walk:0,phase:0,atk:1,vy:0,ground:true});scene.add(mob.g);mobs.push(mob);return mob;}
for(let i=0;i<7;i++){let x,z;do{x=2+rnd()*(N-4);z=2+rnd()*(N-4);}while(Math.hypot(x-N/2,z-N/2)<4);addMob(i%2?'cow':'pig',x,undefined,z);}
function mobBox(m){return new T.Box3(new T.Vector3(m.x-m.w/2,m.y,m.z-m.w/2),new T.Vector3(m.x+m.w/2,m.y+m.h,m.z+m.w/2));}
function rayMob(max){const o=new T.Vector3(),d=new T.Vector3();aim(o,d);const r=new T.Ray(o,d),p=new T.Vector3();let best=null,bd=max;
  for(const m of mobs){if(m.dead)continue;if(r.intersectBox(mobBox(m),p)){const dd=p.distanceTo(o);if(dd<bd){bd=dd;best=m;}}}return best?{m:best,d:bd}:null;}
function dmgOf(){const s=inv[slot],id=s&&s.id||'',t=tierOf(id),b=id.endsWith('_sword')?4:id.endsWith('_axe')?3:id.endsWith('_pickaxe')?2:id.endsWith('_shovel')?1:0;return b?b+t:1;}

const MS={sheep:{say:['mob/sheep/say',3],hurt:['mob/sheep/say',3],death:'mob/sheep/say1'},dragon:{say:['mob/enderdragon/growl',2],hurt:['mob/enderdragon/hit',1],death:'mob/enderdragon/growl1'},blaze:{say:['mob/blaze/breathe',4],hurt:['mob/blaze/hit',4],death:'mob/blaze/death'},enderman:{say:['mob/endermen/idle',5],hurt:['mob/endermen/hit',4],death:'mob/endermen/death'},pig:{say:['mob/pig/say',3],hurt:['mob/pig/say',3],death:'mob/pig/death'},cow:{say:['mob/cow/say',4],hurt:['mob/cow/hurt',3],death:'mob/cow/hurt1'},zombie:{say:['mob/zombie/say',3],hurt:['mob/zombie/hurt',2],death:'mob/zombie/death'},skeleton:{say:['mob/skeleton/say',3],hurt:['mob/skeleton/hurt',4],death:'mob/skeleton/death'},spider:{say:['mob/spider/say',4],hurt:['mob/spider/say',4],death:'mob/spider/death'}};
const mobS=(m,w)=>{const s=MS[m.kind];if(!s)return;const e=s[w];play(Array.isArray(e)?e[0]+rn(e[1]):e,.9,.9+Math.random()*.2,new T.Vector3(m.x,m.y+.6,m.z));};
function hitMob(m,fx,fz){if(m.dead||m.inv>0||m.kind==='glitch')return;if(m.kind==='enderman'){if(!m.angry)play('mob/endermen/stare',.8,1,new T.Vector3(m.x,m.y+2,m.z));m.angry=25;if(m.hp>dmgOf()&&Math.random()<.4){m.hp-=dmgOf();mobS(m,'hurt');endTP(m,m.x,m.z,10);return;}}mobS(m,m.hp-dmgOf()<=0?'death':'hurt');m.hp-=dmgOf();m.red=.35;m.inv=.4;const l=Math.hypot(fx,fz)||1;m.kx=fx/l*7;m.kz=fz/l*7;m.vy=5.5;m.ground=false;if(!m.hostile&&m.kind!=='enderman'){m.flee=4;m.yaw=Math.atan2(fx,fz)+Math.PI;}
  if(m.hp<=0){if(m.kind==='dragon')dragonDied();if(['zombie','skeleton','spider','enderman','blaze'].includes(m.kind))grant('killEnemy');m.dead=true;m.die=0;if(mode==='survival'){if(m.drop)spawnDrop(m.drop,1+Math.floor(Math.random()*3),m.x,m.y+.5,m.z);for(const[id,a,b]of m.drops||[]){const n=a+Math.floor(Math.random()*(b-a+1));if(n)spawnDrop(id,n,m.x,m.y+.5,m.z);}}}}
function topW(x,z,w){const h=w/2-.04;let t=-50;for(const dx of[-h,h])for(const dz of[-h,h])t=Math.max(t,top(x+dx,z+dz));return t;}
function mobMove(m,dx,dz){const nx=m.x+dx,nz=m.z+dz;if(nx<.5||nz<.5||nx>N-.5||nz>N-.5)return false;const ny=topW(nx,nz,m.w);
  if(ny>m.y+.02){if(m.ground&&ny-m.y<=1.05&&!(m.jcd>0)){m.vy=8.6;m.ground=false;m.jcd=.5;}return false;}m.x=nx;m.z=nz;return true;}
function updateMobs(dt){for(let mi=mobs.length-1;mi>=0;mi--){const m=mobs[mi];
  if(m.dead){m.die+=dt;m.g.rotation.z=Math.min(Math.PI/2,m.die*5);m.mat.emissive.setRGB(.6,0,0);if(m.mat2)m.mat2.emissive.setRGB(.6,0,0);if(m.die>1){scene.remove(m.g);mobs.splice(mi,1);}continue;}
  m.inv=Math.max(0,(m.inv||0)-dt);m.red=Math.max(0,m.red-dt);m.mat.emissive.setRGB(m.red>0?.6:0,0,0);m.jcd=Math.max(0,(m.jcd||0)-dt);
  if(m.kx||m.kz){mobMove(m,m.kx*dt,0);mobMove(m,0,m.kz*dt);const f=Math.pow(.04,dt);m.kx*=f;m.kz*=f;if(Math.abs(m.kx)<.1)m.kx=0;if(Math.abs(m.kz)<.1)m.kz=0;}
  if(m.kind==='dragon'){m.say=(m.say??20)-dt;if(m.say<=0){m.say=25+Math.random()*30;mobS(m,'say');}lightCol(m.x,m.y+2,m.z,m.mat.color);m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw;continue;}
  if(m.fly){m.vy=0;}else{m.vy=(m.vy||0)-28*dt;m.y+=m.vy*dt;}const gy=topW(m.x,m.z,m.w);if(m.y<=gy){m.y=gy;if(m.vy<0)m.vy=0;m.ground=true;}else m.ground=false;
  if(m.y<-20){scene.remove(m.g);mobs.splice(mi,1);continue;}
  if(m.kind==='glitch'){m.life-=dt;if(m.life<=0){scene.remove(m.g);mobs.splice(mi,1);continue;}if(m.ground&&Math.random()<dt*3)m.vy=8;if(Math.random()<dt*2)m.tyaw=m.yaw+(Math.random()-.5)*4;m.walk=true;m.t=1;}
  if(m.kind==='enderman'){m.tpT=(m.tpT||0)-dt;m.atk-=dt;const dx=pos.x-m.x,dz=pos.z-m.z,d=Math.hypot(dx,dz);
    if(!m.angry&&!dead&&mode==='survival'&&state==='game'){const{o,d:cd}=camInfo();_sv.set(m.x-o.x,m.y+2.55-o.y,m.z-o.z);const l=_sv.length();
      if(l<24&&_sv.dot(cd)/l>.985&&inView(m.x,m.y+2.55,m.z,true)){m.stare=(m.stare||0)+dt;if(m.stare>.45){m.angry=25;play('mob/endermen/stare',.9,1,new T.Vector3(m.x,m.y+2,m.z));}}else m.stare=0;}
    if(m.angry){m.angry-=dt;if(dead||mode!=='survival')m.angry=0;m.tyaw=Math.atan2(-dx,-dz);m.walk=d>1.1;m.t=1;
      if(d<1.6&&Math.abs(pos.y-m.y)<2.6&&m.atk<=0){m.atk=1.2;hurtBy(m,5);}
      if(d>9&&m.tpT<=0){m.tpT=2.5+Math.random()*2;endTP(m,pos.x,pos.z,5);}
      if(Math.random()<dt*.15)play('mob/endermen/scream'+rn(4),.8,1,new T.Vector3(m.x,m.y+2,m.z));}
    m.head.position.y=(m.angry?47:46)/16;}
  if(m.kind==='blaze'){const dx=pos.x-m.x,dz=pos.z-m.z,d=Math.hypot(dx,dz),ty=Math.max(gy+1,Math.min(pos.y+1.2,gy+4));m.y+=(ty-m.y)*Math.min(1,dt*1.2);m.rodG.rotation.y+=dt*2.2;
    m.hover=(m.hover||0)+dt;m.rodG.position.y=Math.sin(m.hover*2)*.05;m.atk-=dt;
    if(!dead&&d<18&&mode==='survival'){m.tyaw=Math.atan2(-dx,-dz);m.walk=d>6;m.t=1;if(m.atk<=0){m.atk=3.5+Math.random();for(let i=0;i<3;i++)setTimeout(()=>{if(!m.dead&&mobs.includes(m))shootFire(m);},i*320);}}else m.walk=false;}
  if(m.hostile&&m.kind!=='blaze'){m.atk-=dt;const dx=pos.x-m.x,dz=pos.z-m.z,dy=pos.y-m.y,d=Math.hypot(dx,dz);
    if(dim==='over'&&sunSA>.05&&(lightAt(m.x,m.y+1,m.z)>>4)>=10){m.dsp=(m.dsp||0)+dt;if(m.dsp>2&&(!inView(m.x,m.y+1,m.z)||d>18)){scene.remove(m.g);mobs.splice(mi,1);continue;}}else m.dsp=0;
    if((m.kind==='zombie'||m.kind==='skeleton')&&sunSA>.15&&top(m.x,m.z)<=m.y+.05){m.burn=(m.burn||0)+dt;if(m.burn>1){m.burn=0;m.hp-=2;m.red=.3;if(m.hp<=0){m.dead=true;m.die=0;mobS(m,'death');continue;}}}
    const hunting=!dead&&d<16&&(sunSA<.1||m.kind!=='spider'||m.angry);
    if(hunting){m.tyaw=Math.atan2(-dx,-dz);m.t=1;
      if(m.kind==='skeleton'){m.walk=d>7;if(d<12&&m.atk<=0){m.atk=2+Math.random();shootArrow(m);}}
      else{m.walk=d>.9;if(m.kind==='spider'&&m.ground&&d<3.5&&d>1.2&&Math.random()<dt*1.5){m.vy=6;m.kx=dx/d*4;m.kz=dz/d*4;}
        if(d<(m.kind==='spider'?1.5:1.2)&&Math.abs(dy)<1.6&&m.atk<=0){m.atk=1;hurtBy(m,m.kind==='spider'?2:3);}}}
  }
  if(m.flee>0){m.flee-=dt;m.walk=true;m.t=1;if(Math.random()<dt)m.tyaw=m.yaw+(Math.random()-.5)*2;}
  m.t-=dt;if(m.t<=0&&!m.hostile&&!m.angry){m.walk=Math.random()<.55;m.tyaw=m.yaw+(Math.random()-.5)*3;m.t=2+Math.random()*4;}
  if(m.walk||m.hostile){const dyaw=((m.tyaw??m.yaw)-m.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;m.yaw+=dyaw*Math.min(1,dt*(m.hostile?6:3));}
  if(m.walk){const sp=m.flee>0?m.speed*2.2:m.angry?4.6:m.speed;if(!mobMove(m,-Math.sin(m.yaw)*sp*dt,-Math.cos(m.yaw)*sp*dt)&&m.ground&&m.jcd<=0&&m.flee<=0)m.t=Math.min(m.t,.3);m.phase+=dt*(m.flee>0?14:8);}
  else m.phase*=.85;
  m.say=(m.say??(5+Math.random()*15))-dt;if(m.say<=0){m.say=8+Math.random()*16;mobS(m,'say');}
  const a=Math.sin(m.phase)*.6*(m.walk?1:0);if(m.kind==='spider')m.legs.forEach((l,i)=>l.rotation.y=l.userData.by+Math.sin(m.phase+i*1.3)*.35*(m.walk?1:0));else m.legs.forEach((l,i)=>l.rotation.x=(i===0||i===3)?a:-a);
  if(m.kind==='glitch'&&m.arms)m.arms.forEach((l,i)=>l.rotation.x=(i?-a:a)*1.6);
  if(m.kind==='blaze')m.mat.color.setRGB(1,1,1);else if(m.red<=0)lightCol(m.x,m.y+.6,m.z,m.mat.color);else m.mat.color.setRGB(1,1,1);if(m.mat2){m.mat2.color.copy(m.mat.color);m.mat2.emissive.copy(m.mat.emissive);}
  m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw;}}
let sunSA=1,pkx=0,pkz=0;
function hurtBy(m,n){if(mode!=='survival'||dead)return;hurt(n);const dx=pos.x-m.x,dz=pos.z-m.z,d=Math.hypot(dx,dz)||1;pkx=dx/d*7;pkz=dz/d*7;if(ground)vy=5;}
const arrows=[];let arrowGeo=null;const arrowMat=new T.MeshLambertMaterial({map:tex(TX.i_arrow),alphaTest:.5,side:T.DoubleSide});
function shootArrow(m){if(!arrowGeo){extrude('arrow',g2=>arrowGeo=g2);return;}const o=new T.Vector3(m.x,m.y+1.5,m.z),t=new T.Vector3(pos.x,pos.y+1.3,pos.z),dir=t.clone().sub(o),d=dir.length();dir.normalize();
  const v=dir.multiplyScalar(18);v.y+=10*d/18;v.x+=(Math.random()-.5)*1.5;v.z+=(Math.random()-.5)*1.5;
  const grp=new T.Group(),am=new T.Mesh(arrowGeo,arrowMat);am.scale.setScalar(.6);am.rotation.set(Math.PI/2,0,-Math.PI/4);grp.add(am);grp.position.copy(o);scene.add(grp);arrows.push({grp,v,age:0,stuck:false});play('random/bow',.6,1,o);}
function updateArrows(dt){for(let i=arrows.length-1;i>=0;i--){const a=arrows[i];a.age+=dt;if(a.age>6){scene.remove(a.grp);arrows.splice(i,1);continue;}if(a.stuck)continue;
  a.v.y-=20*dt;const p=a.grp.position;const np=p.clone().addScaledVector(a.v,dt);
  if(has(Math.floor(np.x),Math.floor(np.y),Math.floor(np.z))){a.stuck=true;a.age=4;play('random/bowhit1',.4,1,np);continue;}
  a.grp.lookAt(np.clone().add(a.v));p.copy(np);
  if(Math.abs(p.x-pos.x)<.45&&Math.abs(p.z-pos.z)<.45&&p.y>pos.y&&p.y<pos.y+1.85){hurtBy({x:p.x-a.v.x,z:p.z-a.v.z},3);scene.remove(a.grp);arrows.splice(i,1);}}}
let spawnT=5;
// floors in a column: air at y and y+1, solid below
function floorsAt(x,z){x=Math.floor(x);z=Math.floor(z);const f=[];for(let y=1;y<MAXY-1;y++)if(has(x,y-1,z)&&!world.has(key(x,y,z))&&!world.has(key(x,y+1,z))&&world.get(key(x,y-1,z))!=='leaves')f.push(y);return f;}
const effL=(x,y,z)=>{const p=lightAt(x,y,z);return Math.max((p>>4)*LU.uSky.value,p&15);};
let passT=6,cropT=1;
function passiveTick(dt){passT-=dt;if(passT>0)return;passT=12+Math.random()*10;if(dim!=='over'||sleep||sunSA<.15)return;
  const pas=mobs.filter(m=>(m.kind==='pig'||m.kind==='cow'||m.kind==='sheep')&&!m.dead);if(pas.length>=12)return;
  const kind=!pas.some(m=>m.kind==='sheep')?'sheep':['sheep','pig','cow'][Math.floor(Math.random()*3)];
  for(let t=0;t<15;t++){const x=1+Math.random()*(N-2),z=1+Math.random()*(N-2),y=top(x,z);if(y<1||world.get(key(Math.floor(x),y-1,Math.floor(z)))!=='grass')continue;
    if(Math.hypot(x-pos.x,z-pos.z)<12||inView(x,y+.5,z))continue;addMob(kind,x,y,z);if(Math.random()<.6)addMob(kind,Math.min(N-1,x+.6),undefined,z);return;}}
function cropTick(dt){cropT-=dt;if(cropT>0)return;cropT=1;let ch=false;for(const k of cropSet){const s=crops.get(k)||0;if(s>=7)continue;const[x,y,z]=k.split(',').map(Number),p=lightAt(x,y,z);
    if(((p>>4)>=9||(p&15)>=9)&&Math.random()<1/25){crops.set(k,s+1);ch=true;}}if(ch)rebuildCrops();}
function spawnHostiles(dt){spawnT-=dt;if(spawnT>0||sleep||dim==='room')return;spawnT=3+Math.random()*3;
  if(dim==='nether'){if(world.get(key(22,32,15))==='mob_spawner'&&Math.hypot(pos.x-22.5,pos.z-15.5)<16&&mobs.filter(m=>m.kind==='blaze'&&!m.dead).length<3&&Math.random()<.45)addMob('blaze',22.5+(Math.random()-.5)*4,33,15.5+(Math.random()-.5)*4);return;}
  if(dim==='end'){if(mobs.filter(m=>m.kind==='enderman'&&!m.dead).length>=3)return;for(let i=0;i<10;i++){const x=C0+Math.random()*16,z=C0+Math.random()*16,y=top(x,z);if(y>0&&Math.hypot(x-pos.x,z-pos.z)>8){addMob('enderman',x,y,z);return;}}return;}
  if(mobs.filter(m=>(m.hostile||m.kind==='enderman')&&!m.dead).length>=6)return;
  for(let tries=0;tries<12;tries++){const x=1+Math.random()*(N-2),z=1+Math.random()*(N-2),fl=floorsAt(x,z);if(!fl.length)continue;const y=fl[Math.floor(Math.random()*fl.length)];
    const dd=Math.hypot(x-pos.x,y-pos.y,z-pos.z);if(dd<10||dd>30||effL(x,y,z)>7||(sunSA>-.12&&((lightAt(x,y,z)>>4)>0||y>top(x,z)-6)))continue;
    const r=Math.random();if(r<.13){if(world.has(key(Math.floor(x),y+2,Math.floor(z))))continue;addMob('enderman',x,y,z);return;}addMob(r<.5?'zombie':r<.82?'skeleton':'spider',x,y,z);return;}}

// recordings: the build logs head + hand motion every session
const REC=[];let recT=0;const _he=new T.Euler(0,0,0,'YXZ'),_rv=new T.Vector3(),_rq=new T.Quaternion();
function recTick(dt){recT-=dt;if(recT>0)return;recT=.1;let hy=yaw,hp=pitch,hr=0,hands=null;
  if(xrOn){_he.setFromQuaternion(camera.quaternion,'YXZ');hy=yaw+_he.y;hp=_he.x;hr=_he.z;hands=[];
    for(const c of[ctrlR,ctrlL]){if(!c){hands.push(null);continue;}_rv.copy(c.position).sub(camera.position).applyAxisAngle(new T.Vector3(0,1,0),-_he.y);hands.push([_rv.x,_rv.y+1.62,_rv.z]);}}
  REC.push({x:pos.x,y:pos.y,z:pos.z,hy,hp,hr,hands});if(REC.length>1800)REC.shift();}
// the other recording
const ent={play:0,seen:0,next:60};let ENT=null,blinkT=0;
const RK=(()=>{const v=new URLSearchParams(location.search).get('rk');return v===null?-1:+v;})();if(RK>=0)ent.next=8;
const entStage=()=>RK>=0?RK:ent.play<180?0:ent.play<900?1:ent.play<1800?2:3;
const GF=new Set();const entMatP=entMat(TX.steve),entMatE=entMat(TX.steve_missing);entMatE.emissiveMap=entMatE.map;
// the entity glows a little in the dark so it never fully disappears into it
function entGlow(floor=.3){const c=entMatE.color,b=Math.max(c.r,c.g,c.b);entMatE.emissive.setScalar(Math.max(0,floor-b*.6));}
function makePlayerModel(m=entMatP){const g=new T.Group(),root=new T.Group();g.add(root);if(m===entMatE)GF.add(g);
  root.add(part(mcBox(8,12,4,16,16,64,64),m,0,18,0));const legs=[];for(const[s,u,v]of[[1,0,16],[-1,16,48]]){const p=new T.Group();p.position.set(s*2/16,12/16,0);const l=new T.Mesh(mcBox(4,12,4,u,v,64,64),m);l.position.y=-6/16;p.add(l);root.add(p);legs.push(p);}
  const neck=new T.Group();neck.position.set(0,24/16,0);neck.rotation.order='YXZ';neck.add(part(mcBox(8,8,8,0,0,64,64),m,0,4,0));root.add(neck);
  const arms=[];for(const s of[1,-1]){const p=new T.Group();p.position.set(s*6/16,22/16,0);const a=new T.Mesh(mcBox(4,12,4,s>0?40:32,s>0?16:48,64,64),m);a.position.y=-4/16;p.add(a);root.add(p);arms.push(p);}
  return{g,root,neck,arms,legs};}
const _sv=new T.Vector3(),_dn=new T.Vector3(0,-1,0),_hv=new T.Vector3();
function camInfo(){const o=new T.Vector3(),d=new T.Vector3();camera.getWorldPosition(o);camera.getWorldDirection(d);return{o,d};}
function inView(x,y,z,los){const{o,d}=camInfo();_sv.set(x-o.x,y-o.y,z-o.z);const l=_sv.length();if(l>scene.fog.far+2||_sv.dot(d)/l<=.45)return false;
  if(los)for(let t=.6;t<l-.4;t+=.45){const px=Math.floor(o.x+_sv.x*t/l),py=Math.floor(o.y+_sv.y*t/l),pz=Math.floor(o.z+_sv.z*t/l);if(inW(px,py,pz)&&opq[li(px,py,pz)]===2)return false;}return true;}
function spawnEnt(st){const{o,d}=camInfo();const fy=Math.atan2(-d.x,-d.z);let spot=null,rep=null;
  if(st>=3&&REC.length>500){for(let t=0;t<40&&!spot;t++){const i=Math.floor(Math.random()*(REC.length-450));const r=REC[i];const dd=Math.hypot(r.x-pos.x,r.z-pos.z);if(dd>9&&dd<26&&!inView(r.x,r.y+1,r.z)){spot=[r.x,r.y,r.z];rep={i,f:0};}}}
  const under=(lightAt(o.x,o.y,o.z)>>4)<4;
  for(let t=0;t<80&&!spot;t++){const a=fy+Math.PI*(.6+Math.random()*.8),r=under?6+Math.random()*8:st===1?Math.min(26,OPT.rd*.8)-Math.random()*5:11+Math.random()*7;
    const x=pos.x+Math.sin(a)*r,z=pos.z+Math.cos(a)*r;let y;
    if(under){const fl=floorsAt(x,z).filter(f=>Math.abs(f-pos.y)<5&&(lightAt(x,f,z)&15)<6);if(!fl.length)continue;y=fl[0];}
    else if(x<0||z<0||x>=N||z>=N){if(st<2)continue;y=H(Math.floor(x),Math.floor(z))+1;}
    else{y=top(x,z);if(y<1||world.has(key(Math.floor(x),y,Math.floor(z))))continue;}
    if(!inView(x,y+1,z))spot=[x,y,z];}
  if(!spot)return;const mdl=makePlayerModel(entMatE);scene.add(mdl.g);
  ENT={...mdl,x:spot[0],y:spot[1],z:spot[2],yaw:Math.atan2(spot[0]-pos.x,spot[2]-pos.z)+(Math.random()-.5)*1.2,st,rep,age:0,seenT:0,unseen:0,was:false,
    gy:0,gp:-.15,gr:0,ty:0,tp:-.15,vy:0,vp:0,look:1+Math.random()*2,evt:null,evtT:6+Math.random()*8,t:Math.random()*100,glide:null,lookedBack:false};
  try{mus.pause();}catch(e){}musT=Math.max(musT,120);}
function removeEnt(blink){if(!ENT)return;if(ENT.was&&!ENT.preview){ent.seen++;grant('rec07');}scene.remove(ENT.g);ENT=null;if(blink){blinkT=.09;$('blk').hidden=false;}nxUpdate();}
function nxUpdate(){const n=$('nx');if(n)n.hidden=ent.seen<1;const n3=$('nx3');if(n3)n3.hidden=!ent.bed;}
const wrapA=a=>((a+Math.PI*3)%(Math.PI*2))-Math.PI;
function entTick(dt){if(blinkT>0){blinkT-=dt;if(blinkT<=0)$('blk').hidden=true;}if(sleep)return;
  if(state!=='game'||dead)return;ent.play+=dt;const st=entStage();stepsTick(dt,st);if(dim!=='over'&&dim!=='room')return;
  if(!ENT){if(st===0||dim==='room')return;ent.next-=dt*(sunSA<0?1.6:1);if(ent.next<=0){ent.next=(st===1?150:80)+Math.random()*150;spawnEnt(st);}return;}
  const E=ENT;E.age+=dt;E.t+=dt;const dist=Math.hypot(E.x-pos.x,E.z-pos.z),seen=inView(E.x,E.y+1.6,E.z,true)||inView(E.x,E.y+.8,E.z,true);
  if(seen){E.seenT+=dt;E.unseen=0;E.was=true;}else E.unseen+=dt;
  if(seen&&dist<(E.st>=3?3.5:5)){removeEnt(true);return;}
  if((E.was&&E.unseen>1.6)||(!E.was&&E.age>70)){removeEnt(false);return;}
  const toP=Math.atan2(pos.x-E.x,pos.z-E.z)+Math.PI;// yaw that faces the player (model faces -z)
  let hands=null;
  if(E.rep){E.rep.f+=dt*10;const i=E.rep.i+Math.floor(E.rep.f),a=REC[i],b=REC[i+1];
    if(!b||i>REC.length-30){E.rep=null;E.gy=0;E.ty=0;}
    else{const k=E.rep.f%1,L=(p,q)=>p+(q-p)*k;E.x=L(a.x,b.x);E.y=L(a.y,b.y);E.z=L(a.z,b.z);const hy=a.hy+wrapA(b.hy-a.hy)*k;
      E.yaw+=wrapA(hy-E.yaw)*Math.min(1,dt*2);E.gy=wrapA(hy-E.yaw);E.gp=L(a.hp,b.hp);E.gr=L(a.hr,b.hr);if(a.hands)hands=a.hands;}}
  if(!E.rep){
    E.look-=dt;if(E.look<=0){E.look=1.2+Math.random()*4.5;const pl=E.st===1?.08:.2;
      if((E.st>=2&&E.seenT>2.2&&!E.lookedBack)||Math.random()<pl){E.lookedBack=E.lookedBack||E.seenT>2.2;const dy=(pos.y+1.6)-(E.y+1.6);E.ty=wrapA(toP-E.yaw);E.tp=Math.atan2(dy,Math.max(1,dist));E.look=2+Math.random()*1.5;}
      else{E.ty=(Math.random()-.5)*2.4;E.tp=-.45+Math.random()*.6;}}
    const k=60,c=15.5;E.vy+=(k*(E.ty-E.gy)-c*E.vy)*dt;E.vp+=(k*(E.tp-E.gp)-c*E.vp)*dt;E.gy+=E.vy*dt;E.gp+=E.vp*dt;
    if(Math.abs(E.gy)>.75){const s=E.gy*dt*1.1;E.yaw+=s;E.gy-=s;E.ty-=s;}
    E.gr+=((Math.sin(E.t*.23)*.05-E.vy*.025)-E.gr)*Math.min(1,dt*3);
    E.evtT-=dt;if(E.evtT<=0&&!E.evt){const r=Math.random();E.evt=r<.4?'adjust':r<.75?'hands':'shift';E.evtT=1.4+Math.random()*1.2;}
    else if(E.evt&&E.evtT<=0){E.evt=null;E.evtT=7+Math.random()*12;}
    if(E.evt==='hands'){E.tp=-.75;E.ty*=.9;}
    // walks somewhere, unhurried, then stands and looks around. never toward you.
    if(!E.walkTo&&!E.glide&&!E.evt&&Math.random()<dt*(E.st===1?.05:.09)){for(let i=0;i<12;i++){const a=toP+(Math.random()<.5?1:-1)*(Math.PI*(.15+Math.random()*.4)),r=4+Math.random()*7,tx=E.x+Math.sin(a)*r,tz=E.z+Math.cos(a)*r;
        if(tx>1&&tz>1&&tx<N-1&&tz<N-1&&Math.hypot(tx-pos.x,tz-pos.z)>6){E.walkTo={x:tx,z:tz,v:0,stuck:0};break;}}}
    if(E.walkTo){const W=E.walkTo,dx=W.x-E.x,dz=W.z-E.z,dl=Math.hypot(dx,dz),want=Math.atan2(-dx,-dz);
      E.yaw+=wrapA(want-E.yaw)*Math.min(1,dt*2.2);const fac=Math.max(0,Math.cos(wrapA(want-E.yaw)));
      W.v+=((dl>.6?1.15*fac:0)-W.v)*Math.min(1,dt*2.5);const nx=E.x+Math.sin(E.yaw+Math.PI)*W.v*dt,nz=E.z+Math.cos(E.yaw+Math.PI)*W.v*dt;
      const fl=floorsAt(nx,nz).filter(f=>f-E.y<=1.01&&E.y-f<=3);
      if(fl.length&&!world.has(key(Math.floor(nx),Math.floor(E.y)+1,Math.floor(nz)))){E.x=nx;E.z=nz;const f=fl.reduce((a,b)=>Math.abs(b-E.y)<Math.abs(a-E.y)?b:a);E.y+=(f-E.y)*Math.min(1,dt*(f>E.y?7:10));}else W.stuck+=dt;
      E.stride=(E.stride||0)+W.v*dt*3.2;const st2=Math.floor(E.stride/Math.PI);if(W.v>.3&&st2!==E.lastStep){E.lastStep=st2;const bt=world.get(key(Math.floor(E.x),Math.floor(E.y-.5),Math.floor(E.z)))||'grass',m=matOf(bt);play('step/'+m+rn(STEPN[m]),.22,1,new T.Vector3(E.x,E.y,E.z));}
      if((dl<.6&&W.v<.05)||W.stuck>1.5){E.walkTo=null;E.look=.4;}}
    E.wv=E.walkTo?E.walkTo.v:0;
    // stage 2: moves like a seated tester on a thumbstick: smooth glide, no steps
    if(E.st===2&&!E.walkTo){if(!E.glide&&Math.random()<dt*.06&&!seen){const a=E.yaw+Math.PI+(Math.random()-.5)*1.5;E.glide={dx:Math.sin(a),dz:Math.cos(a),t:2+Math.random()*3,v:0};}
      if(E.glide){const G=E.glide;G.t-=dt;G.v+=((G.t>0?1.6:0)-G.v)*Math.min(1,dt*3);const nx=E.x+G.dx*G.v*dt,nz=E.z+G.dz*G.v*dt;
        const fl=floorsAt(nx,nz).filter(f=>Math.abs(f-E.y)<=1.01);if(fl.length&&nx>0&&nz>0&&nx<N&&nz<N){E.x=nx;E.z=nz;E.y+=(fl[0]-E.y)*Math.min(1,dt*8);}else G.t=Math.min(G.t,0);
        if(G.t<=0&&G.v<.05)E.glide=null;}}}
  // micro-motion of a real neck: breathing, tremor, weight shifts
  const t=E.t,nY=Math.sin(t*1.31)*.012+Math.sin(t*2.93+1)*.007+Math.sin(t*.37)*.02,nP=Math.sin(t*1.07+2)*.01+Math.sin(t*3.1)*.005;
  E.neck.rotation.set(Math.max(-1.3,Math.min(1,E.gp+nP)),Math.max(-1.4,Math.min(1.4,E.gy+nY)),E.gr+Math.sin(t*.61)*.01);
  E.neck.position.set(Math.sin(t*.41)*.012,24/16+Math.sin(t*1.6)*.005,Math.sin(t*.29)*.01);E.root.position.x=Math.sin(t*.27)*.01;
  const sw=Math.sin(E.stride||0)*Math.min(1,(E.wv||0)/1.1)*.55;if(E.legs)E.legs.forEach((l,i)=>l.rotation.x=i?-sw:sw);
  E.arms.forEach((p,i)=>{const s=i?-1:1;let hx,hy,hz;
    if(hands&&hands[i]){_hv.set(hands[i][0],hands[i][1],hands[i][2]).applyAxisAngle(new T.Vector3(0,1,0),E.gy);hx=_hv.x;hy=_hv.y;hz=_hv.z;}
    else{hx=s*.27+Math.sin(t*.7+i*2)*.02;hy=.86+Math.sin(t*.9+i)*.015;hz=-.32+Math.sin(t*.5+i*3)*.02;
      if(E.wv>.2&&!E.evt){hz+=(i?sw:-sw)*.35;hy-=.05;}
      if(E.evt==='adjust'&&i===0){hx=.24;hy=1.72;hz=-.02;}if(E.evt==='hands'){hy=1.08;hz=-.4;hx=s*.16;}}
    _hv.set(hx-p.position.x,hy-p.position.y,hz-p.position.z).normalize();p.quaternion.setFromUnitVectors(_dn,_hv);});
  lightCol(E.x,E.y+1.5,E.z,entMatE.color);entGlow();E.g.position.set(E.x,E.y,E.z);E.g.rotation.y=E.yaw;}
function entOnLoad(){if(dim!=='over'||entStage()<2||Math.random()>.4||ENT)return;const x=chestPos[0]+.5+1,z=chestPos[2]+.5;if(inView(x,chestPos[1]+1,z))return;
  const mdl=makePlayerModel(entMatE);scene.add(mdl.g);ENT={...mdl,x,y:chestPos[1],z,yaw:Math.atan2(x-N/2,z-N/2),st:2,rep:null,age:0,seenT:0,unseen:0,was:false,gy:0,gp:-.5,gr:0,ty:0,tp:-.5,vy:0,vp:0,look:3,evt:null,evtT:4,t:0,glide:null,lookedBack:false};}
// cave ambience
let caveT=40;
function caveTick(dt){caveT-=dt;if(caveT>0)return;caveT=50+Math.random()*120;const{o}=camInfo();if(effL(o.x,o.y,o.z)>6)return;play('ambient/cave/cave'+rn(13),.6,1,new T.Vector3(o.x+(Math.random()-.5)*12,o.y-3,o.z+(Math.random()-.5)*12));}

function glitchSteve(){const d=new T.Vector3();camera.getWorldDirection(d);d.y=0;d.normalize();const s=new T.Vector3(-d.z,0,d.x);const off=(Math.random()-.5)*12;
  const x=Math.max(1,Math.min(N-1,pos.x+d.x*12+s.x*off)),z=Math.max(1,Math.min(N-1,pos.z+d.z*12+s.z*off));const m=addMob('glitch',x,undefined,z);m.life=2+Math.random()*1.5;m.tyaw=Math.random()*6.28;}
// first-person hand
const handRoot=new T.Group();handRoot.position.set(.42,-.4,-.7);camera.add(handRoot);
const arm=new T.Mesh(mcBox(4,12,4,40,16,64,64),entMat(TX.steve));arm.scale.setScalar(.6);const armDesk=()=>{arm.rotation.set(2.45,.35,-.25);arm.position.set(.08,-.06,.02);};armDesk();handRoot.add(arm);
const held=new T.Mesh(box,TYPES.grass.mat);held.scale.setScalar(.2);held.rotation.set(.15,.75,0);handRoot.add(held);
const extC={},extWait={};
function extrude(id,cb){if(extC[id])return cb(extC[id]);if(extWait[id])return extWait[id].push(cb);extWait[id]=[cb];const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(im,0,0,16,16);const d=x.getImageData(0,0,16,16).data;
  const P=[],U=[],Nn=[],I=[],th=1/32,op=(a,b)=>a>=0&&b>=0&&a<16&&b<16&&d[(b*16+a)*4+3]>20;
  const quad=(v,uv,n)=>{const o=P.length/3;v.forEach(p=>P.push(...p));uv.forEach(t=>U.push(...t));for(let k=0;k<4;k++)Nn.push(...n);I.push(o,o+1,o+2,o,o+2,o+3);};
  quad([[-.5,-.5,th],[.5,-.5,th],[.5,.5,th],[-.5,.5,th]],[[0,0],[1,0],[1,1],[0,1]],[0,0,1]);
  quad([[.5,-.5,-th],[-.5,-.5,-th],[-.5,.5,-th],[.5,.5,-th]],[[1,0],[0,0],[0,1],[1,1]],[0,0,-1]);
  for(let py=0;py<16;py++)for(let px=0;px<16;px++){if(!op(px,py))continue;const x0=px/16-.5,x1=x0+1/16,y1=.5-py/16,y0=y1-1/16,t=[(px+.5)/16,1-(py+.5)/16],T4=[t,t,t,t];
    if(!op(px-1,py))quad([[x0,y0,-th],[x0,y0,th],[x0,y1,th],[x0,y1,-th]],T4,[-1,0,0]);
    if(!op(px+1,py))quad([[x1,y0,th],[x1,y0,-th],[x1,y1,-th],[x1,y1,th]],T4,[1,0,0]);
    if(!op(px,py-1))quad([[x0,y1,th],[x1,y1,th],[x1,y1,-th],[x0,y1,-th]],T4,[0,1,0]);
    if(!op(px,py+1))quad([[x0,y0,-th],[x1,y0,-th],[x1,y0,th],[x0,y0,th]],T4,[0,-1,0]);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));geo.setIndex(I);
  extC[id]=geo;extWait[id].forEach(f=>f(geo));};im.src=TX['i_'+id];}
const itemTexC={};const itemTex=id=>itemTexC[id]||(itemTexC[id]=tex(TX['i_'+id]));
const heldItem=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:itemTex('stick'),alphaTest:.5,side:T.DoubleSide}));heldItem.scale.setScalar(.34);heldItem.rotation.set(0,-1.2,.5);heldItem.position.set(.02,.06,0);handRoot.add(heldItem);
const armL=new T.Mesh(mcBox(4,12,4,32,48,64,64),entMat(TX.steve));armL.scale.setScalar(.6);armL.rotation.set(Math.PI/2-.15,0,0);armL.position.set(0,-.06,.1);armL.visible=false;
const prevC={},punchCD={};
const punchMine={};
function punch(c,dt){if(!c)return;const id=c.userData.hand;punchCD[id]=Math.max(0,(punchCD[id]||0)-dt);
  const p=new T.Vector3(),q=new T.Quaternion();c.getWorldPosition(p);c.getWorldQuaternion(q);p.add(new T.Vector3(0,-.02,-.08).applyQuaternion(q));
  const pr=prevC[id];prevC[id]=p.clone();if(!pr||gui)return;const v=p.distanceTo(pr)/Math.max(dt,1e-3);
  if(v>1.4&&punchCD[id]<=0)for(const m of mobs)if(!m.dead&&mobBox(m).expandByScalar(.3).containsPoint(p)){hitMob(m,p.x-pr.x,p.z-pr.z);punchCD[id]=.35;buzz(id,.8,60);return;}
  let hit=null;for(const o of[[0,0,0],[.12,0,0],[-.12,0,0],[0,.12,0],[0,-.12,0],[0,0,.12],[0,0,-.12]]){const x=Math.floor(p.x+o[0]),y=Math.floor(p.y+o[1]),z=Math.floor(p.z+o[2]),bt=world.get(key(x,y,z));if(bt&&bt!=='chest'){hit=[x,y,z,bt];break;}}
  if(!hit||v<.6){if(!hit)punchMine[id]=null;return;}
  const k=key(hit[0],hit[1],hit[2]);let pm=punchMine[id];if(!pm||pm.k!==k)pm=punchMine[id]={k,p:0,snd:0,info:breakInfo(hit[3])};
  if(pm.info.time===Infinity)return;
  if(pm.info.time===0){if(punchCD[id]>0)return;removeBlock(hit[0],hit[1],hit[2],false);punchCD[id]=.3;buzz(id,.6,50);return;}
  pm.p+=dt*Math.min(1,v/1.2)/pm.info.time;pm.snd-=dt;if(pm.snd<=0){pm.snd=.22;digS(hit[3],new T.Vector3(hit[0]+.5,hit[1]+.5,hit[2]+.5),.4);buzz(id,.35,30);}
  crack.visible=true;crack.position.set(hit[0]+.5,hit[1]+.5,hit[2]+.5);crack.material.map=crackT[Math.min(9,Math.floor(pm.p*10))];
  if(pm.p>=1){removeBlock(hit[0],hit[1],hit[2],pm.info.drop);punchMine[id]=null;crack.visible=false;buzz(id,.9,80);}}
function buzz(id,s,ms){if(xrSession)for(const src of xrSession.inputSources)if(src.handedness===id&&src.gamepad&&src.gamepad.hapticActuators&&src.gamepad.hapticActuators[0])try{src.gamepad.hapticActuators[0].pulse(s,ms)}catch(e){}}
// held items. the hand root sits where the fist is; items are placed so their grip lands on it.
let swingP=-1,eqT=0,lastHeld=0;const SWT=.3;
const doSwing=()=>{if(swingP<0||swingP>=.9)swingP=0;};
const _hm1=new T.Matrix4(),_hm2=new T.Matrix4(),_hA=new T.Vector3(),_hB=new T.Vector3(),_hN=new T.Vector3(),_hg=new T.Vector3();
const IA=new T.Vector3(1,1,0).normalize(),IB=new T.Vector3(-1,1,0).normalize(),IN=new T.Vector3(0,0,1);_hm2.makeBasis(IA,IB,IN).transpose();
// turn an item so its handle diagonal points along A and its head along B
function itemAim(o,A,B){_hA.copy(A).normalize();_hB.copy(B).addScaledVector(_hA,-B.dot(_hA)).normalize();_hN.crossVectors(_hA,_hB);_hm1.makeBasis(_hA,_hB,_hN).multiply(_hm2);o.quaternion.setFromRotationMatrix(_hm1);}
// put the item's grip point (item space) on the parent's origin, plus an offset
function itemGrip(o,gx,gy,sc,ox=0,oy=0,oz=0){o.scale.setScalar(sc);_hg.set(gx*sc,gy*sc,0).applyQuaternion(o.quaternion);o.position.set(ox-_hg.x,oy-_hg.y,oz-_hg.z);}
const ROD=new Set(['stick','blaze_rod','bone','arrow','fishing_rod']);
const isTool=id=>/(_pickaxe|_axe|_shovel|_sword|_hoe)$/.test(id)||ROD.has(id);
const _dA=new T.Vector3(),_dB=new T.Vector3();
function updateHand(dt,moving){const st=inv[slot],t=st&&cube(st.id)?st.id:null,it=st&&!t?st.id:null;held.visible=!!t;heldItem.visible=!!it;arm.visible=!st||xrOn;if(t)held.material=TYPES[t].mat;
  if(it&&heldItem.userData.id!==it){heldItem.userData.id=it;heldItem.material.map=itemTex(it);heldItem.material.needsUpdate=true;extrude(it,geo=>{if(heldItem.userData.id===it)heldItem.geometry=geo;});}
  const hid=st?st.id:null;if(hid!==lastHeld){if(lastHeld!==0)eqT=1;lastHeld=hid;}eqT=Math.max(0,eqT-dt*5);
  if(swingP>=0){swingP+=dt/SWT;if(swingP>=1)swingP=(mining&&mine&&!gui)?swingP-1:-1;}
  const p=Math.max(0,swingP),sq=Math.sqrt(p),a=Math.sin(sq*Math.PI),b=Math.sin(p*Math.PI),c=Math.sin(p*p*Math.PI),e=eqT*eqT;
  const tool=it&&isTool(it);
  if(xrOn){
    // vr: held like the real thing. handle up through the fist, tilted forward; the head points ahead.
    arm.rotation.set(Math.PI/2-.15,0,0);arm.position.set(0,-.02,.2);
    if(it){if(tool){if(/_sword$/.test(it)){_dA.set(0,.5,-.87);_dB.set(0,.87,.5);}else{_dA.set(0,.86,-.5);_dB.set(0,.5,.86);}itemAim(heldItem,_dA,_dB);itemGrip(heldItem,-.33,-.33,.5,0,-.01,-.01);}
      else{heldItem.quaternion.setFromEuler(new T.Euler(-.9,0,0));itemGrip(heldItem,0,-.2,.3,0,.03,-.05);}}
    held.scale.setScalar(.16);held.rotation.set(.15,.75,0);held.position.set(0,.03,-.07);
    // trigger swing: a small wrist flick, you do the real swing with your arm
    handRoot.position.set(0,-.02*e,-.01*b);handRoot.rotation.set(-.35*a-.6*e,0,0);return;}
  armDesk();
  if(it){if(tool){_dA.set(-.32,1,-.15);_dB.set(-1,-.2,-.6);itemAim(heldItem,_dA,_dB);itemGrip(heldItem,-.3,-.3,.62,.0,.0,0);}
    else{heldItem.rotation.set(-.1,-.55,.05);itemGrip(heldItem,0,-.25,.42,-.04,.03,0);}}
  held.scale.setScalar(.36);held.rotation.set(.12,.78,0);held.position.set(-.1,.12,-.06);
  const bb=moving?Math.sin(performance.now()/160):0,emp=!st;
  // swing: out and down in an arc, then back. an empty hand jabs forward instead.
  handRoot.position.set((emp?.44:.5)+bb*.014-(emp?.16:.26)*a,(emp?-.34:-.5)-Math.abs(bb)*.018+.12*Math.sin(sq*2*Math.PI)-.06*b-.55*e,-.78-(emp?.3:.16)*b);
  handRoot.rotation.set((emp?-.25:-.95)*a-.5*e+bb*.01,(emp?.2:-.45)*c,(emp?.1:.35)*a);}

// minecraft bitmap font (from the pack)
const FONT={w:[],sheets:{},ready:false};
{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,128,128).data;
  for(let ch=0;ch<256;ch++){const cx=(ch%16)*8,cy=Math.floor(ch/16)*8;let w=0;for(let col=7;col>=0&&!w;col--)for(let r=0;r<8;r++)if(d[((cy+r)*128+cx+col)*4+3]>0){w=col+1;break;}FONT.w[ch]=ch===32?4:w+1;}
  FONT.img=c;FONT.ready=true;signs.forEach(s=>s.draw());if(gui==='book')renderGui();};im.src=TX.font;}
function fontSheet(col){if(!FONT.sheets[col]){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.drawImage(FONT.img,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,128,128);FONT.sheets[col]=c;}return FONT.sheets[col];}
const mcW=s=>[...s].reduce((a,ch)=>a+(FONT.w[ch.charCodeAt(0)]||6),0);
function mcText(g,s,x,y,col,sc=1,center=false){if(!FONT.ready)return;const sh=fontSheet(col);g.imageSmoothingEnabled=false;if(center)x-=mcW(s)*sc/2;for(const ch of s){const c=ch.charCodeAt(0);if(c<256)g.drawImage(sh,(c%16)*8,Math.floor(c/16)*8,8,8,x,y,8*sc,8*sc);x+=(FONT.w[c]||6)*sc;}}
function mcWrap(s,maxW){const out=[];for(const para of s.split('\n')){let line='';for(const w of para.split(' ')){const t=line?line+' '+w:w;if(line&&mcW(t)>maxW){out.push(line);line=w;}else line=t;}out.push(line);}return out;}

// signs + chest at spawn
const signMat=entMat(TX.sign),signs=[];
const owDeco=[],litExtra=[];
function makeSign(x,z,lines,scr){const y=top(x,z),g=new T.Group();
  g.add(part(mcBox(24,12,2,0,0,64,32),signMat,0,20,0));g.add(part(mcBox(2,14,2,0,14,64,32),signMat,0,7,0));
  const c=document.createElement('canvas');c.width=192;c.height=96;const tx=new T.CanvasTexture(c);tx.magFilter=T.NearestFilter;
  const pl=new T.Mesh(new T.PlaneGeometry(1.5,.75),new T.MeshBasicMaterial({map:tx,transparent:true,fog:true}));pl.position.set(0,20/16,1/16+.002);g.add(pl);
  const s={c,tx,lines,scr,mat:pl.material,draw(){const g2=c.getContext('2d');g2.clearRect(0,0,192,96);
    this.lines.forEach((l,i)=>{let t=l;if(this.scr&&!(this.hold>performance.now()))t=[...l].map(ch=>ch===' '?' ':'#$%&?@0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random()*39)]).join('');mcText(g2,t,96,6+i*22,'#000',2,true);});tx.needsUpdate=true;}};
  s.draw();g.scale.setScalar(2/3);g.position.set(x+.5,y,z+.5);g.rotation.y=Math.round(Math.atan2(N/2-(x+.5),N/2-(z+.5))/(Math.PI/8))*(Math.PI/8);scene.add(g);signs.push(s);owDeco.push(g);}
makeSign(SPX-2,SPZ-2,['TEST AREA','spawn chunk','do not build','past edge']);
makeSign(SPX+3,SPZ+1,['VR BUILD','dev 0.2.6','rift dk1','internal only']);
makeSign(SPX-3,SPZ+2,['notes in','chest','',''] );
makeSign(SPX+1,SPZ+3,['TEST SIGN 4','line two','line three','line four'],true);
const chestM=entMat(TX.chest),chest=new T.Group();
chest.add(part(mcBox(14,10,14,0,19,64,64),chestM,0,5,0));chest.add(part(mcBox(14,5,14,0,0,64,64),chestM,0,12.5,0));chest.add(part(mcBox(2,4,1,0,0,64,64),chestM,0,11,-7.5));
chest.position.set(chestPos[0]+.5,chestPos[1],chestPos[2]+.5);chest.rotation.y=Math.round((Math.atan2(N/2-chest.position.x,N/2-chest.position.z)+Math.PI)/(Math.PI/2))*(Math.PI/2);scene.add(chest);
owDeco.push(chest);
function chestModel(p){const m=entMat(TX.chest),g=new T.Group();g.add(part(mcBox(14,10,14,0,19,64,64),m,0,5,0));g.add(part(mcBox(14,5,14,0,0,64,64),m,0,12.5,0));g.add(part(mcBox(2,4,1,0,0,64,64),m,0,11,-7.5));
  g.position.set(p[0]+.5,p[1],p[2]+.5);scene.add(g);litExtra.push([m,p[0]+.5,p[1]+.5,p[2]+.5]);return g;}
owDeco.push(chestModel(roomChestPos));
// achievements (1.8 style)
const ACH=[['openInventory','Taking Inventory','Press E to open your inventory.','written_book'],['mineWood','Getting Wood','Punch a tree until a block of wood pops out.','log'],
  ['buildWorkBench','Benchmarking','Craft a workbench with four blocks of planks.','crafting_table'],['buildPickaxe','Time to Mine!','Use planks and sticks to make a pickaxe.','wood_pickaxe'],
  ['buildFurnace','Hot Topic','Construct a furnace out of eight cobblestone blocks.','furnace'],['acquireIron','Acquire Hardware','Smelt an iron ingot.','iron_ingot'],
  ['buildBetterPickaxe','Getting an Upgrade','Construct a better pickaxe.','stone_pickaxe'],['buildSword','Time to Strike!','Use planks and sticks to make a sword.','wood_sword'],
  ['buildHoe','Time to Farm!','Use planks and sticks to make a hoe.','wood_hoe'],['makeBread','Bake Bread','Turn wheat into bread.','bread'],['killEnemy','Monster Hunter','Attack and destroy a monster.','stone_sword'],['diamonds','DIAMONDS!','Acquire diamonds with your iron tools.','diamond'],
  ['portal','We Need to Go Deeper','Build a portal to the Nether.','obsidian'],['blazeRod','Into Fire','Relieve a Blaze of its rod.','blaze_rod'],
  ['theEnd','The End?','Locate the End.','ender_eye'],['theEnd2','The End.','Defeat the Ender Dragon.','dragon_egg'],['rec07','','','missing']];
const achGot=new Set(),achQ=[];let achCur=null,achT=0;
const GOT={wood_hoe:'buildHoe',stone_hoe:'buildHoe',iron_hoe:'buildHoe',diamond_hoe:'buildHoe',bread:'makeBread',log:'mineWood',crafting_table:'buildWorkBench',wood_pickaxe:'buildPickaxe',stone_pickaxe:'buildBetterPickaxe',iron_pickaxe:'buildBetterPickaxe',diamond_pickaxe:'buildBetterPickaxe',furnace:'buildFurnace',iron_ingot:'acquireIron',wood_sword:'buildSword',stone_sword:'buildSword',iron_sword:'buildSword',diamond_sword:'buildSword',diamond:'diamonds',blaze_rod:'blazeRod'};
function gotItem(id){if(GOT[id])grant(GOT[id]);if(id.endsWith('_pickaxe'))grant('buildPickaxe');}
function grant(id){if(achGot.has(id)||mode==='creative'&&id!=='rec07')return;const a=ACH.find(a=>a[0]===id);if(!a)return;achGot.add(id);achQ.push(a);achNotes();}
function achNotes(){const n=$('nx2');if(n)n.hidden=!achGot.has('rec07');}
const achC=document.createElement('canvas');achC.width=160;achC.height=32;achC.id='achc';document.body.appendChild(achC);
const achTex=new T.CanvasTexture(achC);achTex.magFilter=T.NearestFilter;
const achMesh=new T.Mesh(new T.PlaneGeometry(.4,.08),new T.MeshBasicMaterial({map:achTex,transparent:true,depthTest:false,depthWrite:false,fog:false}));achMesh.position.set(.12,.3,-1);achMesh.renderOrder=11;achMesh.visible=false;camera.add(achMesh);
function drawAch(a){const g=achC.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,160,32);const bg=IMG(TX.ach_toast),re=im=>{if(!im.complete)im.addEventListener('load',()=>{if(achCur===a)drawAch(a);},{once:true});return im.complete;};if(re(bg))g.drawImage(bg,0,0);
  const ic=IMG(iconCache[a[3]]||TX.missing);if(!iconCache[a[3]])iconURL(a[3],()=>{if(achCur===a)drawAch(a);});if(re(ic))g.drawImage(ic,8,8,16,16);
  mcText(g,'Achievement get!',30,7,'#ffff00');mcText(g,a[1],30,18,'#ffffff');achTex.needsUpdate=true;}
function achTick(dt){if(!achCur){if(!achQ.length)return;achCur=achQ.shift();achT=0;drawAch(achCur);}achT+=dt;const k=achT<.4?achT/.4:achT>4?Math.max(0,1-(achT-4)/.4):1;
  achC.style.transform=`translateY(${(k-1)*80}px)`;achC.style.display='block';achMesh.visible=xrOn&&k>0;if(achT>4.4){achCur=null;achC.style.display='none';achMesh.visible=false;}}
function achList(){const L=$('achList');L.textContent='';for(const a of ACH){if(a[0]==='rec07'&&!achGot.has('rec07'))continue;const got=achGot.has(a[0]),r=document.createElement('div');r.className='arow'+(got?'':' locked');
  const im=document.createElement('img');iconURL(a[3],u=>im.src=u);const t=document.createElement('div');t.innerHTML='<b></b><span></span>';t.firstChild.textContent=a[1]||'\u00a0';t.lastChild.textContent=got?a[2]:'???';r.append(im,t);L.appendChild(r);}}
// other dimensions: one chunk each (16x16 mini cubes) so they load on the DK1
let dim='over',OWS=null,ES=null,skyEnd=null,dragonDead=false,dragon=null,portT=0;const owEdits=edits,dimEdits={nether:new Map(),end:new Map(),room:new Map()},endDeco=[],figs=[];
const C0=12,C1=27,CC=20;
function fillCube(t,y0,y1){for(let x=C0;x<=C1;x++)for(let z=C0;z<=C1;z++)for(let y=y0;y<=y1;y++)world.set(key(x,y,z),t);}
function exitPortal(){const b=31;for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){if(Math.abs(dx)===2&&Math.abs(dz)===2)continue;const e=Math.abs(dx)===2||Math.abs(dz)===2;world.set(key(CC+dx,b-1,CC+dz),'bedrock');if(e)world.set(key(CC+dx,b,CC+dz),'bedrock');else if(dx||dz)world.set(key(CC+dx,b,CC+dz),'end_portal');}
  for(let y=b;y<b+4;y++)world.set(key(CC,y,CC),'bedrock');world.set(key(CC,b+4,CC),'dragon_egg');}
function genEnd(){world.clear();plants.clear();fillCube('end_stone',24,30);if(dragonDead)exitPortal();ES=new T.Vector3(CC+.5,31,C0+1.5);}
function genNether(){world.clear();plants.clear();fillCube('netherrack',24,30);
  for(let x=C0;x<=C1;x++)for(let z=C0;z<=C1;z++){const h=(x*31+z*17)%23;if(h===0)world.set(key(x,27,z),'quartz_ore');if(h===5&&z<18)world.set(key(x,30,z),'soul_sand');}
  for(let x=22;x<=24;x++)for(let z=22;z<=24;z++)world.set(key(x,30,z),'lava');
  for(const[x,z,h]of[[13,13,2],[26,26,1],[26,13,3]])for(let y=31;y<31+h;y++)world.set(key(x,y,z),'glowstone');
  for(let x=19;x<=25;x++)for(let z=12;z<=18;z++){world.set(key(x,31,z),'nether_brick');if((x===19||x===25||z===18)&&!(x===22&&z===18))world.set(key(x,32,z),'nether_brick');}
  world.set(key(22,32,15),'mob_spawner');const cp=[24,32,13];world.set(key(...cp),'chest');CHESTS.set(key(...cp),{inv:netherInv,pos:cp,dim:'nether'});
  for(let x=13;x<=16;x++)for(let y=31;y<=35;y++){const fr=x===13||x===16||y===31||y===35;world.set(key(x,y,26),fr?'obsidian':'nether_portal');}
  ES=new T.Vector3(14.6,32,23.5);}
const netherInv=new Array(27).fill(null);netherInv[13]={id:'ender_pearl',n:6};netherInv[11]={id:'quartz',n:3};
function endScene(){figs.length=0;
  for(let i=0;i<7;i++){const x=CC-3+i,z=C1;const mdl=makePlayerModel(i===4?entMatE:entMatP);mdl.g.position.set(x+.5,31,z+.5);mdl.g.rotation.y=Math.PI;scene.add(mdl.g);endDeco.push(mdl.g);
    figs.push({...mdl,x:x+.5,y:31,z:z+.5,yaw:Math.PI,t:i*13.7,rec7:i===4,turned:false,gone:false,seen:false,unseen:0});}
  const p=[CC,31,C1-3];world.set(key(...p),'chest');CHESTS.set(key(...p),{inv:endInv,pos:p,dim:'end'});const g=chestModel(p);g.rotation.y=Math.PI;endDeco.push(g);
  if(!dragonDead){dragon=addMob('dragon',CC+.5,31,CC+.5);dragon.yaw=Math.PI;}
  for(let i=0;i<2;i++)addMob('enderman',C0+2+i*11,31,CC+2);}
function netherScene(){const sp=new T.Group(),bm=makeBlaze();bm.g.scale.setScalar(.35);sp.add(bm.g);sp.position.set(22.5,32.1,15.5);sp.userData.spin=true;scene.add(sp);endDeco.push(sp);
  const cm=chestModel([24,32,13]);endDeco.push(cm);}
function stashW(){return{world:new Map(world),plants:new Set(plants),facing:new Map(facing),attach:new Map(attach),furn:new Map(furn),crops:new Map(crops),mobs:mobs.splice(0),drops:drops.splice(0)};}
function clearLive(){mobs.splice(0).forEach(m=>scene.remove(m.g));drops.splice(0).forEach(d=>scene.remove(d.mesh));arrows.splice(0).forEach(a=>scene.remove(a.grp));fballs.splice(0).forEach(f=>scene.remove(f.s));}
function goDim(d){if(d===dim)return;closeGui();removeEnt(false);
  if(dim==='over'){OWS=stashW();OWS.mobs.forEach(m=>scene.remove(m.g));OWS.drops.forEach(dd=>scene.remove(dd.mesh));arrows.splice(0).forEach(a=>scene.remove(a.grp));}
  else{clearLive();endDeco.splice(0).forEach(g=>scene.remove(g));figs.length=0;dragon=null;for(const k of[...CHESTS.keys()])if(CHESTS.get(k).dim)CHESTS.delete(k);}
  facing.clear();attach.clear();furn.clear();crops.clear();dim=d;
  if(d==='over'){world.clear();OWS.world.forEach((v,k)=>world.set(k,v));plants.clear();OWS.plants.forEach(k=>plants.add(k));
    for(const n of['facing','attach','furn','crops']){const M2={facing,attach,furn,crops}[n];OWS[n].forEach((v,k)=>M2.set(k,v));}
    OWS.mobs.forEach(m=>{mobs.push(m);scene.add(m.g);});OWS.drops.forEach(dd=>{drops.push(dd);scene.add(dd.mesh);});OWS=null;edits=owEdits;}
  else{edits=dimEdits[d];if(d==='end'){genEnd();endScene();}else if(d==='room')genRoom();else{genNether();netherScene();}for(const[k,t]of edits){if(t)world.set(k,t);else world.delete(k);}}
  syncOpq();rebuild();owDeco.forEach(g=>g.visible=d==='over');
  if(d==='over'){pos.copy(back||spawn);back=null;}else{pos.copy(ES);yaw=d==='end'?Math.PI:0;pitch=0;}
  vy=0;fallTop=null;blinkT=.25;$('blk').hidden=false;play(d==='end'||dim==='end'?'mob/endermen/portal2':'portal/travel',.7,.9);try{mus.pause();}catch(e){}musT=d==='over'?30:9999;
  if(d==='nether')grant('portal');if(d==='end')grant('theEnd');}
let back=null;
function toEnd(){goDim('end');}function toOverworld(){goDim('over');}
function checkPortal(){if(!RING.every(([x,z])=>world.get(key(x,PR.y,z))==='end_portal_frame_eye'))return;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)setB(PR.x+dx,PR.y,PR.z+dz,'end_portal');rebuild(PR.x,PR.z);play('mob/endermen/portal2',1,.6,new T.Vector3(PR.x+.5,PR.y+.5,PR.z+.5));}
function portalTick(dt){const t=world.get(key(Math.floor(pos.x),Math.floor(pos.y+.2),Math.floor(pos.z)));
  if(t==='end_portal'){if(dim==='end')goDim('over');else if(dim==='over')goDim('end');return;}
  if(t==='nether_portal'){if(portT===0)play('portal/trigger',.5);portT+=dt;$('nfx').style.opacity=Math.min(.6,portT/2.5);if(portT>2.5){portT=0;$('nfx').style.opacity=0;if(dim==='over'){back=new T.Vector3(NP.x+1,NP.y,NP.z-1.5);goDim('nether');}else goDim('over');}}
  else if(portT>0){portT=0;$('nfx').style.opacity=0;}}
function lightNether(x,y,z){// flint and steel on the frame
  const inFrame=x>=NP.x-1&&x<=NP.x+2&&y>=NP.y-1&&y<=NP.y+3&&z===NP.z;if(!inFrame)return false;
  for(let px=NP.x;px<=NP.x+1;px++)for(let py=NP.y;py<=NP.y+2;py++)if(world.get(key(px,py,NP.z)))return true;
  for(let px=NP.x;px<=NP.x+1;px++)for(let py=NP.y;py<=NP.y+2;py++)setB(px,py,NP.z,'nether_portal');rebuild(NP.x,NP.z);play('fire/ignite',.8,1,new T.Vector3(NP.x+1,NP.y+1,NP.z+.5));return true;}
function dragonDied(){if(dragonDead)return;dragonDead=true;play('mob/enderdragon/end',.9,1);grant('theEnd2');setTimeout(()=>{if(dim!=='end')return;exitPortal();for(const[k,t]of world)if(['end_portal','bedrock','dragon_egg'].includes(t)){const[x,y,z]=k.split(',').map(Number);syncCell(k,x,y,z,t);}rebuild();},2500);}
// seven playback models at the edge of the end
function figTick(dt){if(dim!=='end')return;for(const f of figs){if(f.gone)continue;f.t+=dt;const t=f.t,dist=Math.hypot(f.x-pos.x,f.z-pos.z);
    const seen=inView(f.x,f.y+1.6,f.z,true);
    if(f.rec7){if(!f.turned&&dist<16&&!seen)f.turned=true;
      if(f.turned){const want=Math.atan2(f.x-pos.x,f.z-pos.z);f.yaw+=wrapA(want-f.yaw)*Math.min(1,dt*(seen?.6:4));f.g.rotation.y=f.yaw;
        if(seen)f.seen=true;f.unseen=seen?0:f.unseen+dt;if(f.seen&&dist<4.5&&f.unseen>.8){f.gone=true;scene.remove(f.g);continue;}}}
    const lookP=f.rec7&&f.turned;let gy=Math.sin(t*.13)*.25+Math.sin(t*.051)*.3,gp=-.1+Math.sin(t*.09)*.08;
    if(lookP){gy=wrapA(Math.atan2(f.x-pos.x,f.z-pos.z)-f.yaw)*.6;gp=Math.atan2(pos.y+1.6-(f.y+1.6),Math.max(1,dist));}
    f.neck.rotation.set(gp+Math.sin(t*1.07+2)*.01,gy+Math.sin(t*1.31)*.012+Math.sin(t*2.93+1)*.007,Math.sin(t*.23)*.04);f.neck.position.y=24/16+Math.sin(t*1.6)*.005;
    f.arms.forEach((p,i)=>{const s=i?-1:1;_hv.set(s*.27+Math.sin(t*.7+i*2)*.02-p.position.x,.86+Math.sin(t*.9+i)*.015-p.position.y,-.32+Math.sin(t*.5+i*3)*.02-p.position.z).normalize();p.quaternion.setFromUnitVectors(_dn,_hv);});}
  if(figs.length){lightCol(figs[0].x,figs[0].y+1.5,figs[0].z,entMatP.color);entMatE.color.copy(entMatP.color);entGlow();}}
// footsteps behind you when you stand still (stage 2+)
let stillT=0,lastPX=0,lastPZ=0,stepsT=200;
// beds + sleeping. on the third night (or later, once) someone else wants the bed.
const _eu=new T.Euler(),_bv=new T.Vector3();let sleep=null;const BEDF=new URLSearchParams(location.search).has('bed'),_Y=new T.Vector3(0,1,0),_sw=new T.Vector3(),_sq=new T.Quaternion(),_st=new T.Vector3();
// the entity doesn't move smoothly: the pose you see lags, holds, skips and drops frames like bad playback.
// the real pose keeps going underneath; only what gets drawn is held. gfPre before render, gfPost after.
function gfPre(dt){for(const g of GF){if(!g.parent){GF.delete(g);continue;}const d=g.userData.gl||(g.userData.gl={h:0,nodes:[],shw:null,tru:null,off:0});
  if(!d.nodes.length)g.traverse(o=>d.nodes.push(o));
  d.tru=d.nodes.map(o=>[o.position.clone(),o.quaternion.clone(),o.visible]);
  d.h-=dt;if(d.h<=0||!d.shw){const r=Math.random();d.shw=d.tru.map(a=>[a[0].clone(),a[1].clone(),a[2]]);
    d.h=r<.12?.18+Math.random()*.35:r<.55?.05+Math.random()*.08:.016;d.off=Math.random()<.06?(Math.random()<.5?-1:1)*(.06+Math.random()*.1):0;d.drop=Math.random()<.035;}
  d.nodes.forEach((o,i)=>{o.position.copy(d.shw[i][0]);o.quaternion.copy(d.shw[i][1]);});
  if(d.off){g.position.x+=d.off*Math.cos(g.rotation.y);g.position.z-=d.off*Math.sin(g.rotation.y);}
  if(d.drop)g.visible=false;}}
function gfPost(){for(const g of GF){const d=g.userData.gl;if(!d||!d.tru)continue;d.nodes.forEach((o,i)=>{o.position.copy(d.tru[i][0]);o.quaternion.copy(d.tru[i][1]);o.visible=d.tru[i][2];});d.tru=null;}}
const fadeM=new T.Mesh(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:0,side:T.BackSide,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}));fadeM.renderOrder=21;fadeM.visible=false;camera.add(fadeM);
const glTex=TX.missing?tex(TX.missing):null;if(glTex){glTex.wrapS=glTex.wrapT=T.RepeatWrapping;glTex.repeat.set(24,12);}
const glM=new T.Mesh(new T.SphereGeometry(.19,12,8),new T.MeshBasicMaterial({map:glTex,side:T.BackSide,depthTest:false,depthWrite:false,fog:false,transparent:true}));glM.renderOrder=22;glM.visible=false;camera.add(glM);
let scrOrig=null;
function scramble(on,amt=.5){const ms=[];for(const t in TYPES){const m=TYPES[t].mat;if(!m)continue;(Array.isArray(m)?m:[m]).forEach(x=>{if(x&&x.map&&!ms.includes(x))ms.push(x);});}
  if(!scrOrig)scrOrig=new Map(ms.map(m=>[m,m.map]));const pool=[...scrOrig.values()];
  for(const m of ms){if(!scrOrig.has(m))continue;m.map=on&&Math.random()<amt?(Math.random()<.6?M.missing.map:pool[Math.floor(Math.random()*pool.length)]):scrOrig.get(m);}}
function glitchNoise(dur){const a=actx;if(!a)return;const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);let v=0,hold=0,f=0,ph=0;
  for(let i=0;i<n;i++){if(--hold<=0){hold=40+Math.random()*900;v=Math.random()*2-1;f=Math.random()<.4?80+Math.random()*900:0;}ph+=f/a.sampleRate;d[i]=(f?(ph%1<.5?.5:-.5):v*.6)*(Math.random()<.02?0:1);}
  const s=a.createBufferSource();s.buffer=b;const g=a.createGain();g.gain.value=.35*(window.__sfx??1);s.connect(g);g.connect(a.destination);s.start();}
function setFade(v){fadeM.material.opacity=Math.max(0,Math.min(1,v));fadeM.visible=v>.001;}
function trySleep(r){if(sleep||dead||gui)return;const k=key(r.x,r.y,r.z),bt=world.get(k),[dx,dz]=BDIR[facing.get(k)||0];let hx=r.x,hz=r.z;if(bt==='bed_foot'){hx+=dx;hz+=dz;}
  if(world.get(key(hx,r.y,hz))!=='bed_head')return;
  if(dim!=='over'){toast('You can\'t sleep here');return;}
  if(sunSA>.06&&!BEDF){toast('You can only sleep at night');return;}
  if(mobs.some(m=>m.hostile&&!m.dead&&Math.hypot(m.x-pos.x,m.z-pos.z)<8&&Math.abs(m.y-pos.y)<5)){toast('You may not rest now, there are monsters nearby');return;}
  beginSleep(hx,r.y,hz,dx,dz,!ent.bed&&((ent.day||0)>=2||BEDF),false);}
function beginSleep(hx,y,hz,dx,dz,cut,preview){const r={y};
  sleep={t:0,preview,x:hx,y:r.y,z:hz,dx,dz,cut,done:false,eye:new T.Vector3(hx+.5+dx*.18,r.y+9/16+.2,hz+.5+dz*.18),yaw:Math.atan2(dx,dz),fig:null,vanT:-1,hands:null,mv:-1,snd:0};
  removeEnt(false);closeGui();mining=false;mine=null;crack.visible=false;outline.visible=false;handRoot.visible=false;armL.visible=false;$('hud').style.display='none';hudMesh.visible=false;vy=0;
  try{mus.pause();}catch(e){}musT=Math.max(musT,90);play('step/cloth'+rn(4),.5);}
function sleepCam(){const s=sleep;yaw=s.yaw;rig.rotation.y=s.yaw;
  if(xrOn){if(s.ry===undefined){_eu.setFromQuaternion(camera.quaternion,'YXZ');s.ry=s.yaw-_eu.y;}rig.rotation.y=s.ry;_sw.copy(camera.position).applyAxisAngle(_Y,s.ry);rig.position.copy(s.eye).sub(_sw);}else{rig.position.copy(s.eye);camera.position.set(0,0,0);camera.rotation.set(s.pc??.05,0,0);}}
function skipNight(){dayT=.02;ent.day=(ent.day||0)+1;spawnT=20;for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if((m.hostile||m.kind==='enderman')&&dim==='over'&&(lightAt(Math.floor(m.x),Math.floor(m.y+.5),Math.floor(m.z))>>4)>7){scene.remove(m.g);mobs.splice(i,1);}}}
function wake(){const s=sleep;sleep=null;setFade(0);glM.visible=false;scramble(false);if(s.fig)scene.remove(s.fig.g);let best=null;
  for(const[cx,cz]of[[s.x,s.z],[s.x-s.dx,s.z-s.dz]]){for(const[ox,oz]of[[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=cx+ox,z=cz+oz;if(x<0||z<0||x>=N||z>=N)continue;
    if(!has(x,s.y,z)&&!has(x,s.y+1,z)&&has(x,s.y-1,z)){best=[x,z];break;}}if(best)break;}
  if(best)pos.set(best[0]+.5,s.y,best[1]+.5);else pos.set(s.x+.5,s.y+1,s.z+.5);if(!s.preview)spawn.copy(pos);vy=0;fallTop=null;yaw=s.ry??s.yaw;pitch=0;
  handRoot.visible=true;armL.visible=xrOn;$('hud').style.display='';hudMesh.visible=xrOn;if(s.preview)return;if(s.cut){ent.bed=1;nxUpdate();}saveGame();}
function sleepTick(dt){const s=sleep;if(!s)return;s.t+=dt;
  if(!s.cut){setFade(s.t<1?0:1);if(s.t>=2&&!s.done){s.done=true;if(!s.preview)skipNight();}if(s.t>=3.2)wake();return;}
  glitchTick(s);if(s.vanT>=0){const u=s.t-s.vanT;setFade(1);if(u>=1.6&&!s.done){s.done=true;if(!s.preview)skipNight();}if(u>=3.4)wake();return;}
  cutTick(dt);}
// t, hip along the bed (0 = foot edge), hip height above the floor, lean
const CK=[[3,-.6,.75,0],[8,-.6,.75,0],[10,-.6,.75,.75],[11,-.45,.82,.9],[12.6,-.12,.96,1.2],[14,.02,.96,1.2],[14.8,.02,.96,1.2],[16.2,.22,.96,1.22],[17.2,.3,.96,1.25],[19.2,.38,.95,1.36]];
const ss=u=>u*u*(3-2*u);
function glitchTick(s){const t=s.t;if(s.gEnd!==undefined){glM.visible=t<s.gEnd;if(t>=s.gEnd){s.gEnd=undefined;s.gx=undefined;}return;}
  if(s.gx===undefined)return;const u=Math.min(1,(t-s.gx)/.9);s.gn-=1;if(s.gn<=0){s.gn=1+Math.floor(Math.random()*5*(1-u));scramble(true,.25+u*.6);}
  glM.visible=Math.random()<.04+u*.3;if(s.fig)s.fig.g.visible=Math.random()>.15*u;}
function cutTick(dt){const s=sleep,t=s.t,top9=s.y+9/16,fx=s.x-s.dx+.5-s.dx*.5,fz=s.z-s.dz+.5-s.dz*.5,P=(p,lat,y)=>new T.Vector3(fx+s.dx*p-s.dz*lat,y,fz+s.dz*p+s.dx*lat);
  // eyes close for a moment, open again
  setFade(t>=1.6&&t<3.6?1:0);
  if(t>2.4&&s.snd===0){s.snd=1;const g=world.get(key(Math.floor(fx-s.dx*1.5),s.y-1,Math.floor(fz-s.dz*1.5)))||'grass',m=matOf(g);play('step/'+m+rn(STEPN[m]),.35,1,P(-1.6,0,s.y));}
  if(t>2.95&&s.snd===1){s.snd=2;const g=world.get(key(Math.floor(fx-s.dx*.6),s.y-1,Math.floor(fz-s.dz*.6)))||'grass',m=matOf(g);play('step/'+m+rn(STEPN[m]),.3,1,P(-.7,0,s.y));}
  if(t<3)return;
  if(!s.fig){s.fig=makePlayerModel(entMatE);scene.add(s.fig.g);s.fig.g.rotation.y=Math.atan2(-s.dx,-s.dz);}
  const F=s.fig;let i=0;while(i<CK.length-2&&t>CK[i+1][0])i++;const a=CK[i],b=CK[i+1],u=ss(Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])))),L=(j)=>a[j]+(b[j]-a[j])*u;
  const hp=L(1),hh=L(2)+Math.sin(t*1.9)*.006,lean=L(3),hip=P(hp,0,s.y);
  F.g.position.set(hip.x,s.y,hip.z);F.root.rotation.x=-lean;F.root.position.set(Math.sin(t*.4)*.008,hh-.75*Math.cos(lean),.75*Math.sin(lean));F.g.updateMatrixWorld(true);
  F.root.getWorldQuaternion(_sq).invert();
  const fwd=new T.Vector3(s.dx,0,s.dz),lat=new T.Vector3(-s.dz,0,s.dx);
  // head: watches your face the whole time, with a slow tilt
  F.neck.getWorldPosition(_sw);_st.copy(s.eye).sub(_sw).applyQuaternion(_sq);
  if(t>=13.6&&!s.said){s.said=1;F.neck.getWorldPosition(_bv);_bv.y+=.25;play('rec/bed',.75,1,_bv.clone());}
  const roll=(t<8?Math.min(.24,(t-4)*.06):.24-Math.min(.14,(t-8)*.05))*(t>4?1:0)+Math.sin(t*.61)*.015;
  F.neck.rotation.set(Math.max(-1.3,Math.min(1.3,Math.atan2(_st.y,Math.hypot(_st.x,_st.z))+Math.sin(t*1.07)*.01)),Math.max(-1.4,Math.min(1.4,Math.atan2(-_st.x,-_st.z)+Math.sin(t*1.31)*.012)),roll);
  // hands: hang, then reach for the bed, then walk forward one at a time
  const shP=hp+.625*Math.sin(lean);
  if(!s.hands&&t>=8)s.hands=[0,1].map(k=>({p:.12,l:k?-.17:.17,from:null,mt:-1}));
  if(s.hands&&t>=10.4){const ideal=Math.min(1.25,shP+.04);let mov=s.hands.some(h=>h.mt>=0);
    if(!mov){const hb=s.hands[0].p<s.hands[1].p?0:1,h=s.hands[hb];if(ideal-h.p>.16){h.from=h.p;h.to=ideal+.06;h.mt=0;}}
    for(const h of s.hands)if(h.mt>=0){h.mt+=dt/.55;h.p=h.from+(h.to-h.from)*ss(Math.min(1,h.mt));if(h.mt>=1){h.mt=-1;play('step/cloth'+rn(4),.22,1,P(h.p,h.l,top9));}}}
  F.arms.forEach((ap,k)=>{ap.getWorldPosition(_sw);let tg;const sd=k?-1:1;
    if(t<8)tg=_sw.clone().add(new T.Vector3(0,-.625,0)).addScaledVector(fwd,.06+Math.sin(t*.7+k*2)*.02).addScaledVector(lat,sd*.06);
    else{const h=s.hands[k],lift=h.mt>=0?Math.sin(Math.min(1,h.mt)*Math.PI)*.12:0;tg=P(h.p,h.l,top9+lift);
      if(t<10.4){const w=ss(Math.max(0,Math.min(1,(t-8-k*.4)/1.4))),hang=_sw.clone().add(new T.Vector3(0,-.625,0));tg=hang.lerp(tg,w);}}
    let d=tg.sub(_sw).normalize();
    if(k===0&&t>17.2){const ku=Math.pow(Math.min(1,(t-17.2)/2.2),1.6),de=_st.copy(s.eye).sub(_sw).normalize();d.lerp(de,ku).normalize();
      const tip=_sw.clone().addScaledVector(d,.625),dist=tip.distanceTo(s.eye);if(dist<.42&&s.gx===undefined){s.gx=t;s.gn=0;glitchNoise(1.2);}
      if(dist<.15||ku>=1){scene.remove(F.g);s.fig=null;s.vanT=t;s.gEnd=t+.22;glM.visible=true;scramble(false);setFade(1);return;}}
    ap.quaternion.setFromUnitVectors(_dn,d.applyQuaternion(_sq));});
  if(!s.fig)return;
  F.legs.forEach((lp,k)=>{const back=Math.min(1,lean/1.2),d=new T.Vector3(0,-1,0).addScaledVector(fwd,-back*.9).addScaledVector(lat,(k?-1:1)*.06).normalize();lp.quaternion.setFromUnitVectors(_dn,d.applyQuaternion(_sq));});
  F.neck.getWorldPosition(_sw);_sw.y+=.25;const want=Math.max(.05,Math.min(.95,Math.atan2(_sw.y-s.eye.y,Math.hypot(_sw.x-s.eye.x,_sw.z-s.eye.z))-.12));s.pc=(s.pc??.05)+(want-(s.pc??.05))*Math.min(1,dt*1.2);
  lightCol(hip.x,s.y+1,hip.z,entMatE.color);entGlow(.45);}
// day 1: something says it once, close to one ear
function playEar(p,side,vol){const a=actx;if(!a)return;loadS(p).then(buf=>{if(!buf)return;const s=a.createBufferSource();s.buffer=buf;const g=a.createGain();g.gain.value=vol*(window.__sfx??1);s.connect(g);
  if(a.createStereoPanner){const pn=a.createStereoPanner();pn.pan.value=side;g.connect(pn);pn.connect(a.destination);}else g.connect(a.destination);s.start();});}
function playWho(side){try{mus.pause();}catch(e){}musT=Math.max(musT,60);playEar('rec/who',side*.92,.55);}
let whoT=0;
function whoTick(dt){if(ent.v1||(ent.day||0)>0||dim!=='over'||sleep||gui||dead||state!=='game'||ent.play<70)return;whoT+=dt;if(stillT>1.2||whoT>50){ent.v1=1;playWho(Math.random()<.5?-1:1);}}
// cutscene room (?cutscenes): a closed one-chunk room to preview scenes in. nothing in it is saved.
function genRoom(){world.clear();plants.clear();const x0=14,x1=24,z0=14,z1=24,fy=30;
  for(let x=x0-1;x<=x1+1;x++)for(let z=z0-1;z<=z1+1;z++){world.set(key(x,fy-1,z),'cobblestone');world.set(key(x,fy,z),'planks');world.set(key(x,fy+6,z),'planks');
    if(x<x0||x>x1||z<z0||z>z1)for(let y=fy+1;y<=fy+5;y++)world.set(key(x,y,z),y===fy+1||y===fy+5?'log':'cobblestone');}
  for(const[x,z,a,b]of[[x0,17,-1,0],[x0,22,-1,0],[x1,17,1,0],[x1,22,1,0],[18,z0,0,-1],[21,z0,0,-1]]){world.set(key(x,fy+3,z),'torch');attach.set(key(x,fy+3,z),[a,b]);}
  world.set(key(19,fy+1,19),'bed_foot');world.set(key(19,fy+1,18),'bed_head');facing.set(key(19,fy+1,19),3);facing.set(key(19,fy+1,18),3);
  world.set(key(23,fy+1,15),'crafting_table');ES=new T.Vector3(19.5,fy+1,22.5);}
function csRoom(){if(dim==='room')return;if(sleep)return;if(dim==='over')back=pos.clone();goDim('room');}
function csBed(cut){if(sleep)return;csRoom();removeEnt(false);beginSleep(19,31,18,0,-1,cut,true);}
function csEnt(walk){if(sleep)return;csRoom();removeEnt(false);const x=16.5,z=15.5,mdl=makePlayerModel(entMatE);scene.add(mdl.g);
  ENT={...mdl,x,y:31,z,yaw:Math.atan2(x-pos.x,z-pos.z),st:2,rep:null,age:0,seenT:0,unseen:0,was:false,gy:0,gp:-.15,gr:0,ty:0,tp:-.15,vy:0,vp:0,look:1.5,evt:null,evtT:5,t:Math.random()*100,glide:null,lookedBack:false,preview:true};
  if(walk)ENT.walkTo={x:22.5,z:15.8,v:0,stuck:0};}
function csGlitch(){if(sleep)return;csRoom();const m=addMob('glitch',16.5,31,16.5);m.life=2.5;m.tyaw=-Math.PI/2;}
function doSteps(){const{d}=camInfo();const bx=-d.x,bz=-d.z,bl=Math.hypot(bx,bz)||1;
  for(let i=0;i<5;i++)setTimeout(()=>{const r=6-i*.8,p=new T.Vector3(pos.x+bx/bl*r,pos.y,pos.z+bz/bl*r),bt=world.get(key(Math.floor(p.x),Math.floor(pos.y-.5),Math.floor(p.z)))||'grass',m=matOf(bt);play('step/'+m+rn(STEPN[m]),.32,1,p);},i*560);}
const CUTS=[['Go to cutscene room',csRoom],['Back to world',()=>{if(!sleep&&dim==='room')goDim('over');}],['Bed: third night',()=>csBed(true)],['Bed: normal sleep',()=>csBed(false)],
  ['Voice: day 1 whisper',()=>playWho(Math.random()<.5?-1:1)],['Entity: watching',()=>csEnt(false)],['Entity: walking',()=>csEnt(true)],['Footsteps behind you',doSteps],['Glitch runner',csGlitch]];
if(CSP){const P=$('csp');for(const[l,f]of CUTS){const b=document.createElement('button');b.textContent=l;b.onclick=e=>{e.stopPropagation();aud();f();if(state==='pause'){show('game');lock();}};P.appendChild(b);}}
let cspVis=null;function cspTick(){if(!CSP)return;const v=(state==='game'||state==='pause')&&!sleep;if(v!==cspVis){cspVis=v;$('csp').hidden=!v;}}
function stepsTick(dt,st){const mv=Math.hypot(pos.x-lastPX,pos.z-lastPZ);lastPX=pos.x;lastPZ=pos.z;stillT=mv<.005?stillT+dt:0;stepsT-=dt;
  if(st<2||stillT<5||stepsT>0||ENT||dim!=='over')return;stepsT=240+Math.random()*300;const{d}=camInfo();const bx=-d.x,bz=-d.z,bl=Math.hypot(bx,bz)||1;
  for(let i=0;i<5;i++)setTimeout(()=>{if(stillT<1)return;const r=6-i*.8,p=new T.Vector3(pos.x+bx/bl*r,pos.y,pos.z+bz/bl*r),bt=world.get(key(Math.floor(p.x),Math.floor(pos.y-.5),Math.floor(p.z)))||'grass',m=matOf(bt);play('step/'+m+rn(STEPN[m]),.32,1,p);},i*560);}
// corruption
let glitchT=25+Math.random()*30,signT=0;
function corrupt(dt){glitchT-=dt;signT-=dt;if(signT<=0){signT=.12;signs.forEach(s=>s.scr&&s.draw());}
  if(glitchT>0)return;glitchT=30+Math.random()*60;const r=Math.random();
  if(r<.5){const keys=['grass','dirt','stone','planks','log','leaves'],t=keys[Math.floor(Math.random()*keys.length)],ms=Array.isArray(TYPES[t].mat)?TYPES[t].mat:[TYPES[t].mat];
    const old=ms.map(m=>m.map);ms.forEach(m=>{m.map=M.missing.map;m.needsUpdate=true;});setTimeout(()=>ms.forEach((m,i)=>{m.map=old[i];m.needsUpdate=true;}),300+Math.random()*500);}
  else if(r<.62){glitchSteve();}
  else if(r<.7&&entStage()>=1&&dim==='over'){const s=signs.find(s=>s.scr),old=s.lines;s.lines=['',PR.x+'  '+PR.y+'  '+PR.z,'',''];s.hold=performance.now()+650;s.draw();setTimeout(()=>{s.lines=old;s.hold=0;s.draw();},700);}
  else if(r<.8&&mobs.length){const m=mobs[Math.floor(Math.random()*mobs.length)],old=m.mat.map;m.mat.map=M.missing.map;m.mat.needsUpdate=true;setTimeout(()=>{m.mat.map=old;m.mat.needsUpdate=true;},900);}
  else{const s=signs[Math.floor(Math.random()*3)],old=s.lines;s.lines=['','hello','',''];s.draw();setTimeout(()=>{s.lines=old;s.draw();},700);}}
// day / night
let dayT=.05;const DAY=1200;
const C=h=>new T.Color(h);
const SKY={dayTop:C(0x6f9cf5),dayHor:C(0xbcd4ff),setTop:C(0x2b2f6a),setHor:C(0xe08a5a),nightTop:C(0x030510),nightHor:C(0x0b0f22)};
const sunMat=sun.material;sunMat.map=tex(TX.sun);sunMat.color.set(0xffffff);sunMat.transparent=true;sunMat.blending=T.AdditiveBlending;
const moon=new T.Mesh(new T.PlaneGeometry(18,18),new T.MeshBasicMaterial({map:tex(TX.moon),fog:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));moon.renderOrder=-1;scene.add(moon);
let skyT=0,caveK=1;const top_=new T.Color(),hor=new T.Color(),tc=new T.Color();
function dayNight(dt,cw){
  if(dim!=='over'){const ne=dim==='nether',amb=scene.children.find(o=>o.isAmbientLight);amb.intensity=ne?.55:.6;dl.intensity=0;fill.intensity=.12;LU.uSky.value=ne?.2:.5;sun.visible=moon.visible=clouds.visible=false;
    if(ne)scene.fog.color.setRGB(.2,.03,.02);else if(dim==='room')scene.fog.color.setRGB(.012,.012,.014);else scene.fog.color.setRGB(.05,.035,.07);renderer.setClearColor(scene.fog.color);
    if(skyEnd!==dim){skyEnd=dim;const ca=skyG.attributes.color;for(let i=0;i<sp.count;i++)ne?ca.setXYZ(i,.22,.04,.03):ca.setXYZ(i,.06,.045,.08);ca.needsUpdate=true;}return;}
  if(skyEnd){skyEnd=null;skyT=0;sun.visible=moon.visible=clouds.visible=true;}
  if(state==='game'){dayT+=dt/DAY;if(dayT>=1){dayT-=1;ent.day=(ent.day||0)+1;}}const a=dayT*Math.PI*2,sa=Math.sin(a);
  sunDir.set(Math.cos(a),sa,.25).normalize();sunSA=sa;const d=Math.min(1,Math.max(0,(sa+.12)/.4)),st=Math.exp(-sa*sa*30);
  top_.copy(SKY.nightTop).lerp(SKY.dayTop,d).lerp(SKY.setTop,st*.7);hor.copy(SKY.nightHor).lerp(SKY.dayHor,d).lerp(SKY.setHor,st*.85);
  {const p=lightAt(cw.x,cw.y,cw.z);caveK+=(Math.min(1,(p>>4)/11)-caveK)*Math.min(1,dt*1.5);}
  scene.fog.color.copy(hor).multiplyScalar(caveK);renderer.setClearColor(scene.fog.color);
  skyT-=dt;if(skyT<=0){skyT=.25;const ca=skyG.attributes.color;for(let i=0;i<sp.count;i++){const y=sp.getY(i)/200;tc.copy(hor).lerp(top_,Math.min(1,Math.max(0,y/.6)));ca.setXYZ(i,tc.r,tc.g,tc.b);}ca.needsUpdate=true;}
  LU.uSky.value=.4+.6*d;
  const amb=scene.children.find(o=>o.isAmbientLight);amb.intensity=.42+.26*d;dl.intensity=.65*Math.max(0,sa+.05)*(1+st*.3);dl.position.copy(sunDir);dl.color.setRGB(1,.75+.25*(1-st),.55+.45*(1-st));
  fill.intensity=.08+.12*d;
  if(state==='game')cloudMat.uniforms.off.value.x+=dt*.6;clouds.position.set(cw.x,40,cw.z);cloudMat.uniforms.cam.value.set(cw.x,cw.z);const cb=.12+.88*d;cloudMat.uniforms.col.value.setRGB(cb,cb,cb*1.02).lerp(new T.Color(1,.7,.5),st*.4*d);
  sun.position.copy(cw).addScaledVector(sunDir,150);sun.lookAt(cw);moon.position.copy(cw).addScaledVector(sunDir,-150);moon.lookAt(cw);}

// in-headset HUD (hearts + hotbar)
const hudC=document.createElement('canvas');hudC.width=768;hudC.height=144;const hctx=hudC.getContext('2d');
const hudTex=new T.CanvasTexture(hudC);hudTex.magFilter=T.NearestFilter;hudTex.minFilter=T.LinearFilter;
const hudMesh=new T.Mesh(new T.PlaneGeometry(.64,.12),new T.MeshBasicMaterial({map:hudTex,transparent:true,depthTest:false,depthWrite:false,fog:false}));
const blind=new T.Mesh(new T.SphereGeometry(.3,8,6),new T.MeshBasicMaterial({color:0x000000,side:T.BackSide,depthTest:false,depthWrite:false,fog:false}));blind.renderOrder=20;blind.visible=false;camera.add(blind);
hudMesh.position.set(0,-.36,-1);hudMesh.renderOrder=10;hudMesh.visible=false;camera.add(hudMesh);
const imgs={};const IMG=u=>{if(!imgs[u]){const m=new Image();m.onload=()=>vrHud();m.src=u;imgs[u]=m;}return imgs[u];};
function vrHud(){if(!xrOn)return;const g=hctx;g.setTransform(4,0,0,4,0,0);g.imageSmoothingEnabled=false;g.clearRect(0,0,192,36);const ox=5,dr=(u,x,y,w,h)=>{const m=IMG(u);if(m.complete&&m.naturalWidth)w?g.drawImage(m,x,y,w,h):g.drawImage(m,x,y);};
  if(mode==='survival')for(let i=0;i<10;i++){dr(TX.hbox,ox+i*8,0);const v=hp-i*2;if(v>=2)dr(TX.heart,ox+i*8,0);else if(v===1)dr(TX.half,ox+i*8,0);}
  if(mode==='survival')for(let i=0;i<10;i++){const x=ox+182-9-i*8;dr(TX.food_e,x,0);const v=food-i*2;if(v>=2)dr(TX.food_f,x,0);else if(v===1)dr(TX.food_h,x,0);}
  dr(TX.hotbar,ox,12);if(hudHover>=0&&hudHover!==slot){g.fillStyle='rgba(255,255,255,.45)';g.fillRect(ox+3+20*hudHover-1,14,18,18);}dr(TX.sel,ox-1+20*slot,11);
  g.font='8px VT323, monospace';g.textAlign='right';
  for(let i=0;i<9;i++){const s=inv[i];if(!s)continue;const u=iconCache[s.id];if(u)dr(u,ox+3+20*i,15,16,16);else iconURL(s.id,()=>vrHud());
    if(s.n>1&&!(mode==='creative'&&isBlock(s.id))){const t=''+s.n,w=mcW(t);mcText(g,t,ox+21+20*i-w+1,25,'#3f3f3f');mcText(g,t,ox+20+20*i-w+1,24,'#fff');}}
  hudTex.needsUpdate=true;}

// in-headset inventory panel
const vgC=document.createElement('canvas');vgC.width=768;vgC.height=768;const vctx=vgC.getContext('2d');
const vgTex=new T.CanvasTexture(vgC);vgTex.magFilter=T.NearestFilter;vgTex.minFilter=T.LinearFilter;
const vrPanel=new T.Mesh(new T.PlaneGeometry(.88,.83),new T.MeshBasicMaterial({map:vgTex,transparent:true,fog:false,side:T.DoubleSide}));vrPanel.visible=false;vrPanel.renderOrder=5;scene.add(vrPanel);
let vHover=-1,vPt=null;const rc=new T.Raycaster();
function renderVrGui(){if(!xrOn||!gui)return;const g=vctx;g.setTransform(4,0,0,4,0,0);g.imageSmoothingEnabled=false;g.clearRect(0,0,192,192);
  const[W,Hh]=guiDims();vgTex.repeat.set(W/192,Hh/192);vgTex.offset.set(0,1-Hh/192);vrPanel.scale.set(W/176,Hh/166,1);
  const dr=(u,x,y,w,h)=>{const m=IMG(u);if(m.complete&&m.naturalWidth)w?g.drawImage(m,x,y,w,h):g.drawImage(m,x,y);};
  if(gui==='vrmenu'){g.fillStyle='rgba(16,16,16,.85)';g.fillRect(0,0,W,Hh);mcText(g,'Game menu',88,4,'#fff',1,true);
    VRMENU().forEach((b,i)=>{const y=16+i*24,hov=vPt&&vPt[0]>=8&&vPt[0]<168&&vPt[1]>=y&&vPt[1]<y+20;dr(hov?TX.btn_hover:TX.btn,8,y,160,20);mcText(g,b[0],89,y+7,'#3f3f3f',1,true);mcText(g,b[0],88,y+6,hov?'#ffffa0':'#e0e0e0',1,true);});
    vgTex.needsUpdate=true;return;}
  if(gui==='book'){const m=IMG(TX.gui_book);if(m.complete&&m.naturalWidth)g.drawImage(m,0,0);const pg=`Page ${page+1} of ${BOOK.length}`;mcText(g,pg,148-mcW(pg),18,'#000');mcWrap(BOOK[page],116).forEach((l,i)=>mcText(g,l,36,34+i*9,'#000'));if(page>0)dr(TX.bk_prev,38,156);if(page<BOOK.length-1)dr(TX.bk_next,120,156);vgTex.needsUpdate=true;return;}
  dr(guiBg(),0,0);g.font='8px VT323, monospace';g.textAlign='right';if(gui==='furnace'&&furn.get(curF))furnOverlay(g,furn.get(curF));
  const item=(s,x,y)=>{if(!s)return;const u=iconCache[s.id];if(u)dr(u,x,y,16,16);else iconURL(s.id,()=>renderVrGui());if(s.n>1){const t=''+s.n,w=mcW(t);mcText(g,t,x+18-w,y+10,'#3f3f3f');mcText(g,t,x+17-w,y+9,'#fff');}};
  guiSlots().forEach((sl,i)=>{item(sl.res?craft():sl.arr[sl.i],sl.x,sl.y);if(i===vHover){g.fillStyle='rgba(255,255,255,.45)';g.fillRect(sl.x,sl.y,16,16);}});
  if(cursor&&vPt)item(cursor,vPt[0]-8,vPt[1]-8);
  else if(vHover>=0&&vPt){const sl=guiSlots()[vHover],s=sl.res?craft():sl.arr[sl.i];if(s){const nm=NAME(s.id);g.textAlign='left';const w=mcW(nm)+6,tx=Math.min(176-w-2,vPt[0]+6),ty=Math.max(2,vPt[1]-14);
    g.fillStyle='rgba(16,0,16,.94)';g.fillRect(tx,ty,w,12);g.strokeStyle='#28007f';g.lineWidth=1;g.strokeRect(tx+.5,ty+.5,w-1,11);mcText(g,nm,tx+4,ty+3,'#3f3f3f');mcText(g,nm,tx+3,ty+2,'#fff');}}
  vgTex.needsUpdate=true;}
function placePanel(){const cw=new T.Vector3(),d=new T.Vector3();camera.getWorldPosition(cw);camera.getWorldDirection(d);d.y=0;d.normalize();
  vrPanel.position.copy(cw).addScaledVector(d,.85);vrPanel.position.y-=.15;vrPanel.lookAt(cw.x,vrPanel.position.y,cw.z);vrPanel.visible=true;}
function vrHoverUpdate(){if(!gui||!ctrlR)return;const o=new T.Vector3(),d=new T.Vector3();aim(o,d);rc.set(o,d);const h=rc.intersectObject(vrPanel)[0];let idx=-1;
  vPt=null;if(h&&h.uv){const[W,Hh]=guiDims();const x=h.uv.x*W,y=(1-h.uv.y)*Hh;vPt=[x,y];guiSlots().forEach((sl,i)=>{if(x>=sl.x-1&&x<sl.x+17&&y>=sl.y-1&&y<sl.y+17)idx=i;});}
  vHover=idx;renderVrGui();}
let quitting=false;
const VRMENU=()=>{const base=[['Back to Game',()=>closeGui()],['Reset Height',()=>{calibrate();closeGui();}],['Music: '+(OPT.music?'On':'Off'),()=>{OPT.music=OPT.music?0:35;applyOpt();renderVrGui();}],['Save and Quit to Title',()=>{closeGui();if(dim==='room')goDim('over');saveGame();quitting=true;try{xrSession.end();}catch(e){}}]];
  if(!CSP)return base;if(vrPg===0)return[...base,['Cutscenes...',()=>{vrPg=1;renderVrGui();}]];
  const it=CUTS.slice((vrPg-1)*5,vrPg*5).map(([l,f])=>[l,()=>{closeGui();vrPg=0;f();}]);it.push(vrPg*5<CUTS.length?['More...',()=>{vrPg++;renderVrGui();}]:['Back',()=>{vrPg=0;renderVrGui();}]);return it;};
function vrClick(right){if(gui==='vrmenu'){if(vPt)VRMENU().forEach((b,i)=>{const y=16+i*24;if(vPt[0]>=8&&vPt[0]<168&&vPt[1]>=y&&vPt[1]<y+20){play('random/click',.5);b[1]();}});return;}if(gui==='book'){page=Math.max(0,Math.min(BOOK.length-1,page+(right?-1:1)));renderVrGui();return;}if(vHover<0)return;const sl=guiSlots()[vHover];if(sl.res)takeResult();else if(sl.take)takeOnly(sl.arr,sl.i);else clickSlot(sl.arr,sl.i,right);renderVrGui();drawInv0();}
function hudSlot(){if(!ctrlR||!hudMesh.visible)return -1;const o=new T.Vector3(),d=new T.Vector3();aim(o,d);rc.set(o,d);const h=rc.intersectObject(hudMesh)[0];if(!h||!h.uv)return -1;const x=h.uv.x*192-5,y=(1-h.uv.y)*36;if(y<11||x<0||x>=182)return -1;return Math.max(0,Math.min(8,Math.floor((x-1)/20)));}
let yWas2=false,hudHover=-1,rHeld=false,yWas=false,lsWas=false,hOff=0;
function calibrate(){const w=new T.Vector3();camera.getWorldPosition(w);const head=w.y-pos.y-hOff;if(head>.3)hOff=Math.max(-.5,Math.min(1.5,1.62-head));}
function xrButtons(){if(!xrSession)return;for(const s of xrSession.inputSources){if(s.handedness!=='left'||!s.gamepad)continue;const b=s.gamepad.buttons;
  const ls=!!(b[3]&&b[3].pressed);if(ls&&!lsWas)calibrate();lsWas=ls;
  const x=!!(b[4]&&b[4].pressed),y=!!(b[5]&&b[5].pressed);if(x&&!yWas){gui?closeGui():openGui('inv');}yWas=x;if(y&&!yWas2){gui?closeGui():openGui('vrmenu');}yWas2=y;}}

// WebXR (Oculus / Quest)
const pointer=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,0),new T.Vector3(0,0,-5)]),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));
[0,1].forEach(i=>{const c=renderer.xr.getController(i);rig.add(c);
  c.addEventListener('connected',e=>{c.userData.hand=e.data.handedness;if(e.data.handedness==='left'){ctrlL=c;c.add(armL);}else{ctrlR=c;c.add(pointer);if(xrOn)c.add(handRoot);}});
  c.addEventListener('disconnected',()=>{if(c===ctrlR)ctrlR=null;if(c===ctrlL)ctrlL=null;});
  c.addEventListener('selectstart',()=>{if(state!=='game')return;if(gui&&xrOn){vrClick(c.userData.hand==='left');return;}if(xrOn&&c===ctrlR){const hs=hudSlot();if(hs>=0){pick(hs);rHeld=true;buzz('right',.4,30);return;}}c.userData.hand==='left'?placeB():breakB();});
  c.addEventListener('selectend',()=>{if(c.userData.hand!=='left'){mining=false;rHeld=false;}});
  c.addEventListener('squeezestart',()=>pick(slot+1));});
function xrInput(dt){let f=0,r=0,jump=false;if(!xrSession)return{f,r,jump};
  for(const s of xrSession.inputSources){const gp=s.gamepad;if(!gp)continue;const x=gp.axes[2]||0,y=gp.axes[3]||0;
    if(s.handedness==='left'){if(Math.abs(x)>.22)r=x;if(Math.abs(y)>.22)f=-y;}
    else{if(Math.abs(x)>.2)yaw-=(x-Math.sign(x)*.2)/.8*2.6*dt;
      if(gp.buttons[4]&&gp.buttons[4].pressed)jump=true;
      const b=!!(gp.buttons[5]&&gp.buttons[5].pressed);if(b&&!bWas)pick(slot+1);bWas=b;}}
  return{f,r,jump};}
const xb=$('bXR');xb.style.backgroundImage=`url(${TX.btn})`;
const xrNo=m=>{xb.disabled=true;xb.textContent=m;xb.style.backgroundImage=`url(${TX.btn_off})`;};
if(!navigator.xr)xrNo('Enter VR (not available here)');
else navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(!ok)xrNo('Enter VR (no headset found)');}).catch(()=>xrNo('Enter VR (blocked on this page)'));
xb.onclick=()=>{if(!navigator.xr){xrNo('VR: no WebXR in this browser');return;}xb.textContent='Starting VR...';bootWorld();
  let req;try{req=navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});}catch(e){xb.textContent='VR error: '+(e&&e.message||e);return;}
  req.then(async s=>{
    try{renderer.xr.setReferenceSpaceType('local-floor');await renderer.xr.setSession(s);}
    catch(e){try{renderer.xr.setReferenceSpaceType('local');await renderer.xr.setSession(s);}catch(e2){xb.textContent='VR error: '+(e2&&e2.message||e2);try{s.end();}catch(_){}return;}}
    try{xrSession=s;xrOn=true;armL.visible=true;setVR(false);show('game');hudMesh.visible=true;vrHud();setTimeout(calibrate,1500);if(ctrlR)ctrlR.add(handRoot);}catch(e){console.error(e);}
    xb.textContent='Enter VR (Oculus)';
    s.addEventListener('end',()=>{xrOn=false;armL.visible=false;armDesk();vrPanel.visible=false;hudMesh.visible=false;xrSession=null;handRoot.rotation.set(0,0,0);camera.add(handRoot);show(quitting?'menu':'pause');quitting=false;});
  }).catch(e=>{xb.textContent='VR error: '+(e&&(e.name+' '+e.message)||e);});};

// options + dev notes
const OPT={fov:75,music:35,sfx:100,sens:1,rd:34};
try{Object.assign(OPT,JSON.parse(localStorage.getItem('mcvr_opt')||'{}'));}catch(e){}
const SL=[{k:'fov',lab:v=>'FOV: '+v,min:60,max:110,step:1},{k:'rd',lab:v=>'Render Distance: '+Math.round(v/16*2)+' chunks',min:16,max:64,step:4},
  {k:'music',lab:v=>'Music: '+(v?v+'%':'OFF'),min:0,max:100,step:5},{k:'sfx',lab:v=>'Sounds: '+(v?v+'%':'OFF'),min:0,max:100,step:5},{k:'sens',lab:v=>'Sensitivity: '+Math.round(v*100)+'%',min:.3,max:2,step:.05}];
function applyOpt(){camera.fov=OPT.fov;camera.updateProjectionMatrix();scene.fog.far=OPT.rd;scene.fog.near=OPT.rd*.3;mus.volume=OPT.music/100;window.__sfx=OPT.sfx/100;try{localStorage.setItem('mcvr_opt',JSON.stringify(OPT));}catch(e){}}
const ob=$('optList');SL.forEach(s=>{const l=document.createElement('label');l.className='btn sl';l.style.backgroundImage=`url(${TX.btn})`;const sp=document.createElement('span');const r=document.createElement('input');r.type='range';r.id='opt_'+s.k;r.min=s.min;r.max=s.max;r.step=s.step;r.value=OPT[s.k];
  const upd=()=>{OPT[s.k]=+r.value;sp.textContent=s.lab(OPT[s.k]);applyOpt();};r.addEventListener('input',upd);sp.textContent=s.lab(OPT[s.k]);l.append(sp,r);ob.appendChild(l);});
applyOpt();
let optFrom='menu';
const scr=id=>['menu','pause','opts','notes','achs','worlds','wcreate'].forEach(x=>$(x).hidden=x!==id);
// world management
function setBtn(id,off){const b=$(id);b.disabled=off;b.style.backgroundImage=`url(${off?TX.btn_off:TX.btn})`;}
function wRender(){const L=$('wList');L.textContent='';const l=wlist().slice().sort((a,b)=>(b.played||0)-(a.played||0));if(!l.some(w=>w.id===wSel))wSel=null;
  for(const w of l){const r=document.createElement('div');r.className='wrow'+(w.id===wSel?' sel':'');r.innerHTML='<b></b><span></span><span></span>';
    r.children[0].textContent=w.name+(loaded&&w.id===curW?' (open)':'');r.children[1].textContent=w.id+' ('+(w.played?new Date(w.played).toLocaleString():'not played yet')+')';r.children[2].textContent=(w.mode==='creative'?'Creative':'Survival')+' Mode';
    r.onclick=()=>{wSel=w.id;wDelArm=false;$('bWDel').textContent='Delete';wRender();};r.ondblclick=()=>{wSel=w.id;wPlay(false);};L.appendChild(r);}
  for(const id of['bWPlay','bWVR','bWRen','bWDel'])setBtn(id,!wSel);}
function wPlay(vr){if(!wSel)return;try{localStorage.setItem('mcvr_cur',wSel);}catch(e){}
  if(loaded&&wSel!==curW){if(dim==='room')goDim('over');saveGame();try{sessionStorage.setItem('mcvr_wscr',wSel);}catch(e){}location.reload();return;}
  curW=wSel;SAVE_KEY=wkeyFor(curW);scr('menu');if(vr)xb.onclick();else playWorld();}
$('bWPlay').onclick=()=>wPlay(false);$('bWVR').onclick=()=>wPlay(true);$('bWCancel').onclick=()=>scr('menu');
const wModeLbl=()=>{$('bWMode').textContent='Game Mode: '+(wMode==='creative'?'Creative':'Survival');};
$('bWMode').onclick=()=>{wMode=wMode==='creative'?'survival':'creative';wModeLbl();};
$('bWNew').onclick=()=>{wEdit=null;wMode='survival';wModeLbl();$('wName').value='New World';$('wcTitle').textContent='Create New World';$('bWCre').textContent='Create New World';$('bWMode').hidden=false;$('wSeed').hidden=false;scr('wcreate');setTimeout(()=>{$('wName').focus();$('wName').select();});};
$('bWRen').onclick=()=>{const w=wlist().find(w=>w.id===wSel);if(!w)return;wEdit=w.id;$('wName').value=w.name;$('wcTitle').textContent='Rename World';$('bWCre').textContent='Rename';$('bWMode').hidden=true;$('wSeed').hidden=true;scr('wcreate');setTimeout(()=>$('wName').focus());};
$('bWCCancel').onclick=()=>{wRender();scr('worlds');};
$('bWCre').onclick=()=>{const nm=($('wName').value||'').trim().slice(0,32)||'New World',l=wlist();
  if(wEdit){const w=l.find(w=>w.id===wEdit);if(w)w.name=nm;wsave(l);wRender();scr('worlds');return;}
  const id='w'+Date.now().toString(36);l.push({id,name:nm,mode:wMode,created:Date.now(),played:0});wsave(l);wSel=id;wPlay(false);};
$('wName').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('bWCre').onclick();});
$('bWDel').onclick=()=>{if(!wSel)return;if(!wDelArm){wDelArm=true;$('bWDel').textContent='Really?';return;}wDelArm=false;$('bWDel').textContent='Delete';
  const id=wSel;try{localStorage.removeItem(wkeyFor(id));}catch(e){}wsave(wlist().filter(w=>w.id!==id));wSel=null;
  if(id===curW){if(loaded){try{localStorage.removeItem('mcvr_cur');sessionStorage.setItem('mcvr_wscr','-');}catch(e){}location.reload();return;}curW=wlist()[0].id;SAVE_KEY=wkeyFor(curW);}wRender();};
setTimeout(()=>{let ws=null;try{ws=sessionStorage.getItem('mcvr_wscr');sessionStorage.removeItem('mcvr_wscr');}catch(e){}if(ws){wSel=ws==='-'?null:ws;wRender();scr('worlds');}});
$('bOpt').disabled=false;$('bOpt').style.backgroundImage=`url(${TX.btn})`;
$('bOpt').onclick=()=>{optFrom='menu';scr('opts');};
$('bOpt2').onclick=()=>{optFrom='pause';scr('opts');};
$('bAch').onclick=()=>{achList();scr('achs');};$('bAchDone').onclick=()=>scr('pause');
$('bOptDone').onclick=()=>scr(optFrom);
$('bNotes').onclick=()=>scr('notes');
$('bNotesDone').onclick=()=>scr('opts');

// dropped items
const drops=[];
function spawnDrop(id,n,x,y,z,vx,vy,vz){const blk=cube(id);const mesh=blk?new T.Mesh(box,TYPES[id].mat):new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:itemTex(id),alphaTest:.5,side:T.DoubleSide}));if(!blk)extrude(id,geo=>mesh.geometry=geo);
  mesh.scale.setScalar(blk?.25:.42);scene.add(mesh);drops.push({id,n,mesh,x,y,z,vx:vx??(Math.random()-.5)*2,vy:vy??3.5,vz:vz??(Math.random()-.5)*2,age:0,spin:Math.random()*6});}
function updateDrops(dt){for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.age+=dt;
  d.vy=Math.max(-20,d.vy-20*dt);const nx=d.x+d.vx*dt,nz=d.z+d.vz*dt;if(!has(Math.floor(nx),Math.floor(d.y),Math.floor(d.z)))d.x=nx;else d.vx=0;if(!has(Math.floor(d.x),Math.floor(d.y),Math.floor(nz)))d.z=nz;else d.vz=0;
  const ny=d.y+d.vy*dt;if(d.vy<0&&has(Math.floor(d.x),Math.floor(ny-.13),Math.floor(d.z))){d.y=Math.floor(ny-.13)+1.13;d.vy=0;const f=Math.pow(.02,dt);d.vx*=f;d.vz*=f;}else d.y=ny;
  if(!has(Math.floor(d.x),Math.floor(d.y-.13),Math.floor(d.z))&&d.vy===0)d.vy=-.1;
  d.spin+=dt*1.8;d.mesh.position.set(d.x,d.y+.06+Math.sin(d.age*3)*.06,d.z);d.mesh.rotation.y=d.spin;if(!cube(d.id))lightCol(d.x,d.y+.2,d.z,d.mesh.material.color);
  if(d.y<-20||d.age>300){scene.remove(d.mesh);drops.splice(i,1);continue;}
  if(d.age>.6&&!dead&&state==='game'){const dx=d.x-pos.x,dy=d.y-pos.y,dz=d.z-pos.z;if(Math.abs(dx)<1.3&&Math.abs(dz)<1.3&&dy>-1.2&&dy<2.6){const left=addItem(d.id,d.n);if(left<d.n){gotItem(d.id);play('random/pop',.4,1.4+Math.random()*.6);drawInv();pick(slot);$('name').style.opacity=0;}
    if(left===0){scene.remove(d.mesh);drops.splice(i,1);}else d.n=left;}}}}
function dropHeld(){const s=inv[slot];if(!s||mode!=='survival')return;const d=new T.Vector3();camera.getWorldDirection(d);const o=new T.Vector3();camera.getWorldPosition(o);
  spawnDrop(s.id,1,o.x+d.x*.4,o.y-.3+d.y*.4,o.z+d.z*.4,d.x*5,d.y*5+1.5,d.z*5);drops[drops.length-1].age=-.9;s.n--;if(!s.n)inv[slot]=null;drawInv();}

// saving
const WKEY='mcvr_worlds',wkeyFor=id=>id==='w0'?'mcvr_world_v2':'mcvr_world_v2_'+id;let loaded=false,toastT=null;
function wsave(l){try{localStorage.setItem(WKEY,JSON.stringify(l));}catch(e){}}
function wlist(){let l=null;try{l=JSON.parse(localStorage.getItem(WKEY)||'null');}catch(e){}
  if(!Array.isArray(l)||!l.length){let had=false;try{had=!!localStorage.getItem('mcvr_world_v2');}catch(e){}l=[{id:'w0',name:'Test World',mode:'survival',created:Date.now(),played:had?Date.now():0}];wsave(l);}return l;}
let curW=(()=>{let c=null;try{c=localStorage.getItem('mcvr_cur');}catch(e){}const l=wlist();return l.some(w=>w.id===c)?c:l[0].id;})(),SAVE_KEY=wkeyFor(curW),wSel=null,wEdit=null,wMode='survival',wDelArm=false;
function toast(t){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,1500);}
function saveGame(){if(dim==='room'||!loaded)return;try{const l=wlist(),w=l.find(w=>w.id===curW);if(w){w.played=Date.now();w.mode=mode;wsave(l);}}catch(e){}try{localStorage.setItem(SAVE_KEY,JSON.stringify({v:2,edits:[...owEdits],end:[...dimEdits.end],neth:[...dimEdits.nether],dim,dragonDead,ach:[...achGot],chests:[roomInv,endInv,netherInv],inv,chest:chestInv,hp,food,pos:[pos.x,pos.y,pos.z],yaw,dayT,facing:[...(OWS?OWS.facing:facing)],attach:[...(OWS?OWS.attach:attach)],furn:[...(OWS?OWS.furn:furn)],crops:[...(OWS?OWS.crops:crops)],spawnP:[spawn.x,spawn.y,spawn.z],mode,ent}));toast('Saving world...');}catch(e){}}
function loadGame(){let d=null;try{d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');}catch(e){}if(!d||d.v!==2)return false;
  for(const[k,t]of d.edits){if(t)world.set(k,t);else world.delete(k);edits.set(k,t);}
  for(const[k,v]of d.facing||[])facing.set(k,v);for(const[k,v]of d.attach||[])attach.set(k,v);for(const[k,v]of d.furn||[])furn.set(k,v);for(const[k,v]of d.crops||[])crops.set(k,v);if(d.spawnP)spawn.set(...d.spawnP);if(d.mode==='creative'||d.mode==='survival')mode=d.mode;if(d.ent)Object.assign(ent,d.ent);syncOpq();

  for(const k of[...plants]){const[x,y,z]=k.split(',').map(Number);if(!world.has(key(x,y-1,z))||world.has(k))plants.delete(k);}
  if(d.inv)for(let i=0;i<36;i++)inv[i]=d.inv[i]||null;if(d.chest)for(let i=0;i<27;i++)chestInv[i]=d.chest[i]||null;if(d.chests)[roomInv,endInv,netherInv].forEach((a,j)=>{if(d.chests[j])for(let i=0;i<27;i++)a[i]=d.chests[j][i]||null;});for(const[k,t]of d.end||[])dimEdits.end.set(k,t);for(const[k,t]of d.neth||[])dimEdits.nether.set(k,t);dragonDead=!!d.dragonDead;(d.ach||[]).forEach(a=>achGot.add(a));achNotes();
  hp=d.hp||20;food=d.food??20;if(d.pos)pos.set(...d.pos);if(typeof d.yaw==='number')yaw=d.yaw;if(typeof d.dayT==='number')dayT=d.dayT;
  rebuild();if(d.dim&&d.dim!=='over'){const p=d.pos;goDim(d.dim);if(p)pos.set(...p);}drawInv();drawHP();toast('Loaded saved world');return true;}
setInterval(()=>{if(state==='game'&&!dead&&!sleep)saveGame();},20000);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state!=='menu')saveGame();});
{let armed=false;$('bDel').onclick=()=>{if(!armed){armed=true;$('bDel').textContent='Click again to delete';setTimeout(()=>{armed=false;$('bDel').textContent='Delete World...';},3000);return;}try{localStorage.removeItem(SAVE_KEY);}catch(e){}location.reload();};}
$('bDel').style.backgroundImage=`url(${TX.btn})`;

// loop
function size(){setS();document.documentElement.style.setProperty('--g',Math.max(1,Math.min(3,Math.floor((innerWidth-24)/176),Math.floor((innerHeight-24)/166))));const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',size);size();
let last=performance.now(),fps=0,fc=0,ft=0,litT=0,lavaT=0,animT=0;const v=new T.Vector3();
const litStatic=[[signMat,SPX,top(SPX,SPZ)+1,SPZ],[chestM,chestPos[0]+.5,chestPos[1]+.5,chestPos[2]+.5],[arrowMat,pos.x,pos.y+1,pos.z],...signs.map(s=>[s.mat,SPX,top(SPX,SPZ)+1,SPZ])];
function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;
  fc++;ft+=dt;if(ft>.5){fps=Math.round(fc/ft);fc=0;ft=0;}
  mineTick(dt);musicTick(dt);if(state==='game'){updateDrops(dt);updateArrows(dt);updateFballs(dt);spawnHostiles(dt);furnTick(dt);furnUI();recTick(dt);passiveTick(dt);cropTick(dt);sleepTick(dt);whoTick(dt);caveTick(dt);figTick(dt);}cspTick();entTick(dt);
  if(xrOn&&!gui){const hh=hudSlot();if(hh!==hudHover){hudHover=hh;if(rHeld&&hh>=0&&hh!==slot){pick(hh);buzz('right',.25,20);}vrHud();}}
  if(xrOn){xrButtons();if(gui)vrHoverUpdate();else if(state==='game'&&!dead&&!sleep){punch(ctrlR,dt);punch(ctrlL,dt);}}
  if(state==='game'&&!dead&&!gui&&!sleep){
    let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stick.y,r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick.x;
    let hy=yaw;if(xrOn){const xi=xrInput(dt);f+=xi.f;r+=xi.r;if(xi.jump&&ground){vy=8.4;ground=false;}const hd=new T.Vector3();camera.getWorldDirection(hd);hy=Math.atan2(-hd.x,-hd.z);}
    const l=Math.hypot(f,r);if(l>1){f/=l;r/=l;}
    const sp=keys.ShiftLeft?1.3:4.3,s=Math.sin(hy),c=Math.cos(hy);
    const vx=(-s*f+c*r)*sp+pkx,vz=(-c*f-s*r)*sp+pkz;{const fk=Math.pow(.01,dt);pkx*=fk;pkz*=fk;}
    if((keys.Space||jumpHeld)&&ground){vy=8.4;ground=false;}
    vy=Math.max(-40,vy-28*dt);
    pos.x+=vx*dt;if(hit(pos))pos.x-=vx*dt;
    pos.z+=vz*dt;if(hit(pos))pos.z-=vz*dt;
    pos.y+=vy*dt;ground=false;if(hit(pos)){if(vy<0){ground=true;pos.y=Math.floor(pos.y)+1;if(hit(pos))pos.y-=vy*dt+1;}else pos.y-=vy*dt;vy=0;}
    if(!ground){if(fallTop===null||pos.y>fallTop)fallTop=Math.max(fallTop??pos.y,pos.y);}else{if(fallTop!==null){hurt(Math.floor(fallTop-pos.y-3),true);}fallTop=null;}
    eatCD=Math.max(0,eatCD-dt);
    if(mode==='survival'&&!dead){foodT+=dt*(keys.ShiftLeft?.8:1)*(l>0?1.3:1);if(foodT>30){foodT=0;if(food>0){food--;drawHP();}}
      if(hp<20&&food>=18){regen+=dt;if(regen>4){regen=0;hp++;drawHP();}}
      if(food===0&&hp>1){starveT+=dt;if(starveT>4){starveT=0;hurt(1);}}}
    if(pos.y<-12){if(mode==='survival'){fallTop=null;hurt(999);}else{pos.copy(dim!=='over'?ES:spawn);vy=0;fallTop=null;}}portalTick(dt);
    {const ft=world.get(key(Math.floor(pos.x),Math.floor(pos.y+.1),Math.floor(pos.z)));if(ft==='lava'){lavaT-=dt;if(lavaT<=0){lavaT=.5;hurt(4);}}else lavaT=0;}

    if(ground&&l>0){stepD=(stepD||0)+sp*dt;if(stepD>1.7){stepD=0;const bt=world.get(key(Math.floor(pos.x),Math.floor(pos.y-.1),Math.floor(pos.z)));if(bt)stepS(bt);}}
    updateHand(dt,l>0&&ground);
    const r2=ray();outline.visible=!!r2;if(r2)outline.position.set(r2.x+.5,r2.y+.5,r2.z+.5);
    $('dbg').textContent=`Minecraft 1.8 VR (dev 0.2.6)
\n${fps} fps\nXYZ: ${pos.x.toFixed(1)} / ${pos.y.toFixed(1)} / ${pos.z.toFixed(1)}`;
    $('dbg').style.whiteSpace='pre';
  } else if(state==="menu"){yaw+=dt*.04;}
  updateMobs(dt);
  rig.position.copy(pos);if(xrOn)rig.position.y+=hOff;rig.rotation.y=yaw;if(!xrOn){camera.position.set(0,1.62,0);camera.rotation.set(pitch,0,0);}if(sleep)sleepCam();
  const cw=new T.Vector3();camera.getWorldPosition(cw);
  if(xrOn){const bt=world.get(key(Math.floor(cw.x),Math.floor(cw.y),Math.floor(cw.z)));blind.visible=(!sleep&&!!bt&&bt!=='leaves'&&bt!=='torch')||blinkT>0;}else blind.visible=false;
  lightCol(cw.x,cw.y,cw.z,LU.uLoc.value);for(const mm of[arm.material,armL.material,heldItem.material])mm.color.copy(LU.uLoc.value);
  litT-=dt;if(litT<=0){litT=.25;for(const[mm,x,y,z]of litStatic.concat(litExtra))lightCol(x,y,z,mm.color);}portMat.uniforms.t.value+=dt;animT+=dt;lavaTex.offset.y=1-(Math.floor(animT*8)%20+1)/20;nportTex.offset.y=1-(Math.floor(animT*16)%32+1)/32;for(const g of endDeco)if(g.userData.spin)g.rotation.y+=dt*1.5;achTick(dt);sky.position.copy(cw);dayNight(dt,cw);if(state==='game')corrupt(dt);
  gfPre(dt);const w=innerWidth,h=innerHeight;
  if(vr&&state!=='menu'&&!xrOn){renderer.setScissorTest(true);
    for(const e of[-1,1]){camera.getWorldPosition(eyeCam.position);camera.getWorldQuaternion(eyeCam.quaternion);eyeCam.translateX(e*.032);eyeCam.aspect=(w/2)/h;eyeCam.fov=90;eyeCam.updateProjectionMatrix();
      const x=e<0?0:w/2;renderer.setViewport(x,0,w/2,h);renderer.setScissor(x,0,w/2,h);renderer.render(scene,eyeCam);}
    renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);}
  else renderer.render(scene,camera);gfPost();}
renderer.setAnimationLoop(frame);
}
}
