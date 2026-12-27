// 은행잎 여행자. 옷을 바꿀 때만 표면을 다시 짜고 골격과 재질은 공유한다.
export const FITS=[
 ['은행길 바람막이','ffb124','dd6916','c83d30','8b2927','393853','b93429','f1c48d','5b3028','c83524'],
 ['물빛 후드','609ec2','386288','f1b64e','9d5128','342e4a','386288','cca479','3a2527','e4ebda'],
 ['북한산 구스 조끼','ffebc8','754136','bc4b27','61332b','707043','704536','35202a','442524','a43528'],
 ['감나무 더플코트','a55c38','68383a','684135','422436','46324a','4a2524','311d2c','462a27','f4952e'],
 ['옥빛 저고리','348779','28605c','f1b547','a2532d','ef8371','8a2233','782634','372436','8a2031'],
 ['밤 기차','333755','222639','af6939','6d3930','ae8062','553331','301f27','864133','fff0cb'],
 ['필름 산책','cf5330','983823','365965','263544','d9b77c','f1e8cd','a66337','4c2b24','f8d172']
].map(([n,...v])=>Object.fromEntries([['n',n],...['hood','rib','pack','pk2','pant','shoe','sole','hair','scarf'].map((k,i)=>[k,'#'+v[i]])]))

