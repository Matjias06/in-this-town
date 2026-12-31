// Original blocky people with drawn faces. person(parent, look) -> group with pose() and face()
import {THREE,box,cyl,ball,group,mat,canvasTex,add} from './kit.js';
const SK={a:'#F2B98C',b:'#C98455',c:'#8A5636',d:'#F6C6A0'};
const drawFace=(c,W,H,f,o)=>{c.clearRect(0,0,W,H);const ex=W*.235,ey=H*.46,cx=W/2;c.lineCap=c.lineJoin='round';
 const eye=s=>{const x=cx+s*ex;c.fillStyle='#1B1420';c.strokeStyle='#1B1420';c.lineWidth=W*.032;
  if(f.eyes==='happy'){c.beginPath();c.arc(x,ey+H*.045,W*.075,Math.PI*1.1,Math.PI*1.9);c.stroke();return}
  if(f.eyes==='closed'){c.beginPath();c.arc(x,ey-H*.02,W*.075,.15*Math.PI,.85*Math.PI);c.stroke();return}
  const big=f.eyes==='wide'?1.22:1,rx=W*.078*big,ry=H*.115*big;c.fillStyle='#fff';c.beginPath();c.ellipse(x,ey,rx*1.32,ry*1.18,0,0,7);c.fill();
  const lx=(f.look?.[0]||0)*W*.035,ly=(f.look?.[1]||0)*H*.04;c.save();c.beginPath();c.ellipse(x,ey,rx*1.32,ry*1.18,0,0,7);c.clip();c.fillStyle=o.iris||'#5A3420';c.beginPath();c.ellipse(x+lx,ey+ly,rx*.95,ry*.92,0,0,7);c.fill();c.fillStyle='#140E16';c.beginPath();c.ellipse(x+lx,ey+ly,rx*.58,ry*.6,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+lx+rx*.32,ey+ly-ry*.36,rx*.27,0,7);c.fill();
  if(f.eyes==='half'){c.fillStyle=o.skin;c.fillRect(x-rx*2,ey-ry*1.5,rx*4,ry*1.35);c.strokeStyle='#1B1420';c.lineWidth=W*.02;c.beginPath();c.moveTo(x-rx*1.3,ey-ry*.15);c.lineTo(x+rx*1.3,ey-ry*.15);c.stroke()}c.restore()};
 if(!o.shades){eye(-1);eye(1)}
 const b=f.brow||0,by=ey-H*(.2+(f.browUp||0)*.05);c.strokeStyle=o.brow||'#3A2418';c.lineWidth=W*.036;for(const s of[-1,1]){c.beginPath();c.moveTo(cx+s*(ex-W*.085),by-b*H*.045);c.quadraticCurveTo(cx+s*ex,by-H*.03,cx+s*(ex+W*.085),by+b*H*.045);c.stroke()}
 if(o.freckles){c.fillStyle='#B8713F88';for(const[s,dx,dy]of[[-1,-.03,0],[-1,.035,.015],[-1,0,.05],[1,.03,0],[1,-.035,.015],[1,0,.05]]){c.beginPath();c.arc(cx+s*W*.29+dx*W,H*.655+dy*H,W*.011,0,7);c.fill()}}
 if(f.blush??o.blush){for(const s of[-1,1]){c.fillStyle='#FF6F6155';c.beginPath();c.ellipse(cx+s*W*.32,H*.67,W*.07,H*.045,0,0,7);c.fill()}}
 const my=H*.765,m=f.mouth||'smile';c.strokeStyle='#4A1F1C';c.lineWidth=W*.028;c.beginPath();
 if(m==='smile')c.arc(cx,my-H*.08,W*.12,.2*Math.PI,.8*Math.PI);if(m==='flat'){c.moveTo(cx-W*.075,my);c.lineTo(cx+W*.075,my)}if(m==='sad')c.arc(cx,my+H*.1,W*.105,1.22*Math.PI,1.78*Math.PI);
 if(m==='wobble'){c.moveTo(cx-W*.1,my);c.bezierCurveTo(cx-W*.05,my-H*.05,cx-W*.02,my+H*.04,cx+W*.02,my);c.bezierCurveTo(cx+W*.05,my-H*.04,cx+W*.07,my+H*.03,cx+W*.1,my-H*.005)}
 if(m==='smirk'){c.moveTo(cx-W*.07,my+H*.01);c.quadraticCurveTo(cx+W*.04,my+H*.05,cx+W*.11,my-H*.03)}c.stroke();
 if(m==='open'||m==='grin'){c.fillStyle='#5B1A1E';c.beginPath();c.moveTo(cx-W*.14,my-H*.05);c.quadraticCurveTo(cx,my-H*.02,cx+W*.14,my-H*.05);c.quadraticCurveTo(cx+W*.11,my+H*.12,cx,my+H*.12);c.quadraticCurveTo(cx-W*.11,my+H*.12,cx-W*.14,my-H*.05);c.fill();c.save();c.clip();c.fillStyle='#fff';c.fillRect(cx-W*.2,my-H*.07,W*.4,H*.062);if(m==='open'){c.fillStyle='#E8605F';c.beginPath();c.ellipse(cx,my+H*.12,W*.08,H*.05,0,0,7);c.fill()}c.restore()}
 if(m==='o'){c.fillStyle='#5B1A1E';c.beginPath();c.ellipse(cx,my+H*.01,W*.055,H*.075,0,0,7);c.fill()}
 if(o.wrinkles){c.strokeStyle='#B9805E';c.lineWidth=W*.014;for(const s of[-1,1]){c.beginPath();c.arc(cx+s*W*.2,my-H*.04,W*.06,s>0?-.35*Math.PI:.75*Math.PI,s>0?.25*Math.PI:1.35*Math.PI);c.stroke()}}
};
const HAIR={
 messy(h,c){box(h,1.72,.62,1.66,c,0,.62,-.04,.24);box(h,1.72,1.0,.5,c,0,.2,-.62,.2);for(const[x,y,z,r,w]of[[-.55,.62,.72,.35,.5],[-.12,.7,.78,-.2,.52],[.36,.66,.74,.3,.56],[.7,.6,.6,-.35,.42],[-.4,1.0,.1,.5,.55],[.25,1.03,-.1,-.45,.6],[0,1.0,-.45,.2,.6]]){const m=box(h,w,.46,.42,c,x,y,z,.16);m.rotation.set(.2,0,r)}for(const s of[-1,1])box(h,.22,.62,.7,c,s*.8,.28,-.1,.1)},
 curly(h,c){for(let i=0;i<34;i++){const a=i*2.4,y=.95-i*.043,r=Math.sqrt(Math.max(.05,1-(y/1.15)**2))*.98;const z=Math.sin(a)*r-.12;if(z>.42&&y<.55)continue;ball(h,.34,c,Math.cos(a)*r,y,z,14)}},
 bun(h,c){box(h,1.72,.55,1.68,c,0,.6,-.06,.26);box(h,1.72,1.1,.5,c,0,.15,-.62,.2);ball(h,.5,c,0,1.12,-.32,20);for(const s of[-1,1])box(h,.2,.6,.8,c,s*.8,.32,-.12,.1);const f=box(h,1.5,.3,.24,c,0,.6,.74,.12)},
 bob(h,c){box(h,1.76,.6,1.7,c,0,.6,-.04,.26);box(h,1.78,1.45,.55,c,0,-.02,-.62,.22);for(const s of[-1,1])box(h,.26,1.4,1.0,c,s*.84,-.02,-.2,.12);box(h,1.6,.34,.26,c,0,.58,.76,.12)},
 short(h,c){box(h,1.7,.5,1.66,c,0,.66,-.04,.2);box(h,1.7,.8,.4,c,0,.3,-.66,.16);for(const s of[-1,1])box(h,.16,.45,.8,c,s*.8,.38,-.15,.07);box(h,1.5,.26,.22,c,0,.72,.76,.1)},
 none(){}};
