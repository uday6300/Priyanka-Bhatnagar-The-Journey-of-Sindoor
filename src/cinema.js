import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const rng=(i,j=0)=>{let x=Math.sin((i+1)*127.1+j*311.7)*43758.5453;return x-Math.floor(x)};
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const load=u=>new Promise((r,j)=>{let i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});
function textile(w,h,red=false){
 const c=canvas(w,h),g=c.getContext('2d'),d=g.createImageData(w,h);
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){let u=x/w,v=y/h,n=(rng(k,6)-.5)*7,fold=red?10*Math.sin(u*28+Math.sin(v*7)) + 5*Math.sin(v*17+u*9):9*Math.sin(u*35+Math.sin(v*5)*.8)+5*Math.cos(u*71+v*2),sun=red?14*Math.sin(u*4+v*2):7*Math.exp(-((u-.24)**2+(v-.1)**2)*7);let b=red?[183,17,28]:[247,245,240];for(let i=0;i<3;i++)d.data[k+i]=b[i]+fold+sun+n+(i===0?2:0);d.data[k+3]=255}g.putImageData(d,0,0);
 if(red){g.strokeStyle='#f4d9b5';g.lineWidth=2.2;for(let y=25;y<h;y+=39)for(let x=20;x<w;x+=43){let a=x+(Math.floor(y/39)%2)*22+4*(rng(x+y)-.5),b=y+4*(rng(x+y,3)-.5),s=3.5+rng(x+y,5)*2;g.beginPath();g.moveTo(a,b-s);g.lineTo(a+s,b);g.lineTo(a,b+s);g.lineTo(a-s,b);g.closePath();g.stroke()}g.fillStyle='#e7c078';g.fillRect(0,h-12,w,5);g.fillStyle='#822b20';g.fillRect(0,h-6,w,6)}return c;
}
function powder(mask){let c=canvas(mask.width,mask.height),g=c.getContext('2d'),m=mask.getContext('2d').getImageData(0,0,c.width,c.height),d=g.createImageData(c.width,c.height),pts=[];
 for(let y=0,i=0;y<c.height;y++)for(let x=0;x<c.width;x++,i+=4){let a=m.data[i+3];if(a>140&&rng(i,7)<.12)pts.push([x/c.width,y/c.height]);if(!a)continue;let n=(rng(i,8)-.5)*24,edge=x<2||y<2||x>=c.width-2||y>=c.height-2?0:Math.min(m.data[i-8+3],m.data[i+8+3],m.data[i-c.width*8+3],m.data[i+c.width*8+3])/255;d.data[i]=195+n-18*(1-edge);d.data[i+1]=20+n*.32;d.data[i+2]=29+n*.38;d.data[i+3]=a}g.putImageData(d,0,0);return {c,pts};
}
function wordMask(){let c=canvas(900,450),g=c.getContext('2d');g.fillStyle='#000';g.font='320px Jaini';g.textAlign='center';g.textBaseline='middle';g.fillText('शक्ति',450,245);return c}
function yantraMask(){let c=canvas(800,800),g=c.getContext('2d');g.translate(400,400);g.scale(2.35,2.35);g.strokeStyle='#000';g.fillStyle='#000';g.lineWidth=3.5;g.lineJoin='round';g.lineCap='round';let path=new Path2D('M-23,-135 H-135 V-23 H-150 V23 H-135 V135 H-23 V150 H23 V135 H135 V23 H150 V-23 H135 V-135 H23 V-150 H-23 Z');g.stroke(path);
 for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);g.beginPath();g.moveTo(-26,-72);g.quadraticCurveTo(-39,-98,0,-122);g.quadraticCurveTo(39,-98,26,-72);g.stroke();g.restore()}
 g.beginPath();g.arc(0,0,77,0,2*Math.PI);g.stroke();for(let i=0;i<5;i++){let s=1-i*.16;g.beginPath();g.moveTo(-65*s,-39*s);g.lineTo(65*s,-39*s);g.lineTo(0,74*s);g.closePath();g.stroke()}g.beginPath();g.arc(0,0,3.5,0,Math.PI*2);g.fill();return c}
