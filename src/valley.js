// 河谷 · projected sky, low-poly villages and reed beds on the same riverbank.
function makeValley(scene){
 const V=THREE,rand=rng(67131),r=(a,b)=>mix(a,b,rand()),pick=arr=>arr[(rand()*arr.length)|0],rad=Math.PI/180
 const time={value:90},dusk={value:0},blue={value:0},wind={value:0},lantern={value:new V.Vector3()},sun={value:0},uniforms={time,dusk,blue,wind,lantern,sun}
 // Sky uses normalized directions. Its apparent angular speed stays low as the lens swings.
 const noise=`
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float field(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
 float wisps(vec2 p){return (.60*field(p)+.28*field(p*2.1)+.12*field(p*5.28));}
 vec3 seaEdge(vec2 p,float dusk,float time){
   float a=exp(-5.0*abs(p.x-.25));
   vec3 h=mix(vec3(.797,.747,.66),vec3(.927,.694,.499),dusk);
   float glints=wisps(p*vec2(164.,1121.)+vec2(.174*time,.197*time))-.5;
   vec3 distant=mix(vec3(.201,.361,.391),h,.31+.527*a);
   float glintStrength=(.086+.198*a)*smoothstep(.013,.096,-p.y);
   return distant+vec3(1.,.879,.752)*glints*glintStrength+.027*field(p*vec2(24.,267.));
 }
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
 float fBm(vec2 uv){
   mat2 M=mat2(1.72,-1.12,1.12,1.72);
   float sum=0.,a=.508;
   for(int i=0;i<7;i++){sum+=a*field(uv);a*=.5;uv=M*uv+vec2(5.3,-3.);}
   return sum;
 }
 vec3 afterglow(vec2 p){
   float h=max(0.,p.y),s=length(p-vec2(.25,sun));
   float flare=exp(-4.9*s),bend=sqrt(h+.04);
   vec3 low=mix(mix(vec3(.96,.88,.74),vec3(1.,.792,.571),dusk),vec3(.88,.683,.526),blue);
   vec3 high=mix(mix(vec3(.339,.595,.746),vec3(.305,.378,.461),dusk),vec3(.094,.181,.275),blue);
   vec3 c=mix(low,high,1.-exp(-h*(4.01+blue*5.54)));
   // Strata are seen in perspective from below. Fine curl noise catches the last light.
   vec2 u=vec2(p.x*3.25+.0024*time,log(.111+h)*6.9);
   vec2 v=vec2(p.x*4.08+time*.003,log(.12+h)*7.7);
   float veil=fBm(u*vec2(1.,1.61)+.58*wisps(u*2.));
   float warp=wisps(v*.73+vec2(-.0031*time,.0008*time));
   v+=.53*vec2(warp,veil);
   float mass=fBm(v);
   float coverage=smoothstep(.385,.587,mass)*smoothstep(.006,.126,h);
   float sunward=smoothstep(-.12,.17,mass-fBm(v+vec2((.25-p.x)*.035,-.161)));
   vec3 fire=mix(vec3(1.,.963,.867),vec3(1.,.584,.358),dusk);
   vec3 cloud=mix(mix(vec3(.6,.69,.75),vec3(.395,.329,.314),dusk),vec3(.229,.286,.353),blue);
   vec3 silver=mix(fire,vec3(.8,.541,.392),blue);
   c=mix(c,silver,smoothstep(.41,.76,veil)*.54);
   c=mix(c,mix(cloud,silver,clamp(.74*sunward+.52-mass*.81+.41*flare,0.,1.)),coverage);
   c+=fire*exp(-abs(mass-.483)*16.)*.11*smoothstep(.018,.11,h);
   c+=vec3(1.,.63,.306)*(1.-blue)*(.22*flare+.52*exp(-s*20.));
   c=mix(c,vec3(1.,1.,.951),(1.-smoothstep(.0175,.0196,s))*(1.-blue)*(1.-coverage*.35));
   for(int i=0;i<3;i++){
     float j=float(i);
     float line=.003+.008*j+.016*cos(5.*p.x+j*1.75)+.061*(.56-fBm(vec2(6.64*p.x,j*11.)));
     line+=.018-.044*exp(-3.1*abs(p.x-.25));
     vec3 layer=mix(vec3(.205,.278,.292),vec3(.738,.551,.452),.32*j+.08);
     layer=mix(layer,vec3(.13,.208,.266),blue*.79);
     layer+=vec3(.33,.224,.13)*flare*(1.-blue);
     c=mix(c,layer,(1.-smoothstep(line-.0016,line+.0016,p.y))*(.59-.081*j));
   }
   vec3 haze=mix(vec3(.797,.747,.66),vec3(.814,.625,.492),dusk);
   float shelf=-.007+.017*(fBm(vec2(24.*p.x,2.4))-.5);
   c=mix(c,haze,(1.-smoothstep(shelf-.002,shelf,p.y))*.52);
   float land= .035*sin(p.x*6.45+1.5)+.06*(fBm(vec2(8.*p.x,4.76))-.5)-.04;
   vec3 shale=mix(vec3(.413,.421,.436),vec3(.563,.435,.386),.52+.39*sin(p.x*4.14));
   c=mix(c,shale,.49*(1.-smoothstep(land-.002,land+.002,p.y)));
   float horizontal=-.019+.006*(field(vec2(p.x*53.,2.))-.5);
   vec3 basin=seaEdge(p,dusk,time);
   c=mix(c,basin,1.-smoothstep(horizontal-.002,horizontal,p.y));
   return c;
 }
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
   if(time>114.)col=mix(col,afterglow(uv),smoothstep(114.,121.,time));
   col+=.005*(hash(gl_FragCoord.xy)-.5);
   gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
   #include <colorspace_fragment>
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
   float detail=smoothstep(114.,122.,time);
   vec2 basin=xz*vec2(.83,1.96);
   float swell=wisps(basin+vec2(time*.139,-time*.221));
   vec2 wave=vec2(w-.5,v-.5)+vec2(.64,-.27)*(swell-.5);
   tex+=vec2(.021,.012)*wave*detail;
   vec3 reflectedColor=sqrt(texture2D(reflected,tex).rgb);
   col=mix(col,reflectedColor,mirrorStrength*(.72-.27*smoothstep(.04,.26,depth)));
   col+=gold*blue*max(0.,reflectedColor.r-.64)*.32*mirrorStrength;
   col+=gold*blue*exp(-dist*.47)*(.25+smoothstep(.44,.71,w))*1.04;
   if(detail>.001){
     vec3 sea=mix(vec3(.057,.263,.289),vec3(.071,.153,.198),blue);
     vec3 color=mix(sea,reflectedColor,(.28+.62*pow(1.-depth,4.5))*mirrorStrength);
     float zenith=smoothstep(.23,.62,swell)*smoothstep(.37,.81,w);
     color+=vec3(.067,.082,.086)*(wave.x+wave.y);
     color+=vec3(.32,.387,.413)*zenith*.41;
     vec2 dir=vec2(atan(rd.x,-rd.z),depth)-vec2(.25,sun);
     dir+=wave*vec2(.31,.26)+.053*vec2(ripples,cos(time+q.x));
     float beam=length(dir*vec2(1.,.346));
     float tint=exp(-8.*beam)*.37+1.83*exp(-59.*beam);
     color+=vec3(1.,.715,.364)*dusk*(1.-blue)*tint;
     color+=vec3(1.,.612,.251)*max(0.,reflectedColor.r-.664)*(.77+wave.x)*mirrorStrength;
     color+=gold*exp(-dist*.48)*(.45+smoothstep(.42,.71,w))*1.36;
     vec3 distant=seaEdge(vec2(atan(rd.x,-rd.z),rd.y),dusk,time);
     color=mix(color,distant,smoothstep(39.,113.,d));
     col=mix(col,color,detail);
   }
   gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
   #include <colorspace_fragment>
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
   if(x>177.4+z*.16)return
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
 const bands=[],ridges=[]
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
   let ridge=new V.Mesh(geo,mat);scene.add(ridge);bands.push(mat);ridges.push(ridge)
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
 for(let [lo,hi] of [[83,134.136],[140.836,177.2]]){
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
 boat(122,-14,1.067)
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
 let detail=typeof makeQuays==='function'?makeQuays(scene,uniforms,pin,noise):()=>{}
 let haloMat=new V.ShaderMaterial({uniforms,depthWrite:false,transparent:true,blending:V.AdditiveBlending,
   vertexShader:`attribute float extent;
    varying float f;
    void main(){vec4 mv=modelViewMatrix*vec4(position,1.);
    f=1.-smoothstep(36.,67.,-mv.z);gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(extent*7600./max(1.,-mv.z),3.,148.);}`,
   fragmentShader:`uniform float blue;
     varying float f;
     void main(){float u=length(gl_PointCoord-.5);
     float a=.33*exp(-9.*u)*smoothstep(.0,.16,.5-u);
     gl_FragColor=vec4(1.,.59,.23,a*(.61+.39*blue)*f);}`})
 let haloGeo=new V.BufferGeometry(),inter=new V.InterleavedBuffer(new Float32Array(pin),4)
 haloGeo.setAttribute('position',new V.InterleavedBufferAttribute(inter,3,0))
 haloGeo.setAttribute('extent',new V.InterleavedBufferAttribute(inter,1,3))
 let halos=new V.Points(haloGeo,haloMat);scene.add(halos)
 const col=v=>new V.Color(v)
 return function update(t,L){
   let q=S(117,146,t),b=0,x=L.cx
   dusk.value=q;blue.value=b;time.value=t;wind.value=gust(t);sun.value=key(t,115,.26,144,.156,159,.106,171,.067,181,.054,192,.051)
   detail(t,L)
   sky.position.set(x,0,0)
   if(t>128){let [lx,ly,lz]=lampPoint(t);lantern.value.set(lx,ly,lz)}
   else lantern.value.set(-100,0,0)
   uniforms.mirrorStrength.value=S(110,121,t)
   base.color.copy(col(0xffffff)).lerp(col(0x756fa0),S(138,161,t))
   leaf.color.copy(base.color)
   glass.color.copy(col(0x577888)).lerp(col(0xffca8f),S(126,148,t)).lerp(col(0xfff9eb),b)
   halos.visible=t>120
   distant.color.copy(col(0xffffff)).lerp(col(0xffc9ad),q).lerp(col(0xc498c3),b)
   for(let j=0;j<3;j++)bands[j].color.copy(col([0xb2d4ce,0x97c7c6,0x69adaf][j])).lerp(col([0xf1ac95,0xd39591,0x977f8d][j]),q).lerp(col([0x916793,0x635988,0x4c4f7d][j]),b)
   for(let ridge of ridges){ridge.position.y=-19*S(114,121,t);ridge.visible=t<121}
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

// 从石阶到海湾。The second bank starts in physical space at the mouth of the canal.
// Branch tips, window casings, roof ribs and wild grasses are modelled, not painted on the sky.
function makeQuays(scene,U,pin,field){
 const T=THREE,random=rng(194830),r=(a,b)=>a+(b-a)*random(),one=a=>a[Math.floor(random()*a.length)]
 const C=n=>new T.Color(n),xyz=(x,y,z)=>new T.Vector3(x,y,z),zero=xyz(0,1,0)
 const live=[],dir=new T.Quaternion(),tmp=new T.Object3D(),pool=new Map(),Y=Math.PI*.5
 const stone=[0x887967,0x9e846c,0x5e5245,0x685e53,0x73695d,0x84705e,0x65594e],ivory=0xe4d5bf,iron=0x302e2c
 const matt=new T.MeshLambertMaterial({vertexColors:true}),canopy=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const windowMat=new T.MeshBasicMaterial({fog:true}),lit=new T.MeshBasicMaterial({fog:true}),metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.21})
 // Linear-light plaster grain, streaked timber and lime bloom by the waterline.
 matt.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 keyW,keyN,keyL;\n'+s.vertexShader.replace('#include <project_vertex>',`
     keyW=(instanceMatrix*vec4(transformed,1.)).xyz;
     keyN=normal;keyL=position;
     #include <project_vertex>`)
   s.fragmentShader='varying vec3 keyW,keyN,keyL;\n'+field+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 st=vec2(keyW.x*.94+keyW.z,.73*keyW.z+keyW.y);
     float lime=wisps(st*3.13);
     float spots=field(st*119.)*.163+.114*field(st*43.);
     float streaks=wisps(st*vec2(2.64,.7));
     float rough=lime*.18+streaks*.245+spots;
     diffuseColor.rgb*=.68+rough;
     diffuseColor.rgb*=mix(.32,1.,smoothstep(-.52,.063,keyW.y+.078*(lime-.5)));
     if(abs(keyN.z)>.996){
       float edge=smoothstep(.435,.5,abs(keyL.x));
       diffuseColor.rgb*=.951-.095*edge+.057*keyL.y;
     } `)
 }
 windowMat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 glPos,glLocal;\n'+s.vertexShader.replace('#include <project_vertex>',`
     glPos=(instanceMatrix*vec4(transformed,1.)).xyz; glLocal=position;
     #include <project_vertex>`)
   s.fragmentShader='varying vec3 glPos,glLocal;uniform float time;\n'+field+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 rd=normalize(glPos-cameraPosition);
     float glint=field(vec2(atan(rd.x,-rd.z)*19.,glPos.y*.23));
     float high=smoothstep(.05,.53,glLocal.y);
     float stile=abs(glLocal.x);
     float lamp=step(.45,diffuseColor.r);
     vec3 pane=diffuseColor.rgb*mix(.51,1.05,smoothstep(-.55,.39,glLocal.y+.15*glint));
     pane*=1.-.43*smoothstep(.29,.5,stile);
     pane+=vec3(.069,.096,.106)*glint*glint*high*(1.-lamp);
     float rays=pow(.5+.5*cos(74.*glLocal.x+glint),3.);
     pane+=vec3(.21,.175,.091)*rays*lamp*.43;
     diffuseColor.rgb=pane;`)
   s.uniforms.time=U.time
 }
 // Fine surface relief on branches and the grass blades' alternating face and reverse.
 canopy.onBeforeCompile=s=>{
   s.uniforms.time=U.time;s.uniforms.wind=U.wind
   s.vertexShader='attribute vec2 flex; varying vec3 leafP; varying vec2 tint;uniform float time,wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed=vec3(position);
     float q=.64*sin(time*2.1+position.z*2.6+position.x*1.81)+.31*sin(time*4.7+position.y*2.4+position.x*3.61);
     transformed.x-=flex.x*(.046*q+.287*wind+.015*sin(8.*time+position.x*9.3));
     transformed.z+=flex.x*(.024*q+.007*sin(7.*time+position.z*13.));
     leafP=position;
     tint=flex;`)
   s.fragmentShader='varying vec3 leafP; varying vec2 tint;\n'+field+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     if(tint.y<-.5){
       vec2 uv=vec2(leafP.x+.64*leafP.z,leafP.y);
       float bark=wisps(vec2((uv.x+.036*field(uv*6.))*66.,uv.y*4.26));
       diffuseColor.rgb*=.38+bark*1.11+.13*field(uv*117.);
     }
     else{
       diffuseColor.rgb*=.91+.16*field(leafP.xy*104.);
     }`).replace('#include <opaque_fragment>',`
     if(tint.y>.01){
       vec3 warm=vec3(1.12,.812,.493);
       float spark=.152+.46*pow(max(-normal.x*.39+normal.y*.68-normal.z*.55,0.),2.);
       outgoingLight+=diffuseColor.rgb*warm*max(0.,spark)*tint.y;
     }
     #include <opaque_fragment>`)
 }
 const unit=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,8),rock=new T.IcosahedronGeometry(.5,1),finial=new T.SphereGeometry(.5,9,6),spire=new T.ConeGeometry(.5,1,8)
 for(let g of [unit,pipe,finial,spire,rock]){
   let a=g.attributes.position,c=[]
   for(let i=0;i<a.count;i++){
     let x=a.getX(i),y=a.getY(i),z=a.getZ(i)
     if(g===rock){
       let f=.86+.159*sin(x*26.3+y*9.37+z*81.2)
       a.setXYZ(i,x*f,y*f,z*f)
     }
     let k=g===rock?.58+.62*y:.88+.23*y
     c.push(k,k,k+.043*(.5-y))
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 }
 const shapes={cube:[unit,matt],trim:[unit,metal],glass:[unit,windowMat],shine:[finial,lit],pipe:[pipe,matt],sphere:[finial,metal],pebble:[rock,matt],steeple:[spire,matt]}
 function place(kind,x,y,z,w,h,d,tone=ivory,ry=0,rx=0,rz=0,quat=null){
   let reach=z>-6?12:30,sector=Math.floor(x/reach),k=kind+':'+sector+':'+reach
   let chunk=pool.get(k)
   if(!chunk){chunk={kind,reach,mid:reach*(sector+.5),items:[]};pool.set(k,chunk)}
   tmp.position.set(x,y,z)
   tmp.scale.set(w,h,d)
   if(quat)tmp.quaternion.copy(quat)
   else tmp.rotation.set(rx,ry,rz,'YXZ')
   tmp.updateMatrix()
   chunk.items.push([tmp.matrix.clone(),tone])
 }
 const cube=(...args)=>place('cube',...args)
 function bar(x,y,z,a,b,c,d,tone=iron){
   let v=xyz(a-x,b-y,c-z),len=v.length()
   dir.setFromUnitVectors(zero,v.normalize())
   place('pipe',.5*(x+a),.5*(y+b),.5*(z+c),d,len,d,tone,0,0,0,dir)
 }
 function lamp(x,y,z,k){
   place('shine',x,y,z,k,k*1.53,k,0xffdea0)
   pin.push(x,y,z+.028,k*1.72)
 }
 function stones(x,y,z,k){
   place('pebble',x,y,z,k,r(.39,.87)*k,r(.56,1.33)*k,one(stone),r(0,5.1),r(-.36,.36),r(-.34,.34))
 }
 // Near-bank geometry is sorted in 8-metre reaches. One vertex stream holds all foliage in each reach.
 const leafData=new Map()
 let chunk
 function flora(x,z){
   let near=z>-6&&x<300,range=near?8:16,group=Math.floor(x/range),key=range+':'+group
   chunk=leafData.get(key)
   if(!chunk){chunk={near,mid:range*(group+.5),pos:[],rgb:[],flex:[],idx:[]};leafData.set(key,chunk)}
 }
 function vertex(x,y,z,c,k,wt,tint){
   chunk.pos.push(x,y,z);chunk.rgb.push(c.r*k,c.g*k,c.b*k);chunk.flex.push(wt,tint)
 }
 function quads(n,jump=2){let a=n+1,b=n+jump,c=b+1;chunk.idx.push(n,a,b,b,a,c)}
 // Tapered, asymmetric branch segments. Their rings produce genuine bark relief and silhouettes.
 function twig(P,Q,r0,r1,c,N=7,weight=0){
   let d=Q.clone().sub(P).normalize(),v=d.clone().cross(xyz(.19,.16,1)).normalize(),w=v.clone().cross(d)
   let o=chunk.pos.length/3
   for(let j=0;j<=N;j++){
     let a=TAU*j/N,k=.91+.13*cos(5*a),dx=(v.x*cos(a)+w.x*sin(a))*k,dy=(v.y*cos(a)+w.y*sin(a))*k,dz=(v.z*cos(a)+w.z*sin(a))*k
     for(let i=0;i<2;i++){
       let p=i?Q:P,t=i?r1:r0
       vertex(p.x+dx*t,p.y+dy*t,p.z+dz*t,c,.91+.13*sin(4*a),weight*(i?.52:.38),-1)
     }
     if(j)quads(o+(j-1)*2)
   }
 }
 function leaf(p,q,c,x,y,z,k,w,weight,shade){
   let o=chunk.pos.length/3,dx=cos(q),dz=sin(q),ex=sin(p)*k*dx,ey=cos(p)*k,ez=sin(p)*k*dz
   let u=r(-.89,.89),sy=w*u,sx=w*dz,sz=-w*dx
   vertex(x,y,z,c,shade*.48,weight*.89,1)
   vertex(x+.35*ex+sx,y+.35*ey+sy,z+.35*ez+sz,c,shade*.79,weight,1)
   vertex(x+.38*ex-sx,y+.38*ey-sy,z+.38*ez-sz,c,shade*.69,weight,1)
   vertex(x+.72*ex+.77*sx,y+.72*ey+.77*sy,z+.72*ez+.77*sz,c,shade*.91,weight*1.05,1)
   vertex(x+.72*ex-.68*sx,y+.72*ey-.68*sy,z+.72*ez-.68*sz,c,shade*.89,weight*1.05,1)
   vertex(x+ex,y+ey-.17*k,z+ez,c,shade*1.13,weight*1.13,1)
   chunk.idx.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4,o+4,o+3,o+5)
 }
 const green=[0x65733d,0x52652e,0x79804a,0x435a30,0x33451d,0x899049,0x778338,0x9a9e55].map(C)
 const golden=[0xab8531,0x848333,0xe9b643,0x8e7723,0x775327,0x697434].map(C)
 const dry=[0xead7a1,0xbf9962,0xba8743,0xd3bb82].map(C),petals=[0xffeab5,0xfff7da,0xe1bf88,0xfff4e6].map(C)
 const pollen=C(0xfeb536)
 function shoot(x,y,z,angle,len,bend,w,tone,lift=.72){
   let o=chunk.pos.length/3,jx=cos(angle),jz=sin(angle),bx=0,by=0,bz=0
   for(let j=0;j<=3;j++){
     let f=j/3,side=w*(1-f*f*.93),a=f*bend,rise=sin(a)/max(.001,abs(a))
     bx=x+jx*len*f*sin(a);bz=z+jz*len*f*sin(a)
     by=y+len*f*(.47+.53*cos(a))
     for(let s of [-1,1])vertex(bx+s*side*jz,by+s*side*.23,bz-s*side*jx,tone,(.24+f*.91)*(s<0?.81:1.06),len*f*f*lift,1)
     if(j)quads(o+(j-1)*2)
   }
   return [bx,by,bz]
 }
 function meadow(x,y,z,k,fore){
   let h=k*r(.69,1.2),stem=one(green)
   for(let n=0;n<r(10,16);n++)shoot(x+r(-.087,.084),y,z+r(-.066,.068),r(0,TAU),h*r(.56,1.24),r(.17,1.64),r(.008,.024),n%3?stem:one(green))
   if(random()<.3){
     let a=r(0,TAU),b=r(.12,.49),height=h*r(1.01,1.61)
     let [p,q,s]=shoot(x,y,z,a,height,b,.0057,stem)
     let bloom=random()<.43,sz=fore?.033:.041,f=one(petals)
     if(bloom){
       for(let n=0;n<9;n++)leaf(1.131,n*TAU/9,f,p,q,s,sz,.008,height*.73,1.23)
       leaf(.23,1.41,pollen,p,q,s,.016,.014,height*.73,1.4)
     }else{
       for(let n=0;n<6;n++){
         let j=r(0,TAU)
         leaf(.63,j,one(dry),p-.0033*n*cos(a),q-.011*n,s-.0033*n*sin(a),.059,.005,height*.74,1)
       }
     }
   }
 }
 function bough(x,z,h,far=false,autumn=false,y=0){
   flora(x,z)
   let bark=C(one([0x65432b,0x74503a,0x4b3c30,0x544134,0x493627])),palette=autumn?golden:green
   let u=xyz(x,y-.14,z),v=xyz(x+r(-.33,.35),y+h*.337,z+r(-.18,.16)),w=xyz(x+r(-.33,.33),y+h*.505,z+r(-.19,.22))
   twig(u,v,h*.044,h*.033,bark,14)
   twig(v,w,h*.033,h*.024,bark,12)
   let count=far?5:9
   for(let i=0;i<count;i++){
     let a=i*2.4+r(-.38,.46),pr=r(.137,.328)*h*(1-.46*i/count)
     let base=i===0?v:w,mid=base.clone().add(xyz(pr*cos(a)*.63,h*(.051+.14*i/count),pr*sin(a)*.6))
     let end=mid.clone().add(xyz(.4*pr*cos(a),h*r(.087,.167),.44*pr*sin(a)))
     twig(base,mid,h*.022,h*.012,bark,8)
     twig(mid,end,h*.012,h*.004,bark,6,.31)
     for(let j=0;j<(far?3:7);j++){
       let b=a+j*2.4,dist=r(.051,.19)*h,nd=end.clone().add(xyz(dist*cos(b),r(-.066,.149)*h,dist*sin(b)))
       twig(end,nd,h*.0056,h*.0018,bark,4,.45)
       for(let s=0;s<(far?16:45);s++){
         let t=r(.07,1.32),pt=end.clone().lerp(nd,t).add(xyz(r(-.056,.056)*h,r(-.056,.056)*h,r(-.056,.056)*h))
         let dir=atan2(pt.z-mid.z,pt.x-mid.x)
         let size=far?r(.062,.112)*h:r(.028,.059)*h
         let shade=clamp(((pt.y-y)/h-.3)*1.91+.069*(pt.x-x)+r(-.25,.18),.19,1.54)
         leaf(r(.58,2.46),dir+r(-1.76,1.76),one(palette),pt.x,pt.y,pt.z,size,size*r(.11,.27),r(.43,.96),shade)
       }
     }
   }
 }
 for(let [a,b,back,front] of [[177.07,270.97,-3,3],[306.07,390,-4.8,4.8]]){
   for(let z of [back,front]){
     if(z===back&&a>300)a=324.08
     if(z===front&&a>300)a=306.07
     let sign=z<0?-1:1,fore=sign===1
     cube((a+b)/2,-.382,z+sign*.63,b-a,.694,1.28,0x584d38)
     for(let x=a+.18;x<b-.15;x+=r(.31,.58)){
       stones(x,-.316,z+r(1,1.32)*sign,r(.41,1.14))
       stones(x,-.102,z+r(.16,1.16)*sign,r(.11,.54))
     }
     for(let x=a;x<b;x+=r(.105,.162)){
       flora(x,z)
       let high=(fore?.3:.44)*(.89+.3*sin(x*3.76)+.18*cos(x*.51))
       for(let k=0;k<2;k++)meadow(x,-.068,z+sign*(k*.34+r(.091,.39)),high,fore)
       if(random()<.31){
         let q=x+r(-.26,.26),j=z+sign*r(.28,1.1)
         for(let i=0;i<16;i++)leaf(r(.5,1.89),i*.34,one(green),q,-.048,j,high*r(.37,1.13),high*r(.038,.12),.28,r(.66,1))
       }
     }
   }
 }
 for(let [x,h] of [[178,4.1],[180.3,3.15],[186,4.5],[198,3.4],[199.5,4.86],[206,3.52],[214.4,4.4],[223.74,3.62],[231.6,4.5],[237.19,4.64],[241,4.02],[252,4.06],[258.28,4.23],[262.1,4.72],[268.1,3.17],[312.17,4.7],[328.9,4.3],[343.77,4.48],[362,4.88]]){
   if(x<306)bough(x,r(-4.14,-3.61),h,false,x===180.3||x===214.4||x===237.19)
 }

 // Plaster terraces. Local bay frames let the waterfront follow a series of small turns.
 const plaster=[0xdbc7ad,0xf2dccc,0xc9997e,0xe2b689,0xd3c9ba,0xbb8a65,0xbbab96]
 const shutters=[0x203034,0x314446,0x3d5049,0x433530,0x364046],terra=[0x7b3f2b,0x743d31,0x8a4b38,0x6e4232]
 function residence(x,y,z,width,depth,floors,theta=0,near=true){
   let floorH=r(1.45,1.85),h=floorH*floors,ca=cos(theta),sa=sin(theta),tone=one(plaster),tile=one(terra),shade=one(shutters)
   let bays=max(2,Math.round(width/1.41)),pitch=width/bays,face=depth*.5
   function part(u,v,k,w,b,d,c=ivory,ry=0,rx=0,rz=0,type='cube'){
     place(type,x+u*ca+k*sa,y+v,z+k*ca-u*sa,w,b,d,c,ry+theta,rx,rz)
   }
   part(0,h*.5,0,width,h,depth,tone)
   part(0,.12,0,width+.051,.24,depth+.051,0x897865)
   for(let j=0;j<floors;j++){
     let level=j*floorH
     if(j&&near)part(0,level,0,width+.079,.055,depth+.127,ivory)
     for(let i=0;i<bays;i++){
       let sx=pitch*(i+.5)-width*.5,door=i===1&&!j,H=floorH*(door?.81:.579),W=door?.66:pitch*.36
       let lit=random()<(near?.23:.31),mid=level+(door?H/2:floorH*.541)
       part(sx,mid,face+.03,W+.083,H+.095,.083,0x857566)
       part(sx,mid,face+.079,W,H,.042,iron)
       let pane=lit?one([0xffdfb2,0xffefcd,0xf5d4a5]):one([0x193038,0x21303b,0x172736,0x2f434d])
       part(sx,mid,face+.103,W-.062,H-.062,.01,pane,0,0,0,'glass')
       part(sx,mid,face+.122,.022,H,.031,iron)
       let parts=near?3:2
       for(let m=1;m<parts;m++)part(sx,mid-H*.5+m*H/parts,face+.12,W,.023,.032,iron)
       part(sx,mid-H*.51,face+.098,W+.114,.053,.233,ivory)
       if(!door){
         let open=r(.0,.68)
         for(let side of [-1,1]){
           let center=sx+side*W*(.51+.271*cos(open)),k=face+.091+.256*W*sin(open)
           part(center,mid,k,W*.463,H,.04,shade,-side*open)
           if(near){
             for(let m of [-.416,0,.416])part(center,mid+H*m,k+.024,W*.46,.029,.039,0x252a27,-side*open)
             for(let m of [-1,1])part(center+m*.198*W*cos(open),mid,k+m*side*.198*W*sin(open)+.028,.026,H,.022,0x1d292d,-side*open)
           }
         }
       }
       if(lit)pin.push(x+sx*ca+(face+.28)*sa,y+mid,z+(face+.28)*ca-sx*sa,.35)
       if(near&&j>0&&random()<.37){
         part(sx,mid-.515*H,face+.169,W+.28,.056,.37,0x9b8a76)
         for(let k=-4;k<=4;k++)part(sx+k*.121*W,mid-.34*H,face+.322,.014,.371*H,.014,iron)
         part(sx,mid-.147*H,face+.322,W+.15,.026,.029,iron)
         part(sx-.116,mid-.43*H,face+.202,W*.41,.111,.127,0x8b4332)
         for(let k=0;k<7;k++)part(sx-.11+r(-.135,.14),mid-.302*H+r(-.054,.053),face+.223,.131,.105,.11,k===0?0x9d3226:0x4a5729,0,0,r(-.49,.49),'pebble')
       }
       if(!j&&near&&random()<.49){
         let stripe=one([0x477267,0x9e4837,0xd38c3d])
         for(let k=-3;k<=3;k++){
           let offset=sx+k*.273*W
           part(offset,mid+H*.541,face+.243,W*.276,.032,.508,k%2?0xefe1ce:stripe,0,.41)
           part(offset,mid+H*.541-.141,face+.471,W*.276,.112,.022,k%2?0xefe1ce:stripe)
         }
       }
     }
     for(let sign of [-1,1]){
       for(let dz of [-1,1]){
         part(sign*(width*.5+.042),level+floorH*.54,dz*depth*.264,.047,floorH*.57,.54,0x243138)
         part(sign*(width*.5+.071),level+floorH*.54,dz*depth*.264,.024,floorH*.524,.489,random()<.24?0xffe0b7:0x2d3d49,0,0,0,'glass')
       }
     }
   }
   for(let i=0;i<3;i++)part(0,h+i*.069,0,width+.08*i,.081,depth+.112*i,[0x7f6351,ivory,tone][i])
   for(let i of [-1,1]){
     part(i*(width*.5-.053),h*.49,face+.069,.059,h,.059,0x66473b,0,0,0,'pipe')
     let slope=.353,span=depth*.5+.193
     part(0,h+.143+span*.174,i*span*.5,width+.241,.093,span*1.089,tile,0,slope*i)
     let n=near?Math.floor(width/.159):10
     for(let k=0;k<n;k++)part(width*((k+.42)/n-.5),h+.184+span*.174,i*span*.5,.039,.044,span*1.089,one(terra),0,slope*i)
     for(let j=0;j<9;j++)part(i*(width*.5-.016),h+.156+span*.04*j,0,.031,span*.041,depth*(1-j/9),tone)
   }
   let u=r(-.38,.38)*width
   part(u,h+.62,-.387,.381,1.17,.331,ivory)
   part(u,h+1.227,-.387,.46,.091,.418,tile)
   part(u,h+1.324,-.387,.233,.144,.182,iron)
 }
 function marina(lo,hi,z,near=true){
   let quayY=near?.351:.202
   cube((lo+hi)/2,(quayY-.84)*.5,z-4,hi-lo,quayY+.84,8,0x635d53)
   let count=Math.round((hi-lo)/5.6),w=(hi-lo)/count
   for(let i=0;i<count;i++){
     let px=lo+(i+.5)*w
     residence(px,quayY,z-r(3.25,4.14),w-r(.02,.26),r(3.06,3.71),near?one([2,3,3,4]):one([1,2,3]),r(-.167,.157),near)
   }
   for(let px=lo+.37;px<hi;px+=.809){
     cube(px,quayY,z,.805,.129,.55,one([0xb0a595,0xb6a387,0xae9b81]))
     cube(px,quayY+.476,z,.813,.025,.033,iron)
     cube(px,quayY+.233,z,.034,.482,.037,iron)
     if(near)for(let i of [-.268,.268])cube(px+i,quayY+.231,z,.016,.456,.016,iron)
   }
   for(let x=lo+.87;x<hi-.61;x+=4.97){
     place('pipe',x,quayY+.95,z,.044,1.9,.044,iron)
     place('pipe',x,quayY+.346,z,.093,.695,.093,iron)
     lamp(x,quayY+2,z,.178)
     place('steeple',x,quayY+2.203,z,.317,.186,.317,iron)
   }
 }
 marina(176,204,-14.9)
 marina(201,221,-31.87,false)
 marina(224,261,-12.57)
 // The harbour ends before the open sea. Keep the lighthouse isolated on the horizon.
 for(let x of [179,191,201,225,227,245,254,257])bough(x,x<210?-15.72:-13.13,r(2.46,3.84),true,false,.263)
 // Jib and mast of moored sailing boats. Rounded clinker hulls, cabin lights and rigging.
 function skiff(x,z,ang){
   let ca=cos(ang),sa=sin(ang)
   for(let [y,w,h,d,c] of [[-.369,2.747,.396,.819,0xe3dbcb],[-.286,2.77,.079,.844,0x324652],[-.242,2.41,.075,.72,0xeee2ce]]){
     place('sphere',x,y,z,w,h,d,c,ang)
   }
   cube(x-.23*ca,-.067,z+.23*sa,1.15,.284,.591,0xe8dfcf,ang)
   cube(x-.23*ca,.087,z+.23*sa,1.25,.056,.631,0x62462e,ang)
   for(let i=-1;i<=1;i++)cube(x+(.31*i-.23)*ca+.309*sa,-.028,z-(.31*i-.23)*sa+.309*ca,.24,.104,.018,0x20323d,ang)
   place('pipe',x,.953,z,.026,2.252,.026,ivory)
   bar(x,.752,z,x-ca,.724,z+sa,.033,ivory)
   for(let j of [-1,1])bar(x,2.04,z,x+1.17*ca*j,-.231,z-1.17*sa*j,.007,0x645443)
 }
 for(let [x,z,a] of [[187,-11.3,.32],[197,-10.12,-.46],[209,-15,-.11],[229,-8.8,-.171],[238,-9.11,.22],[247,-8.19,.18],[254,-9.57,-.39],[264,-17,.61],[307,-26,.12]])skiff(x,z,a)
 // Shelves of slate, deeply cut by the tides. The same strata run across neighbouring outcrops.
 const shaleMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),outcrops=[]
 shaleMat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 slate;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    slate=position;`)
   s.fragmentShader='varying vec3 slate;\n'+field+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 st=vec2(slate.x+.52*slate.z,slate.y);
    float tilt=st.y+.11*st.x+.34*wisps(st*.71)+.19*wisps(st*3.54);
    float island=smoothstep(319.,325.,slate.x)*smoothstep(10.,15.,-slate.z);
    float crack=wisps(vec2(st.x*3.,tilt*mix(38.,9.6,island)));
    float splinters=field(vec2(st.x*mix(78.,9.,island),tilt*mix(234.,17.,island)));
    float ledge=smoothstep(.72,.85,crack)+.41*smoothstep(.3-.21*island,.32+.21*island,splinters);
    float schist=.68+.68*crack+.24*splinters;
    diffuseColor.rgb*=schist*(.61+.35*ledge)*mix(.36,1.,smoothstep(-.5,-.16,st.y));
    diffuseColor.rgb+=vec3(.046,.034,.019)*smoothstep(.715,.817,crack)*(1.-.68*island);
    if(island>.5){
      float seam=wisps(vec2(st.x*.95,tilt*3.1));
      diffuseColor.rgb*=.37+.68*seam;
      diffuseColor.rgb+=vec3(.073,.045,.023)*smoothstep(.54,.89,seam)*smoothstep(.3,.85,abs(normalize(cross(dFdx(slate),dFdy(slate))).y));
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.59,.632,.589),.65*(1.-smoothstep(-.48,-.42,st.y+.073*(splinters-.5))));`)
 }
 function crag(x,z,w,d,h,n){
   let pos=[],rgb=[],idx=[]
   for(let i=0;i<n;i++){
     let a=r(0,TAU),f=i===0?0:sqrt(random()),px=x+f*w*cos(a),pz=z+f*d*sin(a)
     let tall=h*(1.02-f*.88)*r(.59,1.063),width=max(.35,min(w*.341,4))*r(.51,1.86)
     if(!i)tall=h
     let color=C(one([0x443a30,0x655245,0x78614b,0x574e46,0x75614f,0x695649]))
     let isle=x>=325,N=isle?30:17,M=isle?15:9,o=pos.length/3,lean=r(-.58,.58),spin=r(0,TAU)
     for(let j=0;j<=M;j++)for(let k=0;k<=N;k++){
       let u=k*TAU/N,jh=j/M,radius=width*pow(max(0.,1.-jh*jh),.48)
       let S=cos(u),P=sin(u),factor=.963+.1*sin(5*u+spin+8.19*jh)+.044*sin(11*u-.12*spin+34.29*jh)
       let bx=px+S*radius*factor+lean*jh, bz=pz+P*radius*factor*.83
       let by=-.81+(tall+.81)*jh+.23*sin(.77*bx+.61*bz)+.16*sin(3.81*bx-2.2*bz)+.053*cos(11*bz+7.47*bx)
       let light=.37+.54*jh+.087*sin(.53*bx+61.04*by)
       if(isle){
         by+=.173*sin(2.61*bx+1.93*bz)+.081*cos(7.08*bx+.5*bz)
         light*=.83+.18*S+.1*sin(by*17+bx)
         if(by>.48&&((k===0&&j===M)||(j===M-2&&k%8===0)))outcrops.push([bx,by,bz,j===M])
       }
       pos.push(bx,by,bz);rgb.push(light*color.r,light*color.g,light*color.b)
       if(j&&k){
         let v=o+j*(N+1)+k
         idx.push(v,v-1,v-N-1,v-1,v-N-2,v-N-1)
       }
     }
     if(tall>.584){
       flora(px,pz)
       for(let k=0;k<4;k++)meadow(px+lean+r(-.2,.26),tall-.132,pz+r(-.25,.19),r(.215,.457),false)
     }
   }
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
   let mesh=new T.Mesh(geo,shaleMat);scene.add(mesh);live.push({mesh,mid:x,range:88})
 }
 crag(281,-38,6.9,3.1,2.21,42)
 crag(266,-18,3.4,2.1,1.68,26)
 crag(304,-27.8,7.8,4.12,2.11,42)
 crag(325,-24.8,3.1,3.11,1.38,26)
 crag(341.3,-26.2,8.63,5.43,4.41,74)
 crag(336,-18.1,4.42,2.81,1.68,46)
 crag(352.61,-31,9.52,6.52,4.25,53)
 crag(364,-24.2,5.67,3.11,1.43,39)
 crag(377,-23.4,7,3,2.07,29)
 bough(331.12,-5.41,1.86,false)
 bough(351.24,-5.53,1.84,false)
 // A whitewashed granite lighthouse. Thin stripes follow the actual taper, not a flat decal.
 function beacon(x,z){
   let material=new T.MeshStandardMaterial({vertexColors:true,metalness:.055,roughness:.73})
   let data=[],colours=[],indices=[]
   function ring(y,h,a,b,c,N=56){
     let tint=C(c),o=data.length/3
     for(let i=0;i<=N;i++){
       let t=i*TAU/N,dx=cos(t),dz=sin(t)
       for(let j=0;j<2;j++){
         let r=j?b:a,light=.72+.23*j+.05*cos(t*14.1)
         data.push(x+dx*r,y+j*h,z+dz*r)
         colours.push(tint.r*light,tint.g*light,tint.b*light)
       }
       if(i){let k=o+2*i;indices.push(k-2,k-1,k,k,k-1,k+1)}
     }
   }
   ring(3.21,2.94,1.23,.933,0xe2d8c1)
   ring(6.15,.491,.933,.884,0x95321f)
   ring(6.641,1.58,.884,.754,0xe5ddcb)
   ring(8.221,.327,.773,1.02,0x39312e)
   ring(8.548,.085,1.076,1.076,0x302c23)
   ring(8.633,.028,1.076,.001,0x28231e)
   ring(8.89,.615,.492,.492,0x403124,10)
   ring(9.536,.051,.79,.79,0x682d1b)
   ring(9.587,.73,.79,.045,0x793324,14)
   ring(10.31,.068,.093,.022,0x382a21)
   place('pipe',x,10.68,z,.029,.671,.029,iron)
   for(let i=0;i<4;i++){
     let h=4.39+i*1.13,k=i*.134,rad=1.111-i*.105
     cube(x+k,h,z+rad,.199,.448,.084,iron,i*.124)
     cube(x+k,h,z+rad+.052,.134,.403,.019,0x0b141a,i*.124)
   }
   for(let i=0;i<26;i++){
     let a=i*TAU/26,dx=cos(a),dz=sin(a)
     place('pipe',x+1.018*dx,8.89,z+1.018*dz,.023,.512,.023,iron)
     bar(x+1.018*dx,9.14,z+1.018*dz,x+1.018*cos(a+TAU/26),9.14,z+1.018*sin(a+TAU/26),.035,iron)
   }
   for(let i=0;i<10;i++){
     let a=i*TAU/10,dx=cos(a),dz=sin(a)
     place('pipe',x+.531*dx,9.064,z+.531*dz,.039,.921,.039,iron)
     place('glass',x+.521*cos(a+.314),9.103,z+.521*sin(a+.314),.305,.812,.031,0xffda87,Y-a-.314)
   }
   pin.push(x,9.103,z+.641,1.29)
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
   geo.setIndex(indices);geo.computeVertexNormals();let tower=new T.Mesh(geo,material)
   scene.add(tower);live.push({mesh:tower,mid:x,range:85})
 }
 beacon(341.3,-26.2)
 // Layers of broken shale, grit, salt grasses and dry seed heads catch the low sun.
 // Their root positions and contact heights are sampled from the same foreshore.
 for(let [start,finish,coast] of [[177.2,270.95,-3],[177.2,270.95,3],[306.02,388,4.8],[324.02,388,-4.8]]){
   const toward=coast>0?1:-1,near=toward>0,lastBank=start>300
   const profile=(x,f)=>-.017-.665*pow(f,3.6)+f*(.065*sin(9*x-17*f)+.083*cos(x*3.9+3*f)+.143*sin(6*x+5*f)+.064*cos(x*47+11*f))
   for(let front=start;front<finish;front+=8){
     const pos=[],idx=[],rgb=[],tint=C(0x655341),end=min(front+8,finish),N=142,M=14
     for(let i=0;i<=N;i++){
       let x=mix(front,end,i/N),bank=1.78+.13*sin(x*4)+.298*sin(x*2.38)
       for(let f=0;f<=M;f++){
         let u=f/M,z=coast+u*bank*toward,scale=.73+.18*sin(8*x+7*u)+.18*sin(47*x-20*u)
         let y=profile(x,u)
         pos.push(x,y,z)
         rgb.push(tint.r*scale,tint.g*scale,tint.b*scale)
         if(i&&f){
           let p=i*(M+1)+f
           idx.push(p,p-M-1,p-1,p-1,p-M-1,p-M-2)
         }
       }
     }
     let g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
     g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
     let emb=new T.Mesh(g,shaleMat);emb.receiveShadow=true
     scene.add(emb);live.push({mesh:emb,mid:front+4,range:33})
   }
   for(let x=start+.22;x<finish-.17;x+=r(.132,.293)){
     flora(x,coast)
     let f=r(.049,.66),z=coast+toward*f*1.69,y=profile(x,f)-.038
     let k=lastBank?(near?.491:.802):(near?.291:.52)
       let h=k*(.94+.294*cos(4.42*x)+.19*sin(1.81*x)),tone=one(green)
     if(random()<.28)stones(x,y+.011,z,r(.083,.31))
     for(let i=0;i<7;i++)shoot(x+r(-.104,.09),y,z+r(-.09,.092),r(0,TAU),h*r(.58,1.09),r(.08,1.36),r(.007,.019),i%3?tone:one(green))
     for(let i=0;i<8;i++)leaf(r(.42,1.69),i*.83,one(green),x,y+.02,z,h*r(.22,.79),h*r(.034,.129),.21,r(.62,1.3))
     if(random()<.72){
       let a=r(0,TAU),b=h*r(1.14,1.85)
       let [cx,cy,cz]=shoot(x,y,z,a,b,r(.037,.337),.0074,one(dry),.55)
       if(random()<.46){
         let color=one(petals),sz=lastBank?.057:.036
         for(let j=0;j<11;j++)leaf(1.553,j*TAU/11,color,cx,cy,cz,sz*r(.89,1.17),sz*.24,b*.59,1.71)
         for(let j=0;j<3;j++)leaf(.771,j*2.1,pollen,cx,cy,cz,sz*.54,sz*.17,b*.58,1.45)
       }else{
         for(let j=0;j<10;j++)leaf(.27+.053*j,j*2.41,one(dry),cx-.003*j*cos(a),cy-.013*j,cz-.003*j*sin(a),.092,.007,b*.54,r(.78,1.37))
       }
     }
   }
 }
 for(let {kind,mid,reach,items} of pool.values()){
   let [g,mat]=shapes[kind],mesh=new T.InstancedMesh(g,mat,items.length),c=C(0)
   for(let i=0;i<items.length;i++){
      mesh.setMatrixAt(i,items[i][0]);mesh.setColorAt(i,c.set(items[i][1]))
   }
   mesh.receiveShadow=reach===12;mesh.castShadow=mesh.receiveShadow
   mesh.computeBoundingSphere();scene.add(mesh)
   live.push({mesh,mid,range:reach===12?30:98})
 }
 // Salt-tolerant scrub takes root on the actual ledges. Keep the tower's base clear.
 const copses=[]
 for(let [x,y,z,ridge] of outcrops.sort((a,b)=>b[1]-a[1])){
   if(abs(x-341.3)<1.51&&abs(z+26.2)<1.59)continue
   if(ridge&&y>.85&&abs(x-341.3)>2.15&&x<362&&x>327&&
      copses.every(q=>abs(q-x)>3.3)&&copses.length<7){
     bough(x,z,r(1.02,1.93),false,false,y-.094)
     copses.push(x)
   }
   if(!ridge&&random()>.43)continue
   flora(x,z)
   let size=r(.23,.78)
   for(let j=0;j<26;j++){
     let a=j*2.4,l=size*r(.44,1.17)
     shoot(x,y-.077,z,a,l,r(.18,1.49),l*.081,one(green),.22)
     if(j%2)leaf(r(.49,1.67),a,one(green),x-.051,y+.019,z,l*.75,l*.14,.14,r(.62,.94))
   }
 }
 for(let {pos,rgb,flex,idx,near,mid} of leafData.values()){
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setAttribute('flex',new T.Float32BufferAttribute(flex,2))
   geo.setIndex(idx)
   geo.computeVertexNormals();geo.computeBoundingSphere()
   let mesh=new T.Mesh(geo,canopy);mesh.castShadow=mesh.receiveShadow=near||mid>305
   scene.add(mesh);live.push({mesh,mid,range:near?30:74})
 }
 pool.clear();leafData.clear()
 return (t,L)=>{
   for(let {mesh,mid,range} of live)mesh.visible=abs(mid-L.cx)<range
 }
}
