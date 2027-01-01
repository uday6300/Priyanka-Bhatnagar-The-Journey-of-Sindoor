import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const rand=(i,j=0)=>{const x=Math.sin((i+1)*127.1+j*311.7)*43758.5453123;return x-Math.floor(x)};
const load=async url=>{const t=await new THREE.TextureLoader().loadAsync(url);t.colorSpace=THREE.SRGBColorSpace;return t};
export async function createCinema(mount,mobile){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.setClearColor(0x0B0809,0);
  mount.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);
  camera.position.set(0,0,8);camera.lookAt(0,0,0);
  const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.035).texture;scene.environmentIntensity=.65;room.dispose();pmrem.dispose();
  const [photo,label,marble,svgText]=await Promise.all([load('/assets/priyanka.webp'),load('/assets/label.webp'),load('/assets/marble.webp'),fetch('/assets/kali-yantra.svg').then(r=>r.text())]);
  const el=document.createElement('div');el.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none';el.innerHTML=svgText;document.body.append(el);
  const paths=[...el.querySelectorAll('[data-part]')];
  const lens=paths.map(p=>p.getTotalLength()),length=lens.reduce((a,b)=>a+b,0);
  const count=mobile?4000:12000,geo=new THREE.BufferGeometry(),positions=new Float32Array(count*3),target=new Float32Array(count*3),seeds=new Float32Array(count*4),order=new Float32Array(count);
  for(let i=0;i<count;i++){
    let dist=(i+.5)/count*length,j=0;
    while(j<paths.length-1&&dist>lens[j])dist-=lens[j++];
    let p=paths[j].getPointAtLength(dist);
    const r=Math.pow(rand(i,1),1.35),a=rand(i,2)*Math.PI*2;
    const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    positions.set([dx*.40,dy*.115+dx*dx*.066,(rand(i,3)-.5)*.22],i*3);
    target.set([p.x/153,-p.y/153,0],i*3);
    seeds.set([rand(i,4),rand(i,5),rand(i,6),rand(i,7)],i*4);
    order[i]=i/count;
  }el.remove();
  geo.setAttribute('position',new THREE.BufferAttribute(positions,3));geo.setAttribute('aTarget',new THREE.BufferAttribute(target,3));geo.setAttribute('aSeed',new THREE.BufferAttribute(seeds,4));geo.setAttribute('aOrder',new THREE.BufferAttribute(order,1));
  const U={uT:{value:0},uClock:{value:0},uOpen:{value:1},uScale:{value:.58},uYantraY:{value:.15},uYantraX:{value:0},uBindi:{value:new THREE.Vector2()},uHands:{value:new THREE.Vector2()},uJar:{value:new THREE.Vector2()},uDpr:{value:renderer.getPixelRatio()},uJarScale:{value:1},uAspect:{value:1},uPixelScale:{value:1}};
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:true,vertexShader:`
  attribute vec3 aTarget;attribute vec4 aSeed;attribute float aOrder;
  uniform float uT,uClock,uOpen,uScale,uYantraY,uYantraX,uDpr,uJarScale,uAspect,uPixelScale;uniform vec2 uBindi,uHands,uJar;
  varying float vAlpha,vSeed,vGrain;
  void main(){
    float t=uT;
    float spread=min(1.,uAspect*1.8);
    vec3 cloud=vec3(position.x*spread,position.y,position.z)+vec3(0.,.67,.20);
    float drift=1.-smoothstep(.17,.97,t);
    cloud.xy+=vec2(sin(aSeed.x*42.+uClock*.50),cos(aSeed.y*33.+uClock*.41))*.023*drift;
    cloud.y+=.32*(1.-uOpen);
    cloud.x*=.64+.36*uOpen;
    vAlpha=uOpen;
    float tilt=1.-.55*smoothstep(.64,1.06,t)+.55*smoothstep(1.70,1.98,t);
    float draw=smoothstep(0.,1.,clamp(((t-1.)-aOrder*.71)/.115,0.,1.));
    vec2 grain=vec2(aSeed.x-.5,aSeed.y-.5)*.006;
    vec3 yantra=vec3(aTarget.x*uScale+uYantraX+grain.x,aTarget.y*uScale*tilt+uYantraY+grain.y,-.34);
    vec3 q=mix(cloud,yantra,draw);
    // Powder follows an arc ahead of its assigned line, then settles without spinning the yantra.
    float arc=sin(draw*3.14159265);
    q.x+=arc*(.08+.16*aSeed.z)*sin(aOrder*21.+aSeed.y*5.);
    q.y+=arc*(.15+.13*aSeed.x);
    q.z+=arc*.32;
    float gather=smoothstep(2.04,2.31,t);
    vec2 center=vec2(uYantraX,uYantraY);
    vec2 curl=vec2(-aTarget.y,aTarget.x)*sin(gather*3.14159265)*.045;
    q=mix(q,vec3(center+grain*.45,.27),gather);
    q.xy+=curl;
    float arrive=smoothstep(2.32,2.50,t);
    vec2 bindiMove=mix(center,uBindi,arrive);
    bindiMove.y+=sin(arrive*3.14159265)*.09;
    if(t>=2.32) q=mix(q,vec3(bindiMove+grain*.35,.32),smoothstep(2.32,2.36,t));
    vAlpha*=1.-smoothstep(2.50,2.60,t);
    // After the portrait hold, a new visible portion of the same cloud comes from her hands.
    if(t>=2.99){
      float onset=smoothstep(2.99,3.15,t);
      float delay=aSeed.x*.14;
      float flow=smoothstep(0.,1.,clamp((t-3.10-delay)/.34,0.,1.));
      vec2 start=uHands+vec2((aSeed.y-.5)*.07,(aSeed.z-.5)*.06);
      vec2 end=uJar+vec2((aSeed.y-.5)*.17*uJarScale,(aSeed.w-.5)*.025*uJarScale);
      vec2 bend=mix(start,end,flow);bend.y+=sin(flow*3.14159)*(.20+aSeed.z*.11);
      bend.x+=sin(flow*3.14159)*(aSeed.z-.5)*.12;
      q=vec3(bend,.38);
      vAlpha=onset*(1.-smoothstep(.88,1.,flow));
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    float sparkle=.55+pow(aSeed.z,2.9)*2.55;
    gl_PointSize=max(1.,sparkle*uDpr*uPixelScale*(1.-gather*.30*(1.-step(2.99,t))));
    vSeed=aSeed.w;vGrain=aSeed.x;
  }`,fragmentShader:`
  varying float vAlpha,vSeed,vGrain;
  void main(){
    vec2 xy=gl_PointCoord-.5;
    float r=length(xy*vec2(1.,.86+vGrain*.3));if(r>.5)discard;
    float grain=1.-smoothstep(.15,.5,r);
    float a=grain*vAlpha*(.35+vSeed*.65);
    vec3 c=mix(vec3(.32,.017,.035),vec3(.91,.10,.11),vSeed);
    c=mix(c,vec3(1.,.30,.20),pow(vSeed,7.)*.85);
    gl_FragColor=vec4(c,a);
  }`});
  const points=new THREE.Points(geo,mat);points.frustumCulled=false;points.renderOrder=10;scene.add(points);
  const portraitMat=new THREE.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{uPhoto:{value:photo},uLight:{value:0},uOpacity:{value:1}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
    varying vec2 vUv;uniform sampler2D uPhoto;uniform float uLight,uOpacity;
    void main(){vec4 c=texture2D(uPhoto,vUv);if(c.a*uOpacity<.035)discard;
    float edge=1.-min(min(texture2D(uPhoto,vUv+vec2(.004,0.)).a,texture2D(uPhoto,vUv-vec2(.004,0.)).a),min(texture2D(uPhoto,vUv+vec2(0.,.004)).a,texture2D(uPhoto,vUv-vec2(0.,.004)).a));
    float d=distance(vUv,vec2(.442,.882));float lit=smoothstep(d-.18,d+.18,uLight*1.55);
    vec3 dark=mix(vec3(.009,.006,.008),c.rgb*.095,.42)+vec3(.42,.022,.030)*edge;
    vec3 actual=c.rgb;float fringe=step(.15,c.b-c.g)*step(.10,c.r-c.g)*edge;actual=mix(actual,vec3(.17,.025,.034),fringe*.8);
    vec3 rgb=mix(dark,actual,lit);
    gl_FragColor=vec4(rgb,c.a*uOpacity*smoothstep(0.,.21,vUv.y));
    #include <colorspace_fragment>
    }`});
  const portrait=new THREE.Mesh(new THREE.PlaneGeometry(1,1),portraitMat);portrait.position.z=-.15;portrait.renderOrder=1;scene.add(portrait);
  const ambient=new THREE.AmbientLight(0xffead8,.65), key=new THREE.DirectionalLight(0xffead6,2.7),rim=new THREE.DirectionalLight(0xff302b,4.0);
  key.position.set(2,4,5);rim.position.set(-3,2,-3);scene.add(ambient,key,rim);
  const jar=new THREE.Group();jar.visible=false;scene.add(jar);
  const standard=(color,roughness=.45,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const glassMat=new THREE.MeshPhysicalMaterial({color:0xffd8c7,roughness:.12,metalness:.12,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false,clearcoat:1,envMapIntensity:1.55});
  function lathe(profile,material){const m=new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),material);jar.add(m);return m}
  lathe([[0,-.30],[.29,-.30],[.39,-.27],[.42,-.21],[.42,.12],[.40,.22],[.33,.25],[.32,.30],[.37,.30],[.37,.23],[.43,.19],[.45,.10],[.45,-.21],[.42,-.29],[.31,-.33],[0,-.33]],glassMat);
  const textureCanvas=document.createElement('canvas');textureCanvas.width=128;textureCanvas.height=128;
  const ctx=textureCanvas.getContext('2d');ctx.fillStyle='#9b1018';ctx.fillRect(0,0,128,128);
  for(let i=0;i<2400;i++){const value=Math.floor(100+rand(i,12)*120);ctx.fillStyle='rgb('+value+','+(6+Math.floor(rand(i,13)*26))+','+(10+Math.floor(rand(i,14)*21))+')';const x=rand(i,15)*128,y=rand(i,16)*128;ctx.fillRect(x,y,.4+rand(i,17)*1.5,.4+rand(i,18)*1.5)}
  const powderTexture=new THREE.CanvasTexture(textureCanvas);powderTexture.colorSpace=THREE.SRGBColorSpace;powderTexture.wrapS=powderTexture.wrapT=THREE.RepeatWrapping;powderTexture.repeat.set(3,2);
  const powderMaterial=standard(0xffffff,.94);powderMaterial.map=powderTexture;
  const powder=lathe([[0,-.25],[.35,-.25],[.39,-.20],[.39,.04],[.36,.10],[0,.125]],powderMaterial);powder.position.y=-.02;
  // The cropped label is the original photograph, not a replacement design.
  const labelMesh=new THREE.Mesh(new THREE.CylinderGeometry(.453,.453,.25,64,1,true,-Math.PI*.27,Math.PI*.54),new THREE.MeshStandardMaterial({map:label,roughness:.82,side:THREE.DoubleSide}));
  labelMesh.position.y=-.04;jar.add(labelMesh);
  const lid=new THREE.Group();jar.add(lid);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.386,.386,.15,64),standard(0x151112,.32,.30));cap.position.y=.075;lid.add(cap);
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(.389,.389,.022,64),standard(0xb59046,.31,.76));ring.position.y=.007;lid.add(ring);
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(.345,.023,12,64),standard(0x90765c,.23,.52));mouth.rotation.x=Math.PI/2;mouth.position.y=.275;jar.add(mouth);
  marble.wrapS=marble.wrapT=THREE.RepeatWrapping;marble.repeat.set(1.7,2);
  const tabletop=new THREE.Mesh(new THREE.BoxGeometry(5,.11,2.8),new THREE.MeshStandardMaterial({map:marble,color:0x70676b,roughness:.6,envMapIntensity:.5}));tabletop.visible=false;scene.add(tabletop);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
  const sc=shadowCanvas.getContext('2d'),grad=sc.createRadialGradient(64,64,4,64,64,64);grad.addColorStop(0,'rgba(0,0,0,.84)');grad.addColorStop(.55,'rgba(0,0,0,.49)');grad.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=grad;sc.fillRect(0,0,128,128);
  const contactShadow=new THREE.Mesh(new THREE.PlaneGeometry(1.35,.92),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
  contactShadow.rotation.x=-Math.PI/2+.12;scene.add(contactShadow);
  const mouthWorld=new THREE.Vector3();

  let aspect=1,jScale=.82,jarX=0,jarY=.23,photoW=1,photoH=1,photoY=.1;
  function resize(){
    const w=mount.clientWidth,h=mount.clientHeight;aspect=w/h;
    camera.left=-aspect;camera.right=aspect;camera.top=1;camera.bottom=-1;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    photoH=mobile?Math.min(1.64,aspect*2/.769):1.76;
    photoW=photoH*923/1200;photoY=mobile?.83-photoH/2:.89-photoH/2;
    portrait.scale.set(photoW,photoH,1);portrait.position.set(0,photoY,-.15);
    U.uAspect.value=aspect;U.uPixelScale.value=mobile?.95:1.10;U.uScale.value=mobile?Math.min(aspect*.87,.62):Math.min(aspect*.37,.72);U.uYantraY.value=mobile?.19:0;
    U.uBindi.value.set((.442-.5)*photoW,photoY+(.5-.118)*photoH);
    U.uHands.value.set((.49-.5)*photoW,photoY+(.5-.46)*photoH);
    jScale=mobile?Math.min(1,aspect*1.75):1.22;jarX=mobile?0:-aspect*.47;jarY=mobile?.27:.02;
    U.uJarScale.value=jScale;U.uJar.value.set(jarX,jarY+.27*jScale);
    jar.scale.setScalar(jScale);jar.position.set(jarX,jarY,0);
    tabletop.position.set(jarX,jarY-.36*jScale,-.08);tabletop.rotation.x=.13;
  }
  resize();
  let current=0,opening=0,active=true,pointer=0;
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();window.dispatchEvent(new Event('cinema-failed'))});
  window.addEventListener('pointermove',e=>{pointer=(e.clientX/innerWidth-.5)*.205});
  function draw(t,seconds,open=1){
    if(!active)return;current=t;opening=open;U.uT.value=t;U.uClock.value=seconds;U.uOpen.value=open;
    const moveRight=mobile?0:smooth(1.04,1.48,t)*(1-smooth(1.78,2.22,t));
    U.uYantraX.value=aspect*.43*moveRight;
    U.uYantraY.value=mobile?.19:0;
    const portraitX=mobile?0:-aspect*.45*smooth(2.72,2.94,t);
    portrait.position.x=portraitX;
    U.uBindi.value.set(portraitX+(.442-.5)*photoW,photoY+(.5-.118)*photoH);
    U.uHands.value.set(portraitX+(.49-.5)*photoW,photoY+(.5-.46)*photoH);
    portraitMat.uniforms.uLight.value=smooth(2.46,2.72,t);
    portraitMat.uniforms.uOpacity.value=(1-smooth(.85,1.11,t))+.63*smooth(1.72,2.0,t)-.63*smooth(2.08,2.34,t)+smooth(2.32,2.46,t)-smooth(3.02,3.26,t);
    portrait.visible=portraitMat.uniforms.uOpacity.value>.002;
    jar.visible=tabletop.visible=contactShadow.visible=t>3.04;
    const entry=smooth(3.04,3.28,t),closed=smooth(3.58,3.77,t);
    jar.position.y=jarY-(1-entry)*.50;jar.scale.setScalar(jScale*(.84+.16*entry));
    jar.rotation.set(.16,-.12+.47*smooth(3.69,4,t)+(mobile?0:pointer),0);
    lid.position.set((1-closed)*.55,.30+(1-closed)*.31,0);
    lid.rotation.z=(1-closed)*-.26;
    powder.scale.y=.62+.38*smooth(3.20,3.58,t);
    tabletop.position.y=jarY-.40*jScale-(1-entry)*.50;
    contactShadow.position.set(jarX,tabletop.position.y+.067,.06);
    contactShadow.scale.setScalar(jScale);jar.updateMatrixWorld(true);mouthWorld.set(0,.28,0).applyMatrix4(jar.matrixWorld);U.uJar.value.set(mouthWorld.x,mouthWorld.y);
    renderer.render(scene,camera);
  }
  return {draw,resize,dispose(){active=false;renderer.dispose();renderer.domElement.remove()},get t(){return current}};
}
