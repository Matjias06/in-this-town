// Movement: keyframes for people, coins, counters and the camera. All times are seconds from the start of the scene.
import {THREE,coin,rnd} from './kit.js';
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const seg=(t,a,b)=>clamp((t-a)/(b-a));
export const io=x=>x*x*(3-2*x),out=x=>1-(1-x)**3,back=x=>x<=0?0:x>=1?1:1+2.4*(x-1)**3+1.4*(x-1)**2;
export const mix=(a,b,k)=>a+(b-a)*k;
const J=['L','R','LL','LR','H','T','B'],P0={L:[0,0,.09],R:[0,0,-.09],LL:[0,0,0],LR:[0,0,0],H:[0,0,0],T:[0,0,0],B:[0,0,0]};
/* act(person, keys) -> update(t). keys: [[time,{pose:{L,R,LL,LR,H,T,B},face:{},x,z,y,ry,ease:'back'},duration?],...]
   What a key leaves out stays as it was. The move to a key starts at its time and lasts `duration` (0.3 s). */
export function act(p,keys,o={}){const st=[];let c={pose:P0,face:{},x:p.position.x,y:p.position.y,z:p.position.z,ry:p.rotation.y};
 for(const[t,k,d=.3]of keys){const n={...c,...k,pose:{...c.pose,...k.pose},face:{...c.face,...k.face}};st.push({t,d,a:c,b:n,e:k.ease==='back'?back:k.ease==='lin'?x=>x:k.ease==='fall'?x=>x*x:io});c=n}
 let last='';const seed=o.seed??(p.position.x*7.3+p.position.z*3.1);
 return t=>{let v=st[0].a,f=v.face;for(const s of st){if(t<s.t)break;const k=s.e(seg(t,s.t,s.t+Math.max(.001,s.d)));const q={pose:{}};for(const j of J)q.pose[j]=[0,1,2].map(i=>mix(v.pose[j][i],s.b.pose[j][i],k));for(const i of['x','y','z','ry'])q[i]=mix(v[i],s.b[i],k);v=q;f=s.b.face}
  const po=v.pose,br=Math.sin(t*2.6+seed);if(!o.still){po.H=[po.H[0]+br*.012,po.H[1]+Math.sin(t*.9+seed)*.03,po.H[2]+Math.sin(t*1.3+seed)*.018];po.L=[po.L[0],0+po.L[1],po.L[2]+br*.02];po.R=[po.R[0],po.R[1],po.R[2]-br*.02]}
  // walking: the legs follow the distance that was really covered
  if(o.walk){const u=o.walk(t);v.x=u.x;v.z=u.z;v.ry=u.ry;const s=Math.sin(u.dist*1.9)*.62*u.go;po.LL=[-s,0,0];po.LR=[s,0,0];po.L=[s*.8,0,.08];po.R=[-s*.8,0,-.08];v.y=Math.abs(Math.cos(u.dist*1.9))*.12*u.go}
  if(o.hop){const h=o.hop(t);v.y+=h*1.1;const b=clamp(h*3);po.L=po.L.map((x,i)=>mix(x,[-2.7,0,.4][i],b));po.R=po.R.map((x,i)=>mix(x,[-2.7,0,-.4][i],b))}
  p.position.set(v.x,v.y,v.z);p.rotation.y=v.ry;p.pose(po);
  const blink=((t+Math.abs(seed)*1.7)%3.1)<.11&&(f.eyes||'open')!=='happy'&&!o.still,say=o.talk?.(t),g={...f,...(blink?{eyes:'closed'}:{}),...(say?{mouth:say}:{})},key=JSON.stringify(g);if(key!==last){last=key;p.face(g)}}}
export const walker=(from,to,t0,t1)=>{const dx=to[0]-from[0],dz=to[1]-from[1],D=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);return t=>{const k=seg(t,t0,t1);return{x:from[0]+dx*k,z:from[1]+dz*k,ry,dist:D*k,go:k>0&&k<1?1:0}}};
/* mouth shapes while the words are spoken: act(p,keys,{talk:lips(K)}) */
export const lips=(K,a=0,b=99)=>t=>{if(t<a||t>b)return;const w=K.words.find(w=>t>=w.s&&t<w.e+.03);if(!w)return;return['open','o','open','flat'][Math.floor((t-w.s)*13)%4]};
/* coins that pop out of a head and fly up, one per time in `ts` */
export function popCoins(s,x,y,z,ts,o={}){const r=rnd((x*10|0)+ts.length+3),C=ts.map(t=>({t,g:coin(s,0,-50,0,.1),dx:(r()-.5)*(o.w||2.2),h:(o.h||2.4)*(.7+r()*.6),sp:4+r()*5,z:(r()-.5)*.8,s:(o.s||.62)*(.85+r()*.35)}));
 return t=>{for(const c of C){const k=(t-c.t)/(o.d||1.05);c.g.visible=k>0&&k<1;if(!c.g.visible)continue;c.g.position.set(x+c.dx*out(k),y+c.h*(1-(1-k*1.35)**2),z+c.z);c.g.rotation.y=k*c.sp;c.g.scale.setScalar(c.s*Math.min(1,k*8)*Math.min(1,(1-k)*7))}}}
/* coins that rain down */
export function rain(s,x,z,n,t0,t1,o={}){const r=rnd(n+5),C=Array.from({length:n},(_,i)=>({t:t0+(t1-t0)*r(),g:coin(s,0,-50,0,.6),x:x+(r()-.5)*(o.w||9),z:z+(r()-.5)*(o.dz||4),sp:3+r()*6,s:.5+r()*.45}));return t=>{for(const c of C){const k=t-c.t;const y=(o.y||11)-1.2*k-6.5*k*k;c.g.visible=k>0&&y>-.5;c.g.position.set(c.x,y,c.z);c.g.rotation.set(k*2,k*c.sp,0);c.g.scale.setScalar(c.s)}}}
/* counter that rolls up: count(tag,[[time,value],...]) and jumps a little when it lands */
export const count=(tag,ks)=>t=>{let v=ks[0][1],hit=9;for(let i=1;i<ks.length;i++){const[a,x]=ks[i],d=ks[i][2]||.6;if(t>=a){v=mix(ks[i-1][1],x,out(seg(t,a,a+d)));if(t>a+d)hit=Math.min(hit,t-a-d)}}tag.set(v);tag.size(1+.22*Math.max(0,1-hit*5))};
/* camera: [[time,[x,y,z],[look at],fov],...] with a soft move between, and a tiny drift so it never stands still */
export const camera=ks=>t=>{let v=ks[0];for(let i=1;i<ks.length;i++){const a=ks[i-1],b=ks[i];if(t>=a[0]){const k=io(seg(t,a[0],b[0]));v=[t,...[1,2].map(j=>a[j].map((x,q)=>mix(x,b[j][q],k))),mix(a[3]||40,b[3]||40,k)]}}const d=.05;return window.__cam={pos:[v[1][0]+Math.sin(t*.9)*d,v[1][1]+Math.sin(t*1.2+1)*d,v[1][2]],at:v[2],fov:v[3]||40}};
export const all=(...f)=>t=>f.forEach(g=>g&&g(t));