export function person(p,o={}){o={skin:'a',top:'#4B7BEC',legs:'#2E3350',shoes:'#EDE7DF',hair:'short',hairC:'#3A2418',s:1,...o};const skin=SK[o.skin]||o.skin,g=group(p),B=group(g);o.skin=skin;
 const T=group(B,0,1.62,0);const torso=box(T,1.5,1.55,.86,o.top,0,.78,0,.16);const joint=(x,y)=>group(T,x,y,0);
 const arm=s=>{const j=joint(s*1.02,1.42);box(j,.52,1.02,.6,o.sleeve||o.top,0,-.42,0,.14);box(j,.48,.5,.54,skin,0,-1.1,0,.14);return j};const L=arm(1),R=arm(-1);
 const leg=s=>{const j=group(B,s*.39,1.66,0);box(j,.7,1.3,.78,o.legs,0,-.66,0,.1);box(j,.74,.36,1.0,o.shoes,0,-1.44,.08,.12);return j};const LL=leg(1),LR=leg(-1);
 const H=group(T,0,1.62,0);box(H,1.6,1.5,1.5,skin,0,.75,0,.34);const hh=group(H,0,.78,0);HAIR[o.hair](hh,o.hairC);
 const cv=document.createElement('canvas');cv.width=cv.height=512;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const fm=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.7}));fm.position.set(0,.73,.765);H.add(fm);
 o.extra?.({T,H,hh,L,R,g,box,cyl,ball,mat,group,add});g.scale.setScalar(o.s);
 g.face=f=>{drawFace(cv.getContext('2d'),512,512,f,o);tx.needsUpdate=true;return g};
 g.pose=q=>{const r=(j,v)=>v&&j.rotation.set(v[0]||0,v[1]||0,v[2]||0);r(L,q.L);r(R,q.R);r(LL,q.LL);r(LR,q.LR);r(H,q.H);r(T,q.T);r(B,q.B);if(q.y!=null)B.position.y=q.y;return g};
 g.at=(x,z,ry=0,y=0)=>{g.position.set(x,y,z);g.rotation.y=ry;return g};g.H=H;g.handL=L;g.handR=R;g.top=5.2*o.s;return g.face({}).pose({L:[0,0,.09],R:[0,0,-.09]})}
