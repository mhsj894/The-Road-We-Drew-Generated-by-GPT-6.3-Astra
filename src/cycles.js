// Touring bicycles. Both use 700C-style narrow wheels with the same outer radius
// and axle centres as the two earlier bicycles. All coordinates in rider space.
const touringBike=(()=>{
 const lacquer='cycleCoat',chrome='cycleSteel',hide='cycleLeather',skin='cycleSkin'
 const steel='#b0b7bc',black='#17191d',gun='#383d42',nickel='#78818a',copper='#b0733d'
 const rubber='#151417',bronze='#8f5736'
 function configure(){
   // Narrow pinstripes on the sidewall and rim, independent of the rolling tread.
   cache.roadTread=new T.TorusGeometry(.481,.029,14,84)
   cache.roadBead=new T.TorusGeometry(.473,.0025,6,72)
   cache.roadRim=new T.TorusGeometry(.453,.0145,10,84)
   cache.rimEdge=new T.TorusGeometry(.446,.0034,6,84)
   cache.saddle=loft([[-.217,.003,.005,.054],[-.196,0,.029,.119],[-.112,-.003,.034,.152],[-.027,-.016,.026,.106],[.055,-.022,.024,.061],[.181,-.023,.022,.048],[.211,-.023,.013,.033],[.217,-.023,.002,.007]],24)
   cache.gasket=new T.CylinderGeometry(1,1,1,32)
   cache.shank=new T.CylinderGeometry(.76,1,1,18)
   // Tendons taper toward the lower third of the leg, widening at the joints.
   function longBone(profile){
     let points=[]
     for(let k=0;k<profile.length;k++)points.push(new T.Vector2(profile[k],k/(profile.length-1)-.5))
     return new T.LatheGeometry(points,20)
   }
   cache.thighSkin=longBone([1.18,1.13,1,.94,.9,.83,.77,.73,.69,.68,.7,.73,.72])
   cache.ankleSkin=longBone([.9,.99,.88,.81,.78,.77,.76,.745,.734,.73,.74,.79,.86,1,.94])
   cache.toeShell=new T.CylinderGeometry(.18,1,1,12)
   // Shape the membranes as soft, concave strips between toes.
   const toeX=[.17,.235,.23,.145],toeZ=[-.139,-.049,.043,.143]
   for(let i=0;i<3;i++){
     let pos=[],idx=[]
     for(let j=0;j<=6;j++)for(let k=0;k<=6;k++){
       let u=j/6,v=k/6,sc=u*(1-.116*sin(Math.PI*v)),x=mix(toeX[i],toeX[i+1],v)
       let z=mix(toeZ[i],toeZ[i+1],v),h=.05-.013*sin(sc*Math.PI*.68)-.007*u*sin(Math.PI*v)
       pos.push(mix(-.085,x-.012,sc),h,sc*z)
       if(j*k){let b=j*7+k;idx.push(b-8,b-1,b-7,b-1,b,b-7)}
     }
     let geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
     cache['palm'+i]=geo
   }
   // Reflect an elongated soft sky source along the curved tubes. The base lighting,
   // occlusion, warm lantern and cast shadows are evaluated by the stage as usual.
   for(let [name,r,m] of [[lacquer,.245,.41],[chrome,.21,.61],[hide,.57,.04],[skin,.55,.035]]){
     let mat=paint[name]=new T.MeshStandardMaterial({roughness:r,metalness:m})
     if(name===skin)mat.side=T.DoubleSide
     mat.customProgramCacheKey=()=>name
     mat.onBeforeCompile=s=>{
       if(name===chrome||name===lacquer){
         s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
           vec3 env=reflect(-normalize(vViewPosition),normal);
           float strip=smoothstep(.935,.992,dot(normalize(vec3(.22,.73,.53)),env));
           float sky=0.031+.074*smoothstep(-.09,.03,env.y)+.25*strip;
           float f=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);
           outgoingLight+=vec3(.91,.96,1.)*(sky*(.3+f)*${name===chrome?'1.0':'.52'});
           #include <opaque_fragment>
         `)
       }else{
         s.vertexShader='varying vec3 cycleP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncycleP=position;')
         s.fragmentShader='varying vec3 cycleP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
           #include <color_fragment>
           vec3 d=fract(cycleP*vec3(12.32,14.11,13.26));d+=dot(d,d.zxy+31.82);
           diffuseColor.rgb*=.91+.16*fract((d.x+d.y)*d.z);
         `)
       }
     }
   }
 }
 function curve(id,c,r,pts,m=chrome){
   id='cy'+id
   if(!cache[id])cache[id]=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),max(9,pts.length*3),r,8,false)
   solid(id,c,0,0,0,1,1,1,0,0,0,m)
 }
 function tube(c,r,a,b,m=chrome){bar(c,r,...a,...b,m)}
 function round(c,x,y,z,r,d,m=chrome){solid('gasket',c,x,y,z,r,d,r,Math.PI/2,0,0,m)}
 function wheel(o,j){
   let x=j*AX,k=o.g===5
   begin(x,RADIUS,0,0,0,-o.spin)
   solid('roadTread',rubber,0,0,0,1,1,1,0,0,0,hide)
   solid('roadRim',k?'#36383a':'#2a3331',0,0,0,1,1,1.52,0,0,0,lacquer)
   round(black,0,0,0,.037,.184)
   for(let i of [-1,1]){
     solid('roadBead',k?'#77736c':'#ae7d4e',0,0,.028*i,1,1,1,0,0,0,hide)
     solid('rimEdge',k?'#93979b':'#a7957c',0,0,.018*i,1,1,1,0,0,0,chrome)
     round(nickel,0,0,.057*i,.046,.015)
     round(gun,0,0,.072*i,.031,.018)
   }
   // Tangential, alternately crossed spokes from two flanges. A moving air valve
   // makes the angular speed legible without attaching artificial reflectors.
   for(let i=0;i<32;i++){
     let a=TAU*i/32,b=a+(i%4<2?1.085:-1.085),z=i%2?.057:-.057
     let u=cos(a),v=sin(a)
     tube(i%2?steel:nickel,.00265,[.039*cos(b),.039*sin(b),z],[.443*u,.443*v,0])
     tube('#aeb6b7',.004,[.43*u,.43*v,0],[.444*u,.444*v,0])
   }
   tube(nickel,.006,[0,.392,0],[0,.448,0]);tube(black,.0065,[0,.389,0],[0,.407,0])
   end()
   for(let i of [-1,1]){
     disk(steel,x,.51,i*.103,.027,.024,chrome)
     disk(black,x,.51,i*.119,.016,.012,chrome)
   }
 }
 function cockpit(last,c,wrap){
   // A shallow drop bar, taped at the hoods, with cable housings returning to the brakes.
   bar(gun,.028,.539,1.301,0,.648,1.465,0,lacquer)
   bar(gun,.022,.648,1.465,-.331,.648,1.465,.331,lacquer)
   round(black,.648,1.465,0,.037,.076)
   for(let i of [-1,1]){
     let z=.376*i
     curve('drop'+i,wrap,.031,[[.648,1.465,.315*i],[.693,1.46,z],[.777,1.427,z],[.788,1.322,z],[.739,1.262,z],[.6,1.25,z],[.525,1.265,z]],hide)
     tube(wrap,.032,[.678,1.461,z],[.421,1.493,z],hide)
     for(let k=0;k<6;k++){
       let x=.466+.033*k,y=1.487-.0041*k
       tube(last?'#191b1f':'#503125',.0324,[x,y,z],[x+.0039,y-.00048,z],hide)
     }
     tube(nickel,.034,[.428,1.492,z],[.442,1.49,z])
     bud(black,.718,1.441,z,.038,.061,.03,.47,hide)
     curve('lever'+i,gun,.012,[[.728,1.453,z],[.818,1.407,z],[.844,1.328,z],[.837,1.263,z]])
     round(nickel,.745,1.45,z,.012,.073)
     curve('cable'+i,'#17161a',.0058,[[.723,1.469,z],[.849,1.426,.332*i],[.889,1.253,.188*i],[.797,1.105,.096*i],i>0?[.674,1.033,.042]:[.598,1.177,-.061]],hide)
   }
   curve('rearCable',black,.0054,[[.603,1.187,-.07],[.39,1.171,-.044],[-.283,1.125,-.04],[-.489,.986,-.049]],hide)
   curve('shiftLine',gun,.0046,[[.582,1.146,-.053],[.536,1.048,-.049],[-.129,.543,.023],[-.758,.45,.088],[-.958,.392,.115],[-.946,.298,.11],[-.86,.337,.11]],hide)
 }
 function frame(last){
   let coat=last?'#33393e':'#0e5446',wrap=last?'#19191d':'#743f29'
   tube(coat,.037,[-.1,.6,0],[.645,1.059,0],lacquer)
   tube(coat,.035,[-.1,.6,0],[-.301,1.194,0],lacquer)
   tube(coat,.029,[-.287,1.131,0],[.596,1.167,0],lacquer)
   tube(coat,.044,[.671,.99,0],[.567,1.278,0],lacquer)
   tube(gun,.028,[.585,1.235,0],[.537,1.353,0])
   tube(nickel,.047,[.663,1.014,0],[.658,1.029,0])
   tube(black,.048,[.569,1.271,0],[.563,1.285,0])
   tube(coat,.043,[-.289,1.153,0],[-.298,1.19,0],lacquer)
   tube(nickel,.023,[-.301,1.181,0],[-.347,1.329,0])
   tube(gun,.037,[-.299,1.179,0],[-.306,1.201,0])
   for(let i of [-1,1]){
     curve('fork'+i,coat,.021,[[.664,1,.011*i],[.686,.948,.062*i],[.807,.584,.084*i],[.86,.51,.087*i]],lacquer)
     tube(coat,.016,[-AX,.51,.087*i],[-.276,1.112,.018*i],lacquer)
     tube(coat,.02,[-AX,.51,.088*i],[-.1,.6,.049*i],lacquer)
     for(let j of [-1,1]){
       let x=j>0?.667:-.49
       tube(black,.012,[x,.96,.074*i],[x,1.016,0])
       box(gun,x,.933,.048*i,.064,.028,.025,j*.29,chrome)
     }
     curve('rail'+i,gun,.009,[[-.489,1.311,.071*i],[-.418,1.275,.049*i],[-.322,1.277,.046*i],[-.223,1.307,.041*i]])
     // Double stays support the light tubular carrier. The upper side rail is the contact point.
     let z=.14*i
     tube(black,.011,[-.86,.51,.116*i],[-1.114,1.136,z])
     tube(black,.011,[-.86,.51,.116*i],[-.619,1.136,z])
     tube(gun,.014,[-1.151,1.136,z],[-.352,1.136,z])
     tube(gun,.01,[-.362,1.136,z],[-.29,1.15,.014*i])
     curve('rack'+i,gun,.011,[[-1.048,1.136,z],[-.99,1.182,z],[-.684,1.182,z],[-.631,1.136,z]])
   }
   for(let x of [-1.143,-1.026,-.817,-.61,-.391])bar(gun,.009,x,1.136,-.14,x,1.136,.14,chrome)
   solid('saddle',wrap,-.346,1.359,0,1,1,1,0,0,-.03,hide)
   cockpit(last,coat,wrap)
   if(last){
     tube(gun,.014,[.555,1.321,0],[1.071,1.443,.06])
     hoop(copper,1.078,1.445,.06,.046,'ring',chrome)
   }else{
     tube(gun,.014,[-1.045,1.139,.14],[-1.22,1.32,.642])
     tube(gun,.009,[-.778,1.135,.14],[-1.178,1.266,.486])
     hoop(copper,-1.22,1.32,.642,.04,'ring',chrome)
   }
 }