// All three powder drawings use the same deterministic grain IDs, and their
// visible solid material is gated by the departure/arrival of those grains.
function portraitPhoto(photo){
 const w=600,h=630,c=canvas(w,h),g=c.getContext('2d');g.drawImage(photo,0,0,w,w*photo.height/photo.width);return c
}
function silhouetteMask(portrait){
 const c=canvas(portrait.width,portrait.height),g=c.getContext('2d');
 g.drawImage(portrait,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);
 g.globalCompositeOperation='destination-out';g.strokeStyle='black';g.lineWidth=3.6;g.lineCap='round';g.lineJoin='round';
 // A few bare-cotton contours suggest the hairstyle, saree and namaste;
 // no eyes, nose, mouth, bindi or other identifying face details are drawn.
 const paths=[
 'M169 91 C168 40 194 18 246 14 C297 15 321 49 328 92',
 'M178 104 C174 57 200 44 245 45 C289 46 317 68 322 111 C325 158 301 202 259 213 C217 211 182 167 178 104',
 'M161 242 Q208 268 274 316 L298 280 M331 226 Q298 246 282 286',
 'M278 289 Q281 275 286 284 L302 343 Q308 376 300 401 Q286 407 278 382 L273 339 Q274 312 278 289',
 'M294 285 Q296 273 302 286 L319 340 Q326 374 320 396 Q311 405 302 401',
 'M302 405 Q316 424 331 436 L391 443 Q435 449 462 471 M271 392 Q195 440 74 454',
 'M109 462 Q126 525 128 617 M191 456 Q201 517 215 628 M338 446 Q367 511 370 619'];
 for(const path of paths)g.stroke(new Path2D(path));
 g.globalCompositeOperation='source-over';return c
}
function rasterMaterial(source,pts){
 const w=source.width,h=source.height,mw=240,mh=Math.round(h/w*mw),mask=canvas(mw,mh),mg=mask.getContext('2d'),data=mg.createImageData(mw,mh),out=canvas(w,h),og=out.getContext('2d');
 let cache='',field=null,previousGate=null;
 if(!pts){pts=[];const raw=source.getContext('2d').getImageData(0,0,w,h);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(raw.data[(y*w+x)*4+3]>160)pts.push([x/w,y/h]);}
 function at(t,gate,start,end,arriving){
  if(t<=start)return arriving?null:source;if(t>=end)return arriving?source:null;
  const step=Math.round(t*2400)/2400,key=step+':'+arriving;
  if(cache===key&&previousGate===gate)return out;
  if(previousGate!==gate){field=new Float32Array(mw*mh);for(let y=0,i=0;y<mh;y++)for(let x=0;x<mw;x++,i++)field[i]=gate(x/mw,y/mh);previousGate=gate}
  cache=key;for(let i=0;i<field.length;i++){let a=ease(field[i]-.0024,field[i]+.0024,step);data.data[i*4+3]=Math.round(255*(arriving?a:1-a))}
  mg.putImageData(data,0,0);og.clearRect(0,0,w,h);og.globalCompositeOperation='source-over';og.drawImage(source,0,0);og.globalCompositeOperation='destination-in';og.drawImage(mask,0,0,w,h);og.globalCompositeOperation='source-over';return out
 }
 return {source,pts,at}
}
const grainNoise=(u,v)=>rng(Math.floor(u*233)+Math.floor(v*239)*233,77);
const wordDeparture=(u,v)=>.064+.027*(.68*u+.22*(1-v)+.10*grainNoise(u,v));
const yantraArrival=(u,v)=>.111+.044*(.65*v+.25*(.5+.5*Math.cos(Math.atan2(v-.5,u-.5)*2))+.10*grainNoise(u,v));
const yantraDeparture=(u,v)=>.177+.035*(.72*v+.18*u+.10*grainNoise(u,v));
const figureArrival=(u,v)=>.224+.061*(.76*(1-v)+.14*Math.abs(u-.5)*2+.10*grainNoise(u,v));
const jarArrival=(u,v)=>.687+.065*(.90*(1-v)+.10*grainNoise(u,v));
function jarMask(img){let c=canvas(img.width,img.height),g=c.getContext('2d');let p=[[.06,.05],[.15,.02],[.40,0],[.69,0],[.88,.02],[.94,.06],[.94,.31],[.98,.38],[1,.47],[.99,.84],[.93,.91],[.82,.96],[.54,.99],[.25,.96],[.08,.9],[.02,.81],[0,.48],[.02,.37],[.06,.31]];g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*c.width,y*c.height):g.moveTo(x*c.width,y*c.height));g.closePath();g.clip();g.drawImage(img,0,0);return c}
export async function createCinema(mount){
 await document.fonts.ready;await document.fonts.load('100px Jaini','शक्ति').catch(()=>{});
 const [photo,jar]=await Promise.all([load('/assets/priyanka.webp'),load('/assets/kamakhya.webp')]);
 const cotton=textile(900,1000),red=textile(1000,800,true),portrait=portraitPhoto(photo),wordPowder=powder(wordMask()),yantraPowder=powder(yantraMask()),figurePowder=powder(silhouetteMask(portrait));
 const word=rasterMaterial(wordPowder.c,wordPowder.pts),yantra=rasterMaterial(yantraPowder.c,yantraPowder.pts),figure=rasterMaterial(figurePowder.c,figurePowder.pts),jarImage=jarMask(jar),jarMaterial=rasterMaterial(jarImage);
 const cover=canvas(1400,1100),cg=cover.getContext('2d'),litRed=canvas(red.width,red.height),lg=litRed.getContext('2d'),lightMap=canvas(144,112),lm=lightMap.getContext('2d'),lightData=lm.createImageData(144,112);
 const surface=canvas(1,1),ctx=surface.getContext('2d'),camera=new THREE.PerspectiveCamera(43,1,.05,140);mount.append(surface);
 const pv=V();let w=1,h=1,dpr=1,mobile=false,last=-1;
 const P={word:V(0,0,.04),yantra:V(0,-8,.04),figure:V(0,-16,.13),cloth:V(0,-25,.04),jar:V(0,-37,.1)};
 function project(v){pv.copy(v).project(camera);return {x:(pv.x*.5+.5)*w,y:(.5-pv.y*.5)*h,z:pv.z}}
 function plane(img,center,ww,hh,opt={}){
 let n=opt.n||2, pts=[];let sw=img.width,sh=img.height;
 for(let j=0;j<=n;j++){let row=[];for(let i=0;i<=n;i++){let u=i/n,v=j/n,z=opt.warp?opt.warp(u,v):0,p=V(center.x+(u-.5)*ww,center.y+(.5-v)*hh,center.z+z);if(opt.deform)p=opt.deform(p,u,v);let q=project(p);q.world=p;row.push(q)}pts.push(row)}
 const tri=(a,b,c,ax,ay,bx,by,cx,cy)=>{if([a,b,c].some(p=>p.z>1||p.z< -1))return;let det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);let A=((b.x-a.x)*(cy-ay)-(c.x-a.x)*(by-ay))/det,B=((b.y-a.y)*(cy-ay)-(c.y-a.y)*(by-ay))/det,C=((c.x-a.x)*(bx-ax)-(b.x-a.x)*(cx-ax))/det,D=((c.y-a.y)*(bx-ax)-(b.y-a.y)*(cx-ax))/det,E=a.x-A*ax-C*ay,F=a.y-B*ax-D*ay;let shade=0;if(opt.shade){let n=b.world.clone().sub(a.world).cross(c.world.clone().sub(a.world)).normalize();if(n.z<0)n.negate();shade=(n.dot(V(-.50,.37,.78))-.78)*opt.shade}
 let mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3;let ex=p=>{let d=Math.hypot(p.x-mx,p.y-my)||1;return {x:p.x+(p.x-mx)*.8/d,y:p.y+(p.y-my)*.8/d}};a=ex(a);b=ex(b);c=ex(c);ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,E,F);ctx.drawImage(img,0,0);if(opt.shade&&Math.abs(shade)>.012){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=shade<0?'rgba(43,8,15,'+Math.min(.55,-shade)+')':'rgba(255,238,205,'+Math.min(.23,shade)+')';ctx.fillRect(0,0,w,h)}ctx.restore()};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=pts[j][i],b=pts[j][i+1],c=pts[j+1][i],d=pts[j+1][i+1],x=i*sw/n,y=j*sh/n,X=(i+1)*sw/n,Y=(j+1)*sh/n;tri(a,b,c,x,y,X,y,x,Y);tri(b,d,c,X,y,X,Y,x,Y)}
 }
 function coords(t){let a=mobile?1:0, d=mobile?12.5:8.4;return [
 [0,V(0,-.85,d),V(0,-.85,0)],[.055,V(-1.6,2.05,mobile?5.7:3.25),V(.2,0,.12)],[.103,V(0,-4.2,d+1),V(0,-4.2,0)],[.16,V(mobile?0:-1.7,mobile?-9.3:-8.0,d),V(mobile?0:-1.7,mobile?-9.3:-8,0)],[.213,V(0,-11.6,d+1),V(0,-11.6,0)],[.285,V(0,mobile?-17.4:-15.9,d),V(0,mobile?-17.4:-15.9,0)],[.345,V(0,mobile?-17.4:-15.9,d),V(0,mobile?-17.4:-15.9,0)],[.395,V(mobile?0:1.7,mobile?-17.6:-15.9,d+.35),V(mobile?0:1.7,mobile?-17.6:-15.9,0)],[.438,V(mobile?0:1.7,mobile?-17.6:-15.9,d+.35),V(mobile?0:1.7,mobile?-17.6:-15.9,0)],[.47,V(0,-21.2,d+1),V(0,-21.2,0)],[.55,V(0,-25,d+1.2),V(0,-25,0)],[.61,V(0,-26.5,d+1.2),V(0,-26.5,0)],[.66,V(0,-30.2,d+1.7),V(0,-30.2,0)],[.73,V(mobile?0:1.7,mobile?-38.9:-37.2,d),V(mobile?0:1.7,mobile?-38.9:-37.2,0)],[1,V(mobile?0:1.7,mobile?-38.9:-37.2,d),V(mobile?0:1.7,mobile?-38.9:-37.2,0)]]}
 function sample(t){let s=coords(t),i=s.findIndex((a,j)=>j<s.length-1&&t<=s[j+1][0]);if(i<0)i=s.length-2;let A=s[i],B=s[i+1],u=clamp((t-A[0])/(B[0]-A[0])),u2=u*u,u3=u2*u;const pos=k=>{const prev=s[Math.max(0,i-1)],next=s[Math.min(s.length-1,i+2)],dt=B[0]-A[0],da=B[k].clone().sub(prev[k]).multiplyScalar(.65*dt/(B[0]-prev[0])),db=next[k].clone().sub(A[k]).multiplyScalar(.65*dt/(next[0]-A[0]));if(A[k].distanceTo(B[k])<.01)return A[k];return A[k].clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(da,u3-2*u2+u).addScaledVector(B[k],-2*u3+3*u2).addScaledVector(db,u3-u2)};camera.position.copy(pos(1));camera.lookAt(pos(2));camera.updateMatrixWorld()}
 function solid(img,pos,ww,hh,depth=false){if(!img)return;ctx.save();ctx.shadowColor='#6c252329';ctx.shadowBlur=4;ctx.shadowOffsetY=2;plane(img,pos,ww,hh);ctx.restore();if(depth){for(let i=1;i<4;i++)plane(img,pos.clone().add(V(0,0,i*.022)),ww,hh)}}
 const uvAt=(obj,i,salt)=>obj.pts[Math.floor(rng(i,salt)*obj.pts.length)];
 const worldAt=(uv,center,ww,hh)=>V(center.x+(uv[0]-.5)*ww,center.y+(.5-uv[1])*hh,center.z+.075);
 const grains=Array.from({length:18000},(_,i)=>({a:uvAt(word,i,2),b:uvAt(yantra,i,3),c:uvAt(figure,i,4),d:uvAt(jarMaterial,i,5),sw:rng(i,8),sx:rng(i,9)-.5,sy:rng(i,10)-.5,sz:rng(i,11),radius:.55+rng(i,12)*1.05}));
 function flow(t,from,to,pa,pb,wa,ha,wb,hb,departure,arrival,min,max){
  if(t<min||t>max)return;
  const N=mobile?9000:18000;ctx.lineWidth=1;
  for(let tone=0;tone<3;tone++){ctx.fillStyle=['#a71a20','#c12429','#df473d'][tone];ctx.globalAlpha=.83;ctx.beginPath();
   for(let i=tone;i<N;i+=3){let g=grains[i],a=g[from],b=g[to],start=departure(...a),end=arrival(...b),q=clamp((t-start)/(end-start));if(q<=0||q>=1)continue;
    let m=q*q*(3-2*q),arc=Math.sin(Math.PI*q),loc=worldAt(a,pa,wa,ha).lerp(worldAt(b,pb,wb,hb),m);
    loc.x+=arc*(g.sx*1.45+.46*Math.sin(g.sw*6+q*4));loc.y+=arc*g.sy*.75;loc.z+=arc*(.28+g.sz*.95);
    let p=project(loc);if(p.z< -1||p.z>1||p.x<-3||p.x>w+3||p.y<-3||p.y>h+3)continue;
    let r=g.radius*(mobile?.8:1)*(.9+.25*arc);ctx.rect(p.x,p.y,r,r);
   }ctx.fill()
  }ctx.globalAlpha=1
 }
 let ambient=0;const wind=(u,v,t,amp=1)=>amp*(.17*Math.sin(u*8+v*5-t*15+ambient)+.09*Math.sin(u*19-v*8+t*21+ambient*.65)+.045*Math.cos(v*20+u*13-ambient*.4));
 let labelPositions=[];
 function draw(t,clock=0){if(!Number.isFinite(t))return;last=t;ambient=clock*.65;sample(t);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=t>=.335?'#cfe3e5':'#f7f5f0';ctx.fillRect(0,0,w,h);
  let ww=mobile?3.65:6.1,wh=ww*.5,yw=mobile?3.8:4.8,fw=mobile?3.5:4.65,fh=fw*630/600;
  const figPos=P.figure.clone().add(V(0,0,.12)),photoPos=P.figure.clone().add(V(0,0,-.04));
  if(t<.335)plane(cotton,V(0,-7,-.37),mobile?13:25,36,{n:8,warp:(u,v)=>wind(u,v,t,.5)});
  if(t<.093)solid(word.at(t,wordDeparture,.062,.092,false),P.word,ww,wh,t<.071);
  if(t>.109&&t<.214){
   const img=t<.17?yantra.at(t,yantraArrival,.109,.156,true):yantra.at(t,yantraDeparture,.176,.214,false);
   solid(img,P.yantra,yw,yw);
  }
  if(t>.061&&t<.158)flow(t,'a','b',P.word,P.yantra,ww,wh,yw,yw,wordDeparture,yantraArrival,.061,.158);
  const figureImg=figure.at(t,figureArrival,.222,.286,true),reveal=ease(.335,.393,t);
  if(t>.222&&t<.335)solid(figureImg,figPos,fw,fh);
  if(t>=.335&&t<.49){
   // Photo remains completely behind the opaque covering until the pallu moves away.
   plane(portrait,photoPos,fw,fh,{n:2});
   if(reveal<1){
    const pw=mobile?8.6:15.5,ph=mobile?13.5:11.4,shift=(mobile?8.9:16.5)*reveal;
    cg.drawImage(cotton,0,0,cover.width,cover.height);
    cg.drawImage(figure.source,cover.width*(.5-fw/pw/2-reveal*.31),cover.height*(.5-fh/ph/2),cover.width*fw/pw,cover.height*fh/ph);
    const panel=P.figure.clone().add(V(shift,0,.18)),curl=Math.sin(Math.PI*reveal);
    function deform(p,u,v){let edge=Math.exp(-u*6);p.x+=curl*(.72*Math.sin(v*6+.5)+.27*Math.sin(v*12-1))*edge;p.y+=curl*(.25*Math.sin(u*5+v*7));p.z+=wind(u,v,t,.65+curl*1.8)+curl*edge*(.9+.65*Math.sin(v*5));return p}
    plane(cover,panel,pw,ph,{n:mobile?14:19,deform,shade:.08});
    if(reveal>.015){let a=[];for(let j=0;j<=48;j++){let v=j/48;a.push(project(deform(V(panel.x-pw/2,panel.y+(.5-v)*ph,panel.z),0,v)))}for(let [color,width] of [['#b91c25',11],['#efce8b',2.4]]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();a.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke()}}
   }
  }
  if(t>.175&&t<.287)flow(t,'b','c',P.yantra,figPos,yw,yw,fw,fh,yantraDeparture,figureArrival,.175,.287);
  const cw=mobile?6.2:16.5,ch=mobile?11.4:8.5;
  const knot=i=>({x:mobile?(i%2?1.24:-1.24):(i-2)*2.15,y:mobile?3.0-i*1.52:(i%2?-.38:.43)});
  const tightness=i=>1-ease(.569+i*.005,.632+i*.005,t);
  const clothDeform=(p,u,v)=>{
   const x=p.x-P.cloth.x,y=p.y-P.cloth.y;
   p.z+=wind(u,v,t,2.25)+.23*Math.sin(v*12+u*8+t*10+ambient*.5);p.y+=.24*Math.sin(u*10+v*3+t*12+ambient*.7);
   for(let i=0;i<5;i++){let k=knot(i),dx=x-k.x,dy=y-k.y,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),tight=tightness(i),g=Math.exp(-r*r*1.5)*tight;
    p.x-=dx*.34*g;p.y-=dy*.34*g;p.z+=g*(.48+.29*Math.cos(a*10+r*3))*Math.min(1,.4+r*8)
   }return p
  };
  const anchor=i=>{let k=knot(i);return clothDeform(V(k.x,P.cloth.y+k.y,P.cloth.z),k.x/cw+.5,.5-k.y/ch)};
  const thread=(i,j,v,time)=>{
   let k=knot(i),tight=1-ease(.569+i*.005,.632+i*.005,time),open=1-tight,root=anchor(i);
   let length=.80+open*5.4,fall=open*2.15;
   return V(root.x+(j-.5)*(.13+open*.32)+Math.sin(v*8+i+j*2.2+open*1.3)*(.09+.41*open)*v,root.y-v*length-fall,root.z+.13+Math.sin(v*Math.PI)*(.26+.47*open))
  };
  const breakTime=(i,j,v)=>.635+i*.003+j*.001+v*.020;
  labelPositions=[];
  if(t>.425&&t<.722){
   // Smooth fabric lighting is evaluated across the whole UV surface, not per
   // triangle: the folds remain soft when the patterned mesh deforms.
   const kn=Array.from({length:5},(_,i)=>({...knot(i),tight:tightness(i)}));
   for(let py=0,k=0;py<112;py++)for(let px=0;px<144;px++,k+=4){
    const u=px/143,v=py/111,x=(u-.5)*cw,y=(.5-v)*ch;
    let shade=.13*Math.cos(u*8+v*5-t*15+ambient)+.07*Math.sin(u*19-v*8+t*21+ambient*.65)+.05*Math.cos(v*12+u*8+t*10+ambient*.5);
    for(const p of kn){let dx=x-p.x,dy=y-p.y,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),g=p.tight*Math.exp(-r*r*.83);shade+=g*(.23*Math.sin(a*9+r*2.2)-.19*Math.exp(-r*r*4))}
    const dark=shade<0;lightData.data[k]=dark?44:255;lightData.data[k+1]=dark?4:208;lightData.data[k+2]=dark?15:167;lightData.data[k+3]=255*Math.min(.55,Math.abs(shade)*(dark?1.45:.65));
   }
   lm.putImageData(lightData,0,0);lg.drawImage(red,0,0);lg.drawImage(lightMap,0,0,litRed.width,litRed.height);
   plane(litRed,P.cloth,cw,ch,{n:mobile?18:22,deform:clothDeform});
   for(let i=0;i<5;i++){let tight=tightness(i),root=anchor(i),center=project(root),sz=h/(mobile?15:10)*.65;
    labelPositions.push({x:center.x,y:center.y+sz*1.43});
    if(tight>.04){ctx.save();ctx.translate(center.x,center.y);ctx.scale(tight,tight);
     // Shadows and folds in a gathered bundle, not a flat square. The fabric mesh below also pinches toward this neck.
     let grad=ctx.createRadialGradient(0,0,0,0,0,sz*2.05);grad.addColorStop(0,'#470914ad');grad.addColorStop(.35,'#520e1760');grad.addColorStop(1,'#520e1700');ctx.fillStyle=grad;ctx.fillRect(-sz*2.1,-sz*2.1,sz*4.2,sz*4.2);

     let bg=ctx.createLinearGradient(-sz*.47,0,sz*.5,sz*.75);bg.addColorStop(0,'#761420');bg.addColorStop(.3,'#df443f');bg.addColorStop(.53,'#98101e');bg.addColorStop(.78,'#e14b45');bg.addColorStop(1,'#6b1018');ctx.fillStyle=bg;
     ctx.beginPath();ctx.moveTo(-sz*.12,-sz*.08);ctx.bezierCurveTo(-sz*.27,sz*.29,-sz*.70,sz*.65,-sz*.39,sz*.78);ctx.quadraticCurveTo(0,sz*1.03,sz*.40,sz*.77);ctx.bezierCurveTo(sz*.72,sz*.62,sz*.23,sz*.24,sz*.12,-sz*.08);ctx.closePath();ctx.fill();ctx.save();ctx.clip();ctx.globalAlpha=.38;ctx.drawImage(red,150+i*55,230,110,120,-sz*.65,-sz*.05,sz*1.3,sz*1.02);ctx.restore();ctx.strokeStyle='#edbb7766';ctx.lineWidth=1.2;ctx.stroke();
     for(let j=0;j<3;j++){ctx.strokeStyle='#efcca0';ctx.lineWidth=2.3;ctx.beginPath();ctx.ellipse(0,-sz*.035+j*2,sz*.14,2.4,.12,0,Math.PI*2);ctx.stroke()}
     ctx.restore()
    }
    for(let j=0;j<2;j++)for(let k=0;k<28;k++){let v=k/28,b=(k+1)/28,bt=breakTime(i,j,v);if(t>=bt)continue;let a=project(thread(i,j,v,t)),end=project(thread(i,j,b,t));ctx.strokeStyle=t>bt-.015?'#c3161c':'#edc889';ctx.lineWidth=mobile?1.4:2.0;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(end.x,end.y);ctx.stroke()}
   }
  }
  const jw=mobile?3.7:4.3,jh=jw;
  if(t>.633&&t<.756){
   for(let tone=0;tone<3;tone++){ctx.fillStyle=['#a71920','#c1262a','#d94b41'][tone];ctx.globalAlpha=.87;ctx.beginPath();
    for(let i=tone;i<(mobile?9000:18000);i+=3){
     const g=grains[i],k=i%5,j=i%2,v=rng(i,23),start=breakTime(k,j,v),end=jarArrival(...g.d),q=clamp((t-start)/(end-start));if(q<=0||q>=1)continue;
     let a=thread(k,j,v,start),b=worldAt(g.d,P.jar,jw,jh),loc=a.lerp(b,q*q*(3-2*q)),arc=Math.sin(q*Math.PI);loc.x+=arc*(g.sx*1.5+Math.sin(g.sw*6+q*4)*.38);loc.y+=arc*g.sy*.6;loc.z+=arc*g.sz*.7;
     let p=project(loc);if(p.z< -1||p.z>1||p.x<0||p.x>w||p.y<0||p.y>h)continue;let r=g.radius*(mobile?.8:1);ctx.rect(p.x,p.y,r,r)
    }ctx.fill()
   }ctx.globalAlpha=1
  }
  if(t>.685){const img=jarMaterial.at(t,jarArrival,.685,.754,true);if(img){
   let p=project(P.jar.clone().add(V(0,-1.9,0)));ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.23);let r=ctx.createRadialGradient(0,0,0,0,0,h*.26);r.addColorStop(0,'#314a4960');r.addColorStop(1,'#314a4900');ctx.fillStyle=r;ctx.fillRect(-h*.26,-h*.26,h*.52,h*.52);ctx.restore();plane(img,P.jar,jw,jh,{n:2})
  }}
  return {labels:labelPositions}
 }
 function resize(){w=mount.clientWidth;h=mount.clientHeight;mobile=w<730;dpr=Math.min(devicePixelRatio||1,mobile?1.5:1.6);surface.width=w*dpr;surface.height=h*dpr;surface.style.width=w+'px';surface.style.height=h+'px';camera.aspect=w/h;camera.updateProjectionMatrix();draw(Math.max(0,last))}
 resize();return {draw,resize,camera};
}
