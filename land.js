/* 중요 건물: 가까이 오면 실제 자리에 겉과 속을 따로 지음. 문이 열려 있고 걸어 들어갈 수 있음 */
import{kitOf}from'./kit.js';import{inP}from'./geo.js';import{props}from'./props.js';import{PAL}from'./land1.js';import{OLD}from'./land2.js';import{NEW}from'./land3.js';import{SCH}from'./land4.js';
const ALL=[...PAL,...OLD,...NEW,...SCH];
/* 원래 건물 덩어리를 대신할 자리: [x,z] 가운데가 이 안에 들면 만들지 않음 */
export const CUT=ALL.flatMap(l=>l.cut||[]);
/* 건물 바닥보다 땅이 솟지 않게 다듬음 */
export function level(dm,H,W,L){const dx=(dm.x1-dm.x0)/(W-1),dz=(dm.z1-dm.z0)/(L-1);for(const l of ALL)if(l.dig){const[a0,a1,b0,b1]=l.dig,s=Math.sin(l.ry),k=Math.cos(l.ry),h=Math.round((l.y-.25)*100);for(let j=Math.floor((l.c[1]-22-dm.z0)/dz);j<(l.c[1]+22-dm.z0)/dz;j++)for(let i=Math.floor((l.c[0]-22-dm.x0)/dx);i<(l.c[0]+22-dm.x0)/dx;i++){const a=dm.x0+i*dx-l.c[0],b=dm.z0+j*dz-l.c[1],u=a*k-b*s,v=a*s+b*k;if(u>a0-2.6&&u<a1+2.6&&v>b0-2.6&&v<b1+2.6&&H[i+j*W]>h)H[i+j*W]=h}}for(const l of ALL)for(const[u0,u1,v0,v1,y,set]of l.pad||[]){const s=Math.sin(l.ry),k=Math.cos(l.ry),r=Math.hypot(Math.max(-u0,u1),Math.max(-v0,v1))+15;for(let j=Math.max(0,Math.floor((l.c[1]-r-dm.z0)/dz));j<Math.min(L,(l.c[1]+r-dm.z0)/dz);j++)for(let i=Math.max(0,Math.floor((l.c[0]-r-dm.x0)/dx));i<Math.min(W,(l.c[0]+r-dm.x0)/dx);i++){const a=dm.x0+i*dx-l.c[0],b=dm.z0+j*dz-l.c[1],u=a*k-b*s,v=a*s+b*k;if(u>u0-13&&u<u1+13&&v>v0-13&&v<v1+13){const q=i+j*W,h=(l.y+y)*100,e=Math.max(0,u0-u,u-u1,v0-v,v-v1),k=e<4.5?1:1-(e-4.5)/8.5,g=set?h:Math.min(H[q],h);if(k>0)H[q]=Math.max(0,Math.round(H[q]+(g-H[q])*k*k*(3-2*k)))}}}}
export function lands(X){X.touch=matchMedia('(pointer:coarse)').matches;const{THREE,scene,hAt,addCol,hooks,pos,jobs,feet}=X,KT=kitOf(X),{Kit}=KT,ST=[];props(KT.PRO,THREE);
 class Site{constructor(o){Object.assign(this,o);this.s=Math.sin(o.ry);this.q=Math.cos(o.ry);this.F=[];this.X=[];this.KT=KT;this.inP=inP;this.names=X.names;this.T3=THREE;this.pos=X.pos;this.tick=this.tick||[];this.mx=new THREE.Matrix4().makeRotationY(o.ry).setPosition(o.c[0],o.y,o.c[1]);this.ext=new THREE.Group();this.inn=new THREE.Group();this.plug=new THREE.Group();for(const g of[this.ext,this.inn,this.plug]){g.visible=false;scene.add(g)}this.st=0;this.k=new Kit();this.i=new Kit();this.p=new Kit();this.U=[];this.parts=[];this.rooms=[];this.tick=[]}
  W(u,v){return[this.c[0]+u*this.q+v*this.s,this.c[1]-u*this.s+v*this.q]}
  L(x,z){const a=x-this.c[0],b=z-this.c[1];return[a*this.q-b*this.s,a*this.s+b*this.q]}
  g(u,v){return hAt(...this.W(u,v))-this.y}
  /* 걸을 수 있는 바닥 */
  slab(x0,x1,z0,z1,y){this.F.push([x0,x1,z0,z1,y,y,0])}
  ramp(x0,x1,z0,z1,a,b,ax){this.F.push([x0,x1,z0,z1,a,b,ax])}
  spot(f){this.F.push([f,1])}
  area(p,y){this.spot((u,v)=>inP(u,v,p)?y:null)}
  /* 막힌 곳 */
  poly(p){const a=[];for(let i=0;i<p.length;i+=2)a.push(...this.W(p[i],p[i+1]));const f=new Float32Array(a);if(this.yr){f.y0=this.y+this.yr[0];f.y1=this.y+this.yr[1]}addCol(f)}
  wc(x0,z0,x1,z1,t=.5,e=.0){const l=Math.hypot(x1-x0,z1-z0)||1,n=Math.max(1,Math.round(l/14)),ux=(x1-x0)/l,uz=(z1-z0)/l,w=t/2+.28;for(let i=0;i<n;i++){const a=l*i/n-e-(i?0.05:.1),b=l*(i+1)/n+e+.1,P=(s,d)=>[x0+ux*s-uz*d,z0+uz*s+ux*d];this.poly([...P(a,w),...P(b,w),...P(b,-w),...P(a,-w)])}}
  box(x0,x1,z0,z1,e=.3){this.poly([x0-e,z0-e,x1+e,z0-e,x1+e,z1+e,x0-e,z1+e])}
  circ(x,z,r){const p=[];for(let i=0;i<8;i++)p.push(x+Math.cos(i*.7854+.39)*r,z+Math.sin(i*.7854+.39)*r);this.poly(p)}
  /* 구멍 난 벽 + 막힘. 구멍에 door:1이면 지나갈 수 있음 */
  wall(m,mi,x0,z0,x1,z1,y0,y1,t,H=[],c,ci,top){this.k.wall(m,mi,x0,z0,x1,z1,y0,y1,t,H,c,ci,top,this.i);const l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,o=[-uz,ux],D=H.filter(h=>h.door).sort((a,b)=>a.a-b.a),P=s=>[x0+ux*s-o[0]*t/2,z0+uz*s-o[1]*t/2];let s=0;for(const h of[...D,{a:l+.5,w:1}]){const e=h.a-h.w/2;if(e-s>.15)this.wc(...P(s),...P(Math.min(l,e)),t);s=h.a+h.w/2}
   for(const h of D){const A=P(h.a-h.w/2),B=P(h.a+h.w/2),n=[o[0]*t*.5,o[1]*t*.5];const hh=h.h+(h.k?h.w/2:0);this.p.quad('plain',[A[0]+n[0]*.6,h.y,A[1]+n[1]*.6],[B[0]+n[0]*.6,h.y,B[1]+n[1]*.6],[B[0]+n[0]*.6,h.y+hh,B[1]+n[1]*.6],[A[0]+n[0]*.6,h.y+hh,A[1]+n[1]*.6],'#1d1712')}}
  /* 방마다 따로 빛을 계산하도록 안쪽 묶음을 나눔 */
  part(){this.parts.push(this.i);this.i=new Kit()}
  vol(){const u=KT.newVol(this.ry);this.U.push(u);return u}
  /* 안쪽 방: 이름표와 직선 걷기에 씀 */
  room(x0,x1,z0,z1,n,a,b){this.rooms.push([x0,x1,z0,z1,n,a,b])}
  end(keep){for(const m of this.k.build(this.mx,true))this.ext.add(m);if(!keep)for(const q of[...this.parts,this.i])for(const m of q.build(this.mx,!!this.sunIn,this.vol()))this.inn.add(m);if(!keep)this.parts=[];for(const m of this.p.build(this.mx,false))this.plug.add(m)}}
 for(const o of ALL)ST.push(new Site(o.tower?{...o,y:X.ty}:o));
 /* 한 번에 멈추지 않게 조각조각 지음 */
 const make=(S,k)=>{const f=S[k];S[k+'S']=1;const l=f?(Array.isArray(f)?f:[f]):[];for(const g of l)jobs.push(()=>g(S));jobs.push(()=>{S.end(k==='out'&&!!S.in_);S[k+'S']=2;last=1e9})};
 let last=1e9,yd=null,cur=null;const D=(S,x,z)=>Math.hypot(S.c[0]-x,S.c[1]-z)-S.r;
 const step=(x,z,shown,dt)=>{cur=yd=null;for(const S of ST){if(S.yard){const[u,w]=S.L(x,z),q=S.yard;if(u>q[0]&&u<q[1]&&w>q[2]&&w<q[3])yd=S.name}const up=S.tower&&(Math.abs(pos.y-X.ty-111)>26||Math.hypot(x-S.c[0],z-S.c[1])>60),d=up?1e4:D(S,x,z),v=S.tower||shown(S);if(v&&!S.outS&&(S.tower||d<900))make(S,'out');if(S.outS===2&&!S.innS&&d<(S.near||90))make(S,'in_'),S.innS=1;const e=v&&S.outS===2,n=e&&S.in_S===2&&d<(S.near||90);S.ext.visible=e;S.inn.visible=n;S.plug.visible=e&&!n;if(S.flo){const fy=feet()-S.y;for(const o of S.flo){const on=n&&Math.abs(fy-o.y)<(o.near&&o.near(...S.L(x,z))?o.h:o.h*.55)&&(d2=>d2<o.r)(Math.hypot(...S.L(x,z).map((q,i)=>q-o.c[i])));if(on&&!o.st){o.st=1;jobs.push(()=>{const a=S.k,b=S.i,p=S.p;S.k=S.i=new Kit();S.p=new Kit();S.yr=[o.y-.6,o.y+o.h-.9];o.mk(S);const K=S.k;S.k=a;S.i=b;S.p=p;S.yr=null;o.g=new THREE.Group();for(const m of K.build(new THREE.Matrix4().makeTranslation(0,o.y,0).premultiply(S.mx),true,o.U=KT.newVol(S.ry)))o.g.add(m);X.redraw();scene.add(o.g);o.st=2;last=1e9})}if(o.g&&o.g.visible!==on){o.g.visible=on;X.redraw()}if(o.g&&on){const f=Math.abs(fy-o.y)<o.h*.55;if(o.f!==f){o.f=f;for(const m of o.g.children)if(m.isInstancedMesh&&!m.material.isMeshBasicMaterial)m.visible=f;X.redraw()}}}}
  if(n){for(const f of S.tick)f(dt);if(d<4){const[u,w]=S.L(x,z),y=pos.y-S.y;for(const r of S.rooms)if(typeof r[0]==='function'){if(r[0](u,w)){cur=[S,r[1]];break}}else if(u>r[0]&&u<r[1]&&w>r[2]&&w<r[3]&&(r[5]===undefined||y>r[5]&&y<r[6])){cur=[S,r[4]];break}}}}};
 /* 바닥 높이. 층이 겹치면 지금 발 높이에서 오를 수 있는 가장 높은 곳 */
 let hint=null;const gy=(x,z)=>{for(const S of ST){if(!S.F.length||Math.abs(x-S.c[0])>S.r+30||Math.abs(z-S.c[1])>S.r+30)continue;const[u,w]=S.L(x,z);let b=null,lo=null,f=(hint??feet())-S.y;if(S.tower&&f<107)continue;for(const q of S.F){if(q.length===2){const y=q[0](u,w);if(y==null)continue;if(y<=f+.9&&(b==null||y>b))b=y;if(lo==null||y<lo)lo=y;continue}if(u<q[0]||u>q[1]||w<q[2]||w>q[3])continue;const t=q[6]?(u-q[0])/(q[1]-q[0]):(w-q[2])/(q[3]-q[2]),y=q[4]+(q[5]-q[4])*t;if(!S.multi){if(b==null||y>b)b=y}else{if(y<=f+.9&&(b==null||y>b))b=y;if(lo==null||y<lo)lo=y}}const y=b??(S.multi?lo:null);if(y!=null)return y+S.y}return null};
 /* 전망대처럼 스스로 막는 곳: 막힘이면 true, 뚫렸으면 false, 상관없으면 null */
 const block=(x,z)=>{for(const S of ST)if(S.block&&Math.hypot(x-S.c[0],z-S.c[1])<S.r+3&&(hint??feet())-S.y>107)return S.block(S,...S.L(x,z));return null};
 const vols=(x,y,z,f)=>{for(const S of ST){if(!S.inn.visible||Math.abs(x-S.c[0])>S.r+12||Math.abs(z-S.c[1])>S.r+12)continue;const[u,w]=S.L(x,z),h=y-S.y;for(const U of S.U)if(f(U,u,h,w))return true;if(S.flo)for(const o of S.flo)if(o.g&&o.g.visible&&o.U&&f(o.U,u,h-o.y,w))return true}return false};
 const cellOf=(U,u,h,w)=>{const m=U.uVol.value.image;if(!m||m.width<2)return-1;const o=U.uOrg.value,c=U.uC.value,i=(u-o.x)/c|0,j=(h-o.y)/c|0,k=(w-o.z)/c|0;return u<o.x||h<o.y||w<o.z||i>=m.width||j>=m.height||k>=m.depth?-1:(i+m.width*(j+m.height*k))*4};
 const occ=(x,y,z)=>vols(x,y,z,(U,u,h,w)=>{const i=cellOf(U,u,h,w);return i>=0&&U.uVol.value.image.data[i+3]>110});
 const light=(x,y,z,o)=>{let b=-1;vols(x,y,z,(U,u,h,w)=>{const i=cellOf(U,u,h,w);if(i<0)return;const d=U.uVol.value.image.data;if(d[i+3]>150)return;const a=d[i]/255*4.9*U.uP.value.x,g=d[i+1]/255*4.9*U.uP.value.y,L=KT.uL.value,W=KT.uW.value,ao=.35+.65*d[i+2]/255,e=[L.x*a+W.x*g,L.y*a+W.y*g,L.z*a+W.z*g];if(e[0]+e[1]+e[2]>b){b=e[0]+e[1]+e[2];o.set(...e.map(e=>(e*e*1.27/(e*e+e*.35+.28)*.9+.05)*ao))}});return b>=0};
 /* 가까운 앉을 자리 */const seat=(x,z,f)=>{let b=null,bd=1.15;for(const S of ST)if(S.seats&&S.inn.visible){const[u,w]=S.L(x,z);for(const q of S.seats){const d=Math.hypot(q[0]-u,q[1]-w);if(d<bd&&Math.abs(f-S.y-(q[5]??q[6]??0))<.7){bd=d;b=[S,q]}}}return b};
 return{occ,light,seat,ST,step,gy,block,KT,get cur(){return cur},get yd(){return yd},set hint(v){hint=v},get hint(){return hint},
  /* 승강기 문을 눌렀는지, 몇 층짜리인지 */
  lift(x,y,z){for(const S of ST)if(S.lift&&cur&&cur[0]===S){const[u,w]=S.L(x,z);for(const l of S.lift)if(u>l[0]&&u<l[1]&&w>l[2]&&w<l[3]&&y>S.y-1)return[S,l]}return null},
  ok:(x,z)=>ST.every(S=>S.flo&&S.in_S===2&&S.flo.some(o=>o.st===1||o.g?.visible&&o.U.busy)?false:S.inn.visible&&S.U.some(u=>u.busy)?false:S.tower?true:D(S,x,z)>60||S.outS===2&&(S.in_S===2||D(S,x,z)>(S.near||90)-5||!S.in_)),
  /* 원래 건물 윤곽은 무시하고 새로 지은 몸통으로 누름을 판단 */
  at:(x,z,b,polyOf)=>{const p=polyOf(b);return p&&CUT.some(q=>inP(q[0],q[1],p))},clr:(x,z)=>ST.some(S=>{if(!S.clear||Math.abs(x-S.c[0])>S.r+70||Math.abs(z-S.c[1])>S.r+70)return false;const[u,w]=S.L(x,z);return S.clearP&&S.clearP.some(p=>inP(u,w,p))||S.clear.some(c=>u>c[0]-.8&&u<c[1]+.8&&w>c[2]-.8&&w<c[3]+.8)}),near:(x,z)=>ST.some(S=>S.tower?feet()-S.y>107:D(S,x,z)<12),
  hit:(x,y,z)=>ST.find(S=>{if(!S.core&&!S.clearP||Math.abs(x-S.c[0])>S.r||Math.abs(z-S.c[1])>S.r)return false;const[u,w]=S.L(x,z);return S.clearP?y-S.y>0&&y-S.y<25&&S.clearP.some(p=>inP(u,w,p)):S.core.some(c=>u>c[0]&&u<c[1]&&w>c[2]&&w<c[3]&&y-S.y>c[4]&&y-S.y<c[5])}),by:n=>ST.find(S=>S.n===n)}}
