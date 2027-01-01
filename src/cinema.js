import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const rand=(i,j=0)=>{const n=Math.sin((i+1)*127.1+j*311.7)*43758.5453123;return n-Math.floor(n)};
const lerp=(a,b,t)=>a+(b-a)*t;
const load=url=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const W=4*923/1200,H=4, BINDI=V(-.05,3.78,.33), P=V(BINDI.x-(.442-.5)*W,BINDI.y-(.5-.118)*H,.33);
const HANDS=V(P.x+(.49-.5)*W,P.y+(.5-.47)*H,.37), BOWL=V(-.8,.363,2.55), YANTRA=V(0,3.85,-2.45), PRODUCT=V(4.00,1.625,1.98);
const PW=1.22,PH=1.217;
const shots=[
{t:0,c:V(-.80,.92,4.03),a:V(-.80,.36,2.55)},
{t:.10,c:V(-.64,2.55,4.65),a:V(-.30,1.83,.95)},
{t:.20,c:V(-.30,6.50,6.35),a:V(0,3.55,-1.95)},
{t:.31,c:V(.40,10.50,7.50),a:V(0,3.85,-2.45)},
{t:.39,c:V(.25,8.1,10.10),a:V(0,4.0,-2.1)},
{t:.53,c:V(0,4.10,12.50),a:V(0,3.65,-.8)},
{t:.60,c:V(-.12,3.90,7.40),a:V(-.02,3.55,.05)},
{t:.74,c:V(-.05,3.88,1.36),a:BINDI.clone()},
{t:.81,c:V(-.05,3.88,1.36),a:BINDI.clone()},
{t:.865,c:V(-.12,3.02,5.45),a:V(0,2.42,.30)},
{t:.90,c:V(.25,2.47,2.70),a:V(0,2.19,.72)},
{t:.95,c:V(1.74,1.92,4.04),a:V(2.58,1.21,2.35)},
{t:1,c:V(3.95,1.83,4.30),a:V(4.00,1.33,1.98)}
];
const at=(i,k)=>shots[Math.max(0,Math.min(shots.length-1,i))][k];
function derivative(i,k){if(i===0||i===shots.length-1||i===7||i===8)return V();return at(i+1,k).clone().sub(at(i-1,k)).divideScalar(shots[i+1].t-shots[i-1].t)}
export function sampleCamera(t,k){let i=shots.findIndex((s,j)=>j<shots.length-1&&t<=shots[j+1].t);if(i<0)i=shots.length-2;const A=shots[i],B=shots[i+1],dt=B.t-A.t,u=clamp((t-A.t)/dt),u2=u*u,u3=u2*u;return A[k].clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(derivative(i,k),(u3-2*u2+u)*dt).addScaledVector(B[k],-2*u3+3*u2).addScaledVector(derivative(i+1,k),(u3-u2)*dt)}
function preparePortrait(img){
 const source=canvas(img.width,img.height), cx=source.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0);const raw=cx.getImageData(0,0,source.width,source.height);
 const out=canvas(source.width,source.height),ctx=out.getContext('2d'), frame=ctx.createImageData(source.width,source.height);let last=-1;
 // The alpha channel is copied unchanged at every lighting value. Soft light is RGB only.
 function update(t){const f=Math.round(smooth(.755,.805,t)*36)/36;if(f===last)return false;last=f;const r=raw.data,d=frame.data,w=source.width,h=source.height;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const u=x/w,v=y/h;let light=f===0?0:f===1?1:1-smooth(f*1.30-.07,f*1.30+.16,Math.hypot((u-.442)*.79,v-.118));const side=Math.exp(-Math.pow((u-.14)/.27,2))*.65;const red=r[i],green=r[i+1],blue=r[i+2];
  // Reduce the source cutout's magenta extraction fringe, not the person or skin.
  const fringe=blue>green*1.55&&red>green*1.5&&blue>red*.90&&(r[i+3]<245||u<.27||u>.55);const rr=fringe?red*.78:red,gg=fringe?green*.87:green,bb=fringe?blue*.49:blue;
  const foot=smooth(.84,1,v);d[i]=lerp(lerp(3+rr*.035+side*rr*.095,rr,light),11,foot);d[i+1]=lerp(lerp(2+gg*.031,gg,light),8,foot);d[i+2]=lerp(lerp(3+bb*.034,bb,light),9,foot);d[i+3]=r[i+3];
  }ctx.putImageData(frame,0,0);return true;
 }update(0);return {out,update};
}
function prepareProduct(img){
 const src=canvas(img.width,img.height),ctx=src.getContext('2d',{willReadFrequently:true});
 // Only crop the photograph outside its actual container silhouette, preserving the label.
 const poly=[[.06,.05],[.15,.02],[.40,0],[.69,0],[.88,.02],[.94,.06],[.94,.31],[.98,.38],[1,.47],[.99,.84],[.93,.91],[.82,.96],[.54,.99],[.25,.96],[.08,.9],[.02,.81],[0,.48],[.02,.37],[.06,.31]];
 ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x*img.width,y*img.height):ctx.moveTo(x*img.width,y*img.height));ctx.closePath();ctx.clip();ctx.drawImage(img,0,0);
 const raw=ctx.getImageData(0,0,src.width,src.height),out=canvas(src.width,src.height),oc=out.getContext('2d');let last=-1;
 function update(t){const f=Math.round(smooth(.945,.992,t)*80)/80;if(f===last)return false;last=f;oc.clearRect(0,0,out.width,out.height);if(f>0){const y=Math.round(out.height*(1-f));oc.drawImage(src,0,y,out.width,out.height-y,0,y,out.width,out.height-y)}return true}
 update(0);return {src,raw,out,update};
}
async function yantraTargets(N){const svg=await fetch('/assets/kali-yantra.svg').then(r=>r.text()),el=document.createElement('div');el.style.cssText='position:absolute;left:-9999px;top:-9999px;visibility:hidden';el.innerHTML=svg;document.body.append(el);const paths=[...el.querySelectorAll('[data-part]')],lens=paths.map(p=>p.getTotalLength()),length=lens.reduce((a,b)=>a+b,0),target=new Float32Array(N*3);
 for(let i=0;i<N;i++){let d=(i+.5)/N*length,j=0;while(j<paths.length-1&&d>lens[j])d-=lens[j++];const p=paths[j].getPointAtLength(d);const k=i*3;target[k]=YANTRA.x+p.x*3.55/153+(rand(i,12)-.5)*.027;target[k+1]=YANTRA.y-p.y*3.55/153+(rand(i,13)-.5)*.027;target[k+2]=YANTRA.z+(rand(i,14)-.5)*.035;}el.remove();return target}
