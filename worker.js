/* 화면과 따로 돌면서 칸을 계산 */
import{tiler}from'./geo.js';import{bake}from'./vol.js';let T=null;
onmessage=async e=>{const m=e.data;if(m.init){T=tiler(m.init);postMessage({ready:1});return}try{if(m.vol){const r=bake(m.vol);postMessage({n:m.n,r},[r.data.buffer]);return}const[r,x]=await T(m);postMessage({n:m.n,r},x)}catch(err){postMessage({n:m.n,err:String(err)})}};
