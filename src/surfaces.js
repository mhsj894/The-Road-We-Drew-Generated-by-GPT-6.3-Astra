// World-space masonry and quarter-sawn cedar. The four channels store different
// scales of stone, pores and knots. Mipmapping keeps them stable in travelling shots.
const surfaceTime={value:0},surfaceRider={value:null},surfaceNoise={value:null}
function buildSurfaceMaps(){
 let n=512,rand=rng(68272),noise=Float32Array.from({length:n*n},rand),map=new Uint8Array(n*n*4)
 function fetch(x,y,f){
   let u=x/f,v=y/f,i=Math.floor(u),j=Math.floor(v),h=n/f-1
   u=S(i,i+1,u);v=S(j,j+1,v)
   let a=(j&h)*n,b=((j+1)&h)*n,c=i&h,d=(i+1)&h
   return mix(mix(noise[a+c],noise[a+d],u),mix(noise[b+c],noise[b+d],u),v)
 }
 for(let i=0;i<n*n;i++){
   let x=i%n,y=Math.floor(i/n),a=fetch(x,y,32),b=fetch(x,y,16),c=fetch(x,y,8),d=fetch(x,y,4),e=fetch(x,y,2)
   map[4*i]=255*noise[i];map[4*i+1]=255*(.38*a+.25*b+.18*c+.12*d+.07*e)
   map[4*i+2]=255*(.33*d+.31*c+.19*e+.17*noise[i]);map[4*i+3]=255*(.61*b+.39*a)
 }
 let tex=new T.DataTexture(map,n,n,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;tex.needsUpdate=true
 surfaceNoise.value=tex;surfaceRider.value=V()
}
function surfaceMaterial(wood){
 if(!surfaceNoise.value)buildSurfaceMaps()
 let mat=new T.MeshStandardMaterial({roughness:wood?.54:.73,metalness:.023})
 mat.customProgramCacheKey=()=>wood?'cedar03':'sandstone03'
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{roadTime:surfaceTime,roadBike:surfaceRider,roadNoise:surfaceNoise})
   shader.vertexShader='varying vec3 roadW; varying vec3 roadLocal;\n'+shader.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\nroadW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;roadLocal=position;')
   shader.fragmentShader=`
 varying vec3 roadW,roadLocal;
 uniform sampler2D roadNoise;
 uniform float roadTime;
 uniform vec3 roadBike;
 float pavingHash(vec2 p) {
    vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
 }
 vec3 stoneBump(vec3 surf,vec3 n,float relief) {
    vec3 x=dFdx(surf),y=dFdy(surf);
    vec3 a=cross(y,n),b=cross(n,x);
    float det=dot(x,a);
    vec3 tilt=sign(det)*(dFdx(relief)*a+dFdy(relief)*b);
    return normalize(max(1.e-10,abs(det))*n-tilt);
 }
 float ringlets(vec2 uv, float t) {
    float d=length(uv), front=t*1.5;
    return sin(38.*(d-front))*(1.-smoothstep(.12,.69,abs(d-front)))*smoothstep(.0,.09,t)*(1.-smoothstep(.6,1.39,t));
 }
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 posM=roadW.xz;
   vec4 bandsM=texture2D(roadNoise,posM*.24);
   vec4 grainM=texture2D(roadNoise,posM*1.057);
   vec4 stainM=texture2D(roadNoise,posM*.041);
   float bumpsM=0.,glossM=.69,pondM=0.;
   vec3 reflectedM=vec3(0.);
   `+(wood?cedarSurface:stoneSurface))
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
     '#include <roughnessmap_fragment>\nroughnessFactor=glossM;')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=stoneBump(-vViewPosition,normal,bumpsM);')
    .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,reflectedM,pondM);\n#include <opaque_fragment>')
 }
 return mat
}
const stoneSurface=`
  vec2 jitterM=(bandsM.gb-.5)*.022+(grainM.gb-.5)*.012;
  vec2 pM=posM+jitterM;
  float rowM=floor((pM.y+.122)*3.2);
  float wM=.582+.32*pavingHash(vec2(rowM,4.26));
  vec2 tileM=vec2((pM.x+.32*mod(rowM,2.)+.27*pavingHash(vec2(rowM,5.52)))/wM,(pM.y+.122)*3.2);
  vec2 idM=floor(tileM),localM=fract(tileM)-.5;
  float typeM=pavingHash(idM),wearM=pavingHash(idM.yx+15.);
  vec2 clearanceM=(.5-abs(localM))*vec2(wM,.3125);
  float bevelM=.016+.011*wearM;
  vec2 outsideM=max(bevelM-clearanceM,0.);
  float distM=min(min(clearanceM.x,clearanceM.y),bevelM)-max(0.,length(outsideM)-max(outsideM.x,outsideM.y));
  float chipM=smoothstep(.63,.94,grainM.b)*.011+.008*(bandsM.b-.5);
  float aaM=clamp(.48*length(fwidth(posM)),.002,.03);
  float edgeM=distM-chipM-.003;
  float gapM=smoothstep(-aaM,aaM,edgeM);
  float rimM=smoothstep(-.006,.017+aaM,edgeM);
  float pitM=smoothstep(.716,.95,grainM.b)*smoothstep(.49,.76,bandsM.g);
  float veinM=abs(bandsM.g+.123*bandsM.b+.052*grainM.b-.588);
  float fissureM=(1.-smoothstep(.002,.010+aaM,veinM))*smoothstep(.59,.72,stainM.g)*step(.52,wearM);
  vec3 hueM=mix(vec3(.73,.70,.68),vec3(1.11,1.083,.98),typeM);
  hueM*=mix(vec3(.91,1.,1.086),vec3(1.056,.94,.86),wearM);
  float poresM=.35*(bandsM.b-.5)+.3*(grainM.b-.5)+.27*(grainM.r-.5);
  float dustM=.79+.37*stainM.g+.48*(bandsM.g-.5)+poresM-.33*pitM-.46*fissureM;
  vec3 slabM=hueM*dustM*(.43+.57*rimM)*(.86+.14*gapM);
  float leafM=texture2D(roadNoise,vec2(posM.x*.109+.0018*sin(roadTime*2.),posM.y*.19)).a;
  float shadeM=smoothstep(.38,.61,leafM+.195*(bandsM.g-.5))*smoothstep(.4,.62,stainM.a);
  slabM*=mix(vec3(1.),vec3(.49,.56,.66),shadeM*(1.-smoothstep(146.,164.,roadTime)));
  float zM=posM.x<270.?abs(posM.y):abs(posM.y)-1.86;
  slabM*=mix(vec3(1.),vec3(.49,.39,.29),smoothstep(2.49,2.88,zM+(bandsM.b-.5)*.2));
  vec2 puddle1=posM-vec2(${loc.stone.toFixed(5)}-.48,.419);
  vec2 puddle2=posM-vec2(${loc.splash.toFixed(5)}+.12,-.28);
  vec2 puddle3=posM-vec2(${loc.splash.toFixed(5)}-1.16,-.954);
  float puddleD=min(length(puddle1/vec2(.995,.73)),min(length(puddle2/vec2(1.42,1.4)),length(puddle3/vec2(.54,.57))));
  puddleD+=.52*(bandsM.g-.5)+.18*(bandsM.b-.5);
  float wetM=1.-smoothstep(.97,1.34,puddleD);
  float waterM=1.-smoothstep(.94,1.005,puddleD);
  slabM*=1.-wetM*.42;
  float developM=smoothstep(175.4,182.5,roadW.x);
  float coastM=smoothstep(301.,320.,posM.x); slabM=mix(slabM,vec3(.76,.83,.91)*(.81+.34*stainM.g+.2*poresM-.49*fissureM+.19*bandsM.g),coastM); diffuseColor.rgb*=mix(vec3(1.),slabM,developM);
  bumpsM=(.0047*rimM+.00094*gapM+.0028*poresM+.0042*bandsM.g-.0013*pitM-.0028*fissureM)*developM*(1.-waterM);
  glossM=clamp(.61+.17*bandsM.g+.19*(typeM-.5)-.49*wetM,.105,.95);
  bumpsM=mix(bumpsM,.0013*poresM+.00191*bandsM.b-.0029*fissureM,coastM); glossM=mix(glossM,.23+.43*stainM.g+.15*bandsM.g,coastM); vec3 lightRayM=normalize(roadW-cameraPosition); float sunM=pow(max(0.,dot(reflect(lightRayM,vec3(0.,1.,0.)),normalize(vec3(.36,.14,-1.)))),34.); float poolsM=smoothstep(.51,.655,stainM.g+.27*(bandsM.g-.5)); diffuseColor.rgb+=coastM*sunM*vec3(.38,.172,.057)*(.045+.94*poolsM); if(wetM>.001){
    vec2 uvM=posM-vec2(${loc.splash.toFixed(5)},.0);
    float rippleM=ringlets(uvM,roadTime-135.65)+ringlets(uvM,roadTime-136.353)
    +.7*ringlets(posM-vec2(${loc.stone.toFixed(5)},.74),roadTime-123.56);
    vec3 rayM=normalize(roadW-cameraPosition);
    float hM=clamp((posM.y-roadBike.z)/max(.1,-rayM.z),0.,5.);
    vec2 imgM=vec2(posM.x-roadBike.x,0.)+hM*vec2(rayM.x,-rayM.y)+vec2(.053,.023)*(rippleM+bandsM.b-.5);
    float tireM=abs(length(vec2(abs(imgM.x)-.86,imgM.y-.51))-.491);
    vec3 skyM=mix(vec3(.225,.396,.5),vec3(1.,.761,.472),smoothstep(.28,.92,stainM.g+.49*bandsM.g-.14));
    skyM=mix(skyM,vec3(.036,.044,.052),(1.-smoothstep(.023,.077,tireM))*smoothstep(.01,.15,hM));
    reflectedM=skyM*(.81+.29*rippleM+.15*(bandsM.b-.5))+.32*smoothstep(.67,.91,rippleM);
    pondM=waterM*.69+.17*wetM;
  }
`
const cedarSurface=`
  float boardM=floor((posM.x-271.)*(95./35.));
  float seedM=pavingHash(vec2(boardM,8.1));
  vec2 timberM=vec2(roadLocal.x,roadLocal.z*6.);
  vec2 knotM=timberM-vec2(.76*(pavingHash(vec2(boardM,3.2))-.5),4.5*(seedM-.5));
  float growthM=length(knotM*vec2(1.,.46));
  float knotRingM=1.-smoothstep(.0,.43,growthM);
  float eyeM=1.-smoothstep(.024,.067,growthM+.013*(grainM.b-.5));
  float curlM=.037*(bandsM.g-.5)+.014*(grainM.g-.5)+.17*sin(knotM.x*5.1)*knotRingM;
  vec2 fiberM=vec2(timberM.x+curlM+seedM*33.,timberM.y+seedM*5.);
  vec4 strandM=texture2D(roadNoise,fiberM*vec2(.61,.046));
  vec4 woodM=texture2D(roadNoise,fiberM*vec2(2.3,.123));
  float yearM=sin(fiberM.x*128.+5.*strandM.g+2.2*woodM.a);
  float splitM=smoothstep(.691,.799,woodM.b)*smoothstep(.45,.65,strandM.g);
  float fibM=.59*(strandM.g-.5)+.49*(woodM.b-.5)+.27*(strandM.r-.5)+.106*yearM-.49*splitM;
  float edgeM=smoothstep(.0,.052,.5-abs(timberM.x)+.023*(grainM.b-.5));
  float grainAmtM=.99+.29*(bandsM.g-.5)+fibM-.48*eyeM;
  grainAmtM*=.55+.45*edgeM;
  vec3 waxM=mix(vec3(.86,.73,.62),vec3(1.07,1.17,1.21),seedM);
  diffuseColor.rgb*=waxM*grainAmtM;
  glossM=clamp(.44+.38*(stainM.g-.5)+.31*strandM.b-.12*grainM.r,.19,.76);
  bumpsM=.0024*fibM+.0042*edgeM-.002*eyeM;
`
// Eight concentric rings define each dressed kerb and plank. The narrow rim
// catches direct light at grazing angles without a normal-map discontinuity.
function dressedBlock(bx,by,bz){
 let vs=[],ix=[]
 for(let [y,bevel] of [[-.5,1],[-.5+by*.46,.31],[-.5+by,0],[.5-by,0],[.5-by*.46,.31],[.5,1]]){
  let x=.5-bx*bevel,z=.5-bz*bevel
  for(let [i,j] of [[-1,-1],[-1,1],[1,1],[1,-1]])vs.push(x*i,y,z*j)
  let k=vs.length/3-4
  if(k)for(let i=0;i<4;i++){let a=k+i,b=k+(i+1)%4;ix.push(a-4,b-4,a,a,b-4,b)}
 }
 ix.push(0,2,1,0,3,2,20,21,22,20,22,23)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(ix)
 geo=geo.toNonIndexed();geo.computeVertexNormals();return geo
}
function roadAssets(){
 if(!surfaceNoise.value)buildSurfaceMaps()
 cache.bail=new T.TorusGeometry(1,.081,10,48)
 cache.chimney=new T.CylinderGeometry(1,1,1,32)
 cache.capstone=dressedBlock(.012,.09,.047)
 cache.cedar=dressedBlock(.028,.055,.0024)
 cache.blade=loft([[-1,0,.201,.082],[-.31,.09,.997,.217],[.26,.19,.885,.11],[1,.01,.009,.011]],5)
 cache.seed=new T.IcosahedronGeometry(1,0)
 cache.pierShadow=new T.PlaneGeometry()
 paint.brushed=new T.MeshStandardMaterial({metalness:.51,roughness:.216})
 paint.limestone=new T.MeshStandardMaterial({roughness:.74})
 paint.limestone.onBeforeCompile=s=>{
   s.uniforms.roadNoise=surfaceNoise
   s.vertexShader='varying vec3 edgeP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nedgeP=(instanceMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='uniform sampler2D roadNoise;varying vec3 edgeP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 stonyP=edgeP.xz+edgeP.y*vec2(.21,1.);
    vec4 rockM=texture2D(roadNoise,stonyP*.46);
    diffuseColor.rgb*=.56+.61*rockM.g+.27*rockM.r;
   `)
 }
 // Use measured trajectories to lay two narrow side lanes over the river.
 cache.joinOld=raisedPath(4,172.57,178.42,1.236)
 cache.joinPaper=raisedPath(2,170,181.75,1.17)
}
function raisedPath(g,start,end,width){
 let pos=[],idx=[],count=160
 let previous
 for(let i=0;i<=count;i++){
   let t=mix(start,end,i/count),a=roadJoinSample(g,t),b=roadJoinSample(g,t+.01)
   let angle=atan2(b.z-a.z,b.x-a.x),dx=-width*sin(angle),dz=width*cos(angle)
   pos.push(a.x-dx,0,a.z-dz,a.x+dx,0,a.z+dz,a.x-dx,-.21,a.z-dz,a.x+dx,-.21,a.z+dz)
   let k=i*4
   if(i){
    idx.push(k-4,k-3,k,k,k-3,k+1,k-4,k,k+2,k+2,k-2,k-4,k-3,k-1,k+1,k+1,k-1,k+3)
   }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
 geo=geo.toNonIndexed();geo.computeVertexNormals();return geo
}
function farTowpath(t,L,base,curb){
 // The return lanes have open water between their piers.
 solid('joinOld',base,0,-.008,0,1,1,1,0,0,0,'paving')
 solid('joinPaper',base,0,-.013,0,1,1,1,0,0,0,'paving')
 for(let [g,start,end,w] of [[4,172.57,178.4,1.236],[2,170.02,181.72,1.17]]){
  let prev,dist=0,head=roadJoinSample(g,start),seed=rng(411*g); for(let m=0;m<25;m++){let a=TAU*seed(),r=seed()*2.85; solid('gem',m%2?'#665041':'#6d6050',head.x+sin(a)*r,-.299+seed()*.47,head.z+cos(a)*r,1.18*seed()+.614,.42+seed()*.653,1.17*seed()+.616,.31*seed(),a,.41*seed(),'limestone')}
  for(let k=0;k<=104;k++){
   let time=mix(start,end,k/104),a=roadJoinSample(g,time),b=roadJoinSample(g,time+.01)
   let angle=atan2(b.z-a.z,b.x-a.x)
   if(a.z>-4.68)break
   let x=a.x+w*sin(angle),z=a.z-w*cos(angle)
   if(prev){
     let d=Math.hypot(x-prev.x,z-prev.z)
     dist+=d
     if(d>.007)bar('#988775',.054,x,-.014,z,prev.x,-.014,prev.z)
     if(dist>3.25){
       dist=0
       for(let side of [-1,1]){
         let px=a.x-side*w*.76*sin(angle),pz=a.z+side*w*.76*cos(angle)
         bar('#563827',.12,px,-.87,pz,px,-.15,pz)
         bar('#564032',.074,px,-.69,pz,a.x,-.157,a.z)
       }
     }
   }
   prev={x,z}
  }
 }
}
function promenadeLights(L){
 // Wild carrot umbels, straw and low clover growing at the sea wall.
 for(let i=max(306,Math.floor(L.cx-16));i<L.cx+18;i++)for(let side of [-1,1]){
   if(side<0&&i<325)continue
   let r=rng(i*349+side*77151),z=4.81*side
   for(let j=0;j<5;j++){
     let x=i+r(),v=z+r()*.23*side,h=.076+r()**2*(side===1?.17:.38)
     let a=.11*(r()-.5),c=r()<.43?'#807539':'#514e26'
     bar(c,.0048,x,.007,v,x+a,h,v)
     for(let k of [-1,1])solid('gem',c,x+.034*k,h*.42,v,.061,.011,.021,0,r(),k*.48)
     if(r()<.58){
      let color=r()>.24?'#ffeac0':'#dc9c39'
      for(let i=0;i<4;i++)solid('gem',color,x+a+.015*cos(i*1.57),h+.009*r(),v+.015*sin(i*1.57),.012,.009,.012)
     }
   }
 }
}


function roadJoinSample(g,t){
 let a=rider(g,t)
 if(g===4)a.z-=16*(1-S(172.57,173.98,t))
 if(g===2){a.x-=2.1*(1-S(170,171.8,t));a.z-=11*(1-S(170,171.8,t))}
 return a
}