export async function createCinema(mount,mobile){
 const [photo,jar,marble]=await Promise.all([load('/assets/priyanka.webp'),load('/assets/kamakhya.webp'),load('/assets/marble.webp')]);
 const portrait=preparePortrait(photo),product=prepareProduct(jar);
 let gpu=true,renderer,ctx,screen;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.4:1.8));renderer.setClearColor(0x0b0809,0);mount.append(renderer.domElement)}catch{gpu=false;screen=canvas(1,1);ctx=screen.getContext('2d');mount.append(screen)}
 const camera=new THREE.PerspectiveCamera(48,1,.035,90), scene=new THREE.Scene();
 const count=gpu?(mobile?15000:24000):(mobile?8500:15500), target=await yantraTargets(count);
 const pos=new Float32Array(count*3),alpha=new Float32Array(count),grain=new Float32Array(count),color=new Float32Array(count*3),bowl=new Float32Array(count*3),photoTarget=new Float32Array(count*3),noise=new Float32Array(count*4);
 const redPalette=[[.32,.018,.027],[.47,.022,.034],[.63,.035,.045],[.78,.065,.055],[.87,.12,.075]];
 for(let i=0;i<count;i++){let k=i*3,n=i*4,a=rand(i,1)*Math.PI*2,r=Math.sqrt(rand(i,2))*.47;noise.set([rand(i,3),rand(i,4),rand(i,5),rand(i,6)],n);grain[i]=.005+Math.pow(rand(i,7),3)*.012;const c=redPalette[Math.min(4,Math.floor(rand(i,8)*5))];color.set(c,k);bowl.set([BOWL.x+Math.cos(a)*r,BOWL.y+.025+(1-r/.47)*.09*rand(i,9),BOWL.z+Math.sin(a)*r],k);
  let x,y,lim=0;do{x=Math.floor(rand(i,20+lim*2)*product.src.width);y=Math.floor(rand(i,21+lim*2)*product.src.height);lim++}while(product.raw.data[(y*product.src.width+x)*4+3]<128&&lim<48);
  photoTarget.set([PRODUCT.x+(x/product.src.width-.5)*PW,PRODUCT.y+(.5-y/product.src.height)*PH,PRODUCT.z+.045+(rand(i,10)-.5)*.045],k)
 }
 let points,portraitTex,productTex,pointMat;let w=1,h=1,dpr=1;
 if(gpu){
  const tex=c=>{let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
  portraitTex=tex(portrait.out);productTex=tex(product.out);
  const plane=(texture,width,height,center)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.025,depthWrite:true,side:THREE.DoubleSide}));m.position.copy(center);m.renderOrder=1;scene.add(m);return m};
  plane(portraitTex,W,H,P);plane(productTex,PW,PH,PRODUCT);
  const lit=new THREE.MeshStandardMaterial({color:0x927448,roughness:.48,metalness:.48});
  const profile=[[0,.03],[.23,.03],[.27,.07],[.39,.17],[.50,.31],[.53,.35],[.51,.37],[.48,.35],[.37,.19],[.24,.09],[0,.09]];
  const bowlMesh=new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),48),lit);bowlMesh.position.set(BOWL.x,0,BOWL.z);scene.add(bowlMesh);
  const base=new THREE.Mesh(new THREE.CircleGeometry(.48,48),new THREE.MeshStandardMaterial({color:0x51361e,roughness:1}));base.rotation.x=-Math.PI/2;base.position.copy(BOWL);base.position.y=.33;scene.add(base);
  const t=new THREE.Texture(marble);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,3);
  const stone=new THREE.Mesh(new THREE.BoxGeometry(2.65,.16,1.46),new THREE.MeshStandardMaterial({color:0x70656a,map:t,roughness:.66}));stone.position.set(PRODUCT.x,.92,2.24);scene.add(stone);
  const front=new THREE.Mesh(new THREE.BoxGeometry(2.50,.74,1.32),new THREE.MeshStandardMaterial({color:0x191416,roughness:.88}));front.position.set(PRODUCT.x,.46,2.24);scene.add(front);
  scene.add(new THREE.AmbientLight(0xffddd0,1.0));const l=new THREE.DirectionalLight(0xffc3a4,2.1);l.position.set(-3,6,4);scene.add(l);const rim=new THREE.DirectionalLight(0xff3326,1.8);rim.position.set(4,3,-3);scene.add(rim);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aAlpha',new THREE.BufferAttribute(alpha,1));g.setAttribute('aSize',new THREE.BufferAttribute(grain,1));g.setAttribute('aColor',new THREE.BufferAttribute(color,3));
  pointMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,uniforms:{uHeight:{value:1}},vertexShader:`attribute float aAlpha,aSize;attribute vec3 aColor;uniform float uHeight;varying float vAlpha;varying vec3 vColor;
    void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*uHeight*projectionMatrix[1][1]/max(.14,-mv.z),.70,4.5);vAlpha=aAlpha;vColor=aColor;}`,fragmentShader:`varying float vAlpha;varying vec3 vColor;void main(){float r=length(gl_PointCoord-.5);if(r>.5||vAlpha<.005)discard;float a=(1.-smoothstep(.19,.5,r))*vAlpha;gl_FragColor=vec4(vColor,a);}`});
  points=new THREE.Points(g,pointMat);points.frustumCulled=false;points.renderOrder=5;scene.add(points)
 }
 const temp=V(); const projected=V();
 function updatePoints(t,seconds,open){const rise=smooth(0,.17,t),centerX=lerp(BOWL.x,0,rise),centerY=lerp(BOWL.y,4.42,rise),centerZ=lerp(BOWL.z,-.65,rise),gather=smooth(.53,.64,t),stream=smooth(.64,.744,t);
  const drawStart=.15,drawSpan=.20;const inHands=t>=.872;
  for(let i=0;i<count;i++){let k=i*3,n=i*4,s=noise[n],a=noise[n+1],b=noise[n+2],c=noise[n+3];let x,y,z,A=.86;
   if(inHands){
    const f=smooth(.878+s*.035,.958+s*.025,t),on=smooth(.872,.892,t);
    x=lerp(HANDS.x,photoTarget[k],f)+Math.sin(f*Math.PI)*(.20+(a-.5)*.52);
    y=lerp(HANDS.y,photoTarget[k+1],f)+Math.sin(f*Math.PI)*(.46+(b-.5)*.27);
    z=lerp(HANDS.z,photoTarget[k+2],f)+Math.sin(f*Math.PI)*(.45+(c-.5)*.30);
    x+=(a-.5)*.07*(1-f);y+=(b-.5)*.08*(1-f);z+=(c-.5)*.08*(1-f);
    A=on*(1-smooth(.955,.999,t))*(.6+s*.4);
   }else{
    const spread=(.14+.53*rise)*(i%7===0?1.9:1), r=Math.cbrt(s),ang=a*Math.PI*2,polar=2*b-1,rim=Math.sqrt(1-polar*polar);
    const drift=(t<.14?1-smooth(.08,.14,t):0),float=(.10+open*.08)*drift;
    const cx=centerX+Math.cos(ang)*r*rim*spread*1.15,cy=centerY+polar*r*spread*.58+float*Math.sin(seconds*.45+s*12),cz=centerZ+Math.sin(ang)*r*rim*spread*.80;
    const lift=smooth(0,.10,t)*.99+open*.07*(1-smooth(0,.025,t))*(i%7===0?1:0);
    x=lerp(bowl[k],cx,lift);y=lerp(bowl[k+1],cy,lift);z=lerp(bowl[k+2],cz,lift);
    const f=smooth(drawStart+drawSpan*i/count,drawStart+drawSpan*i/count+.045,t);
    x=lerp(x,target[k],f);y=lerp(y,target[k+1],f)+Math.sin(f*Math.PI)*.18;z=lerp(z,target[k+2],f);
    x=lerp(x,YANTRA.x+(a-.5)*.045,gather);y=lerp(y,YANTRA.y+(b-.5)*.045,gather);z=lerp(z,YANTRA.z+(c-.5)*.045,gather);
    if(t>.64){const travel=smooth(.638+s*.021,.735+s*.009,t),trail=(1-travel)*Math.sin(travel*Math.PI);
      x=lerp(YANTRA.x,BINDI.x,travel)+(a-.5)*(.018*(1-travel)+.045*trail);y=lerp(YANTRA.y,BINDI.y,travel)+trail*.13+(b-.5)*.018*(1-travel);z=lerp(YANTRA.z,BINDI.z,travel)+(c-.5)*.022*(1-travel);A*=1-smooth(.739,.751,t)}
    // fine matte dust, denser lines and restrained brightness
    A*=i%7===0?.30:1;
   }
   pos[k]=x;pos[k+1]=y;pos[k+2]=z;alpha[i]=A
  }
 }
 function project(v){projected.copy(v).project(camera);return {x:(projected.x*.5+.5)*w,y:(.5-projected.y*.5)*h,z:projected.z}}
 function polygon(poly,fill){const p=poly.map(project);if(p.some(v=>v.z>1||v.z< -1))return;ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 // Perspective texture projection with a subdivided triangle mesh. This is the same actual camera,
 // not a CSS zoom or static slideshow. CPU path for browsers that do not provide WebGL.
 function textured(img,center,ww,hh,vertical=true){
  const parts=vertical?5:3,sw=img.width,sh=img.height;
  function point(u,v){return vertical?project(V(center.x+(u-.5)*ww,center.y+(.5-v)*hh,center.z)):project(V(center.x+(u-.5)*ww,center.y,center.z+(v-.5)*hh))}
  function tri(a,b,c,ax,ay,bx,by,cx,cy){if([a,b,c].some(p=>p.z>1||p.z< -1))return;const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);const A=((b.x-a.x)*(cy-ay)-(c.x-a.x)*(by-ay))/det,B=((b.y-a.y)*(cy-ay)-(c.y-a.y)*(by-ay))/det,C=((c.x-a.x)*(bx-ax)-(b.x-a.x)*(cx-ax))/det,D=((c.y-a.y)*(bx-ax)-(b.y-a.y)*(cx-ax))/det,E=a.x-A*ax-C*ay,F=a.y-B*ax-D*ay;const mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3;const expand=p=>{const d=Math.hypot(p.x-mx,p.y-my)||1;return {x:p.x+(p.x-mx)*1.35/d,y:p.y+(p.y-my)*1.35/d}};const aa=expand(a),bb=expand(b),cc=expand(c);ctx.save();ctx.beginPath();ctx.moveTo(aa.x,aa.y);ctx.lineTo(bb.x,bb.y);ctx.lineTo(cc.x,cc.y);ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,E,F);ctx.drawImage(img,0,0);ctx.restore()}
  for(let i=0;i<parts;i++)for(let j=0;j<parts;j++){const u=i/parts,v=j/parts,u1=(i+1)/parts,v1=(j+1)/parts,a=point(u,v),b=point(u1,v),c=point(u,v1),d=point(u1,v1);tri(a,b,c,u*sw,v*sh,u1*sw,v*sh,u*sw,v1*sh);tri(b,d,c,u1*sw,v*sh,u1*sw,v1*sh,u*sw,v1*sh)}
 }
 function circle(center,r,fill){const p=Array.from({length:40},(_,i)=>V(center.x+r*Math.cos(i*Math.PI/20),center.y,center.z+r*Math.sin(i*Math.PI/20)));polygon(p,fill)}
 const ring=(r,y)=>Array.from({length:48},(_,i)=>V(BOWL.x+r*Math.cos(i*Math.PI/24),y,BOWL.z+r*Math.sin(i*Math.PI/24)));
 function drawBowl(){const top=ring(.53,.35),bottom=ring(.26,.065);let faces=[];for(let i=0;i<48;i++){const j=(i+1)%48,vertices=[bottom[i],bottom[j],top[j],top[i]];const depth=vertices.reduce((s,p)=>s+project(p).z,0)/4;faces.push({vertices,depth,i})}faces.sort((a,b)=>b.depth-a.depth);for(const face of faces){const v=.45+.55*Math.max(0,Math.sin(face.i*Math.PI/24+.8));polygon(face.vertices,`rgb(${Math.round(140*v)},${Math.round(105*v)},${Math.round(62*v)})`)}circle(V(BOWL.x,.354,BOWL.z),.53,'#a28251');circle(V(BOWL.x,.359,BOWL.z),.48,'#51361e')}
 function drawTable(){polygon([V(PRODUCT.x-1.325,.84,2.97),V(PRODUCT.x+1.325,.84,2.97),V(PRODUCT.x+1.325,.10,2.97),V(PRODUCT.x-1.325,.10,2.97)],'#1c1719');polygon([V(PRODUCT.x-1.325,1,2.97),V(PRODUCT.x+1.325,1,2.97),V(PRODUCT.x+1.325,.84,2.97),V(PRODUCT.x-1.325,.84,2.97)],'#21191b');textured(marble,V(PRODUCT.x,1,2.24),2.65,1.46,false)}
 function cpuPoints(behind){const palettes=['#701017','#8c1118','#ab1721','#c32527','#d83f31'];for(let c=0;c<5;c++){ctx.fillStyle=palettes[c];ctx.beginPath();for(let i=c;i<count;i+=5){let k=i*3;if(alpha[i]<.015||((pos[k+2]<P.z)!=behind))continue;temp.set(pos[k],pos[k+1],pos[k+2]);projected.copy(temp).applyMatrix4(camera.matrixWorldInverse);const depth=-projected.z;if(depth<.05)continue;const p=project(temp);if(p.x<-10||p.x>w+10||p.y<-10||p.y>h+10||p.z>1)continue;const r=Math.max(.38,Math.min(2.05,grain[i]*h*camera.projectionMatrix.elements[5]/depth*.42))*Math.min(1,alpha[i]*1.4);ctx.moveTo(p.x+r,p.y);ctx.arc(p.x,p.y,r,0,Math.PI*2)}ctx.globalAlpha=.80;ctx.fill();ctx.globalAlpha=1}}
 function drawCPU(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  // The distant red field is environment light, never a cut between scenes.
  cpuPoints(true);textured(portrait.out,P,W,H);drawTable();textured(product.out,PRODUCT,PW,PH);drawBowl();cpuPoints(false)
 }
 let nowT=0,nowS=0,nowOpen=1;
 function resize(){w=mount.clientWidth;h=mount.clientHeight;camera.aspect=w/h;camera.fov=camera.aspect<1?62:48;camera.updateProjectionMatrix();if(gpu){renderer.setSize(w,h,false);pointMat.uniforms.uHeight.value=h*renderer.getPixelRatio()}else{dpr=Math.min(devicePixelRatio,1.5);screen.width=w*dpr;screen.height=h*dpr;screen.style.width=w+'px';screen.style.height=h+'px'}draw(nowT,nowS,nowOpen)}
 function draw(t,seconds=0,open=1){nowT=t;nowS=seconds;nowOpen=open;const c=sampleCamera(t,'c'),a=sampleCamera(t,'a');const narrow=Math.max(0,1-camera.aspect),wide=Math.max(0,Math.min(1,(t-.10)/.14,(.70-t)/.14));c.addScaledVector(c.clone().sub(a),narrow*(.25+.52*wide));
  // Lens framing only: keep the approved physical shot and reserve space for readable copy.
  const final=smooth(.94,1,t),reveal=smooth(.81,.865,t)*(1-smooth(.865,.90,t));if(camera.aspect>=1){a.x+=final*.59+reveal*.85;c.x+=final*.45;c.z+=final*.48;a.y+=final*.17}else {a.y-=final*.40+reveal*.33;c.z+=final*.32}
  camera.position.copy(c);camera.lookAt(a);camera.updateMatrixWorld();camera.matrixWorldInverse.copy(camera.matrixWorld).invert();updatePoints(t,seconds,open);
  const dirtyPortrait=portrait.update(t),dirtyProduct=product.update(t);
  if(gpu){if(dirtyPortrait)portraitTex.needsUpdate=true;if(dirtyProduct)productTex.needsUpdate=true;points.geometry.attributes.position.needsUpdate=true;points.geometry.attributes.aAlpha.needsUpdate=true;renderer.render(scene,camera)}else drawCPU()
 }
 resize();
 if(gpu)renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();window.dispatchEvent(new Event('cinema-failed'))});
 mount.dataset.renderer=gpu?'webgl':'canvas-perspective';
 return {draw,resize,dispose(){if(gpu){renderer.dispose();renderer.domElement.remove()}else screen.remove()}}
}
