// A deterministic procedural raster of airborne sindoor. No retouching or photography.
import {writeFileSync} from 'node:fs';
const W=1200,H=520,rgba=Buffer.alloc(W*H*4);
const rand=(i,j)=>{let v=Math.sin((i+1)*127.1+j*311.7)*43758.5453;return v-Math.floor(v)};
const colors=[[100,18,24],[142,15,20],[195,22,28],[229,50,43],[251,85,69],[165,28,30]];
for(let i=0;i<8200;i++){
 const a=rand(i,1)*6.283,r=Math.pow(rand(i,2),1.6),spread=rand(i,3),dx=Math.cos(a)*r,dy=Math.sin(a)*r;
 const x=600+dx*(310+spread*150),y=265+dy*112+dx*dx*65+Math.sin(dx*5)*18;
 const size=.55+Math.pow(rand(i,4),2.6)*2.6,opacity=.17+rand(i,5)*.69,c=colors[Math.floor(rand(i,7)*colors.length)];
 for(let iy=Math.max(0,Math.floor(y-size));iy<Math.min(H,y+size+1);iy++)for(let ix=Math.max(0,Math.floor(x-size));ix<Math.min(W,x+size+1);ix++){
 const d=Math.hypot((ix-x)/size,(iy-y)/(size*.8));if(d>1)continue;
 const al=opacity*Math.min(1,(1-d)*2.6),k=(iy*W+ix)*4,old=rgba[k+3]/255,na=al+old*(1-al);
 for(let j=0;j<3;j++)rgba[k+j]=Math.round((c[j]*al+rgba[k+j]*old*(1-al))/na);
 rgba[k+3]=Math.round(na*255);
 }
}
writeFileSync('/tmp/pb-powder-still.pam',Buffer.concat([Buffer.from('P7\nWIDTH '+W+'\nHEIGHT '+H+'\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n'),rgba]));