export const sit=g=>g.pose({LL:[-1.5,0,0],LR:[-1.5,0,0]});
export const walk=(g,k=.55)=>g.pose({LL:[-k,0,0],LR:[k,0,0],L:[k,0,.08],R:[-k,0,-.08]});
// ---- the cast of the demo story
const pineapple=({hh})=>{const y=group(hh,0,.58,0);const b=add(y,new THREE.SphereGeometry(.62,20,16),mat('#F5A81C'),0,.55,0);b.scale.y=1.25;for(let i=0;i<46;i++){const v=-.8+1.7*(i/46),a=i*2.4,r=Math.sqrt(1-Math.min(.98,v*v));const k=box(y,.17,.17,.1,'#D57F0E',Math.cos(a)*r*.61,.55+v*.76,Math.sin(a)*r*.61,.04);k.lookAt(y.localToWorld(new THREE.Vector3(Math.cos(a)*9,.55+v*9,Math.sin(a)*9)))}
 for(let i=0;i<16;i++){const a=i*2.4,t=.75-.04*i;const l=add(y,new THREE.ConeGeometry(.13,1.0,5),mat(i%2?'#3E9B4F':'#2F7F43'),Math.cos(a)*.16*t*2,1.55+i*.03,Math.sin(a)*.16*t*2);l.rotation.set(Math.sin(a)*t,0,-Math.cos(a)*t)}};
