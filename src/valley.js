// 河谷 · projected sky, low-poly villages and reed beds on the same riverbank.
function makeValley(scene){
 const V=THREE,rand=rng(67131),r=(a,b)=>mix(a,b,rand()),pick=arr=>arr[(rand()*arr.length)|0],rad=Math.PI/180
 const time={value:90},dusk={value:0},blue={value:0},wind={value:0},lantern={value:new V.Vector3()},sun={value:0},uniforms={time,dusk,blue,wind,lantern,sun}
 // Sky uses normalized directions. Its apparent angular speed stays low as the lens swings.
 const noise=`
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float field(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
 float wisps(vec2 p){return (.60*field(p)+.28*field(p*2.1)+.12*field(p*5.28));}
 `
 const varying=`varying vec3 world; uniform float time,dusk,blue,wind,sun;uniform vec3 lantern;`
 function sheet(geo,src){
   let mat=new V.ShaderMaterial({uniforms,side:V.DoubleSide,vertexShader:varying+`
   void main(){vec4 wp=modelMatrix*vec4(position,1.);world=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
   fragmentShader:varying+noise+src})
   let mesh=new V.Mesh(geo,mat)
   mesh.frustumCulled=false
   scene.add(mesh);return mesh
 }
 let sky=sheet(new V.SphereGeometry(127,40,20),`
 void main(){
   vec3 ray=normalize(world-cameraPosition);
   vec2 uv=vec2(atan(ray.x,-ray.z),ray.y);
   float h=max(uv.y,0.);
   vec3 base=mix(mix(vec3(.98,.94,.80),vec3(1.,.71,.45),dusk),vec3(1.,.56,.56),blue);
   vec3 top=mix(mix(vec3(.30,.72,.86),vec3(.50,.52,.79),dusk),vec3(.10,.15,.38),blue);
   vec3 col=mix(base,top,1.-exp(-h*(5.1+blue*8.8)));
   float a=length(uv-vec2(-.27,sun)),b=length(uv-vec2(.381,.113));
   col+=vec3(1.,.61,.20)*exp(-a*10.)*(1.-blue)*.73;
   col=mix(col,vec3(1.,1.,.89),(1.-smoothstep(.038,.039,a))*(1.-blue));
   vec2 u=uv*91.;
   float star=hash(floor(u));
   col+=blue*blue*smoothstep(.04,.17,h)*step(.934,star)*(.6+.4*cos(star*40.+time*2.6))*(1.-smoothstep(.009,.097,length(fract(u)-.5)));
   col+=blue*vec3(.72,.90,1.)*(.15*exp(-b*17.)+.81*(1.-smoothstep(.023,.024,b)));
   vec2 z=vec2(uv.x*4.+time*.009,h*31.);
   float n=wisps(z+field(z*.72)*.48);
   vec3 clouds=mix(mix(vec3(1.,1.,.97),vec3(1.,.84,.70),dusk),vec3(.99,.57,.62),blue);
   col=mix(col,clouds,smoothstep(.48,.704,n)*smoothstep(.018,.068,h)*(.82-.49*blue));
   col+=.005*(hash(gl_FragCoord.xy)-.5);
   gl_FragColor=vec4(col,1.);
 }`)
 sky.material.depthWrite=false;sky.renderOrder=-100
 const mirrorTarget=new V.WebGLRenderTarget(832,468), mirrorCam=new V.PerspectiveCamera()
 const reflectedView=new V.Matrix4(),look=new V.Vector3()
 Object.assign(uniforms,{reflectedView:{value:reflectedView},reflected:{value:mirrorTarget.texture},mirrorStrength:{value:0}})
 let water=sheet(new V.PlaneGeometry(670,226,1,1).rotateX(-Math.PI*.5),`
 uniform mat4 reflectedView;
 uniform sampler2D reflected;
 uniform float mirrorStrength;
 void main(){
   vec2 xz=world.xz;
   vec3 rd=normalize(world-cameraPosition);
   float depth=abs(rd.y);
   float d=distance(world,cameraPosition);
   vec2 q=xz*vec2(1.9,11.6);
   float dist=length(world.xz-lantern.xz);
   float ripples=sin(dist*9.-time*8.)*exp(-dist*.28);
   float w=wisps(q+vec2((time+.65*wind)*.50,time*.69)+ripples);
   float v=field(q*vec2(.52,.48)+vec2(time*-.6,time*.37));
   float stripe=w*.64+v*.36;
   vec3 bank=mix(mix(vec3(.51,.79,.81),vec3(1.,.71,.52),dusk),vec3(.707,.48,.68),blue);
   vec3 lake=mix(mix(vec3(.10,.57,.63),vec3(.18,.48,.57),dusk),vec3(.077,.146,.315),blue);
   vec3 col=mix(bank,lake,smoothstep(.025,.26,depth+stripe*.073));
   col+=vec3(.065,.14,.19)*(stripe-.39);
   float refl=abs(atan(rd.x,-rd.z)+.27+(w-.48)*.46);
   vec3 gold=vec3(1.,.675,.284);
   col+=gold*(1.-blue)*(.32+dusk)*(smoothstep(.406,.62,w)*exp(-18.*refl)+.2*exp(-7.*refl));
   float stars=smoothstep(.758,.89,w);
   col+=stars*vec3(.61,.77,.98)*.46;
   // Small lit columns under the promenade.
   float filaments=abs(fract((world.x+rd.x*(-24.-world.z)/min(-.2,rd.z)+(w-.5)*1.73)*.555)-.5);
   col+=gold*blue*exp(-11.*filaments)*(.13+smoothstep(.57,.79,stripe))*.68;
   vec4 mirrored=reflectedView*vec4(world,1.);
   vec2 tex=.5+.5*mirrored.xy/mirrored.w;
   float disturbance=(1.+wind*.31+abs(ripples)*1.8);
   tex+=disturbance*vec2(.027*(w-.5),.049*(v-.5));
   vec3 reflectedColor=sqrt(texture2D(reflected,tex).rgb);
   col=mix(col,reflectedColor,mirrorStrength*(.72-.27*smoothstep(.04,.26,depth)));
   col+=gold*blue*max(0.,reflectedColor.r-.64)*.32*mirrorStrength;
   col+=gold*blue*exp(-dist*.47)*(.25+smoothstep(.44,.71,w))*1.04;
   col=mix(col,bank,smoothstep(30.,76.,d));gl_FragColor=vec4(col,1.);
 }`)
 water.position.set(240,-.48,-11);water.renderOrder=-50
 // Re-render under the same stage lights, with a virtual camera below the water.
 // Its projected image is displaced by the local waves, including the rider's wake.
 water.onBeforeRender=function(renderer,sc,camera){
   if(uniforms.mirrorStrength.value<.001||camera===mirrorCam)return
   let target=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate
   mirrorCam.position.copy(camera.position);mirrorCam.position.y=-.96-camera.position.y
   camera.getWorldDirection(look);look.y=-look.y;look.add(mirrorCam.position)
   mirrorCam.up.set(0,1,0).applyQuaternion(camera.quaternion);mirrorCam.up.y*=-1
   mirrorCam.lookAt(look);mirrorCam.updateMatrixWorld()
   mirrorCam.projectionMatrix.copy(camera.projectionMatrix)
   mirrorCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
   reflectedView.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
   renderer.shadowMap.autoUpdate=false
   water.visible=false
   try{
     renderer.setRenderTarget(mirrorTarget)
     renderer.state.buffers.depth.setMask(true)
     renderer.render(sc,mirrorCam)
   }finally{
     renderer.setRenderTarget(target);renderer.shadowMap.autoUpdate=auto;water.visible=true
   }
 }
 // One instanced draw per shape per reach. Baked occlusion darkens roots, stone bases and roof eaves.
 const base=new V.MeshLambertMaterial({vertexColors:true}),leaf=base.clone(),glass=new V.MeshBasicMaterial(),distant=new V.MeshBasicMaterial({vertexColors:true})
 leaf.onBeforeCompile=shader=>{
   shader.uniforms.time=time;shader.uniforms.wind=wind
   shader.vertexShader='uniform float time,wind;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 pos=instanceMatrix*vec4(transformed,1.);
   float f=(.5+position.y)*min(1.1,length(instanceMatrix[1].xyz));
   pos.x-=f*(.038*sin(pos.x*1.13+time*2.9+pos.z)+.19*wind);
   vec4 mvPosition=modelViewMatrix*pos;
   gl_Position=projectionMatrix*mvPosition;`)
 }
 const shapes={
   box:new V.BoxGeometry(), crown:new V.IcosahedronGeometry(.5,0), cloud:new V.DodecahedronGeometry(.5,0),
   rock:new V.DodecahedronGeometry(.5,0), cone:new V.ConeGeometry(.5,1,8), pine:new V.ConeGeometry(.5,1,7),
   reed:new V.ConeGeometry(.5,1,3), tower:new V.CylinderGeometry(.30,.5,1,12),
   post:new V.CylinderGeometry(.5,.5,1,8),light:new V.BoxGeometry(),orb:new V.IcosahedronGeometry(.5,0)
 }
 for(let [k,g] of Object.entries(shapes)){
   const p=g.attributes.position,v=[]
   if(k==='light'||k==='orb')continue
   for(let i=0;i<p.count;i++){
     let a=.5+p.getY(i),f=k==='box'?.84+a*.16:k==='cloud'?.82+a*.17:.46+.54*a
     v.push(f,f,f+.065*(1-a))
   }
   g.setAttribute('color',new V.Float32BufferAttribute(v,3))
 }
 const temp=new V.Object3D(), batches={},colors=new V.Color(),spinners=[],chunks=[]
 function put(shape,x,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0){
   let region=Math.floor(x/36),k=shape+':'+region
   let b=batches[k]||(batches[k]={shape,region,items:[]})
   temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(sx,sy,sz);temp.updateMatrix()
   b.items.push({m:temp.matrix.clone(),c})
 }
 const block=(x,y,z,w,h,d,c,rx,ry,rz)=>put('box',x,y,z,w,h,d,c,rx,ry,rz)
 const bulb=(x,y,z,w,col=0xffda86)=>put('orb',x,y,z,w,w,w,col)
 const limestone=[0xc2b698,0xe4c4a0,0xa3988a,0x989287,0x81898a], groves=[0x306865,0x3b8577,0x74a764,0x8aa459,0x9ea956,0x356c58],pines=[0x355d54,0x366864,0x32766a,0x438064],poplars=[0xde753d,0xf29f39,0xeab448,0xd57536,0x9fa541],timber=0x5c403b
 const walls=[0xf3ca94,0xe7b785,0xf4debc,0xd88455,0xe2ceb7,0x91adaa,0xe79663], roofs=[0xaa4533,0xca5538,0x844142,0xb15739,0x49505d]
 function rock(x,y,z,s,c=pick(limestone)){put('rock',x,y,z,s,r(.48,1.09)*s,s*.91,c,r(-.26,.3),r(0,4),r(-.24,.26))}
 function tree(x,y,z,h,type=0,near=false){
   let color=pick(x>186&&x<275?poplars:groves)
   put('post',x,y+h*.32,z,h*.053,h*.69,h*.062,timber)
   if(type===1){
     put('pine',x,y+h*.57,z,h*.31,h*.97,h*.31,pick(pines),0,0,r(-.067,.067))
     if(near)put('pine',x,y+h*.62,z,h*.26,h*.8,h*.23,pick(pines),0,.47,.019)
   }else if(type===2){
     let c=pick(pines)
     for(let i=0;i<3;i++)put('pine',x,y+h*(.37+i*.19),z,h*(.61-.13*i),h*.51,h*(.61-.13*i),c)
   }else{
     let u=x>186&&x<275?poplars:groves
     for(let i=-1;i<2;i++){
       let k=h*(i===0?.59:.43),bx=x+h*.175*i,bz=z+r(-.063,.063)*h,by=y+h*(i===0?.76:r(.48,.67))
       if(near&&i)put('post',(x+bx)*.5,y+h*.475,z,h*.028,h*.32,h*.028,timber,0,0,-i*.58)
       put('crown',bx,by,bz,k,k*r(.84,1.19),k,i===0?color:pick(u),0,r(0,4),.24*i)
       if(near&&x>185)for(let j=0;j<4;j++)put('crown',bx+r(-.3,.3)*k,by+r(-.27,.26)*k,bz+r(.05,.29)*k,k*.49,k*.52,k*.47,pick(u),0,r(0,4),r(-.51,.39))
     }
   }
 }
 function patch(x,y,z,s,near=true){
   let c=pick(groves)
   for(let i=-1;i<2;i++)put('crown',x+i*s*.39,y+r(.08,.28)*s,z+r(-.25,.25)*s,s*.89,s*r(.58,.95),s*.86,i===0?c:pick(groves),0,r(0,3),r(-.31,.31))
   if(near)for(let i=0;i<6;i++){
     let a=r(-.52,.52),h=r(.49,1.33)*s,dx=x+r(-.3,.3)*s,dz=z+s*.49
     put('reed',dx-.5*sin(a)*h,y+h*.5,dz,s*.125,h,s*.155,pick(groves),0,0,a)
     if(rand()<.44)put('crown',dx-sin(a)*h,y+cos(a)*h,dz,s*.17,s*.16,s*.16,pick([0xf8c257,0xe06c49,0xffebae,0xfff6db]))
   }
 }
 // At the far rim two silhouettes of folded ground, built as individual shaded facets.
 const bands=[]
 for(let j=0;j<3;j++){
   let pos=[],tints=[],pts=[], step=[5.8,3.4,1.86][j],basez=[-89,-63,-47][j]
   for(let i=0;i<=Math.ceil(560/step);i++){
     let x=i*step-40, sy=.52+.21*sin(.104*x+j)+.17*sin(.22*x+j*4)+.14*cos(.054*x+1)+r(-.069,.095)
     let low=1-.51*gauss(x-213,28)-.43*gauss(x-297,19)
     let h=([13,7.3,3.9][j]*sy+1.55)*low
     let z=basez+r(-1.7,1.5)
     pts.push([[x,h,z],[x+r(-.76,.75)*step,h*.41,z+4],[x,-2.4,z+8]])
   }
   for(let i=1;i<pts.length;i++)for(let l=0;l<=1;l++){
     let a=pts[i-1][l],b=pts[i][l],c=pts[i][l+1],d=pts[i-1][l+1]
     for(let triangle of [[a,b,c],[a,c,d]]){
       let k=r(.943,1.04)*(l?.93:1)
       triangle.forEach(v=>{pos.push(...v);tints.push(k,k,k)})
     }
   }
   let geo=new V.BufferGeometry()
   geo.setAttribute('position',new V.Float32BufferAttribute(pos,3));geo.setAttribute('color',new V.Float32BufferAttribute(tints,3))
   let mat=new V.MeshBasicMaterial({vertexColors:true,fog:false,side:V.DoubleSide})
   let ridge=new V.Mesh(geo,mat);scene.add(ridge);bands.push(mat)
 }
 for(let i=0;i<90;i++){
   let x=r(20,470),z=r(-74,-46),y=r(7,16),s=r(1.25,3.38)
   for(let j=0;j<5;j++)put('cloud',x+s*1.1*j,y+1.44+r(-.38,.44)*s,z+r(-1,1),s*r(2.1,3.7),s*r(.26,.82),s*1.48,0xfffbef)
 }
 // Tiled roofs, plaster facades, stone sills and windows. Local axes permit staggered terraces.
 function house(x,y,z,w,h,depth,near=false,theta=0,chapel=false){
   let c=pick(walls),roof=pick(roofs),rh=w*r(.27,.45),rowH=h/(h>2.6?2:1),dark=0x3a414e
   let ca=cos(theta),sa=sin(theta)
   function part(u,v,k,a,b,d,col,tilt=0,lit=false){
     // Euler XYZ rotation around X resolved in the local frame by using slow inclines in the Z plane.
     put(lit?'light':'box',x+ca*u+sa*k,y+v,z+ca*k-sa*u,a,b,d,col,0,theta,tilt)
   }
   part(0,h*.50,0,w,h,depth,c)
   part(0,.085,0,w+.085,.17,depth+.08,0xa98e78)
   part(0,h*.97,0,w+.12,.14,depth+.14,0x724b44)
   let slope=Math.atan2(2*rh,w),flank=Math.hypot(rh,w*.5)
   for(let side of [-1,1]){
     part(w*.25*side,h+rh*.5,0,flank+.24,.15,depth+.35,roof,-slope*side)
     if(near)part(w*.25*side,h+rh*.5,depth*.5+.185,flank+.24,.092,.044,0x633841,-slope*side)
   }
   part(0,h+rh*.53,0,.163*flank,.94*rh,depth+.05,c)
   // Segment the gable under a continuous ridge. The slight inset distinguishes it from the rafters.
   for(let i=0;i<10;i++)part(0,h+rh*.1*(i+.49),0,w*(1-i*.1),rh*.103,depth-.02,c)
   if(near){
     part(0,h+.36*rh,depth*.5+.012,.36,.32,.06,dark)
     part(0,h+.36*rh,depth*.5+.048,.28,.244,.023,0xffcc92,0,true)
   }
   part(0,h+rh,0,.15,.135,depth+.42,roof)
   if(rand()<.7){part(-w*.35,h+.47*rh,0,.28,rh*1.23,.31,0xedd0a6);part(-w*.35,h+rh*1.08,0,.33,.13,.36,roof)}
   let cols=w<2.06?2:3,winW=.18*w,dy=.42*rowH
   for(let j=0;j<h/rowH;j++)for(let i=0;i<cols;i++){
     let wx=((i+.5)/cols-.5)*w,wy=(j+.58)*rowH,lit=rand()<.77,wz=depth*.5
     if(j===0&&i===0){
       part(wx,.29*rowH,wz+.024,.21*w,.57*rowH,.07,dark)
       part(wx,.29*rowH,wz+.068,.178*w,.56*rowH,.058,timber)
       if(near)part(wx,.616*rowH,wz+.128,.26*w,.061,.31,roof)
     }else{
       part(wx,wy,wz+.019,winW,dy,.069,dark)
       if(lit)part(wx,wy,wz+.062,winW*.81,dy*.86,.04,pick([0xffb462,0xffdf8d,0xffedb5,0xfd903f]),0,true)
       if(near){part(wx,wy,wz+.11,.037,dy,.034,dark)
         part(wx,wy-dy*.53,wz+.06,winW*1.19,.067,.18,0xf2d7bc)
         part(wx,wy+dy*.081,wz+.11,winW,.032,.04,dark)
         for(let n of [-1,1])part(wx+winW*.8*n,wy,wz+.058,winW*.42,dy,.084,0x375c58)
       }
     }
   }
   for(let s of [-1,1])for(let i=0;i<2;i++){
     part(s*(w*.5+.01),h*.53,(i-.5)*depth*.396,.055,dy,winW,dark)
     if(rand()<.64)part(s*(w*.5+.049),h*.53,(i-.5)*depth*.396,.034,dy*.83,winW*.84,0xffc675,0,true)
   }
   if(chapel){
     let bx=x+.6*w,by=y+h+1.95
     block(bx,(by+y)*.5,z,1.22,by-y,1.22,0xe5c8a2)
     block(bx,by+.04,z,1.32,.21,1.32,0xedcc9e)
     block(bx,by-.59,z+.619,.63,.7,.038,dark)
     put('light',bx,by-.59,z+.646,.44,.56,.035,0xffd583)
     put('cone',bx,by+1.28,z,1.81,2.51,1.81,0x506276,0,.31)
     bulb(bx,by+2.63,z,.147)
     put('post',bx,by+2.37,z,.071,.68,.071,0x543827)
   }
 }
 function quay(lo,hi,z,d,h){
   block((hi+lo)*.5,(h-.75)*.5,z-d*.5,hi-lo,h+.75,d,0x958978)
   block((hi+lo)*.5,h,z-d*.5,hi-lo+.17,.15,d+.15,0x9d9f68)
   for(let u=lo+.21;u<hi;u+=r(.6,1.9)){
     rock(u,r(-.49,.16),z+.27,r(.63,1.69));if(rand()<.54)patch(u,h,z-.19,r(.4,.92),false)
   }
 }
 function promenade(lo,hi,z,spacing){
   for(let x=lo;x<hi;x+=spacing){
     put('post',x,.765,z,.067,1.59,.067,0x394b58)
     put('post',x,.31,z,.16,.58,.16,0x394b58)
     put('cone',x,1.988,z,.427,.226,.427,0x3e4352)
     put('light',x,1.721,z,.196,.33,.196,0xffda83)
   }
 }
 function windmill(x,z,h){
   put('tower',x,h*.5,z,h*.58,h,h*.58,0xefd4ae)
   put('cone',x,h*1.1,z,h*.49,h*.29,h*.49,0xa54a39)
   block(x,h*.061,z+h*.29,.32,h*.33,.07,timber)
   block(x,h*.41,z+h*.243,.27,h*.137,.08,0x473e42)
   let rotor=new V.Group()
   rotor.position.set(x,h*.91,z+h*.31)
   let sail=new V.MeshLambertMaterial({vertexColors:true,color:0xffdb98}),spar=new V.MeshLambertMaterial({vertexColors:true,color:0x693d2b})
   for(let j=0;j<4;j++){
     let arm=new V.Group()
     arm.rotation.z=j*Math.PI*.5
     for(let [cx,cy,w,d,mat] of [[0,.383,.029,.764,spar],[-.074,.491,.137,.49,sail],[.024,.752,.069,.026,spar]]){
       let mesh=new V.Mesh(shapes.box,mat);mesh.position.set(cx*h,cy*h,0);mesh.scale.set(w*h,d*h,.041);arm.add(mesh)
     }
     rotor.add(arm)
   }
   bulb(x,h*.91,z+h*.336,.27,0xd88442)
   scene.add(rotor);spinners.push(rotor)
 }
 // Sunset arcades over the water. Short radial stones are individually oriented.
 function viaduct(x,z,n,span,H){
   const R=span*.435
   block(x+n*span*.5,H,z,n*span+.36,.357,.986,0xb59a87)
   block(x+n*span*.5,H+.199,z,n*span+.41,.122,1.17,0xe8c39c)
   for(let i=0;i<=n;i++){
     let u=x+i*span
     block(u,.42,z,span*.144,2.02,1.044,0xa29388)
     block(u,-.217,z,span*.195,.64,1.32,0x897b74)
     block(u,H+.45,z,.34,.74,.48,0x827466)
     bulb(u,H+.866,z,.21)
     if(i===n)break
     for(let j=0;j<16;j++){
       let a=(j+.5)/16*Math.PI,rx=u+span*.5+R*cos(a),ry=.324+(H-.649)*sin(a)
       let f=H-.121-ry
       if(f>.02)block(rx,ry+f*.5,z,R*Math.PI/16+.02,f+.132,.91,0xaf9885)
       block(rx,ry,z,R*.238,.387,1.074,j%4===0?0xc2a88f:0xb9a390,0,0,a-Math.PI*.5)
     }
     for(let j=0;j<3;j++){block(u+span*(j+1)/4,H+.304,z,.088,.35,.085,0x776a63);bulb(u+span*(j+1)/4,H+.55,z,.119)}
     block(u+span*.5,H+.436,z,span,.064,.12,0x645956)
   }
 }
 function beacon(x,z,h){
   for(let j=0;j<11;j++)rock(x+r(-1.75,1.75),r(-.33,.31),z+r(-1.19,1.19),r(.89,1.58))
   put('tower',x,h*.47,z,1.55,h,1.55,0xf2ddc3)
   for(let i of [.46,.74])put('post',x,h*i,z,1.77-.7*i,.44,1.77-.7*i,0xb44c3e)
   for(let i of [.95,1.151])put('post',x,h*i,z,1.52,.178,1.52,0x3e434d)
   put('cone',x,h*1.218,z,1.81,.57,1.81,0xc15139)
   put('light',x,h*1.05,z,.78,.857,.79,0xffe096)
   for(let a=0;a<6;a++)put('post',x+.619*cos(a*TAU/6),h*1.05,z+.619*sin(a*TAU/6),.062,.95,.062,0x30323c)
   for(let i=0;i<3;i++)block(x,h*(.29+i*.197),z+.72-.066*i,.224,.318,.084,0x433f49)
 }
 for(let x=43;x<=447;x+=r(1.3,3.4)){
   let z=-35-3.4*cos(x*.117)
   rock(x,-1.93,z,r(6.45,11.1),pick(groves))
   for(let j=0;j<3;j++)tree(x+r(-1,1),.22,z+r(2,4),r(1.29,4.14),pick([1,2]))
 }
 for(let [x0,x1,z] of [[92,118,-28],[144,198,-25],[216,233,-27],[252,278,-24],[292,332,-25],[343,390,-26]]){
   quay(x0,x1,z,12,.21)
   for(let i=0;i<(x0>211?2:1);i++){
     if(i)quay(x0,x1,z-4.6,5,1.88)
     for(let u=x0+2,j=0;u<x1-1;u+=r(3.16,5.21),j++){
       house(u,i*1.65+.26,z-2.3-i*4.81,r(2.1,3),r(1.63,2.92),r(1.65,3),false,r(-.35,.33),j===3&&i===1)
       tree(u+1.91,i*1.65+.21,z-1.72-i*4.7,r(2.3,4.08),pick([0,1,1]))
     }
   }
   promenade(x0+.35,x1-.5,z-.1,2.87)
 }
 quay(140.94,176.91,-6.79,8.3,.24)
 for(let i=0;i<8;i++){
   let x=142.8+i*4.23
   if(i===2||i===5||i===6)house(x,.316,-9.18,2.86,r(2.24,3.6),3.31,true,r(-.33,.22))
   else if(i!==0)tree(x,.24,-7.6,r(2.32,3.62),i%3===0?0:1,true)
   tree(x+1.48,.2,-10.12,r(2.39,4.64),i%2?0:1)
 }
 windmill(142.8,-10.65,3.29);windmill(174.18,-12,3.49)
 viaduct(115,-23,4,6.6,2.23)
 viaduct(189,-19.43,4,6.1,2.32)
 viaduct(249.4,-18.7,6,5.32,1.91)
 viaduct(299,-22.9,6,5.32,2.38)
 beacon(278.7,-18.6,3.87)
 beacon(236,-25.1,3.47)
 beacon(333,-23,4.22)
 // Ground strips. Reeds lean into the same travelling gust as the scarf and the deck lantern.
 function bank(lo,hi,z,side){
   let center=(lo+hi)*.5,depth=side===1?.9:1.55
   block(center,-.386,z+depth*.48*side,hi-lo,.67,depth,0x7d7762)
   block(center,-.046,z+depth*.48*side,hi-lo,.086,depth+.03,0x8fa253)
   for(let u=lo+.29;u<hi-.38;u+=r(.46,.83)){
     let s=r(.54,.93),zd=z+side*(depth+r(-.3,.31))
     rock(u,-.268,zd,s)
     if(rand()<.69)patch(u,-.056,z+side*r(.26,depth),side===1?r(.18,.39):r(.27,.77),u>173)
     if(side===-1&&rand()<.42)rock(u,-.104,z-r(.25,.9),r(.18,.46))
     if(u>177)for(let i=0;i<4;i++){
       let a=r(-.41,.47),k=r(.164,.62)*(side===1?.52:1)
       put('reed',u+r(-.21,.32),k*.38,z+side*r(.09,.65),.082,k,.067,pick(groves),0,0,a)
     }
   }
 }
 for(let [lo,hi] of [[83,134.136],[140.836,270.88],[306.23,392]]){
   bank(lo,hi,lo>300?-15:-3,-1)
   bank(lo,hi,lo>300?5.68:3,1)
 }
 for(let x of [89,96,108,114,119.3,125,129.6,147.7,150,154.7,165.1,170.7,171.7,179.7,181.6,187.4,199.3,202.1,211.48,225.59,229.41,238.95,240.64,255.08,258.93,261.14,266.42,307.74,311.48,320.12,332.1,345.81,350.68,361.94,381.08]){
   let z=x>300?-15.88:r(-4.52,-3.66)
   tree(x,-.08,z,r(2.63,4.51),x>=170&&x<=274?0:pick([0,1,2]),true)
   patch(x,0,z+.18,r(.48,.86))
 }
 // Painted timber retaining wall beneath the towpath.
 for(let [lo,hi] of [[177.34,181.2],[205.51,210.21],[231.4,233.95],[260.93,268.6]]){
    block((lo+hi)/2,.217,-3.01,hi-lo,.425,.31,0xbdab8e)
    block((lo+hi)/2,.459,-3.01,hi-lo,.081,.369,0xeddcc1)
    for(let x=lo;x<hi;x+=1.81){block(x,.24,-3.01,.4,.54,.4,0x998571);block(x,.553,-3.01,.446,.114,.44,0xf2dbb9)}
 }
 // Distant triangular sails, each with its own gently rolling transform.
 const boats=[]
 function boat(x,z,k){
   const boat=new V.Group()
   function part(g,c,x,y,z,w=1,h=1,d=1){
     let e=new V.Mesh(g,new V.MeshLambertMaterial({color:c,side:V.DoubleSide}))
     e.position.set(x,y,z);e.scale.set(w,h,d);boat.add(e)
   }
   part(shapes.rock,0x843f35,0,0,0,2.31,.44,.63)
   part(shapes.post,0x75432f,0,.97,0,.043,2.21,.043)
   for(let j of [-1,1]){
     let geo=new V.BufferGeometry()
     geo.setAttribute('position',new V.Float32BufferAttribute([.043*j,.351,0,j*.942,.29,0,.057*j,j===1?2:1.72,0],3))
     geo.computeVertexNormals()
     part(geo,j===1?0xfff0cb:0xf07b47,0,0,0)
   }
   boat.scale.setScalar(k);scene.add(boat);boats.push({boat,x,z})
 }
 boat(122,-14,1.067);boat(194,-13,.78);boat(204,-13.86,.92);boat(222,-12,1.05);boat(263,-15,.87);boat(296,-16.38,1.07)
 // Each bridge ends at a quay or a stone belvedere descending to the river.
 for(let [left,z,right,h] of [[115,-23,141.4,2.23],[189,-19.43,213.4,2.32],[249.4,-18.7,281.32,1.91],[299,-22.9,330.92,2.38]]){
   for(let side of [-1,1]){
     let x=side<0?left:right
     for(let i=0;i<9;i++){
       let a=TAU*i*.1111111
       rock(x+1.44*cos(a),-.23,z+1.13*sin(a),r(.7,1.47))
     }
     put('post',x,h*.42,z,2.46,h+1,2.46,0x89786d)
     put('post',x,h+.26,z,2.7,.19,2.7,0xcdb398)
     for(let j=0;j<10;j++){
       let a=TAU*j/10
       if(side*cos(a)<-.72||sin(a)<-.71)continue
       put('post',x+1.16*cos(a),h+.504,z+1.16*sin(a),.112,.39,.112,0x72655e)
       bulb(x+1.16*cos(a),h+.759,z+1.16*sin(a),.123)
     }
     block(x,h+.17,z-4.5,1.66,.274,9,0x998477,.0,0,.0)
     for(let i of [3,6,8])block(x,h*.45,z-i,.85,h+1,.77,0x77675f)
   }
 }
 // Store small point halos in an additive screen-aligned particle pass.
 let pin=[]
 for(let {shape,items,region} of Object.values(batches)){
   let mat=shape==='light'||shape==='orb'?glass:shape==='cloud'?distant:['reed','pine','crown'].includes(shape)?leaf:base
   let b=new V.InstancedMesh(shapes[shape],mat,items.length)
   for(let i=0;i<items.length;i++){
     let {m,c}=items[i]
     b.setMatrixAt(i,m);b.setColorAt(i,colors.set(c))
     if(shape==='orb'||shape==='light'){
       let a=m.elements,sz=clamp(Math.abs(a[0]),.128,.86)
       pin.push(a[12],a[13],a[14]+max(.086,sz*.6),sz)
     }
   }
   if(mat===leaf||mat===base){
     b.receiveShadow=region>=3&&region<8
     b.castShadow=region>=3&&region<8&&shape!=='reed'
   }
   b.computeBoundingSphere();scene.add(b);chunks.push({b,shape,region})
 }
 let haloMat=new V.ShaderMaterial({uniforms,depthWrite:false,transparent:true,blending:V.AdditiveBlending,
   vertexShader:`attribute float extent;
    varying float f;
    void main(){vec4 mv=modelViewMatrix*vec4(position,1.);
    f=1.-smoothstep(36.,67.,-mv.z);gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(extent*7600./max(1.,-mv.z),3.,148.);}`,
   fragmentShader:`uniform float blue;
     varying float f;
     void main(){float u=length(gl_PointCoord-.5);
     float a=.52*exp(-9.*u)*smoothstep(.0,.16,.5-u);
     gl_FragColor=vec4(1.,.55,.16,a*blue*f);}`})
 let haloGeo=new V.BufferGeometry(),inter=new V.InterleavedBuffer(new Float32Array(pin),4)
 haloGeo.setAttribute('position',new V.InterleavedBufferAttribute(inter,3,0))
 haloGeo.setAttribute('extent',new V.InterleavedBufferAttribute(inter,1,3))
 let halos=new V.Points(haloGeo,haloMat);scene.add(halos)
 const col=v=>new V.Color(v)
 return function update(t,L){
   let q=S(119,141,t),b=S(143,164,t),x=L.cx
   dusk.value=q;blue.value=b;time.value=t;wind.value=gust(t);sun.value=.26-.234*S(116,148,t)
   sky.position.set(x,0,0)
   if(t>128){let [lx,ly,lz]=lampPoint(t);lantern.value.set(lx,ly,lz)}
   else lantern.value.set(-100,0,0)
   uniforms.mirrorStrength.value=S(110,130,t)*(1-S(175,181,t))
   base.color.copy(col(0xffffff)).lerp(col(0x756fa0),S(138,161,t))
   leaf.color.copy(base.color)
   glass.color.copy(col(0x577888)).lerp(col(0xffca8f),S(126,148,t)).lerp(col(0xfff9eb),b)
   halos.visible=b>.005
   distant.color.copy(col(0xffffff)).lerp(col(0xffc9ad),q).lerp(col(0xc498c3),b)
   for(let j=0;j<3;j++)bands[j].color.copy(col([0xb2d4ce,0x97c7c6,0x69adaf][j])).lerp(col([0xf1ac95,0xd39591,0x977f8d][j]),q).lerp(col([0x916793,0x635988,0x4c4f7d][j]),b)
   for(let spinner of spinners){spinner.rotation.z=t*.86+spinner.position.x;spinner.visible=abs(x-spinner.position.x)<46}
   for(let {boat,x:bx,z} of boats){
     boat.visible=abs(x-bx)<42;boat.position.set(bx+2.4*sin(t*.11+bx),-.37+.047*sin(t*2.71+bx),z)
     boat.rotation.z=.058*sin(t*1.79+bx);boat.rotation.y=.15*sin(t*.48+bx)
   }
   for(let {b,region,shape} of chunks){
     b.visible=abs(x-region*36-18)<(shape==='cloud'?149:104)
     if(shape==='cloud')b.position.set(.06*(t-120),3.15*S(136,163,t),0)
   }
 }
}