function transmission(o){
   // The chainring and cassette use the same 1.74 ratio as rider()'s crank.
   round(black,-.1,.6,0,.058,.202)
   begin(-.1,.6,.117,0,0,-o.pedal)
   hoop(gun,0,0,0,.132,'ring',chrome)
   hoop(nickel,0,0,.014,.142,'loop',chrome)
   hoop(black,0,0,.015,.112,'loop',chrome)
   round(gun,0,0,0,.048,.051)
   for(let j=0;j<5;j++){
     let a=TAU*j/5,b=a+.18
     tube(gun,.017,[.024*cos(a),.024*sin(a),.011],[.129*cos(b),.129*sin(b),.011])
     round(steel,.112*cos(b),.112*sin(b),.024,.008,.016)
   }
   for(let j=0;j<42;j++){
     let a=TAU*j/42
     box(nickel,.149*cos(a),.149*sin(a),0,.014,.01,.011,a,chrome)
   }
   end()
   begin(-AX,.51,.092,0,0,-o.spin)
   for(let j=0;j<5;j++)round(j%2?gun:nickel,0,0,.009*j,.095-.009*j,.009)
   for(let j=0;j<24;j++){
     let a=TAU*j/24
     box(nickel,.085*cos(a),.085*sin(a),.024,.012,.009,.012,a,chrome)
   }
   round(black,0,0,.051,.036,.036)
   round(nickel,0,0,.07,.016,.011)
   end()
   let ax=-.881,ay=.412,bx=-.76,by=.264
   tube(gun,.02,[-AX,.51,.145],[ax,ay,.145])
   tube(black,.014,[ax,ay,.148],[bx,by,.148])
   for(let [x,y] of [[ax,ay],[bx,by]]){
     round(black,x,y,.121,.036,.021)
     round(nickel,x,y,.148,.021,.012)
     round(gun,x,y,.157,.01,.006)
   }
   tube(gun,.0079,[-.879,.594,.116],[-.131,.749,.116])
   tube(gun,.0083,[-.073,.454,.116],[-.753,.229,.116])
   curve('idler',gun,.0078,[[-.94,.532,.116],[-.932,.47,.116],[-.884,.382,.116],[-.807,.308,.116],[-.784,.242,.116],[-.752,.228,.116]])
   // Specular facets on successive moving chain plates.
   for(let j=0;j<27;j++){
     let u=(j+((o.pedal*5.18)%1))/27
     box(nickel,mix(-.879,-.131,u),mix(.594,.749,u),.125,.015,.006,.004,.204,chrome)
     box(nickel,mix(-.073,-.753,u),mix(.454,.229,u),.125,.015,.006,.004,.319,chrome)
   }
 }
 function cone(name,c,r,x,y,z,a,b,d){
   let axis=V(a-x,b-y,d-z),len=axis.length()
   rot.setFromUnitVectors(upV,axis.normalize())
   solid(name,c,(x+a)/2,(y+b)/2,(z+d)/2,r,len,r,0,0,0,skin,rot)
 }
 function leg(o,i){
   const a=o.pedal+(i<0?Math.PI:0),x=-.1+.26*cos(a),y=.6-.26*sin(a),z=i*.294
   const skinBase=o.g===5?'#98543b':'#af592e',scaleColor=o.g===5?'#b06945':'#cb7739',deep='#753723'
   // A small amount of heel lift keeps the ball of the foot on the moving pedal.
   const angle=-.086+.154*sin(a-.63),s=sin(angle),c=cos(angle)
   tube(gun,.018,[-.1,.6,i*.183],[x,y,i*.183])
   round(gun,x,y,i*.183,.026,.028)
   round(steel,x,y,z,.013,.234)
   round(nickel,-.1,.6,i*.176,.031,.067)
   round(gun,-.1,.6,i*.214,.014,.013)
   begin(x,y,z,0,0,angle)
   for(let f of [-1,1]){
     box(black,f*.069,0,0,.02,.031,.192,0,lacquer)
     box(gun,0,0,f*.098,.158,.029,.014,0,chrome)
     box(nickel,f*.069,.016,0,.017,.005,.18,0,chrome)
   }
   // The tarsal pad is centred behind the pedal. A pelican's four digits are
   // joined by webbing, with gently curved horn tips protruding just past its edge.
   orb(deep,-.013,.037,0,.126,.026,.082,-.034,skin,'bud')
   orb(skinBase,-.076,.053,0,.087,.041,.063,-.207,skin,'bud')
   for(let j=0;j<3;j++)solid('palm'+j,scaleColor,0,0,0,1,1,1,0,0,0,skin)
   for(let j=0;j<4;j++){
     let tx=[.17,.235,.23,.145][j],tz=[-.139,-.049,.043,.143][j]
     let dx=tx+.09,mx=-.09+dx*.76,mz=tz*.76
     cone('shank',skinBase,.019,-.086,.055,0,mx,.044,mz)
     cone('shank',skinBase,.014,mx,.044,mz,tx,.031,tz)
     bud(scaleColor,mx,.044,mz,.016,.014,.014,0,skin)
     bud(skinBase,tx,.03,tz,.013,.011,.01,0,skin)
     cone('toeShell','#46241c',.011,tx,.033,tz,tx+.024,.018,tz*1.067)
     for(let k=0;k<3;k++){
       let u=.39+.095*k
       bud(scaleColor,-.09+dx*u,.054,tz*u,.007,.005,.014,0,skin)
     }
   }
   end()
   let foot=[x-.1*c-.083*s,y-.1*s+.083*c,z],hip=[-.163+.019*sin(a-.45),1.41+.015*sin(o.pedal*2-.8),i*.291]
   let dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.hypot(dx,dy)
   // Avian hock folded backwards, on the outside of the stays and drive.
   let upper=.474,lower=.553,l=(upper*upper-lower*lower+d*d)/(2*d),k=sqrt(max(.0001,upper*upper-l*l))
   let kx=hip[0]+(dx*l+dy*k)/d,ky=hip[1]+(dy*l-dx*k)/d,kz=z+i*.045
   cone('thighSkin',skinBase,.049,...hip,kx,ky,kz)
   cone('ankleSkin',skinBase,.039,kx,ky,kz,...foot)
   bud(skinBase,kx,ky,kz,.043,.042,.042,-.34,skin)
   bud(skinBase,...foot,.049,.045,.042,-.29,skin)
   let upperAngle=atan2(ky-hip[1],kx-hip[0])
   orb('#e8d8c2',hip[0],hip[1]+.03,hip[2],.126,.099,.103,upperAngle)
   for(let h=-1;h<=1;h++)bud('#ece0cf',hip[0]+.052*cos(upperAngle),hip[1]+.048*sin(upperAngle)+.015,hip[2]+h*.04,.07,.051,.041,upperAngle)
   for(let j=1;j<18;j++){
     let u=j/19,point=v=>[mix(kx,foot[0],v),mix(ky,foot[1],v),mix(kz,foot[2],v)]
     let radius=.03+.011*gauss(u-.055,.09)+.011*gauss(u-.951,.123)
     tube(j%3?scaleColor:deep,radius,point(u),point(u+.005),skin)
   }
 }
 return function touringBike(o){
   if(!cache.roadTread)configure()
   wheel(o,-1);wheel(o,1)
   frame(o.g===5)
   transmission(o)
   for(let side of [-1,1])leg(o,side)
 }
})()
