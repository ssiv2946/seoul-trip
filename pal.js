/* 궁궐, 성문, 사당: 지붕과 기둥, 월대, 어좌. 자기 자리 기준(가운데 0,0, 앞이 +z, 마루 높이 0) */
const WH='#d8d3c8',RD='#84402f';
/* 기와지붕. L,W는 기둥 줄의 길이와 깊이, ty: pal 팔작 | hip 우진각 | gab 맞배 */
export function roof(k,{L,W,y,ov=2.2,H=4,ty='pal',lift=.9,x=0,z=0,n=18,tg=.52,fig=4}){
 const a=L/2+(ty==='gab'?Math.min(1.4,ov):ov),b=W/2+ov,pf=t=>H*(.6*t+.4*t*t),T=ty==='pal'?tg:1,ag=ty==='gab'?a:ty==='pal'?a-b*tg*.94:Math.max(.8,a-b*.94),li=(s,t)=>lift*Math.pow(Math.abs(s),2.7)*(1-t)*(1-t),bow=.45,sl=Math.hypot(b,H),q=1/2.4;
 const hx=t=>t<=T?a+(ag-a)*(t/T):ag+.45,ez=(s,t)=>(b+(ty==='gab'?0:bow*s*s*(1-t)))*(1-t);
 for(const f of[1,-1]){const F=(t0,t1)=>(s,t)=>{const S=(s*2-1),u=t0+(t1-t0)*t,w=u<=T&&t1<=T?a+(ag-a)*(u/T):ag+.45;return[x+S*w*f,y+pf(u)+li(S,u),z+ez(S,u)*f]},uv=(s,t,P)=>[P[0]*q,Math.hypot(P[2]-z-b*f,P[1]-y)*.72];
  k.grid('tile',F(0,T),n,ty==='pal'?5:7,'#ffffff',uv);if(T<1)k.grid('tile',F(T,1),6,4,'#ffffff',uv);
  if(ty!=='gab'){const G=(s,t)=>{const S=1-s*2,u=T*t;return[x+f*(a+bow*S*S*(1-u)-(a-ag)*(u/T)),y+pf(u)+li(S,u),z+f*S*b*(1-u)]};k.grid('tile',G,Math.max(6,n*W/L|0),ty==='pal'?5:7,'#ffffff',(s,t,P)=>[P[2]*q,Math.hypot(P[0]-x-a*f,P[1]-y)*.72])}
  /* 처마 끝과 서까래 */
  const E=(s,d)=>{const S=s*2-1;return[x+S*a*f,y+li(S,0)-d,z+ez(S,0)*f]},wy=y-.55;k.grid('eave',(s,t)=>E(s,.42*(1-t)),n,1,'#ffffff',[2*a/1.9,1]);k.grid('raf',(s,t)=>{const S=s*2-1,e=E(s,.42);return[e[0]+(x+S*L/2*f-e[0])*t,e[1]+(wy-e[1])*t,e[2]+(z+W/2*f-e[2])*t]},n,1,'#ffffff',[2*a/2.6,1],true);
  if(ty!=='gab'){const E2=(s,d)=>{const S=1-s*2;return[x+f*(a+bow*S*S),y+li(S,0)-d,z+f*S*b]};k.grid('eave',(s,t)=>E2(s,.42*(1-t)),n*W/L|0||6,1,'#ffffff',[2*b/1.9,1]);k.grid('raf',(s,t)=>{const S=1-s*2,e=E2(s,.42);return[e[0]+(x+f*L/2-e[0])*t,e[1]+(wy-e[1])*t,e[2]+(z+f*S*W/2-e[2])*t]},n*W/L|0||6,1,'#ffffff',[2*b/2.6,1],true)}}
 /* 박공 */
 const gb=(X,t0,s,m,c)=>{const N=6;for(let i=0;i<N;i++){const u=t0+(1-t0)*i/N,v=t0+(1-t0)*(i+1)/N,za=b*(1-u),zb=b*(1-v),p=[[X,y+pf(u)-.1,z+za*s],[X,y+pf(u)-.1,z-za*s],[X,y+pf(v)-.1,z-zb*s],[X,y+pf(v)-.1,z+zb*s]];k.quad(m,...p,c)}};
 if(ty==='pal')for(const s of[1,-1]){gb(x+s*(ag-.35),T,s,'red','#c8a08c');for(const e of[1,-1]){const P=[];for(let i=0;i<=5;i++){const u=T+(1-T)*i/5;P.push([x+s*(ag+.3),y+pf(u)-.55,z+e*b*(1-u)])}for(let i=0;i<5;i++){const A=P[i],B=P[i+1];s*e>0?k.quad('red',A,[A[0],A[1],A[2]],B,B):0;const q0=[A[0],A[1]+.6,A[2]],q1=[B[0],B[1]+.6,B[2]];s*e>0?k.quad('red',A,B,q1,q0):k.quad('red',B,A,q0,q1)}}}
 if(ty==='gab')for(const s of[1,-1]){const X=x+s*L/2,N=8;gb(X,ov/b,s,'red','#d6b8a4');for(const e of[1,-1])for(let i=0;i<N;i++){const u=i/N,v=(i+1)/N,X2=x+s*(a+.03),A=[X2,y+pf(u)-.75,z+e*b*(1-u)],B=[X2,y+pf(v)-.75,z+e*b*(1-v)],q0=[X2,A[1]+.8,A[2]],q1=[X2,B[1]+.8,B[2]];s*e>0?k.quad('red',A,B,q1,q0):k.quad('red',B,A,q0,q1)}}
 /* 마루: 양성바름 */
 const ra=ag+(ty==='gab'?.1:.45),R=[];for(let i=0;i<=8;i++){const s=i/4-1;R.push([x+s*ra,y+H-.12+.32*Math.pow(Math.abs(s),2.5),z])}k.strip('white',R,.52,.86,WH);k.strip('tile',R.map(p=>[p[0],p[1]+.86,p[2]]),.66,.14,'#ffffff');
 for(const s of[1,-1]){k.box('plain',x+s*(ra-.15),y+H+.2,z,.95,1.25,.62,'#5a5853');k.box('plain',x+s*(ra-.5),y+H+1.3,z,.35,.5,.4,'#5a5853');if(ty!=='hip')for(const e of[1,-1]){const P=[];for(let i=0;i<=5;i++){const u=1-(1-(ty==='gab'?.04:T))*i/5;P.push([x+s*(ag+(ty==='gab'?-.55:.18)),y+pf(u)+.02,z+e*b*(1-u)])}k.strip('white',P,.42,.52,WH);const q=P.at(-1);k.box('plain',q[0],q[1]+.35,q[2],.5,.7,.5,'#5a5853')}
  if(ty!=='gab')for(const e of[1,-1]){const P=[],N=7;for(let i=0;i<=N;i++){const u=T*(1-i/N*.97),S=1;P.push([x+s*(a+bow*(1-u)-(a-ag)*(u/T)-.12),y+pf(u)+li(1,u)+.02,z+e*(b*(1-u)-.05+bow*(1-u)*.6)])}k.strip('white',P,.4,.46,WH);const A=P.at(-2),B=P.at(-1);for(let i=0;i<fig;i++){const t=.95-i*.2*Math.min(1,4/fig),X=A[0]+(B[0]-A[0])*t,Z=A[2]+(B[2]-A[2])*t,Y=A[1]+(B[1]-A[1])*t+.46;k.box('plain',X,Y,Z,.2,.34,.2,'#5a5853');k.box('plain',X,Y+.32,Z,.14,.16,.24,'#5a5853')}const q=A;k.box('plain',q[0]-s*.1,q[1]+.4,q[2],.5,.75,.5,'#5a5853')}}
 return y+H}
