// Render the actual editable Kali yantra as a granular still for WebGL-free visitors.
import {readFileSync,writeFileSync} from 'node:fs';
const input=readFileSync('public/assets/kali-yantra.svg','utf8'),W=880,H=880,rgba=Buffer.alloc(W*H*4);
const paths=[];const points=[...input.matchAll(/<path[^>]* d="([^"]+)"/g)].map(m=>m[1]);
function line(a,b){const len=Math.hypot(b[0]-a[0],b[1]-a[1]);const n=Math.max(1,Math.ceil(len*8));for(let i=0;i<n;i++){const t=i/n;paths.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
function quadratic(a,b,c){let p=a;for(let i=1;i<=32;i++){const t=i/32,u=1-t,q=[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]];line(p,q);p=q}}
for(const d of points){
 const tokens=d.match(/[MHVLQZ]|-?\d+(?:\.\d+)?/g);let i=0,cur=[0,0],origin=[0,0],cmd='';
 while(i<tokens.length){if(/[MHVLQZ]/.test(tokens[i]))cmd=tokens[i++];let next=cur;
 if(cmd==='M'){cur=[+tokens[i++],+tokens[i++]];origin=cur;cmd='L';continue}
 if(cmd==='H')next=[+tokens[i++],cur[1]];
 if(cmd==='V')next=[cur[0],+tokens[i++]];
 if(cmd==='L')next=[+tokens[i++],+tokens[i++]];
 if(cmd==='Q'){const b=[+tokens[i++],+tokens[i++]],c=[+tokens[i++],+tokens[i++]];quadratic(cur,b,c);cur=c;continue}
 if(cmd==='Z'){line(cur,origin);cur=origin;cmd='';continue}
 if(!cmd)break;line(cur,next);cur=next;
 }
}
for(const r of [79,3])for(let i=0;i<Math.ceil(r*6.283*8);i++){const a=i/(Math.ceil(r*6.283*8))*6.283;paths.push([Math.cos(a)*r,Math.sin(a)*r])}
const rand=(i,j)=>{const x=Math.sin((i+1)*127.1+j*311.7)*43758.5453;return x-Math.floor(x)};
for(let i=0;i<paths.length;i++){const p=paths[i],x=(p[0]+160)*W/320+(rand(i,1)-.5)*4.5,y=(p[1]+160)*H/320+(rand(i,2)-.5)*4.5,sz=.55+rand(i,3)*1.7,c=[Math.round(140+rand(i,5)*105),Math.round(12+rand(i,6)*44),Math.round(19+rand(i,7)*39)];
for(let iy=Math.max(0,Math.floor(y-sz));iy<Math.min(H,y+sz+1);iy++)for(let ix=Math.max(0,Math.floor(x-sz));ix<Math.min(W,x+sz+1);ix++){let d=Math.hypot(ix-x,iy-y)/sz;if(d>1)continue;let a=(1-d)*(.50+.5*rand(i,4)),k=(iy*W+ix)*4,pr=rgba[k+3]/255,na=a+pr*(1-a);for(let j=0;j<3;j++)rgba[k+j]=Math.round((c[j]*a+rgba[k+j]*pr*(1-a))/na);rgba[k+3]=Math.round(255*na)}
}
writeFileSync('/tmp/pb-yantra.pam',Buffer.concat([Buffer.from('P7\nWIDTH '+W+'\nHEIGHT '+H+'\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n'),rgba]));
