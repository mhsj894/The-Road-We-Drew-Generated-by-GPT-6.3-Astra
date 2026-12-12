// The stage batches moving solids by geometry and finish, including their shadow pass.
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=v=>new T.Color(v)
let gl,scene,cam,skylight,sun,rim,bulb,backdrop,shadows,actors3,root,level,stack,cache,sets,paint,skyMix
function rampColor(t,...keys){
 let c=C(keys[1])
 for(let i=2;i<keys.length;i+=2)c.lerp(C(keys[i+1]),S(keys[i-2],keys[i],t))
 return c
}
function loft(profile,n,faceted=false){
 let pos=[],idx=[]
 profile.forEach(([x,mid,h,b],i)=>{
  for(let j=0;j<n;j++){
   let a=TAU*j/n,k=i*n+j,l=i*n+(j+1)%n
   pos.push(x,mid+h*cos(a),b*sin(a))
   if(i)idx.push(k-n,l-n,k,k,l-n,l)
  }
 })
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
 if(faceted)geo=geo.toNonIndexed()
 geo.computeVertexNormals()
 return geo
}
let shoot
function initStage(width,height){
 gl=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
 gl.setSize(width,height,false);shoot=makeLens(width,height);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
 scene=new T.Scene();cam=new T.PerspectiveCamera(29,16/9,.055,180)
 scene.fog=new T.FogExp2('#e5f1f0',.019)
 scene.background=C('#badddf')
 skylight=new T.HemisphereLight(0xfffaff,0xffd4be,1.72)
 sun=new T.DirectionalLight(0xffedd0,2.12);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.3,far:66})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.00021;sun.shadow.radius=3
 rim=new T.DirectionalLight(0xfff2d8,1.38)
 bulb=new T.PointLight(0xff9d33,0,4.4,1.58)
 scene.add(skylight,sun,sun.target,rim,rim.target,bulb)
 level=new T.Group();actors3=new T.Group();scene.add(level,actors3)
 let pouch=[[.024,-.045,.005,.01],[.15,-.115,.153,.178],[.32,-.221,.225,.223],[.55,-.239,.211,.216],[.83,-.216,.172,.177],[1.1,-.176,.116,.121],[1.28,-.116,.064,.063],[1.34,-.084,.002,.002]]
 let bill=[[.03,.01,.001,.001],[.17,.023,.109,.17],[.36,.012,.097,.251],[.6,-.007,.073,.235],[1.18,-.035,.045,.124],[1.32,-.055,.043,.059],[1.356,-.071,.003,.004]]
 let feather=[[-1,0,.025,.01],[-.83,0,.45,.42],[-.31,.09,.91,.84],[.28,.04,1,1],[.78,0,.68,.69],[1,0,.01,.01]]
 cache={ball:new T.SphereGeometry(1,22,15),gem:new T.IcosahedronGeometry(1,1),bud:new T.SphereGeometry(1,12,8),cube:new T.BoxGeometry(),tube:new T.CylinderGeometry(1,1,1,10),wheel:new T.TorusGeometry(.466,.044,10,56),rough:new T.TorusGeometry(.463,.047,6,22).toNonIndexed(),loop:new T.TorusGeometry(1,.045,7,32),wire:new T.TorusGeometry(1,.021,6,40),ring:new T.TorusGeometry(1,.135,8,36),pouch:loft(pouch,22),beak:loft(bill,22),feather:loft(feather,14),lowPouch:loft(pouch,7,true),lowBill:loft(bill,7,true)}
 cache.rough.computeVertexNormals()
 let sm=surface(128,128),old=p;p=sm.getContext('2d');glow(64,64,64,'#190e25c5');p=old
 paint={soft:new T.MeshStandardMaterial({roughness:.73}),hard:new T.MeshStandardMaterial({roughness:.65,flatShading:true}),metal:new T.MeshStandardMaterial({roughness:.255,metalness:.32}),light:new T.MeshBasicMaterial({fog:false}),contact:new T.MeshBasicMaterial({map:new T.CanvasTexture(sm),transparent:true,depthWrite:false}),wet:new T.MeshStandardMaterial({roughness:.17,metalness:.12,transparent:true,opacity:.82,depthWrite:false})}
 paint.paving=surfaceMaterial(false);paint.plank=surfaceMaterial(true)
 cache.plane=new T.PlaneGeometry();sets=new Map()
 stack=[new T.Matrix4()]
 backdrop=typeof makeValley=='function'?makeValley(scene):()=>{}
 for(let i=0;i<3;i++)makeCutout(i)
}
const tmp=new T.Object3D(),matrix=new T.Matrix4(),rot=new T.Quaternion(),upV=V(0,1,0)
function begin(x=0,y=0,z=0,rx=0,ry=0,rz=0){
 tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.setScalar(1);tmp.updateMatrix()
 stack.push(new T.Matrix4().multiplyMatrices(stack[stack.length-1],tmp.matrix))
}
function end(){stack.pop()}
function solid(name,color,x,y,z,a,b,d,rx=0,ry=0,rz=0,m='soft',quat=null){
 let key=(root===level?'w':'a')+name+m,batch=sets.get(key)
 if(!batch){
  let n=['cube','bud','gem','tube'].includes(name)?2600:512
  batch=new T.InstancedMesh(cache[name],paint[m],n);batch.count=0;batch.frustumCulled=false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batch.castShadow=m!=='light'&&m!=='contact'&&m!=='wet'
  batch.receiveShadow=m!=='light';batch.renderOrder=m==='contact'?2:0
  sets.set(key,batch);root.add(batch)
 }
 tmp.position.set(x,y,z);tmp.scale.set(a,b,d)
 if(quat)tmp.quaternion.copy(quat);else tmp.rotation.set(rx,ry,rz,'YXZ')
 tmp.updateMatrix()
 matrix.multiplyMatrices(stack[stack.length-1],tmp.matrix)
 batch.setMatrixAt(batch.count,matrix);batch.setColorAt(batch.count++,typeof color==='object'?color:C(color))
}
const box=(col,x,y,z,w,h,d,rz=0,m='soft',ry=0)=>solid('cube',col,x,y,z,w,h,d,0,ry,rz,m)
const orb=(c,x,y,z,w,h=w,d=w,rz=0,m='soft',type='ball')=>solid(type,c,x,y,z,w,h,d,0,0,rz,m)
const bud=(...a)=>{let [c,x,y,z,w,h=w,d=w,r=0,m='soft']=a;orb(c,x,y,z,w,h,d,r,m,'bud')}
function bar(c,r,x,y,z,a,b,d,m='soft'){
 let axis=V(a-x,b-y,d-z),len=axis.length()
 rot.setFromUnitVectors(upV,axis.normalize())
 solid('tube',c,(x+a)/2,(y+b)/2,(z+d)/2,r,len,r,0,0,0,m,rot)
}
function disk(c,x,y,z,r,s,m='soft'){solid('tube',c,x,y,z,r,s,r,Math.PI/2,0,0,m)}
function hoop(c,x,y,z,r,name='loop',m='metal',ry=0){solid(name,c,x,y,z,r,r,r,0,ry,0,m)}
function shadow(x,y,z,w,h,opacity='#ffffff'){solid('plane',opacity,x,y+.006,z,w,h,1,-Math.PI/2,0,0,'contact')}
const cutouts=[]
function makeCutout(g){
 let surf=surface(900,816),tex=new T.CanvasTexture(surf)
 tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false
 let mesh=new T.Mesh(new T.PlaneGeometry(3.75,3.4),new T.MeshBasicMaterial({map:tex,alphaTest:.28,side:T.DoubleSide}))
 mesh.castShadow=true;mesh.visible=false
 actors3.add(mesh);cutouts.push({mesh,tex,surf})
}
function cutout(o,bike){
 let {mesh,tex,surf}=cutouts[o.g],old=p;p=surf.getContext('2d')
 p.clearRect(0,0,surf.width,surf.height)
 save(404,795,2.4)
 puppet(o);pop();p=old;tex.needsUpdate=true
 mesh.visible=true;mesh.rotation.z=bike.angle;mesh.position.set(o.x+.1917-1.6125*sin(bike.angle),1.6125+bike.y,o.z)
}
function project(x,y,z){
 let v=V(x,y,z).project(cam)
 return [(v.x+1)*960,(1-v.y)*540,v.z]
}
function setupShot(t,L){
 cam.fov=mix(29,13,L.tele||0);cam.updateProjectionMatrix()
 let {cx,w,h,yaw,pitch}=L,dist=w*.5/(Math.tan(cam.fov*Math.PI/360)*cam.aspect)
 cam.position.set(cx+sin(yaw)*cos(pitch)*dist,h+sin(pitch)*dist,cos(yaw)*cos(pitch)*dist)
 cam.lookAt(cx,h,0);cam.updateMatrixWorld()
 let dusk=S(114,143,t),night=S(150,180,t)
 scene.fog.color.copy(rampColor(t,111,'#daeeef',138,'#e7c4a3',154,'#d7aba0',172,'#dab6a1'))
 scene.fog.density=.0178-.004*S(114,138,t)
 skylight.color.copy(rampColor(t,119,'#fffafd',140,'#d5dcef',163,'#c4d0eb'));skylight.groundColor.copy(rampColor(t,110,'#f2b490',140,'#c8997a',163,'#ce9c7b'))
 skylight.intensity=1.64+.24*dusk+.235*night
 sun.position.set(cx+7-2*dusk,15-11*dusk-1.8*night,8-19*dusk);sun.target.position.set(cx,0,0)
 sun.color.copy(rampColor(t,114,'#fff2d5',141,'#ffe2c3',162,'#ffc083'));sun.intensity=2.23+.43*dusk+.55*night
 rim.position.set(cx+7-15*dusk,6,-8+16*dusk);rim.target.position.set(cx,1,0);rim.color.copy(rampColor(t,113,'#fff1ca',142,'#ffe1cf',169,'#e3dcf7'));rim.intensity=1.54-.795*dusk+.48*(L.tele||0)
 backdrop(t,L)
}
function showStage(t,L,alpha=1){
 setupShot(t,L)
 for(let b of sets.values())b.count=0
 for(let b of cloth.values())b.visible=false
 natural.clear()
 cutouts.forEach(o=>o.mesh.visible=false)
 root=level
 let cast=actors(t)
 drawRoad(t,L,cast)
 root=actors3
 let lamp=lightPosition(t)
 bulb.position.fromArray(lamp);bulb.intensity=3.6*S(129,144,t)*(1-S(191,196,t))
 for(let o of cast){
  let bike=chassis(o)
  for(let i of [-1,1])shadow(o.x+AX*i,bike.y+AX*i*bike.angle,o.z,.84,.33)
  shadow(o.x,bike.y,o.z,2.82,1.15)
  if(o.g<3)cutout(o,bike);else if(o.g===3)bird3(o,bike,lamp);else natural.pose(o,bike,lamp)
 }
 if(t>114)drawLamp(t,lamp)
 for(let b of sets.values()){b.visible=!!b.count;if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}}
 let fade=S(191.04,196.88,t)
 if(fade>0){
   actors3.visible=false;shoot(t,L);p.drawImage(gl.domElement,0,0,W,H);actors3.visible=true
 }
 if(fade<1){
   shoot(t,L);save();p.globalAlpha=(1-fade)*alpha;p.drawImage(gl.domElement,0,0,W,H)
   if(t>=126){
     let [x,y,d]=project(...lamp)
     if(d<1&&x>-550&&x<W+550){p.globalCompositeOperation='lighter';p.globalAlpha*=S(126,145,t);glow(x,y,1370/L.w,'#ff8e2057');glow(x,y,525/L.w,'#fff18e69')}
   }
   pop()
 }
 save()
 let vign=p.createRadialGradient(941,504,425,960,540,1221)
 vign.addColorStop(0,'#33174300');vign.addColorStop(1,'#21113e3c')
 p.globalAlpha=S(90,103,t)
 rect(0,0,W,H,vign);pop()
 if(t>=192){
   rect(0,0,W,H,'rgba(255,254,250,'+S(192.41,198.17,t)+')')
   save();p.globalAlpha=win(t,193.87,197.55,197.84,199.63)
   path('M-3 695 Q455 689 969 695 T1923 694',null,'#31393c',3.15);pop()
 }
}
// Ruled surfaces let a continuous wave run from knot to hem.
const cloth=new Map()
function ribbon(id,color,band,shape){
 let mesh=cloth.get(id),N=34
 if(!mesh){
   let geo=new T.BufferGeometry(),idx=[],colors=[]
   for(let i=0;i<=N;i++){
     let c=C(i===29||i===30||i===26&&band?'#ffdb98':color)
     for(let k=0;k<3;k++)colors.push(...c.toArray())
     if(i)for(let j=0;j<2;j++){
       let a=i*3+j
       idx.push(a-3,a,a-2,a-2,a,a+1)
     }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array((N+1)*9),3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx)
   mesh=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.93}))
   mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
   cloth.set(id,mesh);root.add(mesh)
 }
 mesh.visible=true;mesh.matrixAutoUpdate=false;mesh.matrix.copy(stack.at(-1));mesh.matrixWorldNeedsUpdate=true
 let g=mesh.geometry,a=g.attributes.position
 for(let i=0;i<=N;i++){
   let [x,y,z,h,r]=shape(i/N)
   for(let k=-1;k<=1;k++)a.setXYZ(i*3+k+1,x+(band&&!k?.072*S(.92,1,i/N):0),y+h*cos(r)*k,z+h*sin(r)*k+(!k?.018:0))
 }
 a.needsUpdate=true;g.computeVertexNormals()
}
function grain(wood){
 const mat=new T.MeshStandardMaterial({roughness:wood?.51:.79,metalness:.035})
 mat.customProgramCacheKey=()=>wood?'cedar':'paver'
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldP=(instanceMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader=`
 varying vec3 worldP;
 float noiseP(vec2 a){
   vec3 p=fract(vec3(a.xyx)*vec3(.13223,.1824,.1234));
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
 }
 float stone(vec2 p){
   vec2 v=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(noiseP(v),noiseP(v+vec2(1.,0.)),u.x),mix(noiseP(v+vec2(0.,1.)),noiseP(v+1.),u.x),u.y);
 }
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 pt=worldP.xz;
 float freckle=stone(pt*57.)*.069+stone(pt*9.)*.047;
 `+(wood?`
 float grain0=pt.x*110.+stone(pt*vec2(18.,1.4))*2.7;
 diffuseColor.rgb*=.9+freckle+.2*stone(vec2(grain0,pt.y*.9))-.086*sin(grain0*2.);
 `:`
 float shade=.31*stone(pt*.51)+.25*stone(pt*vec2(2.,.49))+.41*stone(pt*.22);
 diffuseColor.rgb*=.92+freckle+(shade-.5)*.32;
 diffuseColor.rgb+=smoothstep(.65,.89,shade)*vec3(.079,.055,.031);
 `))
 }
 return mat
}
