/* 매장, 건물, 길 찾기 */
export async function finder(I){const r=await fetch(I.url);if(!r.ok)throw Error(r.status);const D=await r.json(),L=[],fl=f=>f===0?'층 모름':f<0?'지하':f+'층';
 for(const[id,x,z,n,a,u,s]of D.b){const ad=a.replace(/^\S+구 /,'');if(n)L.push([n,'건물 · '+ad,id,x,z]);else if(ad)L.push([ad,I.USE[u]||u||'건물',id,x,z]);for(const[m,c,f]of s)L.push([m,c+' · '+ad+' · '+fl(f),id,x,z])}
 for(const[n,x,z]of D.r)L.push([n,'길',null,x,z]);L.push(...I.X);
 const nz=t=>t.toLowerCase().replace(/\s/g,''),N=L.map(a=>nz(a[0]));
 return(q0,px,pz)=>{const q=nz(q0),o=[];for(let i=0;i<L.length;i++){const k=N[i].indexOf(q);if(k>=0)o.push([(k?1:0)+(N[i]===q?-1:0)+(L[i][2]==null?0:.2),i]);else if(nz(L[i][1]).includes(q))o.push([2,i])}if(px!=null)for(const a of o){const l=L[a[1]];a[0]+=Math.min(1.4,Math.hypot(l[3]-px,l[4]-pz)/1300)}o.sort((a,b)=>a[0]-b[0]||L[a[1]][0].length-L[b[1]][0].length);return o.slice(0,24).map(a=>L[a[1]])}}
if(typeof WorkerGlobalScope!=='undefined'){let f=null;onmessage=async e=>{const m=e.data;if(m.init){try{f=await finder(m.init);postMessage({ready:1})}catch(x){postMessage({err:String(x)})}}else postMessage({n:m.n,r:f(m.q,m.x,m.z)})}}
