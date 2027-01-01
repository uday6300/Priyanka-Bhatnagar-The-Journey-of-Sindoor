import * as THREE from 'three';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const rand=(i,j=0)=>{const x=Math.sin((i+1)*127.1+j*311.7)*43758.5453123;return x-Math.floor(x)};
const load=async url=>{const t=await new THREE.TextureLoader().loadAsync(url);t.colorSpace=THREE.SRGBColorSpace;return t};
export async function createCinema(mount,mobile){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0x0B0809,0);
  mount.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);
  camera.position.set(0,0,8);camera.lookAt(0,0,0);
  const [photo,label,marble,svgText]=await Promise.all([load('/assets/priyanka.webp'),load('/assets/label.webp'),load('/assets/marble.webp'),fetch('/assets/kali-yantra.svg').then(r=>r.text())]);
  const el=document.createElement('div');el.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none';el.innerHTML=svgText;document.body.append(el);
  const paths=[...el.querySelectorAll('[data-part]')];
  const lens=paths.map(p=>p.getTotalLength()),length=lens.reduce((a,b)=>a+b,0);
  const count=mobile?4000:12000,geo=new THREE.BufferGeometry(),positions=new Float32Array(count*3),target=new Float32Array(count*3),seeds=new Float32Array(count*4),order=new Float32Array(count);
  for(let i=0;i<count;i++){
    let dist=(i+.5)/count*length,j=0;
    while(j<paths.length-1&&dist>lens[j])dist-=lens[j++];
    let p=paths[j].getPointAtLength(dist);
    const r=Math.sqrt(rand(i,1)),a=rand(i,2)*Math.PI*2;
    positions.set([Math.cos(a)*r*.23,Math.sin(a)*r*.11,(rand(i,3)-.5)*.25],i*3);
    target.set([p.x/153,-p.y/153,0],i*3);
    seeds.set([rand(i,4),rand(i,5),rand(i,6),rand(i,7)],i*4);
    order[i]=i/count;
  }el.remove();
  geo.setAttribute('position',new THREE.BufferAttribute(positions,3));geo.setAttribute('aTarget',new THREE.BufferAttribute(target,3));geo.setAttribute('aSeed',new THREE.BufferAttribute(seeds,4));geo.setAttribute('aOrder',new THREE.BufferAttribute(order,1));
  const U={uT:{value:0},uClock:{value:0},uOpen:{value:1},uScale:{value:.58},uYantraY:{value:.15},uBindi:{value:new THREE.Vector2()},uHands:{value:new THREE.Vector2()},uJar:{value:new THREE.Vector2()},uDpr:{value:renderer.getPixelRatio()},uJarScale:{value:1}};
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:false,vertexShader:`
  attribute vec3 aTarget;attribute vec4 aSeed;attribute float aOrder;
  uniform float uT,uClock,uOpen,uScale,uYantraY,uDpr,uJarScale;uniform vec2 uBindi,uHands,uJar;
  varying float vAlpha,vSeed;
  void main(){
    float t=uT;vec3 cloud=position+vec3(0.,.68,0.12);
    cloud.xy+=vec2(sin(aSeed.x*40.+uClock*.45),cos(aSeed.y*30.+uClock*.5))*.027*(1.-smoothstep(.3,1.,t));
    cloud.y+=.25*(1.-uOpen);vAlpha=uOpen;
    float tilt=mix(1.,.50,smoothstep(.65,1.05,t)) + .50*smoothstep(1.70,2.0,t);
    vec2 yantra=vec2(aTarget.x*uScale,aTarget.y*uScale*tilt+uYantraY);
    float draw=smoothstep(.0,.15,(t-1.)/.72-aOrder*.88);
    vec3 q=mix(cloud,vec3(yantra,.1),draw);
    float gather=smoothstep(2.04,2.32,t);
    q=mix(q,vec3(0.,uYantraY,.16),gather);
    q=mix(q,vec3(uBindi,.24),smoothstep(2.32,2.48,t));
    vAlpha*=1.-smoothstep(2.49,2.60,t);
    if(t>=2.92){
      float phase=smoothstep(2.92,3.20,t);
      float delay=aSeed.x*.22;
      float flow=smoothstep(0.,1.,clamp((t-3.10-delay)/.43,0.,1.));
      vec2 start=uHands+vec2((aSeed.y-.5)*.07,(aSeed.z-.5)*.05);
      vec2 end=uJar+vec2((aSeed.y-.5)*.34*uJarScale,(aSeed.w-.5)*.07*uJarScale);
      vec2 bend=mix(start,end,flow);bend.y+=sin(flow*3.14159)*.20;
      bend.x+=sin(flow*3.14159)*(aSeed.z-.5)*.16;
      q=vec3(bend,.4);
      vAlpha=phase*(1.-smoothstep(.82,1.,flow));
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    gl_PointSize=(1.25+aSeed.z*2.05)*uDpr*(1.-gather*.42*(1.-step(2.92,t)));
    vSeed=aSeed.w;
  }`,fragmentShader:`
  varying float vAlpha,vSeed;
  void main(){vec2 xy=gl_PointCoord-.5;float r=length(xy);if(r>.5)discard;
  float a=(1.-smoothstep(.18,.5,r))*vAlpha*(.48+vSeed*.52);
  vec3 c=mix(vec3(.51,.008,.022),vec3(1.,.23,.16),vSeed);
  gl_FragColor=vec4(c,a);}`});
  const points=new THREE.Points(geo,mat);points.frustumCulled=false;points.renderOrder=10;scene.add(points);
  const portraitMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uPhoto:{value:photo},uLight:{value:0},uOpacity:{value:1}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
    varying vec2 vUv;uniform sampler2D uPhoto;uniform float uLight,uOpacity;
    void main(){vec4 c=texture2D(uPhoto,vUv);if(c.a<.015)discard;
    float edge=1.-min(min(texture2D(uPhoto,vUv+vec2(.004,0.)).a,texture2D(uPhoto,vUv-vec2(.004,0.)).a),min(texture2D(uPhoto,vUv+vec2(0.,.004)).a,texture2D(uPhoto,vUv-vec2(0.,.004)).a));
    float d=distance(vUv,vec2(.442,.882));float lit=smoothstep(d-.18,d+.18,uLight*1.55);
    vec3 dark=mix(vec3(.018,.012,.014),c.rgb*.24,.40)+vec3(.34,.025,.035)*edge;
    vec3 actual=c.rgb;float fringe=step(.15,c.b-c.g)*step(.10,c.r-c.g)*edge;actual=mix(actual,vec3(.17,.025,.034),fringe*.8);
    vec3 rgb=mix(dark,actual,lit);
    gl_FragColor=vec4(rgb,c.a*uOpacity*smoothstep(0.,.21,vUv.y));
    #include <colorspace_fragment>
    }`});
  const portrait=new THREE.Mesh(new THREE.PlaneGeometry(1,1),portraitMat);portrait.position.z=-.15;portrait.renderOrder=1;scene.add(portrait);
  const ambient=new THREE.AmbientLight(0xffead8,1.25), key=new THREE.DirectionalLight(0xffead6,3.5),rim=new THREE.DirectionalLight(0xff302b,3.2);
  key.position.set(2,4,5);rim.position.set(-3,2,-3);scene.add(ambient,key,rim);
  const jar=new THREE.Group();jar.visible=false;scene.add(jar);
  const standard=(color,roughness=.45,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const glassMat=new THREE.MeshPhysicalMaterial({color:0xffd8c7,roughness:.23,metalness:.05,transparent:true,opacity:.21,side:THREE.DoubleSide,depthWrite:false,clearcoat:1});
  function lathe(profile,material){const m=new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),material);jar.add(m);return m}
  lathe([[0,-.30],[.29,-.30],[.39,-.27],[.42,-.21],[.42,.12],[.40,.22],[.33,.25],[.32,.30],[.37,.30],[.37,.23],[.43,.19],[.45,.10],[.45,-.21],[.42,-.29],[.31,-.33],[0,-.33]],glassMat);
  const powder=lathe([[0,-.25],[.35,-.25],[.39,-.20],[.39,.04],[.36,.10],[0,.125]],standard(0xa70d12,.94));powder.position.y=-.02;
  // The cropped label is the original photograph, not a replacement design.
  const labelMesh=new THREE.Mesh(new THREE.CylinderGeometry(.453,.453,.25,64,1,true,-Math.PI*.27,Math.PI*.54),new THREE.MeshStandardMaterial({map:label,roughness:.82,side:THREE.DoubleSide}));
  labelMesh.position.y=-.04;jar.add(labelMesh);
  const lid=new THREE.Group();jar.add(lid);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.386,.386,.15,64),standard(0x171313,.49,.25));cap.position.y=.075;lid.add(cap);
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(.389,.389,.022,64),standard(0xb59046,.31,.76));ring.position.y=.007;lid.add(ring);
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(.345,.023,12,64),standard(0x90765c,.23,.52));mouth.rotation.x=Math.PI/2;mouth.position.y=.275;jar.add(mouth);
  const tabletop=new THREE.Mesh(new THREE.BoxGeometry(5,.11,1.25),new THREE.MeshStandardMaterial({map:marble,color:0x555055,roughness:.43}));tabletop.visible=false;scene.add(tabletop);
  let aspect=1,jScale=.82,jarX=0,jarY=.23,photoW=1,photoH=1,photoY=.1;
  function resize(){
    const w=mount.clientWidth,h=mount.clientHeight;aspect=w/h;
    camera.left=-aspect;camera.right=aspect;camera.top=1;camera.bottom=-1;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    photoH=mobile?Math.min(1.42,aspect*2/.769):1.63;
    photoW=photoH*923/1200;photoY=mobile?.77-photoH/2:.88-photoH/2;
    portrait.scale.set(photoW,photoH,1);portrait.position.set(0,photoY,-.15);
    U.uScale.value=Math.min(aspect*.76,mobile?.56:.72);U.uYantraY.value=mobile?.16:.17;
    U.uBindi.value.set((.442-.5)*photoW,photoY+(.5-.118)*photoH);
    U.uHands.value.set((.49-.5)*photoW,photoY+(.5-.46)*photoH);
    jScale=mobile?Math.min(1,aspect*1.75):1.22;jarX=mobile?0:-aspect*.47;jarY=mobile?.27:.02;
    U.uJarScale.value=jScale;U.uJar.value.set(jarX,jarY+.27*jScale);
    jar.scale.setScalar(jScale);jar.position.set(jarX,jarY,0);
    tabletop.position.set(jarX,jarY-.36*jScale,-.08);tabletop.rotation.x=.13;
  }
  resize();
  let current=0,opening=0,active=true,pointer=0;
  mount.addEventListener('webglcontextlost',e=>{e.preventDefault();window.dispatchEvent(new Event('cinema-failed'))});
  window.addEventListener('pointermove',e=>{pointer=(e.clientX/innerWidth-.5)*.205});
  function draw(t,seconds,open=1){
    if(!active)return;current=t;opening=open;U.uT.value=t;U.uClock.value=seconds;U.uOpen.value=open;
    portraitMat.uniforms.uLight.value=smooth(2.46,2.72,t);
    portraitMat.uniforms.uOpacity.value=(1-smooth(.85,1.11,t))+.63*smooth(1.72,2.0,t)-.63*smooth(2.08,2.34,t)+smooth(2.32,2.46,t)-smooth(3.02,3.26,t);
    portrait.visible=portraitMat.uniforms.uOpacity.value>.002;
    jar.visible=tabletop.visible=t>3.04;
    const entry=smooth(3.04,3.28,t),closed=smooth(3.50,3.72,t);
    jar.position.y=jarY-(1-entry)*.50;jar.scale.setScalar(jScale*(.84+.16*entry));
    jar.rotation.y=(-.16+.436*smooth(3.65,4,t)+(mobile?0:pointer));
    lid.position.set((1-closed)*.49,.30+(1-closed)*.38,0);
    lid.rotation.z=(1-closed)*-.26;
    powder.scale.y=.65+.35*smooth(3.22,3.58,t);
    tabletop.position.y=jarY-.36*jScale-(1-entry)*.50;
    renderer.render(scene,camera);
  }
  return {draw,resize,dispose(){active=false;renderer.dispose();renderer.domElement.remove()},get t(){return current}};
}