/* 아래층 지붕: 위층 벽(L2,W2)에 기대는 치마 모양 */
export function skirt(k,{L,W,y,ov=2.2,L2,W2,rise=2.6,lift=.8,n=16,x=0,z=0}){const a=L/2+ov,b=W/2+ov,li=(s,t)=>lift*Math.pow(Math.abs(s),2.7)*(1-t)*(1-t),pf=t=>rise*(.65*t+.35*t*t),bow=.4;
 for(let q=0;q<4;q++){const f=q<2?1:-1,A=q%2?b:a,B=q%2?a:b,A2=q%2?W2/2:L2/2,B2=q%2?L2/2:W2/2,Aw=q%2?W/2:L/2,Bw=q%2?L/2:W/2,O=(u,v,Y)=>q%2?[x+f*v,Y,z-f*u]:[x+f*u,Y,z+f*v],e=(s,d)=>{const S=s*2-1;return[S*A,B+bow*S*S,y+li(S,0)-d]};
  k.grid('tile',(s,t)=>{const S=s*2-1,E=e(s,0);return O(S*(A+(A2-A)*t),E[1]+(B2-E[1])*t,y+pf(t)+li(S,t))},n,4,'#ffffff',(s,t)=>[(s*2-1)*(A+(A2-A)*t)/2.4,(B-B2)*t*.8]);
  k.grid('eave',(s,t)=>{const E=e(s,.4*(1-t));return O(...E)},n,1,'#ffffff',[2*A/1.9,1]);k.grid('raf',(s,t)=>{const S=s*2-1,E=e(s,.4);return O(E[0]+(S*Aw-E[0])*t,E[1]+(Bw-E[1])*t,E[2]+(y-.5-E[2])*t)},n,1,'#ffffff',[2*A/2.6,1],true);
  k.strip('white',[O(-A2-.2,B2+.12,y+rise-.05),O(A2+.2,B2+.12,y+rise-.05)],.4,.5,WH);
  const P=[];for(let i=0;i<=6;i++){const u=1-i/6*.98,s=1;P.push(O(A+(A2-A)*u-.1,B+bow*(1-u)*.6+(B2-B)*u-.1,y+pf(u)+li(1,u)+.02))}k.strip('white',P,.38,.42,WH);const M=P.at(-2),N=P.at(-1);for(let i=0;i<3;i++){const t=.95-i*.24;k.box('plain',M[0]+(N[0]-M[0])*t,M[1]+(N[1]-M[1])*t+.42,M[2]+(N[2]-M[2])*t,.2,.44,.2,'#5a5853')}}
 return y+rise}
