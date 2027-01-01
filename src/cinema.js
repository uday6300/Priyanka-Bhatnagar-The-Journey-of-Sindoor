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
// Original, symmetric namaste linework: no filled hand silhouette. All
// contour strokes and bracelet ornaments are drawn directly into the powder mask.
function namasteOutline(){
 const m=canvas(860,910),g=m.getContext('2d');g.translate(-70,-10);
 g.strokeStyle='#000';g.fillStyle='#000';g.lineJoin='round';g.lineCap='round';
 const path=(d,w=7)=>{g.lineWidth=w;g.stroke(new Path2D(d))};
 const side=()=>{
  // Fingertips, outer palm, and the curved edge just above each wrist.
  path('M500 61 C488 39 478 53 473 76 C466 111 457 146 449 177 C432 239 412 301 393 365 C379 417 370 470 360 520 C353 558 341 579 311 598',8);
  path('M500 551 C500 588 483 609 461 622 Q441 632 422 632 C419 651 418 670 415 682',8);
  // Fine lines between the fingers and delicate nail contours.
  path('M485 60 C482 90 474 120 470 148 Q460 184 454 211',4.5);
  path('M495 98 Q488 134 486 168 C481 216 460 280 443 326 C431 362 423 389 416 425',4.8);
  path('M478 76 Q475 91 477 104 Q488 105 494 89',4.1);
  path('M466 137 Q460 162 458 182 Q470 180 478 163',4.2);
  path('M478 213 Q465 230 463 251 Q478 248 484 232',4.0);
  path('M457 277 Q446 297 444 315',3.9);
  path('M500 283 Q490 290 483 293 M500 391 Q489 399 482 400',4.0);
  path('M414 425 Q411 445 406 456',3.8);
  // The bands follow the diagonal wrists, with curved cross sections.
  const C={x:363,y:640},D={x:-.62,y:.78},N={x:.78,y:.62};
  const cross=(t,u)=>({x:C.x+D.x*t+N.x*u*(67+.10*t),y:C.y+D.y*t+N.y*u*(67+.10*t)});
  const band=(t,w=5.4,bow=19)=>{let a=cross(t,-1),b=cross(t,1),c=cross(t+bow,0);g.lineWidth=w;g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(c.x,c.y,b.x,b.y);g.stroke()};
  const a=cross(0,-1),b=cross(0,1),ae=cross(211,-1),be=cross(211,1),bend=cross(234,0);
  g.lineWidth=7.5;g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(260,660,ae.x,ae.y);g.quadraticCurveTo(bend.x,bend.y,be.x,be.y);g.quadraticCurveTo(360,755,b.x,b.y);g.stroke();
  // Intricate but airy bangles: bead trim, scalloped band, double plain bands.
  for(let t of [0,9,25,33,47,78,85,92,118,126,147,157,166,186,194,204,211])band(t,t===0||t===211?6.5:4.0);
  const bead=(t,count,r)=>{for(let j=0;j<count;j++){let u=-.84+1.68*j/(count-1),q=cross(t+9*(1-u*u),u);g.beginPath();g.arc(q.x,q.y,r,0,Math.PI*2);g.fill()}};
  bead(17,13,2.6);bead(138,15,2.5);
  for(let j=0;j<8;j++){let u=-.90+j*.225,v=u+.225,x=cross(53+8*(1-u*u),u),z=cross(53+8*(1-v*v),v),q=cross(79+8*(1-Math.pow((u+v)/2,2)),(u+v)/2);g.lineWidth=3.6;g.beginPath();g.moveTo(x.x,x.y);g.quadraticCurveTo(q.x,q.y,z.x,z.y);g.stroke()}
  for(let j=0;j<9;j++){let u=-.86+j*.215,q=cross(104+8*(1-u*u),u);g.lineWidth=3.3;g.beginPath();g.ellipse(q.x,q.y,5.2,8.0,-.68,0,Math.PI*2);g.stroke()}
 };
 side();g.save();g.translate(1000,0);g.scale(-1,1);side();g.restore();
 path('M500 61 L500 551',7.5);
 const tex=powder(m),out=tex.c,oc=out.getContext('2d'),raw=g.getImageData(0,0,m.width,m.height);
 // A few fine grains at the edge, not scattered or filled across the palms.
 oc.fillStyle='#b21d24';for(let i=0;i<6500;i++){let a=tex.pts[Math.floor(rng(i,51)*tex.pts.length)],x=Math.round(a[0]*m.width+(rng(i,52)-.5)*16),y=Math.round(a[1]*m.height+(rng(i,53)-.5)*16);if(x<0||x>=m.width||y<0||y>=m.height||raw.data[(y*m.width+x)*4+3]>25)continue;oc.globalAlpha=.17+.30*rng(i,54);let r=.35+.65*rng(i,55);oc.beginPath();oc.arc(x,y,r,0,Math.PI*2);oc.fill()}oc.globalAlpha=1;
 return out;
}
function portraitPhoto(photo){const w=600,h=630,real=canvas(w,h);real.getContext('2d').drawImage(photo,0,0,w,w*photo.height/photo.width);return real}
// A granular, reversible arrival field: the wrists settle first, and the tips last.
function handArrival(u,v){
 const grain=rng(Math.floor(u*200)+Math.floor(v*240)*200,78);
 const wave=.5+.5*Math.sin(u*38+v*23);
 return .224+.057*(.70*(1-v)+.17*wave+.13*grain);
}
function prepareHands(image){
 const w=1000,h=Math.round(w*image.height/image.width),source=canvas(w,h),g=source.getContext('2d');
 g.drawImage(image,0,0,w,h);const raw=g.getImageData(0,0,w,h),pts=[];
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(raw.data[(y*w+x)*4+3]>150)pts.push([x/w,y/h]);
 const mw=300,mh=Math.round(mw*h/w),mask=canvas(mw,mh),m=mask.getContext('2d'),data=m.createImageData(mw,mh);
 const out=canvas(w,h),oc=out.getContext('2d'),arrival=new Float32Array(mw*mh);let prev=-1;
 for(let y=0,i=0;y<mh;y++)for(let x=0;x<mw;x++,i++)arrival[i]=handArrival(x/mw,y/mh);
 function material(t){
  if(t>=.287)return source;if(t<=.218)return null;
  let step=Math.round(t*2000)/2000;if(prev===step)return out;prev=step;
  for(let i=0;i<arrival.length;i++)data.data[i*4+3]=Math.round(255*ease(arrival[i]-.004,arrival[i]+.005,step));
  m.putImageData(data,0,0);oc.clearRect(0,0,w,h);oc.globalCompositeOperation='source-over';oc.drawImage(source,0,0);
  oc.globalCompositeOperation='destination-in';oc.drawImage(mask,0,0,w,h);oc.globalCompositeOperation='source-over';return out;
 }
 return {source,pts,material};
}
function jarMask(img){let c=canvas(img.width,img.height),g=c.getContext('2d');let p=[[.06,.05],[.15,.02],[.40,0],[.69,0],[.88,.02],[.94,.06],[.94,.31],[.98,.38],[1,.47],[.99,.84],[.93,.91],[.82,.96],[.54,.99],[.25,.96],[.08,.9],[.02,.81],[0,.48],[.02,.37],[.06,.31]];g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*c.width,y*c.height):g.moveTo(x*c.width,y*c.height));g.closePath();g.clip();g.drawImage(img,0,0);return c}
export async function createCinema(mount){
 await document.fonts.ready;await document.fonts.load('100px Jaini','शक्ति').catch(()=>{});
 const [photo,jar]=await Promise.all([load('/assets/priyanka.webp'),load('/assets/kamakhya.webp')]);const handsImage=namasteOutline();
 const cotton=textile(900,700),red=textile(1000,750,true),portrait=portraitPhoto(photo),word=powder(wordMask()),yantra=powder(yantraMask()),hands=prepareHands(handsImage),jarImage=jarMask(jar);
 const surface=canvas(1,1),ctx=surface.getContext('2d'),camera=new THREE.PerspectiveCamera(43,1,.05,140);mount.append(surface);
 const pv=V();let w=1,h=1,dpr=1,mobile=false,last=-1;
 const P={word:V(0,0,.04),yantra:V(0,-8,.04),figure:V(0,-16,.13),cloth:V(0,-25,.04),jar:V(0,-37,.1)};
 function project(v){pv.copy(v).project(camera);return {x:(pv.x*.5+.5)*w,y:(.5-pv.y*.5)*h,z:pv.z}}
 function plane(img,center,ww,hh,opt={}){
 let n=opt.n||2, pts=[];let sw=img.width,sh=img.height;
 for(let j=0;j<=n;j++){let row=[];for(let i=0;i<=n;i++){let u=i/n,v=j/n,z=opt.warp?opt.warp(u,v):0;row.push(project(V(center.x+(u-.5)*ww,center.y+(.5-v)*hh,center.z+z)))}pts.push(row)}
 const tri=(a,b,c,ax,ay,bx,by,cx,cy)=>{if([a,b,c].some(p=>p.z>1||p.z< -1))return;let det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);let A=((b.x-a.x)*(cy-ay)-(c.x-a.x)*(by-ay))/det,B=((b.y-a.y)*(cy-ay)-(c.y-a.y)*(by-ay))/det,C=((c.x-a.x)*(bx-ax)-(b.x-a.x)*(cx-ax))/det,D=((c.y-a.y)*(bx-ax)-(b.y-a.y)*(cx-ax))/det,E=a.x-A*ax-C*ay,F=a.y-B*ax-D*ay;let mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3;let ex=p=>{let d=Math.hypot(p.x-mx,p.y-my)||1;return {x:p.x+(p.x-mx)*.8/d,y:p.y+(p.y-my)*.8/d}};a=ex(a);b=ex(b);c=ex(c);ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,E,F);ctx.drawImage(img,0,0);ctx.restore()};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=pts[j][i],b=pts[j][i+1],c=pts[j+1][i],d=pts[j+1][i+1],x=i*sw/n,y=j*sh/n,X=(i+1)*sw/n,Y=(j+1)*sh/n;tri(a,b,c,x,y,X,y,x,Y);tri(b,d,c,X,y,X,Y,x,Y)}
 }
 function coords(t){let a=mobile?1:0, d=mobile?12.5:8.4;return [
 [0,V(0,-.85,d),V(0,-.85,0)],[.055,V(-1.6,2.05,mobile?5.7:3.25),V(.2,0,.12)],[.105,V(0,-4.4,d+1),V(0,-4.4,0)],[.16,V(mobile?0:-1.7,mobile?-9.3:-8.0,d),V(mobile?0:-1.7,mobile?-9.3:-8,0)],[.21,V(0,-11.0,d+1),V(0,-11,0)],[.285,V(0,mobile?-17.4:-15.9,d),V(0,mobile?-17.4:-15.9,0)],[.345,V(0,mobile?-17.4:-15.9,d),V(0,mobile?-17.4:-15.9,0)],[.395,V(mobile?0:1.7,mobile?-17.6:-15.9,d+.35),V(mobile?0:1.7,mobile?-17.6:-15.9,0)],[.438,V(mobile?0:1.7,mobile?-17.6:-15.9,d+.35),V(mobile?0:1.7,mobile?-17.6:-15.9,0)],[.47,V(0,-21.2,d+1),V(0,-21.2,0)],[.55,V(0,-25,d+1.2),V(0,-25,0)],[.61,V(0,-26.5,d+1.2),V(0,-26.5,0)],[.66,V(0,-30.2,d+1.7),V(0,-30.2,0)],[.73,V(mobile?0:1.7,mobile?-38.9:-37.2,d),V(mobile?0:1.7,mobile?-38.9:-37.2,0)],[1,V(mobile?0:1.7,mobile?-38.9:-37.2,d),V(mobile?0:1.7,mobile?-38.9:-37.2,0)]]}
 function sample(t){let s=coords(t),i=s.findIndex((a,j)=>j<s.length-1&&t<=s[j+1][0]);if(i<0)i=s.length-2;let A=s[i],B=s[i+1],u=clamp((t-A[0])/(B[0]-A[0])),u2=u*u,u3=u2*u;const pos=k=>{const prev=s[Math.max(0,i-1)],next=s[Math.min(s.length-1,i+2)],dt=B[0]-A[0],da=B[k].clone().sub(prev[k]).multiplyScalar(.65*dt/(B[0]-prev[0])),db=next[k].clone().sub(A[k]).multiplyScalar(.65*dt/(next[0]-A[0]));if(A[k].distanceTo(B[k])<.01)return A[k];return A[k].clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(da,u3-2*u2+u).addScaledVector(B[k],-2*u3+3*u2).addScaledVector(db,u3-u2)};camera.position.copy(pos(1));camera.lookAt(pos(2));camera.updateMatrixWorld()}
 function solid(obj,pos,ww,hh,alpha=1){if(alpha<.005)return;ctx.globalAlpha=alpha;let a=project(pos),b=project(pos.clone().add(V(0,0,.075)));ctx.save();ctx.shadowColor='#60201d55';ctx.shadowBlur=8;ctx.shadowOffsetX=2;ctx.shadowOffsetY=4;plane(obj.c,pos,ww,hh);ctx.restore();if(last<.12){for(let i=1;i<5;i++)plane(obj.c,pos.clone().add(V(0,0,i*.025)),ww,hh)}ctx.globalAlpha=1}
 function pointAt(obj,center,ww,hh,i){let a=obj.pts[Math.floor(rng(i,2)*obj.pts.length)];return V(center.x+(a[0]-.5)*ww,center.y+(.5-a[1])*hh,center.z+.15)}
 function dust(from,to,pa,pb,wa,ha,wb,hb,f,opacity=1){if(opacity<=0)return;ctx.fillStyle='#b82129';ctx.globalAlpha=opacity*.88;ctx.beginPath();let N=mobile?7000:13000;for(let i=0;i<N;i++){let a=pointAt(from,pa,wa,ha,i),b=pointAt(to,pb,wb,hb,i),q=clamp(f*1.3-rng(i,14)*.3),m=q*q*(3-2*q),arc=Math.sin(m*Math.PI);a.lerp(b,m);a.x+=(rng(i,5)-.5)*1.7*arc;a.y+=(rng(i,6)-.5)*.85*arc;a.z+=.9*arc*rng(i,7);let p=project(a);if(p.z>1||p.x<0||p.x>w||p.y<0||p.y>h)continue;let r=.65+rng(i,13)*.95;ctx.rect(p.x,p.y,r,r)}ctx.fill();ctx.globalAlpha=1}
 // Grains from the previous yantra use stable source and target indices. Their
 // destination is the actual alpha strokes of the namaste outline and bangles.
 function handFlow(t,target,ww,hh,yw){
  if(t<.174||t>.29)return;
  const N=mobile?4900:9500,palette=['#94141b','#c1262a','#dc473d'];
  for(let tone=0;tone<3;tone++){
   ctx.fillStyle=palette[tone];ctx.globalAlpha=.76;ctx.beginPath();
   for(let i=tone;i<N;i+=3){
    const uv=hands.pts[Math.floor(rng(i,2)*hands.pts.length)];
    const start=.174+rng(i,15)*.035,end=handArrival(uv[0],uv[1]),q=clamp((t-start)/(end-start));
    if(q<=0||q>=1)continue;
    const a=pointAt(yantra,P.yantra,yw,yw,i),b=V(target.x+(uv[0]-.5)*ww,target.y+(.5-uv[1])*hh,target.z+.025);
    const v=q*q*(3-2*q),arc=Math.sin(q*Math.PI),loc=a.lerp(b,v);
    loc.x+=arc*(.58*Math.sin(i*.002+q*3.5)+(rng(i,8)-.5)*.62);
    loc.y+=arc*.45*(rng(i,9)-.5);loc.z+=arc*(.38+rng(i,12)*.62);
    let p=project(loc);if(p.z>1||p.z< -1||p.x<0||p.x>w||p.y<0||p.y>h)continue;
    let r=(.42+rng(i,27)*.8)*(mobile?.86:1);ctx.moveTo(p.x+r,p.y);ctx.arc(p.x,p.y,r,0,Math.PI*2);
   }ctx.fill();
  }ctx.globalAlpha=1;
 }
 function draw(t){if(!Number.isFinite(t))return;last=t;sample(t);ctx.setTransform(dpr,0,0,dpr,0,0);let mist=ease(.31,.38,t);ctx.fillStyle=mist>.5?'#cfe3e5':'#f7f5f0';ctx.fillRect(0,0,w,h);
 if(t<.39){ctx.globalAlpha=1-mist*.85;plane(cotton,V(0,-7,-.3),mobile?12:24,34,{n:3});ctx.globalAlpha=1}
 let ww=mobile?3.65:6.1,wh=ww*.5,yw=mobile?3.8:4.8,fw=mobile?3.5:4.65,fh=fw*630/600;
 const hh=mobile?Math.min(4.65,w/h*2*12.5*Math.tan(43*Math.PI/360)*.92*handsImage.height/handsImage.width):5.15,hw=hh*handsImage.width/handsImage.height,handPos=P.figure.clone().add(V(0,0,.30));
 let f=ease(.065,.15,t);
 if(t<.155){solid(word,P.word,ww,wh,1-f);if(f>0&&f<1)dust(word,yantra,P.word,P.yantra,ww,wh,yw,yw,f,1)}
 if(t>.075&&t<.285){solid(yantra,P.yantra,yw,yw,f*(1-ease(.175,.228,t)));}
 let reveal=ease(.335,.385,t), shift= (mobile?7:15)*reveal;const photoPos=P.figure.clone().add(V(0,0,-.04));
 if(t>.205&&t<.50){
  if(reveal>0){plane(portrait,photoPos,fw,fh,{n:2})}
  if(reveal<1){const panel=P.figure.clone().add(V(shift,0,.07));if(t>.31)plane(cotton,panel,mobile?8:15,14,{n:7,warp:(u,v)=>Math.sin(u*10+v*4)*.09+Math.sin(v*4)*reveal*.55});const formed=hands.material(t);if(formed){const pos=handPos.clone().add(V(shift,0,0));ctx.save();ctx.shadowColor='#8a222536';ctx.shadowBlur=4;ctx.shadowOffsetY=2;ctx.shadowOffsetX=1;plane(formed,pos,hw,hh,{n:2});ctx.restore()}
   if(reveal>0){let x=panel.x-(mobile?8:15)/2;let pts=Array.from({length:30},(_,i)=>project(V(x,panel.y+7-i*14/29,panel.z+Math.sin(i*4/29)*reveal*.55)));ctx.lineCap='round';for(let [color,width] of [['#bc171d',14],['#ebc277',3]]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke()}}}
 }
 if(t>=.174&&t<=.29)handFlow(t,handPos,hw,hh,yw);
 const cw=mobile?5.9:15,ch=mobile?10.3:7.7,tight=1-ease(.57,.645,t);const knot=(i)=>({x:mobile?(i%2?1.22:-1.22):(i-2)*2.05,y:mobile?3.1-i*1.55:(i%2?-.45:.35)});
 const warp=(u,v)=>{let x=(u-.5)*cw,y=(.5-v)*ch,z=.11*Math.sin(u*16+v*8)+.07*Math.sin(v*30-u*3);for(let i=0;i<5;i++){let k=knot(i),dx=x-k.x,dy=y-k.y,r=Math.hypot(dx,dy);z+=tight*.40*Math.exp(-r*r*.94)*(1+.82*Math.cos(Math.atan2(dy,dx)*9))*Math.min(1,r*12+.35)}return z};
 if(t>.425&&t<.715){plane(red,P.cloth,cw,ch,{n:mobile?18:20,warp});
 for(let i=0;i<5;i++){let k=knot(i),cx=k.x,cy=P.cloth.y+k.y,center=project(V(cx,cy,.55*tight));if(tight>.02){let sz=h/(mobile?12:9)*.52;let grad=ctx.createRadialGradient(center.x,center.y,0,center.x,center.y,sz*2.1);grad.addColorStop(0,'#450e15e0');grad.addColorStop(.35,'#2b090a60');grad.addColorStop(1,'#40000a00');ctx.fillStyle=grad;ctx.fillRect(center.x-sz*2.1,center.y-sz*2.1,sz*4.2,sz*4.2);
  for(let j=0;j<10;j++){let a=j*Math.PI/5,b=a+.19;ctx.beginPath();ctx.moveTo(center.x,center.y);ctx.quadraticCurveTo(center.x+Math.cos(a)*sz*.6,center.y+Math.sin(a)*sz*.6,center.x+Math.cos(b)*sz*1.85,center.y+Math.sin(b)*sz*1.85);ctx.strokeStyle=j%2?'#ff827370':'#650b1b88';ctx.lineWidth=5.5*tight;ctx.stroke()}}
 if(tight>.08){ctx.save();ctx.translate(center.x,center.y);ctx.scale(tight,tight);let kgrad=ctx.createLinearGradient(-sz*.4,0,sz*.4,sz*.9);kgrad.addColorStop(0,'#f15c54');kgrad.addColorStop(.4,'#921523');kgrad.addColorStop(.7,'#cf2630');kgrad.addColorStop(1,'#5c0914');ctx.fillStyle=kgrad;ctx.beginPath();ctx.moveTo(-sz*.07,-sz*.05);ctx.bezierCurveTo(-sz*.2,sz*.2,-sz*.63,sz*.66,-sz*.3,sz*.7);ctx.quadraticCurveTo(0,sz*.95,sz*.33,sz*.68);ctx.bezierCurveTo(sz*.66,sz*.6,sz*.08,sz*.19,sz*.07,-sz*.05);ctx.closePath();ctx.fill();ctx.strokeStyle='#e8bc81';ctx.lineWidth=1.3;ctx.stroke();ctx.restore()}let open=1-tight,threadLen=.75+open*4.2;for(let j=0;j<2;j++){ctx.beginPath();for(let s=0;s<=24;s++){let v=s/24,xx=cx+(j-.5)*.18+Math.sin(v*7+i+j*2)*(.09+open*.45),yy=cy-v*threadLen-open*2,z=.5*tight+Math.sin(v*Math.PI)*.32;let p=project(V(xx,yy,z));s?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}ctx.strokeStyle=t>.65?'#c3161c':'#e9c681';ctx.lineWidth=mobile?1.3:2;ctx.stroke()}if(tight>.3){ctx.fillStyle='#f5d9a4';ctx.beginPath();ctx.ellipse(center.x,center.y,5,3,.25,0,Math.PI*2);ctx.fill()}}
 }
 if(t>.625&&t<.75){let f=ease(.625,.746,t);ctx.fillStyle='#b6232c';ctx.globalAlpha=.92*(1-ease(.73,.75,t));ctx.beginPath();for(let i=0;i<(mobile?8500:17000);i++){let k=knot(i%5),q=clamp(f*1.35-rng(i,4)*.35),x=mix(k.x+(rng(i,1)-.5)*.5,(rng(i,2)-.5)*2.6,q)+Math.sin(q*Math.PI)*Math.sin(i)*.8,y=mix(P.cloth.y+k.y-4-rng(i,3)*2,P.jar.y-1.4+rng(i,5)*2.7,q),p=project(V(x,y,.3+Math.sin(q*Math.PI)*rng(i,6)));if(p.z<=1)ctx.rect(p.x,p.y,.65+rng(i,8)*1.2,.65+rng(i,8)*1.2)}ctx.fill();ctx.globalAlpha=1}
 if(t>.685){const fill=ease(.69,.755,t),cut=canvas(jarImage.width,jarImage.height),g=cut.getContext('2d');let y=Math.floor((1-fill)*cut.height);g.drawImage(jarImage,0,y,cut.width,cut.height-y,0,y,cut.width,cut.height-y);let p=project(P.jar.clone().add(V(0,-1.9,0)));ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.23);let r=ctx.createRadialGradient(0,0,0,0,0,h*.26);r.addColorStop(0,'#314a4960');r.addColorStop(1,'#314a4900');ctx.fillStyle=r;ctx.fillRect(-h*.26,-h*.26,h*.52,h*.52);ctx.restore();plane(cut,P.jar,mobile?3.7:4.3,mobile?3.7:4.3,{n:2})}
 return {project,knot};
 }
 function resize(){w=mount.clientWidth;h=mount.clientHeight;mobile=w<730;dpr=Math.min(devicePixelRatio||1,mobile?1.5:1.6);surface.width=w*dpr;surface.height=h*dpr;surface.style.width=w+'px';surface.style.height=h+'px';camera.aspect=w/h;camera.updateProjectionMatrix();draw(Math.max(0,last))}
 resize();return {draw,resize,camera};
}
