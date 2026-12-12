// Full-volume final pair. The beak is made of two articulated shells.
// Anatomy is in metres. Surface pigment is stored in cross-section coordinates.
const natural=(()=>{
 const birds=new Map(),Y=V(0,1,0),Z=V(0,0,1)
 let skinAtlas,goldAtlas,quill,down
 function mesh(parent,geo,material,shadow=true){
   let ob=new T.Mesh(geo,material);ob.castShadow=shadow;ob.receiveShadow=true
   parent.add(ob);return ob
 }
 function node(parent){let ob=new T.Group();parent.add(ob);return ob}
 function furMap(){
  const cv=surface(1024,1024),c=cv.getContext('2d'),r=rng(820)
  c.fillStyle='#e3e3e3';c.fillRect(0,0,1024,1024)
  c.lineCap='round'
  for(let k=0;k<22500;k++){
    let x=r()*1024,y=r()*1024,w=12+r()*116,d=3+6*r(),a=TAU*y/1024*4
    let tone=r()<.43?111:255
    c.strokeStyle='rgba('+tone+','+tone+','+tone+','+(.04+r()*.29)+')'
    c.lineWidth=.48+r()*1.27
    for(let j=0;j<=(x+w>1024?1:0);j++){
      let X=x-1024*j
      c.beginPath();c.moveTo(X,y)
      c.bezierCurveTo(X+w*.45,y+d*.28*sin(a),X+w*.82,y+d*cos(a),X+w,y+sin(a)*d)
      c.stroke()
    }
  }
  let m=new T.CanvasTexture(cv);m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m
 }
 function featherTexture(){
   let cv=surface(768,256),c=cv.getContext('2d'),rnd=rng(3163)
   c.lineCap='round'
   let soft=c.createLinearGradient(0,0,768,0)
   soft.addColorStop(0,'#aaa');soft.addColorStop(.33,'#dedede');soft.addColorStop(.95,'#fff')
   c.fillStyle=soft
   c.beginPath();c.moveTo(0,111);c.bezierCurveTo(157,27,610,8,756,129);c.bezierCurveTo(701,219,284,252,0,143);c.closePath();c.fill()
   for(let s of [-1,1])for(let i=0;i<1200;i++){
    let x=i*.59,span=sin(i/1200*Math.PI)**.57*(.82+.25*rnd())
    let d=(139+rnd()*68)*span,h=(86+32*rnd())*span
    let v=rnd()>.32?255:112
    c.strokeStyle='rgba('+v+','+v+','+v+','+(.16+rnd()*.52)+')'
    c.lineWidth=.22+1.6*rnd()
    c.beginPath();c.moveTo(x,129)
    c.quadraticCurveTo(x+.55*d,129+s*h*.9,x+d,129+s*h);c.stroke()
   }
   c.strokeStyle='#ffffff68';c.lineWidth=2.3;c.beginPath();c.moveTo(23,132);c.quadraticCurveTo(221,123,730,130);c.stroke()
   const map=new T.CanvasTexture(cv);map.anisotropy=8;return map
 }
 function pigment(golden=false){
  const raw=atob(pelicanRGB),rgba=new Uint8Array(raw.length/3*4)
  for(let i=0,j=0;i<raw.length;){
    rgba[j++]=raw.charCodeAt(i++);rgba[j++]=raw.charCodeAt(i++);rgba[j++]=raw.charCodeAt(i++);rgba[j++]=255
  }
  if(golden)for(let k=0;k<2;k++)for(let i=0;i<1536;i++){
    let [x,top,bottom]=PelicanProfile.station(k,(i+.5)/1536)
    for(let j=0;j<224;j++){
      let a=((k*224+j)*1536+i)*4,f=j/224,y=top+(bottom-top)*f
      let bill=S(810,980,x+(y-501)*.66),cheek=gauss(x-778,127)*gauss(y-434,91)
      let shade=.58*rgba[a]+.32*rgba[a+1]+.1*rgba[a+2]
      let diff=k?(shade-145)*.66:mix((shade-208)*.413,(shade-151)*.84,bill)
      let light=k?f*.049:f*.15*bill
      for(let c=0;c<3;c++){
        let tone=k?[242,162,54][c]+55*f:mix([255,252,247][c]-cheek*[3,35,55][c],[255,181,69][c],bill)
        rgba[a+c]=clamp(tone+diff-170*light,0,255)
      }
    }
  }
  let map=new T.DataTexture(rgba,1536,448,T.RGBAFormat)
  map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=8;map.generateMipmaps=true;map.needsUpdate=true;return map
 }
 function surfaceGrid(N,M,fn){
   let coords=[],indices=[],uv=[],col=[]
   for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
     let a=i/N,b=j/M,k=i*(M+1)+j
     let [x,y,z,u=a,v=b,c]=fn(a,b,i,j)
     coords.push(x,y,z);uv.push(u,v);if(c)col.push(c.r,c.g,c.b)
     if(i&&j)indices.push(k-M-2,k-M-1,k-1,k-1,k-M-1,k)
   }
   let geo=new T.BufferGeometry()
   geo.setIndex(indices)
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   if(col.length)geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
   geo.computeVertexNormals();return geo
 }
 function plumage(c,amount=.009){
   return new T.MeshStandardMaterial({map:down,bumpMap:down,bumpScale:amount,color:c,roughness:.93,side:T.DoubleSide})
 }
 function hull(parent,stations,col,scale=1){
   let curve=new T.CatmullRomCurve3(stations.map(a=>V(a[0],a[1],a[2]))),wd=new T.CatmullRomCurve3(stations.map(a=>V(a[0],a[3],0)))
   curve.curveType=wd.curveType='catmullrom'
   let geo=surfaceGrid(64,48,(u,v)=>{
     let a=curve.getPoint(u),w=wd.getPoint(u),r=TAU*v
     return [a.x,a.y+max(a.z,.001)*cos(r),max(.001,w.y)*sin(r),u*scale,v*2,C('#ffffff').multiplyScalar(.98+.065*cos(r))]
   })
   let material=plumage(col)
   material.vertexColors=true
   return mesh(parent,geo,material)
 }
 // The contour, bony ridge and changing width are shared by the skin and the living iris.
 function beak(parent,last,k){
   let geo=surfaceGrid(238,64,(u,v)=>{
     let [x,t,b,w]=PelicanProfile.station(k,u),a=v*TAU,co=cos(a),f=.5-.5*co
     let h=mix(t,b,f)
     let jaw=k===1,lift=jaw&&last?.0033*sin(37*a+.008*x)*sin(u*Math.PI)*sin(f*Math.PI):0
     let xx=(x-640)/1000,yy=(465-h)/1000
     let zz=(w/1000+lift)*sin(a)
     if(jaw){zz*=.96+.08*sin(a)**2;yy+=.009*(1-f)*S(700,1020,x)}
     if(!last){
       let fraction=S(832,1110,x)
       xx*=1-.088*fraction
       yy+=.024*(1-fraction)*(1-f)+(jaw?.009-.012*pow(f,2):-.007*f)
       zz*=1.03-.19*fraction
     }
     let shade=C('#fffdf7')
     if(!last){
       let blend=S(670,930,x+(h-510)*.81)
       shade=C('#fff8ea').lerp(C('#f5c592'),S(711,897,x)*.45)
       shade.lerp(C('#f2ad48'),blend)
       if(jaw)shade=C('#e09632').lerp(C('#ffc458'),f*.62)
       else if(x>968)shade.lerp(C('#b96924'),.69*S(.72,.98,f))
       if(x>2180)shade.lerp(C('#ce832e'),.68)
     }
     if(!last)shade.lerp(C('#fffdf9'),.79)
     return [xx,yy,zz,u,(k+.011+f*.978)*.5,shade]
   })
   let material=new T.MeshStandardMaterial({map:last?skinAtlas:goldAtlas,vertexColors:true,roughness:k?.69:.59,side:T.DoubleSide,bumpMap:last?skinAtlas:goldAtlas,bumpScale:last?.0086:.0046})
   return mesh(parent,geo,material)
 }
 function featherBank(parent,last,sign){
   let rnd=rng(sign>0?4321:1342)
   let xx=[],uv=[],col=[],idx=[]
   let side=sign,wing=node(parent)
   // Each barb field is mapped on a cambered surface, raised towards the leading edge.
   function quillSurface(x,y,z,dx,dy,dz,half,sweep,pig,depth){
     const N=10,M=4
     for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
       let k=xx.length/3,t=i/N,w=2*j/M-1,s=sin(t*Math.PI),h=half*w
       xx.push(x+dx*t+h*dy*.7, y+dy*t+h+s*sweep,side*(z+dz*t+s*depth-.018*w*w))
       uv.push(t,1-j/M)
       let a=(.84+.2*t)*(1-.037*w*w)
       col.push(pig.r*a,pig.g*a,pig.b*a)
       if(i&&j)idx.push(k-M-2,k-M-1,k-1,k-1,k-M-1,k)
     }
   }
   for(let i=0;i<11;i++){
     let u=i/10,q=rnd()
     let c=last?C('#252529').lerp(C('#4c4443'),u):C('#f3e7cf')
     quillSurface(-.57+.12*u,.165-u*.183,.225+.146*u,-.661-.184*(1-u)+q*.061,.064+.326*u,-.101,.106-.024*q,-.024,c,.071)
   }
   for(let row=0;row<6;row++)for(let i=0;i<12;i++){
     let d=i/11,l=row/5,z0=rnd(),b=1-d*.28,x=.237-.785*d+.042*rnd(),y=.251-.46*l+.075*d+.039*rnd()
     let z=.214+.268*sqrt(max(.02,1-((x+.19)/.81)**2-((y-.024)/.47)**2))
     let color=last?C('#b7a395').lerp(C('#f8eee0'),z0*.41+.367*(1-l)):C('#ede0d0').lerp(C('#fffdf5'),z0)
     color.multiplyScalar(.966+.083*rnd())
     quillSurface(x,y,z+.036*(1-l),-.35-.221*rnd()-.082*d,.127*l+.047*d-.062+.028*rnd(),(.102-.223*d)*b,.08+.048*rnd(),-.036-.071*rnd(),color,.065)
   }
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xx,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(idx);g.computeVertexNormals()
   let mat=new T.MeshStandardMaterial({map:quill,vertexColors:true,roughness:.87,alphaTest:.27,bumpMap:quill,bumpScale:.006,side:T.DoubleSide})
   mat.alphaToCoverage=false
   mesh(wing,g,mat,true)
   return wing
 }
 function crown(head,last){
   let group=node(head),rand=rng(last?612:713),pts=[],idx=[],color=[]
   // Fine tapered plumes grow backwards from the crown. Under-feathers vary in value.
   for(let i=0;i<(last?1950:1190);i++){
     let u=rand(),s=i%2?1:-1,q=rand(),x=.128-.369*u,b=rand(),z=s*(.163*q+.004)*(1-u*.22)
     let y=.154-.064*u-.096*q*q+.024*(1-last)
     let len=(.188+.065*u)*(.37+.61*b*b)*(last?1:.642)
     let dy=(rand()-.57)*.125*(1.04-q)+.026-(u**2)*.058+.072*(1-last)*(.72-q)
     let dz=s*(.009+.09*rand()),c=C('#fffef6').lerp(C('#daccbd'),rand()*.51)
     let thick=.00114+.00269*rand()
     for(let k=0;k<=6;k++){
       let a=k/6,d=thick*sin(.34+2.79*a)**.71,r=pts.length/3,f=(1-.046*u)*(1.07+.14*a)
       for(let e of [-1,1]){
         pts.push(x-len*a,y+dy*a+sin(a*3.14)*(.025-.012*q)+d*e,z+dz*a+.56*d*e)
         color.push(c.r*f,c.g*f,c.b*f)
       }
       if(k>0)idx.push(r-2,r-1,r,r-1,r+1,r)
     }
   }
   const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.computeVertexNormals()
   mesh(group,geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89,emissive:'#6b6760'}),false)
   return group
 }
 // The collar follows the upper neck tangent. Longer wisps span the hinge
 // where the skull feathers overlap the soft throat.
 function ruff(rig,last){
   let rnd=rng(last?265:849),ob=node(rig),pos=[],uv=[],rgb=[],indices=[]
   for(let i=0;i<1520;i++){
     let a=rnd()*TAU,x=cos(a),z=sin(a),v=rnd(),b=rnd()
     let length=.053+.108*rnd(),width=.0012+.0032*rnd(),sweep=.047*(rnd()-.5),y0=.13-v*.212
     let c=C('#fffbf3').lerp(C(last?'#eed6c4':'#f4ecdc'),b*.88),tip=.002+rnd()*.015
     for(let j=0;j<=7;j++){
       let u=j/7,l=length*u,rad=(last?.14:.148)+.009*sin(u*3.09)+.005*v+u*tip*.4
       let k=pos.length/3,gain=.79+.064*u+.031*rnd()
       for(let h of [-1,1]){
         let d=width*h*(1-u*u)*(.53+.42*sin(3.1*u))+sweep*u
         pos.push(x*rad-z*d+.021*(v+u*.49)**2-.012*u, y0-l, z*rad+x*d)
         uv.push(u,(1+h)*.5)
         rgb.push(c.r*gain,c.g*gain,c.b*gain)
       }
       if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
     }
   }
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.computeVertexNormals()
   let mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
   mesh(ob,g,mat,false)
   return ob
 }
 function eyes(head,last){
   let out=[]
   function ell(s,o,x,y,z,w,h,d,c,sh=.57){
     let ob=mesh(o,new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:c,roughness:sh}),false)
     ob.scale.set(w,h,d);ob.position.set(x,y,z*s);return ob
   }
   for(let side of [-1,1]){
     let eye=node(head),scale=last?1:.82
     eye.position.set(.129,last?.044:.066,side*(last?.176:.185))
     eye.rotation.y=side*.237;eye.scale.setScalar(scale)
     let orbit=ell(side,eye,0,0,.002,.043,.041,.012,last?'#b07161':'#d4a57e')
     orbit.material.bumpMap=down;orbit.material.bumpScale=.0028
     let rim=mesh(eye,new T.TorusGeometry(.035,.0042,12,48),orbit.material,false)
     rim.position.z=side*.012;rim.scale.y=.949
     let lid=node(eye)
     ell(side,lid,0,0,.009,.035,.034,.012,'#412d22')
     let iris=ell(side,lid,.001,0,.015,.032,.0306,.012,last?'#b7bfab':'#ab825c',.26)
     iris.material.onBeforeCompile=shader=>{
       shader.vertexShader='varying vec2 radial;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nradial=position.xy;')
       shader.fragmentShader='varying vec2 radial;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          float r=length(radial),a=atan(radial.y,radial.x);
          float waves=sin(a*87.+2.*sin(13.*a)+r)*.064+cos(139.*a+4.*r)*.039;
          diffuseColor.rgb*=1.24-.53*smoothstep(.69,1.,r)-.41*smoothstep(.28,.89,radial.y)+waves;
          diffuseColor.rgb+=vec3(.12,.07,.023)*(1.-smoothstep(.28,.73,r));
       `)
     }
     ell(side,lid,.003,.001,.024,.0137,.0137,.005,'#151419',.16)
     let reflection=ell(side,lid,.012,.012,.028,.0046,.004,.0021,'#fff8e7',.081);reflection.material.emissive.set('#ffebc3')
     out.push(lid)
   }
   return out
 }
function make(g){
   if(!skinAtlas){skinAtlas=pigment();goldAtlas=pigment(true);down=furMap();quill=featherTexture()}
   let last=g===5,rig=node(actors3),body=node(rig),head=node(rig)
   rig.matrixAutoUpdate=false
   let plumes=crown(head,last),lids=eyes(head,last),collar=ruff(rig,last)
   beak(head,last,0);let pouch=beak(head,last,1)
   let white=last?'#fff6e9':'#fffdf9'
   hull(body,[[-1.23,.245,.008,.01],[-.995,.182,.135,.207],[-.826,.11,.235,.33],[-.563,.034,.324,.426],[-.26,-.041,.483,.48],[.004,-.08,.486,.463],[.261,-.026,.418,.364],[.418,.078,.29,.261],[.478,.103,.152,.158],[.498,.113,.01,.01]],white,1.3)
   let wings=[],hands=[]
   for(let s of [-1,1]){
     let wing=featherBank(body,last,s);wings.push(wing)
     let arm=node(rig)
     let h=hull(arm,[[-.14,0,.006,.01],[-.04,.02,.118,.093],[.174,.023,.141,.108],[.384,.033,.118,.081],[.633,.041,.096,.07],[.786,.017,.054,.052],[.867,-.027,.004,.005]],white,.79)
     hands.push(arm)
   }
   let tube=surfaceGrid(56,44,(a,b)=>[a,b,0,a*1.46,b*1.5])
   let neck=mesh(rig,tube,plumage(white,.014))
   neck.frustumCulled=false
   let band=node(rig)
   if(!last){
     const fabric=new T.MeshStandardMaterial({color:'#991323',roughness:.81})
     let loop=mesh(band,new T.TorusGeometry(.19,.026,12,48),fabric)
     loop.rotation.x=1.571;loop.scale.z=1.3
     let knot=mesh(band,new T.SphereGeometry(1,24,12),fabric)
     knot.scale.set(.081,.051,.059);knot.position.set(-.128,.029,.164)
   }
   return {rig,body,head,collar,plumes,lids,pouch,wings,hands,neck,band}
 }
 function sweep(neck,curve,last){
   let geo=neck.geometry,v=geo.attributes.position,k=0
   let vertices=curve.getPoints(56)
   for(let i=0;i<=56;i++){
     let u=i/56,center=vertices[i],tangent=vertices[min(i+1,56)].clone().sub(vertices[max(0,i-1)]).normalize()
     let side=V().crossVectors(Z,tangent).normalize(),ax=V().crossVectors(tangent,side).normalize()
     let width=.15+.114*(1-S(.04,.45,u))+.002*S(.77,.989,u)
     if(!last)width*=1.054
     for(let j=0;j<=44;j++){
       let a=j/44*TAU,w=width*(1+.008*sin(a*11+2*u)+.006*cos(a*17-6*u))
       let d=cos(a)*w,e=sin(a)*w*.954
       v.setXYZ(k++,center.x+d*side.x+e*ax.x,center.y+d*side.y+e*ax.y,center.z+d*side.z+e*ax.z)
     }
   }
   v.needsUpdate=true;geo.computeVertexNormals()
 }
 function pose(o,bike,lamp){
   const {g,x,z,t,pedal:q}=o,last=g==5
   if(!birds.has(g))birds.set(g,make(g))
   let {rig,body,head,collar,plumes,lids,pouch,wings,hands,neck,band}=birds.get(g)
   begin(x,bike.y,z,bike.tilt,bike.turn,bike.angle)
   rig.visible=true;rig.matrix.copy(stack.at(-1));rig.matrixWorldNeedsUpdate=true
   if(typeof touringBike==='function')touringBike(o);else bike3(o)
   let reach=last?0:win(t,146.42,148.21,151.35,152.87),gust0=gust(t)
   let dip=last?.72*gust0+.115*gauss(t-152.34,.23):.86*gauss(t-135.98,.28)
   let follow=.026*sin(2*q-.53)+bike.sway,bx=-.186+.06*dip+.025*cos(q-.26),by=1.897+follow-.053*dip
   body.position.set(bx,by,0);body.rotation.z=-.045-.094*dip+.029*sin(q+.31)
   let look=last?win(t,180.8,182.71,185.44,187.38):win(t,125.04,126.09,126.63,127.88)
   let reverse=win(t,146.21,147.98,151.53,153.12)*(!last)
   let yaw=-(look*2.94+reverse*2.691)-.034*sin(q)
   let tilt=.123+.027*sin(q-.63)-.064*dip
   if(last){
     yaw-=.039*win(t,146.6,148.1,151.42,152.8)
     tilt+=.063*win(t,147,148.1,150,151.67)-.183*gauss(t-152.52,.207)+.091*look
   }else{
     tilt+=.342*win(t,135.96,136.9,138.54,139.87)+.135*gauss(t-141.27,.301)-.157*gauss(t-123.94,.247)
   }
   let forward=last?.149:.18
   let hx=forward+.05*cos(q-.31)+.263*dip-.394*(look+reverse),hy=(last?3.155:3.013)+.051*sin(2*q-1.26)+.88*bike.sway-.334*dip,hz=.024*sin(q)
   if(!last){
     // At the leaf the keratin hook is the point of contact.
     hy-=.47*win(t,140.32,141.14,141.37,142.1)
     hx-=.036*win(t,140.6,141.14,141.37,142)
   }
   if(reach>0){
     let grip=V(lamp[0]+.192*sin(lamp[3]),lamp[1]+.192*cos(lamp[3]),lamp[2]).applyMatrix4(rig.matrix.clone().invert())
     let delta=grip.clone().sub(V(-.263,2.919,.41))
     let a=-Math.PI+atan2(delta.z,-delta.x),tip=V(1.453,-.352,0)
     let angle=atan2(delta.y,Math.hypot(delta.x,delta.z)*.73)-atan2(tip.y,tip.x)
     let headPos=grip.sub(tip.applyEuler(new T.Euler(0,a,angle,'YXZ')))
     hx=mix(hx,headPos.x,reach);hy=mix(hy,headPos.y,reach);hz=mix(hz,headPos.z,reach)
     tilt=mix(tilt,angle,reach);yaw=mix(yaw,a,reach)
   }
   head.position.set(hx,hy,hz);head.rotation.set(0,yaw,tilt,'YXZ')
   let blink=1-.977*win((t+g*.56)%4.32,.797,.866,.911,1.025)
   for(let lid of lids)lid.scale.y=blink
   plumes.rotation.z=.018*sin(t*5.5)+gust0*.065*sin(t*12.3)-.077*gust0
   plumes.scale.x=1+.113*gust0+.026*sin(q*2)
   pouch.rotation.z=-.0006-.001*sin(q)+.001*sin(2*q)-.004*reach
   let base=V(bx+.236,by+.036,0)
   let skull=V(-.161,-.074,0).applyQuaternion(head.quaternion).add(head.position)
   let bend=reverse+look
   let curve=new T.CubicBezierCurve3(base,V(base.x+.15,base.y+.545-.193*dip,0),V(skull.x-.274+.577*bend,skull.y-.344+.17*bend,skull.z*.88),skull)
   sweep(neck,curve,last)
   collar.position.copy(curve.getPoint(.977))
   collar.quaternion.setFromUnitVectors(Y,curve.getTangent(.878))
   collar.scale.x=1.044-.32*bend
   collar.scale.y=.97-.57*bend
   let marker=curve.getPoint(.33);band.position.copy(marker)
   band.quaternion.setFromUnitVectors(Y,curve.getTangent(.33))
   if(!last)for(let j of [-1,1]){
     ribbon('necktie'+j,j===1?'#a92125':'#721421',false,u=>{
       let a=u*(j===1?1.05:.818)
       return [marker.x-.111-a,marker.y+.015+.048*sin(6*a-5.2*t+j)*a-.116*a-.223*reach*a,marker.z+.144+.071*a*sin(7*a-4*t)+.038*j,.037-.014*u,.34*cos(5*u-t*4)]
     })
   }
   for(let i=0;i<2;i++){
     let s=i?1:-1,wing=wings[i],hand=hands[i]
     let flutter=.022*sin(q*2-.85)+gust0*.028*sin(9*t)
     wing.rotation.set(.022*s*sin(q-1),.023*s*cos(q-.62),flutter)
     let org=V(bx+.238,by+.102,s*.411)
     let tip=V(.531,1.492,s*.376)
     hand.position.copy(org)
     let dir=tip.sub(org)
     hand.scale.x=dir.length()/.826
     hand.quaternion.setFromUnitVectors(V(1,0,0),dir.normalize())
   }
   end()
 }
 return {pose,clear(){for(let o of birds.values())o.rig.visible=false}}
})()
