// Shared building blocks: soft plastic materials, rounded boxes, labels.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
const mats=new Map(),geos=new Map();
export const mat=(c,o={})=>{const k=c+JSON.stringify(o);if(!mats.has(k))mats.set(k,new THREE.MeshStandardMaterial({color:c,roughness:.62,metalness:0,...o}));return mats.get(k)};
export const box=(p,w,h,d,c,x=0,y=0,z=0,r=.08)=>{const k=[w,h,d,r].join();if(!geos.has(k))geos.set(k,r?new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)):new THREE.BoxGeometry(w,h,d));return add(p,geos.get(k),c,x,y,z)};
export const cyl=(p,r1,r2,h,c,x=0,y=0,z=0,s=28)=>add(p,new THREE.CylinderGeometry(r1,r2,h,s),c,x,y,z);
export const ball=(p,r,c,x=0,y=0,z=0,s=24)=>add(p,new THREE.SphereGeometry(r,s,s*.7|0),c,x,y,z);
export function add(p,g,c,x,y,z){const m=new THREE.Mesh(g,typeof c==='string'?mat(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
export const group=(p,x=0,y=0,z=0,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};
export const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export const rnd=s=>{let a=s*7919+13;return()=>(a=(a*16807)%2147483647)/2147483647};
export const sign=(p,txt,w,h,bg,fg,x,y,z,ry=0)=>{const g=group(p,x,y,z,ry);box(g,w,h,.18,bg,0,0,0,.07);
 const t=canvasTex(1024,Math.round(1024*h/w),(c,W,H)=>{c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';let f=H*.62;c.font=`800 ${f}px Tight`;const m=c.measureText(txt).width;if(m>W*.86)c.font=`800 ${f*W*.86/m}px Tight`;c.fillText(txt,W/2,H*.54)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.6}));m.position.z=.1;g.add(m);return g};
// the gold coin of the story: an eye is stamped on it
export const coin=(p,x,y,z,s=1,ry=.5)=>{const g=group(p,x,y,z,ry);const gold=mat('#FFC42E',{metalness:.55,roughness:.28,emissive:'#B86A00',emissiveIntensity:.35}),dk=mat('#E08A0B',{metalness:.5,roughness:.35});
 const a=cyl(g,.42,.42,.12,gold,0,0,0,40);a.rotation.x=Math.PI/2;const r=add(g,new THREE.TorusGeometry(.4,.045,10,40),dk,0,0,.05);const r2=r.clone();r2.position.z=-.05;g.add(r2);
 for(const k of[1,-1]){const e=add(g,new THREE.SphereGeometry(.2,20,14),dk,0,0,.06*k);e.scale.set(1,.62,.18);const i=add(g,new THREE.SphereGeometry(.085,16,12),gold,0,0,.09*k);i.scale.z=.4}g.scale.setScalar(s);return g};
// counter over a head: coin + number, always faces the camera. tag.set('12') changes the number
export const tag=(p,n,y,s=1)=>{const cv=document.createElement('canvas');cv.width=1000;cv.height=200;const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;let now;
 const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,toneMapped:false,fog:false,depthTest:false}));m.scale.set(5*s,1*s,1);m.position.y=y;m.layers.set(1);p.add(m);m.size=k=>{m.scale.set(5*s*k,s*k,1);return m};
 m.set=n=>{n=typeof n==='number'?Math.round(n).toLocaleString('en-US'):n;if(n===now)return m;now=n;const c=cv.getContext('2d'),W=1000,zero=n==='0';c.clearRect(0,0,W,200);c.textAlign='left';c.font='800 118px Tight';const q=c.measureText(n).width,w=q+190,x=(W-w)/2;c.fillStyle=zero?'#17151C':'#fff';c.beginPath();c.roundRect(x,20,w,160,80);c.fill();
 c.fillStyle='#FFB31A';c.beginPath();c.arc(x+82,100,50,0,7);c.fill();c.lineWidth=9;c.strokeStyle='#D97F06';c.stroke();c.fillStyle='#D97F06';c.beginPath();c.ellipse(x+82,100,27,17,0,0,7);c.fill();c.fillStyle='#FFE08A';c.beginPath();c.arc(x+82,100,9,0,7);c.fill();
 c.fillStyle=zero?'#fff':'#17151C';c.textBaseline='middle';c.fillText(n,x+150,108);t.needsUpdate=true;return m};return m.set(n)};
