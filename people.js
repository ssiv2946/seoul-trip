// 한 벌의 공통 인덱스. 정점의 위치·법선·색은 차림별로 세 줄씩 보관한다.
// 정점 번호가 같은 지점은 모든 차림에서 같은 신체 부위다.
const looks=[
 // 옷, 바지, 머리, 배색, 신발, 키, 품, 머리 모양, 소품
 'e46939 313450 442831 f1bd50 95403b 1 1 bob pack',
 '2a344e 303046 2a1f2a f5e8cc 33232a 1.04 .94 part cup',
 '718452 634643 bbbbba f5c75d 4c3341 .93 1.12 cap stick',
 'f3be41 325267 38202a 4394a1 ec6537 .71 .97 cap pack',
 '276e6c 304960 39202b f9d69a 4d2630 1.06 1.07 crop pack',
 'bbc5da 563950 63372e 923541 512937 .96 .89 pony phone',
 'c14741 493b57 a49594 ecc888 5a3646 .91 1.13 curl bag',
 '338a85 e97869 3c2432 ffe2c4 9c2541 .96 .92 bun none',
 '85517c 333452 492b31 f5cb67 f7ead6 .99 1 bob bag',
 '364d76 353750 281c28 d24e33 f5e9d5 .92 .91 crop pack',
 'f0ddbd 604637 714336 85472b 733d28 1.02 1.02 bun cup',
 'b87b49 404056 513430 7b2434 472c2a 1.04 1.01 part umbrella',
 '39639c b3a289 372732 d74a29 30314b 1 1.14 cap pack',
 'f48a84 4b3b5c 623734 f4dfb1 f4ce69 .75 .93 pony bag',
 'f5e0bb 383348 332127 883c31 472c2b .96 1.09 cap apron',
 '9c3340 2b4846 2c1e2c ffdf9d 532738 .98 .98 bun none',
 '273958 353751 28202c b64137 422a35 .938 .94 bob pack',
 '576178 262e48 37262c 7a2838 3f3035 .97 .95 part pack',
 'd69239 445646 34242b 325954 70402d 1.03 1.04 cap pack',
 '95a9b9 483c50 543034 e5af56 743b32 1 1 bun pram',
 '7a4861 4c405c c5b5a6 f4c175 512e39 .905 1.1 curl bag'
].map(r=>r.split(' '))
const size=i=>+looks[i][5]
const TAU=Math.PI*2
function faces(T){
 const c=document.createElement('canvas');c.width=c.height=768
 const a=c.getContext('2d')
 a.lineCap='round'
 for(let i=0;i<16;i++){
 a.save();a.translate((i%4+.5)*192,((i>>2)+.5)*192)
 const ink='#32202b',old=i===6||i===2,child=size(i)<.8
 const spot=(x,y,r,h,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,r,h,0,0,TAU);a.fill()}
 const line=(x,y,h,z,l,m,c,b)=>{a.strokeStyle=c;a.lineWidth=b;a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(h,z,l,m);a.stroke()}
 for(const s of [-1,1]){
 a.save();a.scale(s,1);a.translate(33,11)
 spot(10,20,15,7,'rgba(243,92,71,.43)')
 if(old||i===13)line(-11,1,1,-9,11,0,ink,4)
 else{
 const r=child?12:9
 spot(0,0,r+3,r+1,'#ffedd7');spot(-1,0,r-1,r+1,ink);spot(-2-s*3,-4,2.9,3.2,'#fffce6')
 line(-r,-4,0,-r-10,r+3,-4,ink,3.6)
 }
 line(-11,-20,1,-26,11,-21+i%4,'#'+looks[i][2],i%3===1?5:3)
 if([1,2,8,12].includes(i)){a.beginPath();a.ellipse(0,0,19,16,0,0,TAU);a.strokeStyle=ink;a.lineWidth=2.7;a.stroke();a.beginPath();a.moveTo(-19,0);a.lineTo(-35,0);a.stroke()}
 a.restore()
 }
 if(i===2||i===11)spot(0,34,17,4,'#'+looks[i][2])
 spot(0,26,3,2,'#de7e58');line(-10,38,0,43+i%4,10,37,'#863b37',2.8)
 a.restore()
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function wardrobe(T,far){
 const width=far?256:2816,data=new Float32Array(width*looks.length*12),cache={}
 let base
 for(let id=0;id<looks.length;id++){
 const [j,p,h,a,shoe,,,cut,prop]=looks[id],skin=['ffc493','efae7e','efb991','ffd2a3'][id%4],cream='fff0d9',ink='332635'
 const old=id===2||id===6||id===20,han=id===7||id===15,puff=id===6||id===12,coat=id===8||id===11||id===1,suit=id===1||id===9||id===16||id===17,hood=id===0||id===3||id===13,b=+looks[id][6]
 const child=size(id)<.8,head=child?1.27:old?1.1:1.05,cy=child?1.62:1.572
 const P=[],X=[],ptr=id*width*12
 // 가로 단면 [높이, 너비 반경, 깊이 반경, 중심 앞으로, 중심 옆으로, 색]
 function loft(part,n,c,rows,e=1){
 const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),e)
 for(let l=0;l<rows.length;l++){
 const [y,w,d,z=0,x=0,t=c]=rows[l],rgb=cache[t]??=new T.Color('#'+t),start=P.length/3
 for(let k=0;k<n;k++){
 const r=k*TAU/n,px=x+w*pow(Math.cos(r)),pz=z+d*pow(Math.sin(r)),i=P.length/3,o=ptr+i*4
 P.push(px,y,pz)
 data[o]=px;data[o+1]=y;data[o+2]=pz;data[o+3]=part
 data[o+width*4+3]=part===5?.5+px/.30/head:-1
 data[o+width*8]=rgb.r;data[o+width*8+1]=rgb.g;data[o+width*8+2]=rgb.b;data[o+width*8+3]=.5+(y-cy)/.326/head
 if(l&&!id){const m=start+(k+1)%n;X.push(i-n,i,m-n,m-n,i,m)}
 }
 }
 }
 function oval(part,n,m,c,x,y,z,w,r,d,tilt=0,e=1){
 const rows=[]
 for(let k=0;k<=m;k++){const q=Math.PI*(k/m-.5),v=Math.sin(q),u=Math.pow(Math.max(0,Math.cos(q)),e);rows.push([y+r*v,w*u,d*u,z,x+tilt*v])}
 loft(part,n,c,rows,e)
 }
 const Y=t=>cy+t*head
 const face=far?[-.143,-.095,.035,.14,.15]:[-.148,-.135,-.105,-.069,-.012,.05,.095,.137,.15]
 loft(5,far?6:14,skin,face.map(y=>{const r=head*Math.sqrt(1-(y/.15)**2);return [Y(y),r*.14,r*.137,.014]}),.91)
 const bob=cut==='bob'||cut==='curl',low=bob?-.172:-.083
 loft(6,far?6:14,h,(far?[[low,.086,-.072],[0,.15,-.047],[.123,.126,-.028],[.18,.066,0],[.19,0,0]]:[[low,0,-.074],[low+.012,.12,-.076],[.014,.161,-.044],[.094,.151,-.014],[.15,.115,-.014],[.184,.058,-.014],[.193,0,0]]).map(([u,r,z])=>[Y(u),r*head,(u<0?r*.66:r)*head,z*head]),bob?.83:1)
 const bottom=han?1.132:coat?.682:.816,d=puff?.165:.143
 if(far)loft(0,6,j,[[han?.17:bottom,0,0],[han?.18:bottom+.02,han?.312:.204*b,han?.23:d,0,0,han?p:j],[1.11,.18*b,d],[1.32,.21*b,.14],[1.42,.089,.08],[1.48,0,0]])
 else{
 loft(0,14,j,[[bottom+.103,0,0,0,0,p],[bottom+.086,.18*b,d-.012,0,0,p],[bottom+.012,.193*b,d-.006,0,0,p],[bottom,.205*b,d+.011],[bottom+.015,.21*b,d+.017],[bottom+.058,.202*b,d+.009],[bottom+(1.3-bottom)*.4,.18*b,d-.006],[bottom+(1.3-bottom)*.46,(puff?.21:.18)*b,d],[bottom+(1.3-bottom)*.62,(puff?.194:.18)*b,d-.006],[1.229,(puff?.219:.188)*b,d],[1.29,.197*b,.14],[1.333,.174*b,.129],[1.367,.128*b,.102],[1.395,.078,.08],[1.407,.066,.071,0,0,skin],[1.51,.058,.06,0,0,skin]],.82)
 const cap=cut==='cap'
 oval(6,12,5,cap?a:h,0,Y(.112),-.011,.179*head,.107*head,.18*head,0,cap?.73:1)
 oval(6,10,4,cap?a:h,0,cap?Y(.062):cut==='bun'?Y(.163):Y(-.071),cap?.143:-.152,cap?.145:cut==='crop'?.026:.08,cap?.021:cut==='pony'?.183:cut==='crop'?.033:.077,cap?.107:.07)
 for(const s of [-1,1]){
 oval(6,6,4,skin,s*.136*head,Y(-.045),.044,.026*head,.034*head,.026*head)
 oval(6,8,5,h,s*.084*head,Y(.09),.105*head,.058*head,(s===-1&&cut!=='crop'?.099:.074)*head,.043*head,-s*.06*head)
 oval(6,7,4,h,s*.139*head,Y(bob?-.038:.02),.042,.037*head,(bob?.128:.07)*head,.052*head,-s*.013)
 }
 oval(0,12,5,hood?j:han?cream:a,0,hood?1.334:1.373,hood?-.091:0,hood?.191:han?.093:.15,hood?.084:suit?.04:.058,hood?.117:.126,.018,.72)
 // 옷깃과 어깨끈
 for(const s of [-1,1]){
 const pack=prop==='pack'
 if(prop==='apron'){
 loft(0,6,a,[[1.22,.018,.008,.153,s*.077],[1.302,.017,.01,.137,s*.083],[1.377,.017,.012,.09,s*.09],[1.4,.017,.013,-.114,s*.095],[1.033,.017,.01,-.179,s*.082]],.58)
 }else
 loft(0,6,pack?a:han?cream:suit?cream:hood?cream:j,[
 [pack?1.046:1.156,pack?.018:han?.021:.008,.01,d+.002,s*(pack?.147*b:han?-.036:hood?.042:.012)],
 [1.285,pack?.022:hood?.007:.021,.013,pack?.118:hood?.128:.14,s*(pack?.124*b:hood?.05:.064)],
 [1.356,pack?.021:.015,.019,.091,s*(pack?.116*b:.092)],
 [1.37,.015,.02,-.054,s*.1*b],
 [1.29,.018,.012,-.139,s*.12*b]
 ],.55)
 }
 if(prop==='apron'){
 loft(0,10,a,[[.68,.18,.009,.168],[.697,.193,.016,.171],[.926,.179,.014,.157],[1.038,.17,.014,.148],[1.134,.127,.014,.15],[1.248,.096,.009,.15,0,'d59360']],.4)
 }else oval(0,10,5,han?'96213a':suit?a:hood?j:ink,0,han?1.18:suit?1.245:1.03,d,han?.064:suit?.021:hood?.128:.006,han?.025:suit?.11:hood?.078:.137,.014,0,.55)
 if(prop==='apron'){
 oval(0,12,6,'542336',0,1.025,0,.217,.028,.176,0,.56)
 oval(0,10,4,'b55a39',0,.892,.18,.11,.067,.017,0,.44)
 }else{
 oval(8,12,6,prop==='pack'?a:j,0,1.114,-.181,prop==='pack'?.161:0,.186,.101,0,.51)
 oval(8,10,4,cream,0,1.172,-.279,prop==='pack'?.113:0,.061,.02,0,.46)
 }
 loft(7,16,p,[[.16,0,0],[.17,.324,.25],[.225,.33,.25,0,0,a],[.254,.324,.24],[.48,.31,.231],[.61,.294,.233],[.73,.27,.224],[.86,.243,.195],[1.139,.192,.154],[1.16,0,0]])
 }
 for(const s of [1,-1]){
 const x=.097*s,m=s*.241*b,rad=old?.079:.088
 loft(s,far?5:9,p,far?[[.084,.056,.06,0,x],[.425,.071,.079,0,x],[.505,.074,.084,0,x],[.76,.088,.1,0,x],[.91,.076,.078,0,x],[.919,0,0,0,x]]:
 [[.081,.048,.05,0,x],[.138,rad*.86,.078,0,x],[.173,rad,.09,0,x],[.36,rad,.087,0,x],[.468,.078,.081,0,x],[.561,.084,.094,0,x],[.749,.094,.107,0,x],[.87,.093,.103,0,x*.88],[.939,.054,.074,0,x*.81]],.89)
 loft(s*2,far?5:10,shoe,far?[[0,.059,.115,.042,x],[.039,.064,.13,.042,x],[.105,.051,.08,0,x],[.12,0,0,0,x]]:
 [[.004,.059,.129,.038,x,cream],[.033,.065,.133,.041,x,cream],[.041,.063,.133,.041,x],[.078,.061,.116,.032,x],[.119,.054,.073,-.005,x],[.123,0,0,0,x]],.68)
 loft(s*3,far?4:9,j,far?[[.827,.046,.052,0,m,skin],[1.118,.067,.067,0,m*.9],[1.274,.073,.074,0,m*.82],[1.347,.062,.067,0,m*.75],[1.365,0,0,0,m*.7]]:
 [[.883,.052,.057,0,m,han?cream:j],[.93,.063,.066,0,m,han?cream:j],[.969,han?.087:.069,.071,0,m],[1.09,.069,.069,0,m*.96],[1.143,.066,.07,0,m*.93],[1.234,.076,.084,0,m*.835],[1.282,.085,.092,0,m*.775],[1.319,.083,.088,0,m*.70],[1.345,.073,.078,0,m*.625],[1.366,.062,.065,0,m*.51],[1.384,.033,.042,0,m*.394],[1.389,0,0,0,m*.34]])
 if(!far)oval(s*3,8,5,skin,m,.857,0,.039,.071,.044)
 }
 if(!far){
 // 단추, 허리선, 운동화 덮개, 손잡이
 for(const s of [-1,1]){
 oval(s*2,8,4,suit?shoe:cream,.097*s,.057,.13,.059,.027,.043,0,.75)
 oval(s*3,6,3,skin,.228*s*b,.857,.034,.019,.032,.019)
 if(prop==='apron')oval(0,7,4,'edaa69',s*.055,.95,.197,.056,.008,.005,0,.45)
 else oval(0,7,4,hood?j:han?p:suit?ink:j,s*.104*b,han?1.135:.952,d-.015,.061,.068,.024,0,.6)
 }
 for(let l=0;l<3;l++)if(prop==='apron')oval(0,5,3,'ffb359',l===2?0:(l?1:-1)*.078,l===2?.918:1.209,l===2?.198:.165,.009,.01,.006)
 else oval(0,5,3,coat?'ffb75a':hood?j:han?'9b2635':a,0,han?1.156-.038*l:.924+.093*l,d+.016,.011,.012,.01)
 }
 if(!far){
 // 손을 기준으로 회전하지 않는 소품
 const bag=prop==='bag',cup=prop==='cup',stick=prop==='stick'||prop==='umbrella'
 oval(9,8,4,bag?a:stick?ink:cup?cream:'283042',0,bag?-.264:stick?-.376:.046,0,bag?.061:stick?.024:cup?.047:.045,bag?.159:stick?.375:cup?.082:.089,bag?.143:stick?.029:cup?.047:.016,0,.45)
 oval(9,8,4,cup?ink:stick?a:cream,0,bag?-.083:stick?-.22:.119,0,bag?.015:stick?.035:cup?.054:.036,bag?.087:stick?.177:.012,bag?.056:stick?.035:cup?.054:.014,0,.54)
 }
 if(!far){
 // 유모차 차체와 손잡이. 발의 상하 운동은 차체에 전달하지 않는다.
 for(const s of [-1,1]){
 for(const z of [.57,1.01])oval(10,6,4,ink,s*.213,.094,z,.036,.096,.098)
 loft(10,5,ink,[[.086,.018,.022,.57,s*.2],[.32,.023,.024,.78,s*.2],[.54,.022,.032,.61,s*.2],[1.06,.017,.024,.386,s*.2]])
 loft(10,5,ink,[[.084,.02,.025,1.01,s*.2],[.395,.021,.024,.72,s*.2]])
 }
 oval(10,8,4,ink,0,1.06,.388,.229,.019,.022,0,.52)
 oval(10,10,5,'36616a',0,.416,.794,.216,.145,.312,0,.62)
 oval(10,10,5,'dc7544',0,.609,.684,.217,.206,.202,0,.79)
 oval(10,8,4,cream,0,.557,.912,.167,.06,.14)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(id?base.index:X)
 g.computeVertexNormals()
 const n=g.attributes.normal.array
 if(n.length/3>width||id&&n.length!==base.attributes.normal.array.length)throw Error('사람 정점 범위')
 for(let i=0;i<n.length/3;i++){
 const o=ptr+width*4+i*4
 data[o]=n[i*3];data[o+1]=n[i*3+1];data[o+2]=n[i*3+2]
 }
 if(!id)base=g
 }
 const t=new T.DataTexture(data,width,looks.length*3,T.RGBAFormat,T.FloatType);t.needsUpdate=true
 return {base,t}
}
const vertex=`
attribute vec4 aWalk,aPose;
attribute vec3 aL;
uniform highp sampler2D dressRows,farRows;
uniform float uL;
varying vec2 vFace;varying float frontP;
mat2 turnP(float t){float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
`
const motion=`
 int style=int(aPose.z+.5);
 int row=style*3;
 bool distant=aL.z>.5;
 vec4 P=distant?texelFetch(farRows,ivec2(gl_VertexID,row),0):texelFetch(dressRows,ivec2(gl_VertexID,row),0);
 vec4 N=distant?texelFetch(farRows,ivec2(gl_VertexID,row+1),0):texelFetch(dressRows,ivec2(gl_VertexID,row+1),0);
 vec4 D=distant?texelFetch(farRows,ivec2(gl_VertexID,row+2),0):texelFetch(dressRows,ivec2(gl_VertexID,row+2),0);
 vec3 body=P.xyz,pn=N.xyz;
 float side=sign(P.w),bone=abs(P.w),dy=aPose.x,swing=aPose.y;
 int mode=int(aPose.w+.5);
 bool photo=mode==1,seat=mode==2,wave=mode==4,skirt=style==7||style==15;
 bool cup=(style==1||style==10)&&mode==0,phone=style==5&&mode==0;
 bool idle=abs(swing)<.04;
 float breath=sin(uL*2.3+float(style)*3.11);
 if(bone==10.){
  if(style!=19||mode!=0)body=vec3(0.,1.,0.);
  else body.y-=dy;
 }else if(bone==1.||bone==2.){
  float t=side>0.?aWalk.x:aWalk.z,k=side>0.?aWalk.y:aWalk.w;
  if(seat){t=-1.56;k=1.53;}
  mat2 foot=turnP(-t-k),shin=turnP(k*(1.-smoothstep(.415,.54,body.y))),leg=turnP(t);
  if(bone==2.){
   body.yz=foot*(body.yz-vec2(.085,0.))+vec2(.085,0.);pn.yz=foot*pn.yz;
  }
  body.yz=shin*(body.yz-vec2(.47,0.))+vec2(.47,0.);
  body.yz=leg*(body.yz-vec2(.86,0.))+vec2(.86,0.);
  pn.yz=leg*shin*pn.yz;
  if(skirt&&bone==1.)body=vec3(0.,.54,0.);
  // 외투 안에 들어간 허벅지 부분은 안감의 단면 이내로 제한한다.
  if(!seat&&bone==1.&&(style==1||style==8||style==11)){
   float cover=smoothstep(.646,.687,body.y);
   float depth=.134*(1.+clamp((.93-body.y)*3.7,0.,1.)*1.24*max(abs(aWalk.x),abs(aWalk.z)));
   vec2 q=vec2(.191*aL.y,depth);
   body.xz=mix(body.xz,body.xz/max(1.,length(body.xz/q)),cover);
  }
 }else if(bone==3.||bone==9.){
  bool prop=bone==9.;
  float s=prop?1.:side;
  float upper=.07+s*swing,lower=-.23-s*swing*.22;
  float inward=0.;
  if(s>0.&&(style==2||style==11)){upper=-.29+swing*.18;lower=-.3;}
  if(s>0.&&(phone||cup)){upper=phone?-.77:-.49;lower=phone?-1.64:-1.29;inward=.10;}
  if(style==19){upper=-.58;lower=-.87+3.8*(.064+dy);inward=.095;}
  if(style==14&&mode==0){upper=-.23+.04*breath;lower=-.61+.075*breath;inward=.15;}
  if(mode==3){
   float beat=sin(3.4*uL+s);
   upper=-.49+.112*beat;lower=-.91+.19*cos(uL*3.4+s);
   inward=.235+.055*sin(uL*2.3+s);
  }
  if(seat){upper=skirt?-.54:-.26;lower=skirt?-1.12:-.96;inward=.13;}
  if(photo){upper=-.93;lower=-1.51;inward=.255;}
  if(wave&&s>0.){upper=-2.33;lower=-.39+.32*sin(6.*uL);inward=-.18;}
  vec3 origin=prop?vec3(.241,.857,0.):body;
  mat2 elbow=turnP(lower*(1.-smoothstep(1.07,1.18,origin.y))),arm=turnP(upper*(1.-smoothstep(1.262,1.39,origin.y)));
  if(prop)origin.x*=aL.y;
  origin.x-=inward*s*max(1.34-origin.y,0.);
  origin.yz=elbow*(origin.yz-vec2(1.12,0.))+vec2(1.12,0.);
  origin.yz=arm*(origin.yz-vec2(1.34,0.))+vec2(1.34,0.);
  if(prop){
   if(photo){body*=vec3(1.,.90,1.);body.x-=.052;}
   else if(mode!=0||!(phone||cup||style==2||style==6||style==8||style==11||style==13||style==20))body=vec3(0.);
   body+=origin;
  }else{body=origin;pn.yz=arm*elbow*pn.yz;}
 }else if(bone==5.||bone==6.){
  mat2 look=turnP((photo?0.:.19)*sin(.86*uL+float(style)*4.7));
  body.xz=look*body.xz;pn.xz=look*pn.xz;
  body.y+=.006*breath;
  if(phone){body.z+=.028;body.y-=.014;}
 }else if(bone==7.){
  if(!skirt)body=vec3(0.,1.,0.);
  else if(seat){
   float f=smoothstep(.25,1.14,body.y);
   body.x*=1.08-.12*f;
   body.z=body.z*(.81+.82*sin(3.14*f))+.37*(1.-f);
   body.y=.448+.715*f;
  }
  else{body.z*=1.+.34*abs(swing);body.x+=.038*swing*(1.-body.y);}
 }else if(bone==8.&&style==18&&!seat){
  body.y=1.13+(body.y-1.11)*1.58;body.z=body.z*1.38+.023;body.x*=1.17;
 }else if(bone==8.&&(seat||!(style==0||style==3||style==4||style==9||style==12||style==16||style==17||style==18)))body=vec3(0.,1.,0.);
 else if(bone==0.&&body.y<.93){
  float w=clamp((.93-body.y)*3.7,0.,1.);
  if(seat)body.y=max(.865,body.y);
  else{
   float angle=max(abs(aWalk.x),abs(aWalk.z));
   body.z*=1.+w*1.24*angle;
   body.z+=w*(.054*swing+.016*breath);
   body.y+=w*.015*sin(3.*uL+body.x*7.);
  }
 }
 if(seat)dy=-.285;
 body.y+=dy;
 if(!seat)body*=aL.x;
 vFace=bone!=5.?vec2(-1.):(vec2(float(style%4),3.-floor(float(style%16)/4.))+vec2(N.w,D.w))*.25;
 frontP=P.z;vec3 objectNormal=pn;
`
// 지하철, 가게, 지상에서 동일한 정점 표와 얼굴 원화를 재사용한다.
const library=new WeakMap()
export function people(T,clock){
 if(!library.has(T))library.set(T,{close:wardrobe(T,false),far:wardrobe(T,true),ft:faces(T)})
 const {close,far,ft}=library.get(T)
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.defines={DRY20:1}
 m.defines={DRY20:1}
 m.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{uL:clock,dressRows:{value:close.t},farRows:{value:far.t},portraits:{value:ft}})
 s.vertexShader=vertex+s.vertexShader.replace('#include <beginnormal_vertex>',motion).replace('#include <color_vertex>','').replace('#include <begin_vertex>',`
 vec3 transformed=body;
 vColor=D.rgb;
 #ifdef USE_INSTANCING_COLOR
 vColor*=vec3(.94)+instanceColor*.14;
 #endif
 `)
 s.fragmentShader='uniform sampler2D portraits;varying vec2 vFace;varying float frontP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(vFace.x>=0.&&frontP>.045){vec4 f=texture2D(portraits,vFace);diffuseColor.rgb=mix(diffuseColor.rgb,f.rgb,f.a);}`)
 }
 m.customProgramCacheKey=()=>'autumnCrowd'
 function geometry(n,distant=false){
 const base=(distant?far:close).base,g=new T.BufferGeometry()
 for(const k in base.attributes)g.setAttribute(k,base.attributes[k])
 g.setIndex(base.index)
 for(const [k,d] of [['aL',3],['aWalk',4],['aPose',4]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*d),d))
 g.userData.far=distant
 return g
 }
 function batch(n,distant=false){
 const e=new T.InstancedMesh(geometry(n,distant),m,n)
 e.frustumCulled=false;e.receiveShadow=true;e.count=0
 e.name=distant?'city-far':'city-near'
 e.setColorAt(0,new T.Color(1,1,1))
 return e
 }
 function identity(p){
 if(p.look!=null)return p.look
 const c=p.c
 return p.look=c?Math.floor((c.r*723+c.b*577+c.g*345)%looks.length):0
 }
 function move(p,x,z,dt,reset=false){
 const id=identity(p),scale=(p.h||.95)*size(id)
 const ds=reset||p.px==null?0:Math.hypot(x-p.px,z-p.pz)/scale
 p.px=x;p.pz=z
 const v=ds/Math.max(.001,dt)
 p.walk=((p.walk??id*.059)+(ds<1?ds:0)/(1.04+.035*(id%6)))%1
 p.amount=((reset?0:p.amount)||0)+(Math.min(1,v*1.7)-(reset?0:p.amount||0))*(1-Math.exp(-dt*16))
 }
 function put(e,i,p,mode=0){
 // 가게 내부의 고정 인원은 소지품이 카운터와 겹치지 않도록 작업복을 입힌다.
 const clerk=!mode&&p.look==null&&p.walk==null&&p.h!=null&&e.instanceMatrix.count===8
 if(clerk)p.look=14
 const look=identity(p),id=look===19&&(mode||!p.q)?10:look,g=e.geometry,A=g.attributes,w=mode?0:p.amount||0,ph=p.walk||0
 const stride=1.04+.035*(id%6),dy=-w*(.026+.063*(.5+.5*Math.cos(TAU*2*ph)))
 const idx=4*i,W=A.aWalk.array
 for(let l=0;l<2;l++){
 const f=(ph+l*.5)%1,t=Math.max(0,(f-.54)/.46)
 const z=(f<=.54?.27-f:-.27*Math.cos(t*Math.PI))*stride*w
 const h=.775+dy-w*.108*Math.sin(Math.PI*t)
 const a=Math.acos(Math.min(1,Math.hypot(h,z)/.775))
 W[idx+l*2]=-Math.atan2(z,h)-a;W[idx+l*2+1]=2*a
 }
 A.aL.setXYZ(i,size(id),+looks[id][6],g.userData.far?1:0)
 A.aPose.setXYZW(i,dy,w*(.29+.03*(id%5))*Math.cos(ph*TAU-.12),id,mode)
 A.aL.needsUpdate=A.aPose.needsUpdate=A.aWalk.needsUpdate=true
 }
 return {m,batch,move,put,geometry}
}