export const CAST={
 kid:p=>person(p,{s:.8,skin:'a',top:'#FF6A2B',legs:'#3B4A73',shoes:'#F7F2EA',hair:'messy',hairC:'#6A3B1E',brow:'#5A3018',freckles:1,extra:({T})=>{box(T,.9,.5,.12,'#E9571B',0,.42,.42,.06);box(T,1.2,.34,1.0,'#E9571B',0,1.52,-.02,.14);for(const s of[-1,1])box(T,.07,.42,.07,'#FFF1DE',s*.24,1.18,.46,.03)}}),
 mayor:p=>person(p,{s:1.12,skin:'d',top:'#1F7A78',legs:'#1C4F57',shoes:'#2A1B18',hair:'none',brow:'#7A7A80',blush:1,extra:a=>{pineapple(a);const{T,H}=a;const s=box(T,.34,1.95,.92,'#E8374B',0,.78,0,.06);s.rotation.z=.72;s.scale.set(1,.98,1.01);box(T,.42,.42,.1,mat('#FFC42E',{metalness:.5,roughness:.3}),-.42,1.12,.5,.1);for(const s of[-1,1]){const m=box(H,.5,.2,.16,'#EDEAE6',s*.24,.5,.8,.08);m.rotation.z=s*-.22}box(T,.5,.3,.14,'#fff',0,1.42,.42,.05)}}),
 neighbor:p=>person(p,{skin:'b',top:'#FFC93C',legs:'#7A4FA3',shoes:'#fff',hair:'curly',hairC:'#A33B1F',extra:({T})=>{const s=cyl(T,.8,1.2,.7,'#FFC93C',0,-.1,0,24);for(let i=0;i<7;i++)ball(T,.1,'#fff',Math.sin(i*1.3)*.5,.3+(i*.37%1.1),.42,10)}}),
 grandma:p=>person(p,{s:.94,skin:'d',top:'#9C86D9',legs:'#5A4B7E',shoes:'#6B4A3A',hair:'bun',hairC:'#E4E1E6',brow:'#BDB8C4',shades:1,wrinkles:1,blush:1,extra:({T,H,add})=>{for(const s of[-1,1]){const l=cyl(H,.3,.3,.12,mat('#17131F',{roughness:.12,metalness:.3}),s*.34,.84,.82,28);l.rotation.x=Math.PI/2}box(H,.2,.07,.08,'#17131F',0,.86,.84,.03);for(const s of[-1,1])box(H,.06,.08,.85,'#17131F',s*.8,.88,.4,.03);for(let i=0;i<9;i++){const a=-1.1+i*.275;ball(T,.09,mat('#FFF6E8',{roughness:.25}),Math.sin(a)*.44,1.36-Math.cos(a)*.24,.46,12)}}}),
};
const TOPS=['#4B7BEC','#E8505B','#2DB58A','#F2F0EC','#F08FB3','#6C63C7','#3BA7C9','#C8553D'],LEGS=['#2E3350','#5B4636','#3F4D5A','#8A8F9C'],HC=['#2A1A14','#6A3B1E','#D9A441','#A33B1F','#17151C'];
export const extra=(p,i)=>person(p,{s:.95+(i*37%10)/80,skin:'abcd'[i*3%4],top:TOPS[i%8],legs:LEGS[i*5%4],hair:['short','bob','messy','curly'][i%4],hairC:HC[i*7%5]});
export function goat(p,rich){const g=group(p),w='#FBF8F2';box(g,1.3,1.35,2.3,w,0,2.0,0,.35);for(const[x,z]of[[-.4,-.8],[.4,-.8],[-.4,.8],[.4,.8]]){box(g,.36,1.3,.36,w,x,.85,z,.1);box(g,.4,.3,.42,'#5A4A44',x,.15,z,.08)}
 const h=group(g,0,3.15,1.35);box(h,.5,1.1,.55,w,0,-.4,-.2,.18).rotation.x=.5;box(h,.95,.95,1.0,w,0,.3,.05,.26);box(h,.62,.5,.6,'#F0DCCB',0,.1,.66,.18);for(const s of[-1,1]){const e=box(h,.55,.2,.28,w,s*.7,.42,-.05,.1);e.rotation.z=-s*.35;const k=add(h,new THREE.ConeGeometry(.14,.75,10),mat('#A88F72'),s*.24,1.0,-.15);k.rotation.x=-.45;if(!rich){ball(h,.13,'#fff',s*.3,.48,.52,16);ball(h,.08,'#17131F',s*.31,.48,.62,12)}box(h,.06,.06,.06,'#8A5F55',s*.12,.16,.96,.02)}
 box(h,.24,.5,.18,w,0,-.32,.72,.08);const mo=box(h,.3,.04,.04,'#6B4038',0,-.02,.97,.02);if(rich){for(const s of[-1,1])box(h,.42,.3,.1,mat('#17131F',{roughness:.1,metalness:.4}),s*.25,.5,.58,.08);box(h,.2,.06,.08,'#17131F',0,.56,.6,.02);const c=add(g,new THREE.TorusGeometry(.5,.09,10,30),mat('#FFC42E',{metalness:.6,roughness:.25}),0,2.62,1.25);c.rotation.x=1.05}
 ball(g,.28,w,0,2.5,-1.2,14);g.H=h;g.at=(x,z,ry=0,y=0)=>{g.position.set(x,y,z);g.rotation.y=ry;return g};return g}