/* 용마루 자리 높이: 안에서 천장 높이 맞출 때 */
/* 기둥 줄과 창호. xs, zs: 기둥 자리. open: 앞에서 열린 칸 번호들 */
export function bays(S,{xs,zs,y0=0,h=4,gong=1.5,open=[],openB=[],openS=[],r=.32,door='latt',dc='#ffffff',plain=[],ki,low=0,t=.16,wallS=false}){
 const k=S.k,X0=xs[0],X1=xs.at(-1),Z0=zs[0],Z1=zs.at(-1),run=[];
 const side=(A,out,op,id)=>{for(let i=0;i<A.length-1;i++){const[a,b]=[A[i],A[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,nx=-uz,nz=ux,Q=(m,K,s0,s1,y,yy,d,uv,c,f)=>{const P=(s,Y)=>[a[0]+ux*s+nx*d,Y,a[1]+uz*s+nz*d];f?K.quad(m,P(s1,y),P(s0,y),P(s0,yy),P(s1,yy),c,uv):K.quad(m,P(s0,y),P(s1,y),P(s1,yy),P(s0,yy),c,uv)};
   const o=op.includes(i),n=Math.max(2,Math.round(l/1.15));
   if(!o){const w=l-2*r,pw=w/n;if(wallS&&id>0){Q('ashlar',k,r,l-r,y0,y0+h*.42,.05,null,'#c9c0b2');Q('plain',k,r,l-r,y0+h*.42,y0+h-.5,.05,null,'#b8533c');ki&&Q('plain:i',ki,r,l-r,y0,y0+h-.5,-t,null,'#c9a58c',true)}else for(let e=0;e<n;e++){Q(door,k,r+e*pw,r+(e+1)*pw,y0+low,y0+h-.55,.02,[0,0,1,0,1,1,0,1],dc);ki&&Q(door+':i',ki,r+e*pw,r+(e+1)*pw,y0+low,y0+h-.55,-t,[0,0,1,0,1,1,0,1],dc,true)}
    k.box('red',(a[0]+b[0])/2,y0,(a[1]+b[1])/2,Math.abs(ux)*(l-2*r)+Math.abs(uz)*.26,.22,Math.abs(uz)*(l-2*r)+Math.abs(ux)*.26);S.wc(a[0],a[1],b[0],b[1],.3)}
   else{/* 열린 문짝은 양옆으로 젖혀 둠 */const w=Math.min(1.1,(l-2*r)/4);for(const e of[r+.05,l-r-.05]){const P=(d,Y)=>[a[0]+ux*e+nx*d,Y,a[1]+uz*e+nz*d];for(const f of[0,1]){const A2=P(.1,y0),B2=P(.1+w*1.6,y0),C2=P(.1+w*1.6,y0+h-.6),D2=P(.1,y0+h-.6);f?k.quad(door,B2,A2,D2,C2,dc,[0,0,1.4,0,1.4,1,0,1]):k.quad(door,A2,B2,C2,D2,dc,[0,0,1.4,0,1.4,1,0,1])}}}
   /* 창방과 공포 */
   Q('dan',k,0,l,y0+h-.55,y0+h+.15,.16,[0,0,l/3.2,0,l/3.2,1,0,1]);Q('gong',k,-.1,l+.1,y0+h+.15,y0+h+.15+gong,.22,[0,0,l/3.4,0,l/3.4,1,0,1]);if(ki){Q('dan:i',ki,0,l,y0+h-.55,y0+h+.15,-t,[0,0,l/3.2,0,l/3.2,1,0,1],null,true);Q('gong:i',ki,0,l,y0+h+.15,y0+h+.15+gong,-t,[0,0,l/3.4,0,l/3.4,1,0,1],null,true)}
   if(o)Q('dan',k,0,l,y0+h-.55,y0+h+.15,-.14,[0,0,l/3.2,0,l/3.2,1,0,1],null,true)}
  };
 side(xs.map(x=>[x,Z1]),0,open,0);side([...zs].reverse().map(z=>[X1,z]),0,openS,1);side([...xs].reverse().map(x=>[x,Z0]),0,openB,2);side(zs.map(z=>[X0,z]),0,openS,3);
 const seen=new Set();for(const x of xs)for(const z of[Z0,Z1])seen.add(x+','+z);for(const z of zs)for(const x of[X0,X1])seen.add(x+','+z);for(const s of seen){const[x,z]=s.split(',').map(Number);col(S,k,x,z,y0,h-.2,r,'red')}
 return y0+h+.15+gong}
export function col(S,k,x,z,y,h,r,m='red',c,cap){k.cyl(m,x,y,z,r,r*.94,h,12,c);k.cyl(m.includes(':i')?'granite:i':'granite',x,y-.05,z,r*1.7,r*1.5,.2,12);S.circ(x,z,r+.3)}
/* 월대: 돌 축대, 난간, 계단. stairs: [[면, 가운데, 폭, 칸 깊이]] 면은 f b l r */
export function terrace(S,{x0,x1,z0,z1,y,yb,rail=1,stairs=[],top='granite',tc='#d6d0c4',hole,skip=''}){const k=S.k,W=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az);k.quad('ashlar',[ax,yb,az],[bx,yb,bz],[bx,y-.22,bz],[ax,y-.22,az],'#e6dfd2');k.quad('granite',[ax,y-.22,az],[bx,y-.22,bz],[bx,y,bz],[ax,y,az],'#e8e2d6')};
 W(x0,z1,x1,z1);W(x1,z1,x1,z0);W(x1,z0,x0,z0);W(x0,z0,x0,z1);const q=S.k.sc(top);if(hole){const[a,b,c,d]=hole;for(const[p,r,s,t]of[[x0,x1,d,z1],[x0,x1,z0,c],[x0,a,c,d],[b,x1,c,d]])if(r>p&&t>s)k.quad(top,[p,y,t],[r,y,t],[r,y,s],[p,y,s],tc)}else k.quad(top,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],tc);
 S.slab(x0,x1,z0,z1,y);
 const E={f:[x0,z1,x1,z1,0,1],r:[x1,z1,x1,z0,1,0],b:[x1,z0,x0,z0,0,-1],l:[x0,z0,x0,z1,-1,0]};
 for(const f in E){const[ax,az,bx,bz,nx,nz]=E[f],l=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l,mid=[(ax+bx)/2,(az+bz)/2],G=[];
  for(const[g,c,w,n]of stairs)if(g===f){const at=(ux?(c-ax)*ux:(c-az)*uz),P=(s,d,Y)=>[ax+ux*s+nx*d,Y,az+uz*s+nz*d],N=n??(()=>{for(let i=1;i<60;i++){const q=P(at,i*.36,0);if(y-i*.17<=S.g(q[0],q[2])+.05)return i}return 60})(),y2=y-N*.17,dp=N*.36;G.push([at-w/2-.3,at+w/2+.3]);
   for(let i=0;i<N;i++){const Y=y-(i+1)*(y-y2)/N,d=(i+1)*.36;k.quad('granite',P(at-w/2,d-.36,Y),P(at+w/2,d-.36,Y),P(at+w/2,d-.36,Y+(y-y2)/N),P(at-w/2,d-.36,Y+(y-y2)/N),'#c4bdb0');k.quad('granite',P(at-w/2,d,Y),P(at+w/2,d,Y),P(at+w/2,d-.36,Y),P(at-w/2,d-.36,Y),'#e4ddd0')}
   for(const e of[at-w/2-.25,at+w/2+.25]){const A=P(e,0,y+.1),B=P(e,dp+.1,y2+.05);k.strip('granite',[[A[0],y2-1,A[2]],[B[0],y2-1,B[2]]],.42,1,'#d8d2c6');for(let i=0;i<4;i++){const t=i/4,u=(i+1)/4,s0=P(e,dp*t,y-(y-y2)*t),s1=P(e,dp*u,y-(y-y2)*u);for(const s of[-.21,.21]){const o=v=>[v[0]+ux*s,v[1]+.12,v[2]+uz*s],b=v=>[v[0]+ux*s,y2-.8,v[2]+uz*s];s>0?k.quad('granite',b(s0),b(s1),o(s1),o(s0),'#cfc8bb'):k.quad('granite',b(s1),b(s0),o(s0),o(s1),'#cfc8bb')}const L=(v,s)=>[v[0]+ux*s,v[1]+.12,v[2]+uz*s];k.quad('granite',L(s0,-.21),L(s1,-.21),L(s1,.21),L(s0,.21),'#e2dccf')}S.wc(A[0],A[2],B[0],B[2],.3)}
   S.ramp(...(ux?[Math.min(P(at-w/2,0)[0],P(at+w/2,0)[0]),Math.max(P(at-w/2,0)[0],P(at+w/2,0)[0]),Math.min(az,az+nz*dp),Math.max(az,az+nz*dp),nz>0?y:y2,nz>0?y2:y,0]:[Math.min(ax,ax+nx*dp),Math.max(ax,ax+nx*dp),Math.min(P(at-w/2,0)[2],P(at+w/2,0)[2]),Math.max(P(at-w/2,0)[2],P(at+w/2,0)[2]),nx>0?y:y2,nx>0?y2:y,1]))}
  G.sort((a,b)=>a[0]-b[0]);let s=0;for(const[a,b]of[...G,[l,l]]){if(a-s>.4){const A=[ax+ux*s,az+uz*s],B=[ax+ux*a,az+uz*a];skip.includes(f)||S.wc(A[0],A[1],B[0],B[1],.3);if(rail){const n=Math.max(1,Math.round((a-s)/2.3));for(let i=0;i<=n;i++){const X=A[0]+(B[0]-A[0])*i/n-nx*.25,Z=A[1]+(B[1]-A[1])*i/n-nz*.25;k.box('granite',X,y,Z,.24,1.05,.24,'#e6e0d4');k.box('granite',X,y+1.05,Z,.3,.2,.3,'#dcd6ca')}k.strip('granite',[[A[0]-nx*.25,y+.72,A[1]-nz*.25],[B[0]-nx*.25,y+.72,B[1]-nz*.25]],.17,.16,'#e6e0d4')}}s=b}}}