export function hero(THREE,o={}){
 const V=THREE.Vector3,PI=Math.PI,SK='#ffbf90',cl=(a,b,c)=>Math.max(b,Math.min(c,a)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 /* ---- 뼈 ---- */
 const BN={},BL=[],bone=(n,p,x,y,z)=>{const b=new THREE.Bone();b.name=n;b.userData.w=[x,y,z];const q=p?BN[p].userData.w:[0,0,0];b.position.set(x-q[0],y-q[1],z-q[2]);p&&BN[p].add(b);BN[n]=b;b.userData.i=BL.length;BL.push(b)};
 bone('hip',null,0,.9,0);bone('spine','hip',0,1.02,-.005);bone('chest','spine',0,1.18,-.012);bone('neck','chest',0,1.405,-.012);bone('head','neck',0,1.475,.0);
 for(const[s,n]of[[1,'L'],[-1,'R']]){bone('arm'+n,'chest',s*.158,1.352,-.01);bone('fore'+n,'arm'+n,s*.212,1.115,-.01);bone('hand'+n,'fore'+n,s*.25,.895,.004);bone('thigh'+n,'hip',s*.082,.87,0);bone('shin'+n,'thigh'+n,s*.09,.475,.008);bone('foot'+n,'shin'+n,s*.094,.085,-.012);bone('toe'+n,'foot'+n,s*.1,.03,.095)}
 const I=n=>BN[n].userData.i;

 bone('tips','head',0,1.64,-.04)
 bone('sprout','head',0,1.755,0)
 bone('bag','chest',0,1.3,-.12)
 bone('bird','bag',-.159,1.129,-.23)
 bone('hem','hip',0,.99,0)
 bone('cap','head',0,1.67,0)
 bone('strap','chest',0,1.23,0)
 bone('wheel','hip',0,1.34,.42)
 bone('camera','chest',0,1.5,.34)
 bone('snack','handR',-.25,.82,.01)
 const rings=[];
 for(let i=0;i<13;i++){bone('skirt'+i,'hip',0,.9,0);rings.push(BN['skirt'+i])}
 let style=o.style||0,fit=o.fit||0;
 function build(){
 const F=FITS[fit],coat=fit===3||fit===5,han=fit===4,puff=fit===2,hood=fit===0||fit===1,cap=puff||fit===6;
 /* ---- 살과 옷 ---- */
 const P=[],C=[],SI=[],SW=[],X=[],U=[],G=[];/* G: 색 묶음 */
 const push=(x,y,z,g,sh,w,u,v)=>{P.push(x,y,z);C.push(sh,sh,sh);G.push(g);U.push(u??-1,v??-1);const[a,b=0,t=0]=w;SI.push(a,b,0,0);SW.push(1-t,t,0,0);return P.length/3-1};
 const cr=(a,b,c,d,t)=>{const u=t*t,q=u*t;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*u+(3*b-a-3*c+d)*q)};
 /* 단면들을 이어 만든 매끈한 통. 단면: [x,y,z,가로,앞뒤,네모정도,기울기] */
 const loft=(R,n,m,g,wf,f)=>{if(typeof wf!=="function"){const w=wf;wf=()=>w}R=R.map(r=>[r[0],r[1],r[2],r[3],r[4],r[5]??2,r[6]??0]);const S=[];for(let i=0;i<R.length-1;i++){const a=R[Math.max(0,i-1)],b=R[i],c=R[i+1],d=R[Math.min(R.length-1,i+2)];for(let k=0;k<m;k++)S.push([...b.map((_,q)=>cr(a[q]??0,b[q]??0,c[q]??0,d[q]??0,k/m)),i+k/m])}S.push([...R.at(-1),R.length-1]);
  let prev=null;const first=S[0],last=S.at(-1);for(const s of S){const[x,y,z,rx,rz,p=2,tl=0,T]=s,cur=[];for(let k=0;k<n;k++){const a=k/n*PI*2,c=Math.cos(a),q=Math.sin(a),e=2/p;let X0=Math.sign(c)*Math.pow(Math.abs(c),e)*Math.max(0,rx),Z0=Math.sign(q)*Math.pow(Math.abs(q),e)*Math.max(0,rz),sh=1;if(f){const r=f(T,a,y);X0*=r[0];Z0*=r[0];sh=r[1]??1}const px=x+X0,py=y+Z0*Math.sin(tl),pz=z+Z0*Math.cos(tl);cur.push(push(px,py,pz,g,sh,wf(px,py,pz,T)))}
   if(prev)for(let k=0;k<n;k++){const l=(k+1)%n;X.push(prev[k],cur[k],prev[l],prev[l],cur[k],cur[l])}else cur.f=1;if(s===first||s===last){const c=push(x,y,z,g,1,wf(x,y,z,T));for(let k=0;k<n;k++){const l=(k+1)%n;s===first?X.push(c,cur[k],cur[l]):X.push(c,cur[l],cur[k])}}prev=cur}};
 const blob=(c,r,g,w,o2={})=>{const n=o2.n||10,m=o2.m||6,e=o2.e||1,rows=[],pw=(v,q)=>Math.sign(v)*Math.pow(Math.abs(v),q);for(let j=0;j<=m;j++){const b=-PI/2+PI*j/m,row=[];for(let k=0;k<n;k++){const a=k/n*PI*2;let x=pw(Math.cos(a),e)*pw(Math.cos(b),e)*r[0],y=pw(Math.sin(b),e)*r[1],z=pw(Math.sin(a),e)*pw(Math.cos(b),e)*r[2];if(o2.f)[x,y,z]=o2.f(x,y,z);if(o2.rx){const q=Math.cos(o2.rx),t=Math.sin(o2.rx);[y,z]=[y*q-z*t,y*t+z*q]}if(o2.rz){const q=Math.cos(o2.rz),t=Math.sin(o2.rz);[x,y]=[x*q-y*t,x*t+y*q]}row.push(push(c[0]+x,c[1]+y,c[2]+z,g,o2.sh?o2.sh(x/r[0],y/r[1],z/r[2]):1,typeof w==='function'?w(c[0]+x,c[1]+y,c[2]+z):w))}rows.push(row)}for(let j=0;j<m;j++)for(let k=0;k<n;k++){const l=(k+1)%n,a=rows[j],b=rows[j+1];X.push(a[k],b[k],a[l],a[l],b[k],b[l])}};
 const tube=(pts,r,g,w,n=8,fl=1)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),m=pts.length*2,F=c.computeFrenetFrames(m,false);let prev=null;for(let i=0;i<=m;i++){const p=c.getPoint(i/m),cur=[],t=F.tangents[i],s=new V(1,0,0).addScaledVector(t,-t.x).normalize(),q=new V().crossVectors(t,s);for(let k=0;k<n;k++){const a=k/n*PI*2,d=s.clone().multiplyScalar(Math.cos(a)*r*fl).addScaledVector(q,Math.sin(a)*r);cur.push(push(p.x+d.x,p.y+d.y,p.z+d.z,g,1,w(p.x+d.x,p.y+d.y,p.z+d.z)))}if(prev)for(let k=0;k<n;k++){const l=(k+1)%n;X.push(prev[k],prev[l],cur[k],prev[l],cur[l],cur[k])}prev=cur}};
 const wT=(x,y)=>y<1.1?[I('hip'),I('spine'),ss(.93,1.07,y)]:y<1.27?[I('spine'),I('chest'),ss(1.09,1.24,y)]:[I('chest'),I('neck'),ss(1.39,1.44,y)*.6];
 const one=n=>[I(n)],HD=one('head'),ch=one('chest'),bag=one('bag'),hb=one('hem');
 const oval=(c,r,g,w,e=1,rz=0,rx=0,n=10,m=6)=>blob(c,r,g,w,{n,m,e,rx,rz});
 const slab=(x,y,z,a,b,d,c,w,roll=0)=>oval([x,y,z],[a,b,d],c,w,.45,roll,0,8,4);
 const line=(p,r,c,w,f=1,n=6)=>tube(p,r,c,typeof w==='function'?w:()=>w,n,f);
 const torso=(x,y)=>y<1?[I('hip'),I('hem'),ss(1,.82,y)]:wT(x,y);
 const bottom=han?1.124:coat?.672:.825;
 const cloth=(t,a,y)=>[1+.016*Math.cos(a*8+y*3),.88+.12*ss(bottom,bottom+.14,y)];
 loft([[0,bottom,0,.19,.15,2.6],[0,bottom+.02,0,.208,.162,2.6],[0,bottom+.06,0,.206,.16,2.6],...han?[]:[[0,.94,0,.202,.154,2.5],[0,1.04,0,.182,.144,2.4],[0,1.16,0,.19,.145,2.5]],[0,1.25,-.003,.198,.146,2.5],[0,1.32,-.01,.193,.132],[0,1.37,-.015,.15,.108],[0,1.395,-.01,.086,.085]],20,2,'hood',torso,cloth);
 oval([0,1.411,0],[.066,.118,.066],'skin',one('neck'));
 if(puff)for(let i=0;i<5;i++)oval([0,.895+i*.10,0],[.217-i*.002,.076,.166-i*.004],'hood',torso,.61,0,0,16,6);
 if(han){
 // 치마 앞뒤를 양쪽 다리에 나눠서 주름을 잇는다.
 loft([[0,.175,0,.38,.295],[0,.2,0,.382,.29],[0,.36,0,.359,.26],[0,.64,0,.31,.244],[0,.88,0,.255,.21],[0,1.115,0,.196,.149],[0,1.18,0,.159,.132]],36,2,'pant',(x,y,z,t)=>{
 const j=Math.round(t*2);
 rings[j].userData.y=y;rings[j].userData.j=j;return [I('skirt'+j)]
 },(t,a,y)=>[1+.035*Math.cos(12*a+y),.94+.14*Math.cos(a*12+y)+(y<.207?.24:0)]);
 }else if(puff){line([[0,.846,.165],[0,1.24,.166],[0,1.341,.132]],.011,"rib",torso)}else if(fit===1)slab(0,.99,.141,.138,.085,.028,'hood',torso);
 else{
 line([[0,bottom+.02,.157],[0,.95,.155],[0,1.035,.145],[0,1.25,.147],[0,1.36,.112]],.005,'rib',torso);
 for(const s of [-1,1]){
 const x=s*.105,y=coat?.866:.99;
 slab(x,y,.139,.066,.084,.028,'hood',torso,s*.05);
 slab(x,y+.059,.165,.067,.026,.012,'rib',torso,s*.05);
 oval([x,y+.053,.178],[.01,.01,.006],'gold',torso);
 }
 if(coat)for(let j=0;j<3;j++){slab(0,.94+j*.117,.157,.041,.009,.009,fit===3?'white':'gold',torso)}
 }
 if(hood){
 oval([0,1.314,-.132],[.202,.086,.09],'hood',ch,.77,0,.32,18,8);
 for(const s of [-1,1]){
 line([[s*.05,1.362,.125],[s*.054,1.274,.157],[s*.061,1.17,.156]],.006,'white',ch);
 slab(s*.061,1.17,.157,.01,.018,.011,'pk2',ch)
 }}
 if(!han&&fit!==1){
 oval([0,1.388,-.002],[.169,.068,.144],'scarf',ch,.8,.09,0,18,8);
 oval([0,1.353,.038],[.149,.047,.133],'scarf',ch,.87,-.19,0,16,6);
 if(coat){slab(.065,1.193,.161,.048,.158,.024,'scarf',ch,-.11);for(let i=0;i<3;i++)slab(.054,1.065+i*.023,.185,.047,.005,.003,'rib',ch,-.1)}
 }
 for(const [s,n] of [[1,'L'],[-1,'R']]){
 const x=a=>a*s,A=I('arm'+n),F0=I('fore'+n),H=one('hand'+n),T=I('thigh'+n),N=I('shin'+n),O=I('foot'+n),Q=I('toe'+n);
 const wa=(x,y)=>y>1.23?[A,I('chest'),ss(1.276,1.396,y)*ss(.235,.105,Math.abs(x))]:[A,F0,ss(1.185,1.055,y)];
 const sleeve=puff?'scarf':'hood',w=han?.096:.078;
 loft([[x(.25),.912,0,.056,.062],[x(.249),.95,0,w,.082],[x(.234),1.02,0,w+.006,.086],[x(.217),1.114,-.012,.076,.078],[x(.207),1.22,-.01,.08,.08],[x(.183),1.309,-.01,.086,.092],[x(.164),1.357,-.012,.078,.081],[x(.148),1.38,-.012,.042,.045]],14,2,sleeve,wa,(t,a,y)=>[1+.022*Math.sin(58*y+2*a),.92+.08*Math.sin(58*y+2*a)]);
 oval([x(.251),.915,.002],[han?.081:.063,.043,han?.084:.066],han?'white':'rib',[F0],.58,0,0,12,6);
 oval([x(.253),.851,.006],[.036,.066,.047],'skin',H,.83);
 for(let i=0;i<4;i++)oval([x(.243),.799+Math.abs(i-1)*.005,.04-i*.022],[.021,.033,.014],'skin',H,.86,-s*.36,0,7,4);
 oval([x(.234),.849,.046],[.019,.039,.02],'skin',H,.96,-s*.23,-.4,8,5);
 const leg=(x,y)=>y>.68?[T,I('hip'),ss(.82,.961,y)]:[T,N,ss(.552,.403,y)];
 if(!han){
 loft([[x(.1),.199,-.007,.07,.077],[x(.1),.243,-.004,.088,.093],[x(.1),.34,0,.093,.097],[x(.096),.451,.003,.085,.086],[x(.095),.506,.007,.087,.091],[x(.094),.634,.003,.094,.105],[x(.089),.78,0,.095,.115],[x(.08),.887,0,.092,.106],[x(.07),.944,0,.082,.092]],16,2,'pant',leg,(t,a,y)=>[1+.024*Math.cos(a*5+y*9)+.014*Math.sin(56*y+2*a),.94+.08*Math.cos(a*5+y*9)]);
 oval([x(.099),.208,-.006],[.086,.033,.09],fit<2?'cuff':'pant',[N],.46,0,0,14,6)
 }
 loft([[x(.1),.067,-.008,.048,.051],[x(.1),.14,-.005,.046,.048],[x(.099),han?.235:.218,0,.05,.05]],12,1,'white',(x,y)=>[O,N,ss(.08,.14,y)]);
 const foot=(x,y,z)=>[O,Q,ss(.065,.14,z)];
 loft([[x(.1),.002,.045,.061,.135,3],[x(.1),.012,.045,.069,.141,3],[x(.1),.039,.045,.07,.14,3],[x(.1),.048,.045,.066,.136,3]],18,1,'sole',foot);
 loft([[x(.1),.027,.045,.069,.14,3],[x(.1),.057,.046,.069,.138,3],[x(.1),.081,.039,.066,.122,2.7],[x(.1),.105,.005,.061,.091,2.5],[x(.1),.129,-.013,.055,.068,2.4]],18,2,'shoe',foot);
 if(!han){
 oval([x(.1),.055,.143],[.063,.03,.047],'white',foot,.68);
 for(let i=0;i<3;i++)slab(x(.1),.129-i*.011,.055+i*.024,.039,.007,.009,'white',foot);
 slab(x(.1),.105,-.08,.023,.025,.008,'white',[O])
 }
 if(han||coat){
 line([[x(.089),1.39,.057],[x(.10),1.33,.114],[x(han?-.058:.008),1.174,.158]],.015,han?'white':'rib',ch,1.25)
 }
 }
 if(han){
 slab(0,1.187,.158,.068,.022,.02,'scarf',ch);
 slab(.036,1.067,.176,.024,.116,.013,'scarf',torso,.13);
 slab(-.009,1.093,.178,.02,.09,.014,'scarf',torso,-.15)
 }else{
 // 등판, 덮개, 잠금쇠와 은행잎
 for(const s of [-1,1]){
 line([[s*.108,1.299,-.172],[s*.124,1.37,-.07],[s*.126,1.375,.038],[s*.129,1.303,puff?.151:.104],[s*.14,1.211,puff?.17:.116],[s*.16,1.1,puff?.154:.091],[s*(puff?.22:.19),1.04,0],[s*.158,1.013,-.126]],.014,'pk2',one('strap'),1.62,8);
 slab(s*.136,1.23,puff?.18:.127,.022,.01,.008,'gold',one('strap'))
 }
 oval([0,1.098,-.212],[.172,.186,.099],'pack',bag,.55,0,0,20,10);
 oval([0,1.013,-.296],[.142,.079,.036],'pack',bag,.56,0,0,16,8);
 oval([0,1.182,-.302],[.142,.086,.034],fit===5?'rib':'white',bag,.52,0,0,18,8);
 for(const s of [-1,1]){
 slab(s*.102,1.032,-.329,.018,.059,.01,'pk2',bag);
 slab(s*.102,1.055,-.343,.025,.014,.007,'gold',bag);
 oval([s*.022,1.188,-.337],[.027,.038,.006],'gold',bag,.88,-s*.72)
 }
 slab(0,1.16,-.338,.005,.023,.005,'gold',bag);
 const bird=one('bird');
 line([[-.15,1.143,-.244],[-.18,1.11,-.279],[-.18,1.052,-.284]],.006,'gold',bird);
 oval([-.18,1.02,-.284],[.048,.047,.043],'white',bird,1,0,0,12,8);
 for(const s of [-1,1]){
 oval([-.18+s*.018,1.032,-.322],[.006,.007,.006],'dark',bird,1,0,0,6,4);
 oval([-.18+s*.016,.978,-.295],[.012,.009,.012],'gold',bird,1,0,0,6,4)
 }
 oval([-.18,1.023,-.327],[.009,.006,.011],'gold',bird)
 }
 // 머리. 얼굴 그림은 앞쪽 반구에만 투영한다.
 const start=G.length;
 blob([0,1.595,.018],[.16,.154,.15],'face',HD,{n:32,m:20,e:.93,f:(x,y,z)=>{
 const t=ss(-.05,-.165,y);x*=1-.12*t;
 if(z>0)z+=.008*Math.exp(-((x/.02)**2+((y+.047)/.016)**2))-.014*t;
 return [x,y,z]
 }});
 for(let i=start;i<G.length;i++){U[2*i]=P[3*i+2]>.016?.5+P[3*i]/.33:-1;U[2*i+1]=.5+(P[3*i+1]-1.595)/.33}
 const tips=(x,y)=>[I('head'),I('tips'),ss(1.624,1.484,y)];
 const short=style===1, bun=style===2||han;
 for(const s of [-1,1]){
 oval([s*.15,1.54,.072],[.033,.043,.031],'skin',HD);
 oval([s*.155,1.54,.095],[.015,.022,.009],'rose',HD)
 }
 oval([0,1.619,-.038],[.177,.177,.166],'hair',HD,1,0,0,24,14);
 // 뒷머리 갈래
 for(let i=-3;i<=3;i++){
 const a=i*.48,dx=Math.sin(a),dz=-Math.cos(a),r=short?.132:.144;
 const end=(short?1.526:bun?1.481:1.424)+.016*Math.cos(i*5);
 loft([[dx*r*.91,end,dz*r-.022,.012,.014],[dx*r*1.08,end+.039,dz*r-.024,.05,.049],[dx*r,end+.09,dz*r-.026,.071,.068],[dx*.123,1.661,dz*.128-.023,.061,.062],[dx*.078,1.743,dz*.078-.022,.056,.057],[dx*.02,1.786,dz*.02-.02,.029,.026]],10,2,'hair',tips,(t,a,y)=>[1,.68+.32*ss(1.46,1.65,y)+.21*Math.sin(i*7)+.2*Math.exp(-(((y-1.71)/.02)**2))])
 }
 if(bun)oval([0,1.636,-.202],[.115,.108,.102],'hair',tips,.9,0,0,16,9);
 for(const s of [-1,1]){
 loft([[s*(short?.146:.132),short?1.564:1.489,.088,.005,.006],[s*.162,1.582,.081,.038,.038],[s*.137,1.673,.079,.051,.067],[s*.098,1.743,.064,.05,.055],[s*.04,1.782,.02,.042,.031]],10,2,'hair',tips);
 loft([[s*.182,1.54,.081,.004,.005],[s*.143,1.617,.115,.032,.037],[s*.092,1.691,.125,.051,.054],[s*.05,1.759,.082,.046,.05],[.01,1.791,.022,.032,.026]],12,2,'hair',HD,(t,a,y)=>[1,1+.25*ss(1.66,1.72,y)])
 }
 loft([[-.041,1.605,.179,.003,.003],[.003,1.647,.17,.037,.028],[.021,1.706,.138,.042,.039],[.016,1.762,.087,.036,.044],[.005,1.793,.01,.021,.022]],12,2,'hair',HD);
 if(cap){const HD=one('cap');
 oval([0,1.704,-.018],[.211,.122,.213],puff?'pant':'white',HD,.86,0,0,20,10);
 oval([0,1.694,.162],[.178,.018,.133],puff?'pant':'white',HD,1,0,0,18,6);
 slab(0,1.742,.193,.023,.019,.009,'gold',HD)
 }else{
 loft([[0,1.773,0,.011,.01],[.004,1.822,0,.015,.014],[.034,1.844,0,.024,.013],[.08,1.846,0,.003,.003]],8,2,'hair',one('sprout'));
 // 앞머리 삼각형의 깊이를 따라 두 개의 금색 실핀을 구부린다.
 if(!short){
 const end=X.length
 function surface(x,y){
 let depth=.09
 for(let k=0;k<end;k+=3){
 const i=X[k]*3,j=X[k+1]*3,l=X[k+2]*3
 if(i<3*start||G[i/3]!=='hair')continue
 const u=P[j]-P[i],v=P[j+1]-P[i+1],w=P[l]-P[i],h=P[l+1]-P[i+1],det=u*h-v*w
 if(Math.abs(det)<1e-9)continue
 const b=((x-P[i])*h-(y-P[i+1])*w)/det,c=((y-P[i+1])*u-(x-P[i])*v)/det
 if(b>=0&&c>=0&&b+c<=1)depth=Math.max(depth,P[i+2]*(1-b-c)+P[j+2]*b+P[l+2]*c)
 }
 return depth
 }
 for(const j of [0,1]){
 const pts=[]
 for(let i=0;i<=5;i++){
 const x=.101+i*.010-j*.011,y=1.623+i*.004+j*.026
 pts.push([x,y,surface(x,y)+.004])
 }
 line(pts,.009,'gold',one('cap'),1,8)
 for(const t of [0,5])oval(pts[t],[.009,.009,.009],'gold',one('cap'),1,0,0,6,4)
 }
 }

 }
 for(let i=start;i<G.length;i++){
  P[i*3]*=1.13;P[i*3+1]=1.582+(P[i*3+1]-1.595)*1.045;P[i*3+2]*=1.08
 }
 const wheel=one('wheel');
 // 버스 외부 모델의 운전대
 for(let j=0;j<=24;j++)for(let i=0;i<6;i++){
 const a=j*PI/12,b=i*PI/3,r=.223+.016*Math.cos(b);
 const v=push(r*Math.cos(a),1.34+r*Math.sin(a),.42+.016*Math.sin(b),'dark',1,wheel);
 if(j){const t=i===5?v-5:v+1;X.push(v-6,v,t-6,t-6,v,t)}
 }
 slab(0,1.34,.42,.22,.021,.014,'dark',wheel);
 oval([0,1.34,.42],[.062,.062,.042],'rib',wheel);
 const cam=one('camera');
 slab(0,1.5,.34,.122,.072,.042,'dark',cam);
 slab(0,1.553,.34,.12,.016,.043,'white',cam);
 oval([0,1.5,.393],[.061,.061,.037],'#485274',cam);
 oval([0,1.5,.421],[.045,.045,.02],'#192037',cam);
 oval([-.25,.82,.01],[.058,.07,.051],'#cb7036',one('snack'));

 const g=new THREE.BufferGeometry(),fa=(a,n)=>new THREE.Float32BufferAttribute(a,n),nv=P.length/3,col=new THREE.Float32BufferAttribute(new Float32Array(nv*3),3);g.setAttribute('position',fa(P,3));g.setAttribute('uv',fa(U,2));g.setAttribute('color',col);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',fa(SW,4));g.setIndex(X);g.computeVertexNormals();

 const c={...F,skin:SK,face:SK,white:'#fff1d6',dark:'#392334',gold:'#ffb625',cuff:'#776d83',rose:'#ef8056',...F},tones={};
 for(let i=0;i<nv;i++){const a=tones[G[i]]??=new THREE.Color(c[G[i]]||G[i]);col.setXYZ(i,a.r*C[i*3],a.g*C[i*3],a.b*C[i*3])}
 return g
 }
 const g=build();
 const dress=k=>{fit=FITS[k]?k:0;const old=mesh.geometry;mesh.geometry=shm.geometry=build();old.dispose()};
 // 3×2 표정 원화. 투명 영역은 피부색을 그대로 통과시킨다.
 const fc=document.createElement('canvas');fc.width=1152;fc.height=768;
 const ctx=fc.getContext('2d'),ink='#381c22',lip='#9a3431';
 const spot=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fill()};
 const arc=(x,y,u,v,a,b,c,r)=>{ctx.lineCap='round';ctx.strokeStyle=c;ctx.lineWidth=r;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(u,v,a,b);ctx.stroke()};
 for(let j=0;j<6;j++){
 ctx.save();ctx.translate(j%3*384+192,(j>2?384:0)+192);
 for(const s of [-1,1]){
 ctx.save();ctx.scale(s,1);ctx.translate(65,29);
 const grad=ctx.createRadialGradient(24,48,2,24,48,42);grad.addColorStop(0,'rgba(252,78,66,.62)');grad.addColorStop(1,'rgba(253,82,50,0)');spot(24,48,45,45,grad);
 for(let i=0;i<3;i++)arc(13+i*9,43,11+i*9,47,10+i*9,50,'#e27658',2);
 const by=j===3?-41:j===4?-58:-51;
 arc(-21,by,0,by-14,21,by+1,ink,7);
 if(j===1||j===5)arc(-27,3,-2,27,27,2,ink,9);
 else if(j===2)arc(-26,5,-2,-31,27,4,ink,10);
 else{
 ctx.scale(1,j===3?.55:j===4?1.14:1);
 spot(0,0,30,33,'#fff3de');
 spot(-4,0,22,31,ink);spot(-4,11,18,16,'#99512a');spot(-4,-4,15,24,'#2b1621');
 spot(-4-s*8,-14,7,8,'#ffffff');spot(-5+s*10,13,3,3,'#ffdfa0');
 arc(-29,-5,-11,-54,28,-18,ink,8);arc(28,-18,30,-16,34,-21,ink,5)
 }
 ctx.restore()
 }
 spot(0,62,6,4,'#e98860');
 if(j===3||j===4)spot(0,86,11,14,lip);
 else if(j===2){spot(0,83,27,19,lip);spot(0,91,19,10,'#ff796b')}
 else if(j===5){arc(-18,78,-11,91,3,81,lip,5);arc(3,81,10,88,16,77,lip,5);arc(19,70,28,77,22,86,lip,4)}
 else arc(-20,84,0,99,20,84,lip,5);
 ctx.restore()
 }
 const ft=new THREE.CanvasTexture(fc);ft.colorSpace=THREE.SRGBColorSpace;

 /* 재질: 밖에서는 해, 안에서는 그 자리의 방 빛을 씀 */
 const E=Array.from({length:6},()=>new V(.6,.6,.6)),un={uE:{value:E},uIn:{value:0},uFa:{value:1},uFc:{value:ft},uBl:{value:0},uRi:{value:.25},uK:{value:1}},mt=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});mt.defines={DRY20:1};
 mt.defines={DRY20:1};
 mt.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vFu;varying vec3 vWn,vWq;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFu=uv;').replace('#include <project_vertex>','#include <project_vertex>\nvWn=mat3(modelMatrix)*objectNormal;vWq=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vFu;varying vec3 vWn,vWq;uniform vec3 uE[6];uniform float uIn,uFa,uBl,uRi,uK;uniform sampler2D uFc;').replace('#include <color_fragment>','#include <color_fragment>\nif(uFa<.99){vec2 q=floor(mod(gl_FragCoord.xy,4.));float d=fract(52.9829189*fract(dot(q+.5,vec2(.06711056,.00583715))));if(d>uFa)discard;}if(vFu.x>.01){vec4 f=texture2D(uFc,vec2((clamp(vFu.x,0.,1.)+mod(uBl,3.))/3.,(clamp(vFu.y,0.,1.)+1.-floor(uBl/3.))*.5));diffuseColor.rgb=mix(diffuseColor.rgb,f.rgb,f.a);}')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{vec3 n=normalize(vWn)*(gl_FrontFacing?1.:-1.),q=n*n,W=normalize(cameraPosition-vWq);vec3 e=q.x*(n.x>0.?uE[0]:uE[1])+q.y*(n.y>0.?uE[2]:uE[3])+q.z*(n.z>0.?uE[4]:uE[5]);
 reflectedLight.directDiffuse*=1.-uIn;reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse*uK,diffuseColor.rgb*e,uIn);if(vFu.x>.01){reflectedLight.directDiffuse*=.42;reflectedLight.indirectDiffuse*=1.32;reflectedLight.indirectDiffuse+=diffuseColor.rgb*.11;}float f=pow(1.-max(dot(n,W),0.),3.);vec3 L=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*e,uIn);reflectedLight.indirectDiffuse+=(L*1.6+vec3(.02))*f*uRi*(.5+.5*n.y);}`)};
 const mesh=new THREE.SkinnedMesh(g,mt),obj=new THREE.Group();mesh.add(BN.hip);mesh.bind(new THREE.Skeleton(BL));mesh.frustumCulled=false;mesh.receiveShadow=true;obj.add(mesh);
 /* 그림자: 해 방향으로 땅에 눕힌 몸 + 발밑 그늘 */
 const su={uS:{value:new V(0,1,0)},uGp:{value:new THREE.Vector4()},uG2:{value:0},uA:{value:0}},sm=new THREE.MeshBasicMaterial({color:'#0c1020',transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp});sm.onBeforeCompile=s=>{Object.assign(s.uniforms,su);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uS;uniform vec4 uGp;uniform float uG2;varying float vH;').replace('#include <project_vertex>','vec4 w=modelMatrix*vec4(transformed,1.);vec3 gn=vec3(-uGp.w,1.,-uG2);vec3 g0=uGp.xyz;float h=dot(w.xyz-g0,gn)/dot(uS,gn);vH=max(h,0.);w.xyz-=uS*h;w.y+=.035;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;gl_Position.z-=.0006*gl_Position.w;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uA;varying float vH;').replace('#include <color_fragment>','diffuseColor.a=uA*.45*(1.-smoothstep(.5,3.2,vH)*.45);if(diffuseColor.a<.01)discard;')};
 const shm=new THREE.SkinnedMesh(g,sm);shm.bind(mesh.skeleton,mesh.bindMatrix);shm.frustumCulled=false;shm.renderOrder=3;obj.add(shm);
 const bc=document.createElement('canvas');bc.width=bc.height=64;{const x=bc.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.9)');q.addColorStop(.5,'rgba(0,0,0,.42)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,64,64)}
 const bm=new THREE.Mesh(new THREE.PlaneGeometry(.82,.82).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bc),transparent:true,depthWrite:false,opacity:.42,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,fog:false}));bm.renderOrder=2;
 const grp=new THREE.Group();grp.add(obj,bm);
 /* ---- 움직임 ---- */
 const J=['hipY','hipP','hipR','hipT','sp','spT','ch','chT','chR','nk','hdP','hdT','aLx','aLz','fL','aRx','aRz','fR','tL','kL','oL','tR','kR','oR','tLz','tRz','aLy','aRy','tLy','tRy'],pool=[],Z=()=>{const p=pool[slot++]??={};for(const j of J)p[j]=0;p.fit=p.hdR=p.fRz=0;return p},W={air:0,fly:0,sit:0,seat:0,crawl:0,wave:0,dance:0,lie:0,drive:0,bike:0,sneak:0};let slot=0,ph=0,sp=0,tm=0,bl=0,nb=2,lean=0,hT=0,hP=0,idl=0,land=0,step=0;
 const TAU=2*PI;
 let stride=1.25,slope=0,acc=0,photo=0,chew=0;
 const loc=(v,r)=>{
 const p=Z(),w=ss(.01,.62,v),i=1-w,S=Math.cos(ph-.15),b=Math.sin(tm*1.9),idle=Math.sin(tm*.84);
 const duty=Math.min(.554,.795/stride),reach=duty*stride*.5;
 const bob=.5-.5*Math.cos(ph*2-duty*TAU);
 p.hipY=-.007-w*(.006+.018*r+.077*bob+.012*Math.min(1,reach/.36));
 p.hipY-=.18*W.sneak+Math.abs(slope)*.175*w;
 p.hipT=-.072*S*w;p.hipR=.024*Math.sin(ph)*w+.025*idle*i;p.chR=-p.hipR*1.38;
 p.chT=.23*S*w+.079*i*Math.sin(.66*tm);p.sp=w*(.065+.24*r)+acc*.08;
 p.ch=.025+.013*b+.031*w;p.nk=-.55*p.sp-.022*w;
 p.hdT=i*.44*Math.sin(tm*.67)*ss(-.15,.53,Math.sin(tm*.34+1))-.07*w*S;
 p.hdP=.016*Math.sin(ph*2)*w+.017*b*i;
 for(let j=0;j<2;j++){
 const n=j?'R':'L',s=j?-1:1,u=(ph/TAU+.5*j)%1,t=cl((u-duty)/(1-duty),0,1),lift=Math.sin(PI*t);
 // 지지 구간은 실제 이동량만큼 뒤로. 회수 구간은 발끝이 먼저 떨어진다.
 const z=(u<=duty?reach-stride*u:-reach*Math.cos(t*PI)-.038*Math.sin(t*TAU))*w;
 const roll=w*(.42*ss(.58,1,u/duty)*(1-ss(.1,.55,t))-.15*(1-ss(0,.32,u/duty)+ss(.67,.95,t))+.69*r*lift*(1-t));
 const y=w*lift*(.095+.24*r+.35*Math.abs(slope))*(1.15-.43*t)+slope*z+Math.abs(roll)*(roll>0?.128:.078);
 const f=z+s*.082*p.hipT-.012+.064*roll,h=.785+p.hipY+s*.082*p.hipR-y;
 const a=Math.acos(cl(Math.hypot(h,f)/.786,0,.99999));
 p['t'+n]=-Math.atan2(f,h)-a+.013;p['k'+n]=2*a-.06;p['o'+n]=roll-p['t'+n]-p['k'+n]-Math.atan(slope)*(1-lift);
 p['t'+n+'z']=s*.016-p.hipR-(z*p.hipT+.014*Math.sin(ph)*w+.014*idle*i)/.77;
 p['a'+n+'x']=s*Math.cos(ph-.24)*(.43+.34*r)*w+.055+.23*r+.019*b;
 p['a'+n+'z']=s*(.045+.052*w+.026*b);
 p['a'+n+'y']=-s*r*.31;
 p['f'+n]=-.2-w*(.16+r*.96-.18*s*Math.sin(ph));
 }
 return p
 };

 const L1=.395,L2=.39,FT=.087;const hipFit=p=>{const d=s=>{const a=-p['t'+s],k=a-p['k'+s],f=-(p['o'+s]-k);return L1*Math.cos(a)+L2*Math.cos(k)+FT*Math.cos(f)+(f<0?.1*Math.sin(-f):.07*Math.sin(f))};return Math.max(d('L'),d('R'))+.03-.9};
 const POSE={
  air:q=>{const u=cl((q.vy||0)/4.7,-1,1),p=Z(),f=ss(.2,-1,u);p.tL=-mix(.95,.35,f);p.kL=mix(1.35,.5,f);p.oL=.35;p.tR=-mix(.1,.25,f);p.kR=mix(.75,.35,f);p.oR=.45;p.aLx=-mix(1.1,.25,f);p.aRx=mix(.6,-.3,f);p.aLz=mix(.35,.95,f);p.aRz=-mix(.45,.95,f);p.fL=-.7;p.fR=-.7;p.sp=.1;p.ch=.05;p.nk=-.1;p.hipY=0;return p},
  fly:q=>{const p=Z(),v=ss(1,16,q.v),b=Math.sin(tm*2.2);p.hipP=mix(.08,1.32,v);p.hipY=mix(.03*b,-.0,v);p.nk=-mix(0,.45,v);p.hdP=-mix(0,.55,v);p.tL=mix(-.35,.05,v)+.05*b;p.kL=mix(.7,.12,v);p.tR=mix(-.05,.02,v)-.05*b;p.kR=mix(.35,.22,v);p.oL=p.oR=mix(.4,.75,v);p.aLx=mix(-.15,-2.9,v);p.aRx=mix(-.15,.35,v);p.aLz=mix(.65,.12,v);p.aRz=-mix(.65,.25,v);p.fL=-mix(.45,.1,v);p.fR=-mix(.45,.15,v);return p},
  sit:q=>{const p=Z();p.hipY=-.785;p.hipP=-.1;p.sp=.12;p.ch=.1;p.tL=-1.96;p.tR=-2.18;p.kL=.91;p.kR=1.31;p.tLz=.14;p.tRz=-.14;p.oL=p.oR=.83;p.aLx=-.55;p.aRx=-.55;p.fL=-.75;p.fR=-.75;p.aLz=-.05;p.aRz=.05;p.hdT=.25*Math.sin(tm*.4);p.nk=-.05+.012*Math.sin(tm*1.9);return p},
  seat:q=>{const p=Z();p.hipY=(q.seatH??.45)-.9+.085;p.hipP=-.06;p.sp=.05;p.ch=.05+.012*Math.sin(tm*1.9);p.tL=p.tR=-1.5;const k=cl(1.5-Math.max(0,.47-(q.seatH??.45))*1.2,1,1.6);p.kL=k-.05;p.kR=k+.08;p.oL=p.oR=0;p.tLz=.09;p.tRz=-.09;p.aLx=p.aRx=-.19;p.fL=p.fR=-.92;p.aLz=-.17;p.aRz=.17;p.hdT=.3*Math.sin(tm*.37);return p},
  sneak:q=>{const p=loc(q.v,0);p.kL+=1.12;p.kR+=1.12;p.tL-=.92;p.tR-=.92;p.oL-=.20;p.oR-=.20;p.hipP+=.34;p.sp+=.24;p.ch+=.14;p.nk-=.48;p.aLx=p.aLx*.5-.42;p.aRx=p.aRx*.5-.42;p.fL-=.75;p.fR-=.75;p.aLz+=.10;p.aRz-=.10;p.fit=1;return p},
  crawl:q=>{const p=Z(),s=Math.sin(ph*1.6),w=ss(.05,.6,q.v);p.hipY=-.42;p.hipP=1.38;p.sp=.05;p.nk=-.5;p.hdP=-.55;p.tL=-1.4-s*.28*w;p.tR=-1.4+s*.28*w;p.kL=1.5;p.kR=1.5;p.oL=p.oR=1.1;p.aLx=-1.42+s*.3*w;p.aRx=-1.42-s*.3*w;p.fL=p.fR=-.12;return p},
  lie:q=>{const p=Z();p.hipY=-.78;p.hipP=-1.5;p.tL=p.tR=.06;p.kL=.06;p.kR=.1;p.tLz=.07;p.tRz=-.07;p.oL=p.oR=.3;p.aLx=.05;p.aRx=-.5;p.aLz=.28;p.aRz=-.2;p.fL=-.3;p.fR=-1.7;p.nk=.18;p.ch=.012*Math.sin(tm*1.5);return p},
  drive:q=>{const p=Z(),s=q.steer||0;p.hipY=(q.seatH??.45)-.9+.085;p.hipP=-.17;p.sp=.04;p.ch=.06;p.nk=.12;p.tL=-1.56;p.tR=-1.51;p.kL=.83;p.kR=.64+.12*(q.gas||0);p.oL=p.oR=.15;p.tLz=.1;p.tRz=-.06;p.aLx=-.98+s*.08;p.aRx=-.98-s*.08;p.fL=p.fR=-.62;p.aLz=-.06+s*.03;p.aRz=.06+s*.03;p.hdT=s*.35;p.hdR=0;return p},
  bike:q=>{const p=Z(),s=q.steer||0,st=1-ss(.3,2,q.v);p.hipY=(q.seatH??.45)-.9+.085;p.hipP=.115;p.sp=.275;p.ch=.13;p.nk=-.29;p.tL=mix(-1.22,-.62,st);p.kL=mix(1.18,.42,st);p.tR=-1.37;p.kR=1.18;p.oL=mix(0,.15,st);p.oR=0;p.tLz=mix(.16,.42,st);p.tRz=-.16;p.aLx=-.86+s*.12;p.aRx=-.86-s*.12;p.fL=p.fR=-.62;p.aLz=.1;p.aRz=-.1;p.hdT=s*.4;return p},
  wave:q=>{const p=loc(0,0);p.aRx=-.25;p.aRz=-2.45+.12*Math.sin(tm*9);p.fR=-.35;p.aRy=.9;p.fRz=.45*Math.sin(tm*9);p.chR+=.05;p.hdT=.06*Math.sin(tm*3);p.hdR=.09;return p},
  dance:q=>{const p=Z(),b=tm*7.4,s=Math.sin(b),c=Math.cos(b),h=Math.abs(Math.sin(b));p.kL=.34+.3*Math.max(0,s);p.kR=.34+.3*Math.max(0,-s);p.tL=-.2-.16*Math.max(0,s);p.tR=-.2-.16*Math.max(0,-s);p.oL=p.kL+p.tL>0?-(p.kL+p.tL):0;p.oR=-(p.kR+p.tR);p.tLz=.08+.06*s;p.tRz=-.08+.06*s;p.hipR=.12*s;p.hipT=.3*Math.sin(b/2);p.chR=-.16*s;p.chT=-.35*Math.sin(b/2);const u=.5+.5*Math.sin(b/2);p.aLx=-mix(.6,2.5,u);p.aRx=-mix(2.5,.6,u);p.aLz=.35;p.aRz=-.35;p.fL=-1.15-.3*c;p.fR=-1.15+.3*c;p.hdR=.13*s;p.nk=.05*h;p.fit=1;return p}};
 const set=(n,x,y,z)=>BN[n].rotation.set(x,y,z,'XYZ');
 // 어깨 좌표에서 목표점까지 두 마디를 푼다. 굽힘면은 겨드랑이 바깥쪽으로 둔다.
 const aim=new V(),pole=new V(),elbow=new V(),rest=new V(),rot=new THREE.Quaternion();
 function reach(s,x,y,z,k,world){
 const arm=s>0?BN.armL:BN.armR,fore=s>0?BN.foreL:BN.foreR,hand=s>0?BN.handL:BN.handR;
 aim.set(x,y,z);
 if(world){
 aim.sub(BN.hip.position).applyQuaternion(rot.copy(BN.hip.quaternion).invert())
 .sub(BN.spine.position).applyQuaternion(rot.copy(BN.spine.quaternion).invert())
 .sub(BN.chest.position).applyQuaternion(rot.copy(BN.chest.quaternion).invert())
 }else aim.sub(BN.chest.userData.origin);
 aim.sub(arm.position);
 const d=aim.length()||.01,l=fore.position.length();
 rest.copy(hand.position);rest.y-=.055;const r=rest.length();
 const along=cl((l*l+d*d-r*r)/(2*d),-l,l);
 pole.set(.42*s,-1,-.18).addScaledVector(aim,-pole.dot(aim)/(d*d)).normalize();
 elbow.copy(aim).multiplyScalar(along/d).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-along*along)));
 arm.quaternion.slerp(rot.setFromUnitVectors(rest.copy(fore.position).normalize(),pole.copy(elbow).normalize()),k);
 aim.sub(elbow).normalize().applyQuaternion(rot.copy(arm.quaternion).invert());
 rest.copy(hand.position);rest.y-=.055;
 fore.quaternion.slerp(rot.setFromUnitVectors(rest.normalize(),aim),k);
 }
 BN.chest.userData.origin=new V(0,1.18,-.012);
 // pose12가 update 이후에 지정한 우산 자세만 최종 행렬 갱신 전에 맞춘다.
 const worldUpdate=mesh.updateMatrixWorld,handle=new V()
 mesh.updateMatrixWorld=function(force){
 const rain=obj.children[2]
 if(rain?.visible&&Math.abs(BN.armR.rotation.x+2.95)<.002&&Math.abs(BN.foreR.rotation.x+.12)<.002){
 const y=BN.hip.position.y+.57
 reach(-1,-.31,y,.277,1,true)
 handle.set(0,-.48,0).applyQuaternion(rain.quaternion)
 rain.position.set(-.31,y,.277).sub(handle)
 }
 worldUpdate.call(this,force)
 }
 // 걸상 / 바닥에 앉을 때의 단면 중심과 반경. 뒤판은 방석에 닿고 앞판은 무릎을 덮는다.
 const lap=[
 [.53,.389,.205,.35, .852,.61,.16,.39],
 [.537,.39,.207,.356, .86,.612,.17,.39],
 [.554,.39,.207,.36, .869,.609,.178,.396],
 [.607,.384,.205,.366, .892,.602,.19,.405],
 [.679,.382,.20,.367, .914,.562,.224,.413],
 [.776,.375,.199,.369, .942,.485,.297,.415],
 [.817,.21,.36,.36, .975,.31,.462,.41],
 [.89,.19,.369,.352, 1.022,.295,.454,.396],
 [.959,.177,.366,.329, 1.094,.264,.451,.357],
 [1.006,.103,.278,.273, 1.136,.14,.308,.285],
 [1.115,0,.149,.196, 1.115,0,.149,.196]]
 const update=(dt,q)=>{
 slot=0;tm+=dt;
 const speed=q.v||0,old=ph,d=q.distance??speed*dt;
 sp+=(speed-sp)*(1-Math.exp(-dt*17));
 const run=ss(4.5,6.8,sp),turn=q.turn||0;
 acc+=(cl((speed-sp)*.7,-1,1)-acc)*(1-Math.exp(-dt*10));
 slope+=(cl(q.slope??0,-.48,.48)-slope)*(1-Math.exp(-dt*13));
 stride=mix(1.03,2.2,ss(.1,4.5,sp))+1.84*ss(4.5,9.4,sp);
 if(!q.fly&&!q.air&&q.mode!=='drive'&&q.mode!=='bike')ph+=TAU*d/stride;
 const st=!q.air&&!q.fly&&(!q.mode||q.mode==='sneak')&&d>0&&Math.floor(ph/PI)!==Math.floor(old/PI);
 ph%=TAU;
 for(const k in W){
 const t=k==='air'?+(!!q.air&&!q.fly):k==='fly'?+!!q.fly:+(q.mode===k);
 W[k]+=(t-W[k])*(1-Math.exp(-dt*(k==='air'?16:9)));if(Math.abs(t-W[k])<.003)W[k]=t
 }
 const p=loc(sp,run);let any=0;
 for(const k in W)if(W[k]>0){
 const a=POSE[k](q);
 if(k==='sneak'){
 a.hipY=p.hipY;a.tL=p.tL-.25;a.tR=p.tR-.25;a.kL=p.kL;a.kR=p.kR;a.oL=p.oL-.09;a.oR=p.oR-.09;a.hdP=.2;
 }else if(a.fit)a.hipY=hipFit(a);
 for(const j in a)p[j]=mix(p[j]||0,a[j],W[k]);any=Math.max(any,W[k])
 }
 if(q.land)land=Math.min(1,q.land);
 land*=Math.exp(-dt*8);
 if(land>.01){const l=land*.7*(1-any);p.tL-=l*.8;p.tR-=l*.8;p.kL+=l*1.5;p.kR+=l*1.5;p.oL-=l*.7;p.oR-=l*.7;p.sp+=l*.3;p.hipY-=l*.13}
 const still=1-Math.max(W.fly,W.lie,W.crawl,W.dance,W.drive,W.bike);
 lean+=(cl(turn*sp*.009,-.19,.19)*still-lean)*(1-Math.exp(-dt*8));
 hT+=(cl(q.lookY||0,-1.1,1.1)*still-hT)*(1-Math.exp(-dt*6));
 hP+=(cl(q.lookP||0,-.5,.5)*still-hP)*(1-Math.exp(-dt*6));
 const u=grp.userData;
 u.photo=Math.max(0,(u.photo||0)-dt);
 photo+=((u.photo||q.mode==='photo'?still:0)-photo)*(1-Math.exp(-dt*12));
 chew=(u.eat||0)*still;
 if(chew){p.aRx=mix(p.aRx,-.85,chew);p.aRz=mix(p.aRz,.32,chew);p.fR=mix(p.fR,-2.04+.08*Math.sin(tm*7),chew);p.nk+=.17*chew}
 if(photo){
 p.aLx=mix(p.aLx,-.82,photo);p.aRx=mix(p.aRx,-.82,photo);p.aLz=mix(p.aLz,-.225,photo);p.aRz=mix(p.aRz,.225,photo);
 p.fL=mix(p.fL,-1.86,photo);p.fR=mix(p.fR,-1.86,photo);p.hdT*=1-photo
 }
 BN.hip.position.y=.9+p.hipY;
 BN.hip.position.x=(.014*Math.sin(tm*.84)*(1-ss(.05,.62,sp))+.014*Math.sin(ph)*ss(.2,1,sp))*(1-any);
 set('hip',p.hipP,p.hipT,p.hipR);set('spine',p.sp,p.spT+hT*.08,-lean);set('chest',p.ch,p.chT+hT*.14,p.chR);
 set('neck',p.nk-hP*.3,hT*.28,0);set('head',p.hdP-hP*.6-p.sp*.5,p.hdT+hT*.5,(p.hdR||0)+lean*.45);
 set('armL',p.aLx,p.aLy,p.aLz);set('armR',p.aRx,p.aRy,p.aRz);set('foreL',p.fL,0,0);set('foreR',p.fR,0,p.fRz||0);set('handL',0,0,0);set('handR',0,0,(p.fRz||0)*.5);
 for(const s of ['L','R']){
 set('thigh'+s,p['t'+s],p['t'+s+'y'],p['t'+s+'z']);set('shin'+s,p['k'+s],0,0);
 const a=p['o'+s];set('foot'+s,a,0,-p['t'+s+'z']*.7);
 set('toe'+s,-cl(p['t'+s]+p['k'+s]+a+p.hipP,0,.7)*(1-W.fly)*(1-W.air),0,0)
 }
 if(fit===4&&(W.seat||W.sit)){
 const height=BN.hip.position.y+.156+.106*W.sit
 reach(1,.168,height,.315,W.seat+W.sit,true)
 reach(-1,-.168,height,.315,W.seat+W.sit,true)
 }
 if(chew>.001)reach(-1,-.046,1.423+.027*Math.sin(tm*7),.247,chew,false);
 if(photo>.001)for(const s of [1,-1])reach(s,s*.119,1.477,.334,photo,false);
 if(W.bike>.001)for(const s of [1,-1])reach(s,s*.275,1.035,.613,W.bike,true);
 if(W.drive>.001){
 const a=cl(q.steer||0,-1,1)*.43;
 for(const s of [1,-1]){
 const h=.042-.183*s*Math.sin(a);
 reach(s,s*.205*Math.cos(a),(q.wheelY??((q.seatH??.25)+.426))+h,(q.wheelZ??.41)+.44*h,W.drive,true)
 }}
 BN.wheel.scale.setScalar(q.bus?W.drive:.00001);
 BN.wheel.position.set(0,.348,.477);BN.wheel.rotation.set(1.16,0,-.44*(q.steer||0));
 const bounce=Math.sin(2*ph-.81)*ss(.1,2,sp)*still;
 set('tips',bounce*.088+.026*Math.sin(3*tm)-land*.21,-lean*.45,.05*Math.sin(ph));
 BN.sprout.scale.setScalar(1-.998*W.bike);set('sprout',-.35*run+.24*bounce,0,.25*Math.sin(tm*3)+lean);
 set('bag',.044+.055*bounce,lean*.22,.032*Math.sin(ph));
 set('bird',-.14+.27*bounce,0,-.23+.28*Math.sin(ph-.2));

 const seated=Math.max(W.sit,W.seat,W.bike,W.drive,W.crawl);
 const avg=(p.tL+p.tR)*.5,spread=Math.abs(p.tL-p.tR);
 set('hem',.03*bounce+Math.max(-1.03,avg*(fit===3||fit===5?.75:.35)),.026*Math.sin(ph),0);
 BN.hem.scale.z=1+(fit===3||fit===5?.64:.18)*Math.min(1,spread)+seated*.19;
 if(fit===4){
 // 양쪽 무릎과 발목의 사이를 따라가는 13개 단면
 for(const r of rings){
 const y=r.userData.y,d=Math.max(0,.87-y),th=Math.min(.395,d),sh=Math.max(0,d-.395);
 const zl=-Math.sin(p.tL)*th-Math.sin(p.tL+p.kL)*sh;
 const zr=-Math.sin(p.tR)*th-Math.sin(p.tR+p.kR)*sh;
 const yl=.87-Math.cos(p.tL)*th-Math.cos(p.tL+p.kL)*sh;
 const yr=.87-Math.cos(p.tR)*th-Math.cos(p.tR+p.kR)*sh;
 const k=ss(.98,.67,y),pitch=avg+ss(.62,.32,y)*(p.kL+p.kR)*.5;
 const yaw=.05*Math.sin(ph)*k;
 r.rotation.set(pitch*k*(.17+.75*seated),yaw,0);
 r.scale.set(1-.24*seated*k,1,1+k*(.85*Math.abs(zl-zr)-.34*seated));
 const q=y-.9;
 r.position.set(0,mix(y,(yl+yr)*.5,k*(.56+.44*seated))-.9-q*Math.cos(r.rotation.x),
 k*((zl+zr)*.5-.024*bounce)-q*Math.sin(r.rotation.x));
 // 앉으면 무릎 위에 여유를 두고 아래쪽만 걸상 앞쪽에 모은다.
 const sit=Math.max(W.seat,W.sit)
 if(sit>.001){
 const index=r.userData.j,profile=lap[Math.min(index,10)],floor=W.sit
 const cy=mix(profile[0],profile[4],floor),cz=mix(profile[1],profile[5],floor)
 const rz=mix(profile[2],profile[6],floor),rx=mix(profile[3],profile[7],floor)
 const w=index<10?sit:0
 r.rotation.x*=1-w
 r.position.y=mix(r.position.y,cy-y,w)
 r.position.z=mix(r.position.z,cz,w)
 r.scale.x=mix(r.scale.x,rx/(.254+.128*ss(.88,.2,y)-.06*ss(.88,1.12,y)),w)
 r.scale.z=mix(r.scale.z,rz/(.21+.084*ss(.88,.2,y)-.06*ss(.88,1.12,y)),w)
 }
 }
 }
 BN.bag.scale.setScalar(1-.999*Math.max(W.drive,W.lie,W.seat,W.bike));
 BN.strap.scale.setScalar(BN.bag.scale.x);
 BN.cap.scale.setScalar(1-.999*W.bike);
 BN.head.scale.setScalar(hls?.001:1-.064*W.drive);
 BN.camera.scale.setScalar(Math.max(.0001,photo));BN.camera.position.z=.352-(1-photo)*.23;
 BN.snack.scale.setScalar(Math.max(.0001,chew));
 if((nb-=dt)<0){bl=.12;nb=1.8+(Math.sin(tm*7.7)+1)*1.7}
 bl-=dt;un.uBl.value=u.expression??(chew>.4?5:W.lie>.7||bl>0?1:W.dance+W.wave>.5?2:W.air>.5?4:sp<.1&&tm%22>20?3:0);
 return st
 };

 /* 스쿠터 탈 때 쓰는 안전모 */const hm=new THREE.Mesh(new THREE.SphereGeometry(.238,20,10,0,6.284,0,1.62).scale(1,1.02,1.08).translate(0,.12,.0),new THREE.MeshLambertMaterial({color:'#ee7a2e',side:THREE.DoubleSide}));const vz=new THREE.Mesh(new THREE.SphereGeometry(.242,18,5,.55,2.04,1.22,.5).scale(1,1.02,1.12).translate(0,.12,.0),new THREE.MeshLambertMaterial({color:'#20262c',transparent:true,opacity:.55,side:THREE.DoubleSide}));hm.add(vz);hm.rotation.x=-.12;hm.visible=false;BN.head.add(hm);
 let hls=0;const headless=v=>{if(hls===!!v)return;hls=!!v;BN.head.scale.setScalar(hls?.001:1);BN.neck.scale.setScalar(hls?.001:1)};return{headless,BN,helmet:hm,obj:grp,body:obj,mesh,blob:bm,sh:shm,un,su,update,dress,W,style(k){style=k%3;dress(fit)},get tris(){return mesh.geometry.index.count/3}}}
// 차창 아래 차체 윗판의 실내 부분만 걷어낸다. aA는 바퀴집이 있는 차체 표면의 좌표다.
/* 차 안이 비어 보이게 차체 윗면을 실내 네모만큼 도려냄. 삼각형을 경계에서 똑바로 잘라 톱니가 생기지 않음 */
export function cabin(car){
 const cab=car.T.cab,g=car.b.children[0]?.geometry
 if(!cab||!g?.attributes.aA||g.userData.interior)return
 const A=Object.entries(g.attributes).map(([k,a])=>({k,n:a.itemSize,norm:a.normalized,T:a.array.constructor,v:Array.from(a.array)})),P=A.find(a=>a.k==='position'),aA=g.attributes.aA,src=g.index.array,idx=[]
 const X=cab.w0-.075,Z0=cab.b[1]+.11,Z1=cab.b[0]-.12,cuts=[[0,X,1],[0,-X,-1],[2,Z1,1],[2,Z0,-1]]
 const at=(v,c)=>(P.v[v*3+c[0]]-c[1])*c[2],memo=new Map()
 const mid=(a,b,c,ci)=>{if(a>b)[a,b]=[b,a];const key=a+','+b+','+ci;let m=memo.get(key);if(m!=null)return m;const da=at(a,c),t=da/(da-at(b,c));m=P.v.length/3;for(const q of A)for(let i=0;i<q.n;i++)q.v.push(q.v[a*q.n+i]*(1-t)+q.v[b*q.n+i]*t);memo.set(key,m);return m}
 const fan=l=>{for(let i=2;i<l.length;i++)idx.push(l[0],l[i-1],l[i])}
 for(let i=0;i<src.length;i+=3){
 let poly=[src[i],src[i+1],src[i+2]]
 if(aA.getX(poly[0])>=8||cuts.some(c=>poly.every(v=>at(v,c)>=0))){idx.push(...poly);continue}
 cuts.forEach((c,ci)=>{
 if(poly.length<3)return
 const out=[],inn=[]
 poly.forEach((v,k)=>{const w=poly[(k+1)%poly.length],a=at(v,c),b=at(w,c);if(a>=0)out.push(v);if(a<=0)inn.push(v);if(a>0&&b<0||a<0&&b>0){const m=mid(v,w,c,ci);out.push(m);inn.push(m)}})
 if(out.length>2)fan(out)
 poly=inn
 })
 }
 for(const a of A)g.setAttribute(a.k,new g.attributes[a.k].constructor(new a.T(a.v),a.n,a.norm))
 g.setIndex(idx);g.userData.interior=1
}