/* 어좌와 일월오봉도, 닫집 */
export function throne(S,z,w,yc,gold){const k=S.i,b=4.6;for(let i=0;i<3;i++)k.box('red:i',0,0,z,w-i*.5,.42+i*.42,b-i*.5,i%2?'#e8b090':'#ffffff');const Y=1.26;for(const s of[-1,1])for(let i=0;i<7;i++){k.box('red:i',s*(w/2-.5),Y,z-b/2+.7+i*.55,.08,.62,.08,'#ffffff')}for(const s of[-1,1]){k.box('red:i',s*(w/2-.5),Y+.6,z,.14,.1,b-1.1);for(let i=0;i<Math.round((w/2-1.6)/.55);i++)k.box('red:i',s*(w/2-.7-i*.55),Y,z+b/2-.65,.08,.62,.08);k.box('red:i',s*(w/4+.35),Y+.6,z+b/2-.65,w/2-1.5,.1,.14);for(const e of[0,1]){k.box('red:i',s*(w/2-.5),Y,z+(e?1:-1)*(b/2-.65),.16,.95,.16,'#e8b090')}}
 /* 계단 */for(let i=0;i<5;i++)k.box('red:i',0,0,z+b/2+.15+i*.3,1.7,1.26-(i+1)*.21,.3,'#d8a090');
 /* 병풍 */const iw=w-1.9,ih=3.1;k.box('red:i',0,Y,z-b/2+.6,iw+.3,ih+.3,.12,'#b07050');k.quad('ilwol:i',[-iw/2,Y+.15,z-b/2+.68],[iw/2,Y+.15,z-b/2+.68],[iw/2,Y+ih,z-b/2+.68],[-iw/2,Y+ih,z-b/2+.68],'#ffffff',[0,0,1,0,1,1,0,1]);
 /* 어좌 */const c=gold?'#d9a94a':'#b5402c';k.box('plain:i',0,Y,z-.7,1.25,.45,.95,c);k.box('plain:i',0,Y+.45,z-1.15,1.25,.72,.08,c);k.box('plain:i',0,Y+1.17,z-1.15,.6,.2,.08,'#d9a94a');for(const s of[-1,1]){k.box('plain:i',s*.6,Y+.45,z-.7,.07,.34,.9,'#d9a94a');k.box('plain:i',s*.6,Y+.45,z-1.15,.08,.8,.1,'#d9a94a')}k.box('plain:i',0,Y+.45,z-.66,1.05,.08,.8,'#c79a3a');
 /* 닫집 */const y=yc-1.7;for(const s of[-1,1])for(const e of[-1,1])k.box('red:i',s*(w/2-.6),y-.9,z+e*(b/2-.5),.18,1.2,.18,'#e8b090');for(let i=0;i<3;i++)k.box(i===1?'gong:i':'dan:i',0,y+i*.45,z,w-.4+i*.5,.45,b-.3+i*.5);k.quad('ceil:i',[-w/2,y,z-b/2],[w/2,y,z-b/2],[w/2,y,z+b/2],[-w/2,y,z+b/2],'#ffffff');S.box(-w/2,w/2,z-b/2,z+b/2+1.4)}
/* 우물천장과 들보 */
export function ceil(S,x0,x1,z0,z1,y,xs=[],yb,deep=1){const k=S.i;k.quad('ceil:i',[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],'#ffffff');for(const x of xs)k.box('dan:i',x,yb,(z0+z1)/2,.42,.6,z1-z0)}
