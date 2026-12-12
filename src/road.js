// Surfaces and props. Height at each hub also drives the sprung parts of the rig.
function paving(x,z,t){
 let y=0
 if(x>=loc.bridge&&x<loc.bridge+6.7)y-=.062*sin(Math.PI*(x-loc.bridge)/6.7)*win(t,98,99.66,102.42,103.47)
 for(let l of [166.8,167.7,169.5,170.4])y+=.068*gauss(x-l,.31)
 if(z>.18)y+=.148*gauss(x-loc.stone,.247)
 if(x>271&&x<306)y-=deckDrop(x,t)
 if(abs(x-loc.plate)<.48&&t<94)y+=.102*(1-S(93.36,94,t))
 return y
}
function deckDrop(x,t){
 let v=x5(t)-x
 return (.047+.094*gauss(x-loc.deck,.83))*(gauss(v+.84,.49)+gauss(v-.84,.53))
}
function chassis(o){
 let {g,x,z,t}=o,a=paving(x-AX,z,t),b=paving(x+AX,z,t)
 let wob=g===4&&t<134?-.303*gauss(t-123.92,.37)-.145*win(t,123.92,124.42,124.9,125.44)+.091*sin(11*(t-125.19))*gauss(t-125.48,.52):0
 let sway=-.072*gauss(t-164.47,.232)+.061*gauss(t-164.76,.18)+.062*sin((x-166)*7)*win(x,166,167,170.71,171.65)
 let turn=(g===5&&t<170?.019*sin(t*4):0)
 if(t>=172){let r1=rider(g,t-.01),r2=rider(g,t+.01);turn=-atan2(r2.z-r1.z,r2.x-r1.x)*.59}
 return {y:(a+b)*.5,angle:atan2(b-a,AX*2),tilt:wob+.021*sin(o.pedal)+.036*gust(t),turn,sway}
}
function attachment(o,x,y,z){
 let b=chassis(o)
 return V(x,y,z).applyEuler(new T.Euler(b.tilt,b.turn,b.angle,'YXZ')).add(V(o.x,b.y,o.z)).toArray()
}
function lightPosition(t){
 let pt=lampPoint(t),g=t<150?4:5
 let hook=g==4?attachment(rider(4,t),-1.22,1.32,.642):attachment(rider(5,t),1.078,1.445,.06)
 let u=1-win(t,148.27,149.13,150.46,151.14)
 let a=.08*sin(t*4.21)+.39*gust(t)+.34*sin(9*(t-151.17))*gauss(t-151.49,.544)+.24*sin(10*(t-164.3))*gauss(t-164.69,.71)
 return [mix(pt[0],hook[0],u)-.196*sin(a),mix(pt[1],hook[1],u)-.196*cos(a),mix(pt[2],hook[2],u),a]
}
function drawLamp(t,pos){
 let [x,y,z,a]=pos
 begin(x,y,z,0,0,-a)
 hoop(brass,0,.136,0,.072,'ring')
 orb('#ffde74',0,0,0,.126,.157,.12,0,'light')
 orb('#fffbd3',0,0,.043,.112,.124,.11,0,'light')
 for(let i of [-1,1]){
  solid('tube',leather,0,.137*i,0,.135,.051,.135,0,0,0,'metal')
  solid('tube',brass,0,.107*i,0,.13,.02,.13,0,0,0,'metal')
  bar(brass,.013,.117*i,-.124,.032,.117*i,.127,.032,'metal')
 }
 end()
 if(t>=156&&t<176)for(let i=0;i<15;i++){
  let r=.37+.21*sin(3*t+i*6.9)+.024*i
  let q=t*(1.97+.14*i)+3*i
  bud(i%3?'#ffe47c':'#fffce7',x+r*cos(q)-2.56*gust(t)*(i%4/4),y+.44+r*sin(q*1.54),z+.38*sin(q),(.012+.004*sin(q*8))*win(t,156,158.89,170,175),.015,.011,0,'light')
 }
}
function drawRoad(t,L,cast){
 let {cx,w}=L,start=Math.floor(cx-24),stop=Math.ceil(cx+26)
 let night=S(137,163,t)
 let base=rampColor(t,110,'#cfb08f',137,'#cc9680',163,'#786982')
 let curb=rampColor(t,110,'#eddaab',137,'#ffdaa0',163,'#98899c')
 let paint=rampColor(t,110,'#caa384',137,'#bd8e77',163,'#615773')
 for(let [a,b] of [[86,loc.bridge],[loc.bridge+6.7,271],[306,424]]){
   if(cx<a-38||cx>b+38)continue
   let broad=a>=306,mid=broad?-4.65:0,depth=broad?20.7:6
   box(paint,(a+b)/2,-.37,mid,b-a,.705,depth)
   box('#8c664f',(a+b)/2,-.295,mid,b-a,.42,depth+.04)
   let step=.9,N=Math.ceil((b-a)/step);step=(b-a)/N
   for(let i=max(0,Math.floor((start-a)/step));i<min(N,(stop-a)/step);i++){
     let x=a+step*(i+.5),rand=rng(i*71+226)
     let pad=x>166&&x<171?paving(x,0,t):0
     for(let j=broad?-6:-1;j<=(broad?2:1);j++){
       let dz=broad?2.3:2,cz=broad?5.7-dz*(2.5-j):2*j
       let land=base.clone().multiplyScalar(.937+rand()*.147)
       let tile=pad+.002*(rand()-.5)
       if(broad){
         let shine=(.5+.5*cos(x*TAU/10.8))*gauss(cz+11.2,6.8)
         land.lerp(C('#fdc17f'),.34*shine)
         land.lerp(C('#c69d92'),.14*(.54+.4*sin(.52*x+.68*cz))+.091)
       }
       box(land,x,-.055+tile,cz,step-.008,.11,dz-.009,0,x<176?'soft':'paving')
       if(i%2==0&&j===-1&&!broad)box(curb,x,.006,-2.42,.64,.011,.052)
       if(x>181&&abs(j)<4){
         for(let k=0;k<3;k++){
           let px=x+(rand()-.5)*step*.91,pz=cz+(rand()-.5)*dz*.91
           bud(k==0?curb:paint,px,.001,pz,.033+rand()*.046,.004,.018+rand()*.024)
         }
       }
       if(broad&&(j==-5||j==2))box(curb,x,.008,cz,step-.009,.009,.09)
     }
     for(let j of [-1,1]){
       let z=mid+(depth*.5-.125)*j
       box(curb,x,.047,z,step-.012,.118,.25)
       if(!broad&&j<0&&x>141&&x<174&&abs(x-loc.gate)>1.45){
         box('#b78861',x,.294,z,step-.013,.47,.34)
         box('#f0c695',x,.568,z,step-.012,.117,.43)
       }
     }
   }
 }
 if(cx<160)drawBridge(t)
 if(abs(cx-loc.gate)<19)drawGate(t)
 if(abs(cx-loc.stone)<17){
   orb('#544842',loc.stone,.022,.71,.267,.133,.216,.064,'hard','gem')
   puddle(loc.stone-.48,.419,.995,.71)
   waves(t,123.56,loc.stone,.74,.44)
 }
 if(abs(cx-loc.splash)<16){
   puddle(loc.splash+.17,-.346,1.342,1.418)
   puddle(loc.splash-1.16,-.954,.56,.53)
   waves(t,135.65,loc.splash,.013,1);waves(t,136.353,loc.splash+.04,-.014,.76)
   swallow(t)
 }
 if(abs(cx-loc.drip)<17)willow(t)
 if(cx>243&&cx<338)drawPier(t,L)
 if(cx>235){
   // The far towpath converges with the promenade.
   box(base,297,-.153,-10.3,18,.298,6.18)
   bend(base,curb)
   for(let j=0;j<9;j++){
     let x=305-j*2
     box(curb,x,.031,-7.325,1.988,.054,.19)
     box('#694435',x,-.36,-7.492,.3,.474,.34)
   }
   for(let i=306;i<334;i++){
     let q=1-S(306,316,i)
     if(q>.04)for(let j=0;j<2;j++){
       let z=-6.36-j*.29-1.1*sin((i-300)*.25)
       box(curb,i,.025,z,.995,.052,.218)
       bud(j?'#276159':'#376950',i,.09,z,.565,.38*q,.409)
     }
   }
 }
}
function drawBridge(t){
 let a=bridgeAngle(t),x=loc.bridge
 begin(x,0,0,0,0,a)
 for(let i=0;i<20;i++){
  let d=6.7*(i+.5)/20,y=paving(x+d,0,t)
  box(['#a44a2c','#d37342','#c26131','#dc874c'][i%4],d,y-.099,0,.327,.192,5.6)
  for(let j of [-1,1]){
   box('#efaa5e',d,y+.031,j*2.63,.327,.115,.279)
   disk('#412f35',d,y-.093,2.803,.034,.021)
   for(let k of [0,1])bud('#4d382c',d,y,j*(2.17+.13*k),.023,.009,.023)
  }
 }
 for(let j of [-1,1])box('#783421',3.35,-.284,j*2,6.7,.218,.38)
 end()
 for(let side of [-1,1]){
  disk(steel,x,-.095,side*2.81,.218,.39,'metal');disk(brass,x,-.095,side*3.018,.101,.052)
  box('#7b513a',x+6.7,-.27,side*2.1,.509,.533,.72)
 }
 let down=S(93.36,94,t),px=loc.plate
 box('#ea5836',px,.12*(1-down)-.029,0,.896,.069,1.387)
 for(let i=-2;i<=2;i++)box('#ffd25c',px+i*.166,.12*(1-down)+.009,0,.068,.016,1.38)
 box('#ae6242',px,.064,-1.48,.18,.14,1.76)
 let z=-1.118
 box('#613b30',px-.474,.617,z,.211,1.22,.22)
 let u=.49*down+.01
 bar(brass,.053,px,.135-.114*down,z,px-.46,.606,z,'metal')
 bar(steel,.067,px-.46,.606,z,x+.813*cos(a)-.19*sin(a),.813*sin(a)+.19*cos(a),z)
 disk(brass,px-.46,.606,z,.147,.188)
 disk(t<96.58?'#ff6531':'#8cff88',px-.46,1.187,z,.132,.224,'light')
}
function drawGate(t){
 let x=loc.gate,ang=gateAngle(t),y=2.079,z=-.865
 for(let s of [-1,1]){
   let l=s==-1?z:1.324
   box('#834d2a',x+.615,1.077,l,.149,2.154,.18)
   box('#fac672',x+.615,2.114,l,.32,.189,.33)
 }
 bar('#94471c',.071,x,.06,z,x,2.46,z)
 begin(x+.591,y,z,-ang,0,0)
 box('#af4a26',0,0,1.041,.17,.248,2.35)
 for(let i=0;i<6;i++)box('#ffe394',0,0,.09+.38*i,.18,.263,.157)
 end()
 let a=1.15+S(109.62,111.24,t)*6.98-.41*S(113.38,115.64,t)
 begin(x,2.324,-.044,0,0,a)
 for(let i=0;i<6;i++){
   begin(0,0,0,0,0,TAU*i/6)
   box(i%2?'#ffd063':'#df4c2a',.249,0,0,.431,.147,.076,.24)
   end()
 }
 disk(brass,0,0,0,.121,.157,'metal')
 end()
 bar(brass,.038,x+.18*cos(a),2.324+.18*sin(a),z+.08,x+.615,2.1+.27*sin(ang),z+.09)
}
function puddle(x,z,r,s){
 orb('#749faa',x,.005,z,r,.006,s,0,'wet')
 for(let i=0;i<6;i++)bud('#bfdfde',x+.614*r*sin(i*2.21),.013,z+.68*s*cos(i*2.21),.05+.1*abs(sin(i)),.003,.017)
}
function waves(t,hit,x,z,force){
 let u=t-hit
 if(u<-.16||u>2.1)return
 let rand=rng(327)
 for(let i=0;i<41;i++){
  let v=u+.12-rand()*.24,side=i%2?1:-1,k=(1+rand()*3.12)*force
  let y=k*v-5.3*v*v
  let dx=rand()*2.72-2.16,dz=(1+rand()*1.57)*side,r=.022+rand()*.022
  if(y>0)bud(i%3?'#ddffff':'#7cbfdb',x+v*dx,y,z+v*dz,r,r*1.61,r,(.4-v)*dx,'soft')
 }
 for(let i=0;i<3;i++){
  let v=u-i*.193
  if(v>0&&v<1.238)solid('wire','#d2f9f6',x,.021,z,.1+v*.73,.1+v*.93,.13*(1-v*.49),Math.PI/2,0,0,'wet')
 }
}
function swallow(t){
 let f=S(135.75,138.68,t),x=loc.splash+.77+5.43*f,y=.171+2.89*f+.714*sin(f*Math.PI),z=-1.23-.98*f
 begin(x,y,z,0,0,.4*sin(f*Math.PI))
 orb('#214668',0,0,0,.259,.133,.129,.167)
 bud('#fff0c5',.082,-.065,.037,.123,.086,.115)
 bud('#244668',.192,.1,0,.123)
 bud(graphite,.23,.124,.107,.024)
 bud('#ed8b2b',.345,.101,0,.087,.023,.027)
 for(let j of [-1,1]){
   begin(.006,.061,j*.079,-j*(f===1||f===0?-.29:.981*sin(t*31)),0,0)
   solid('feather','#186380',-.087,0,.242*j,.214,.047,.32,0,-.71*j,.16);end()
 }
 end()
 if(f>.16){
  bar('#594333',.084,loc.splash+7,.1,-2.39,loc.splash+6.98,3.77,-2.29)
  bar('#614335',.066,loc.splash+7,2.96,-2.29,loc.splash+5.78,2.91,-2.21)
  for(let i=0;i<10;i++)orb(i%2?'#398055':'#65a95f',loc.splash+6.965+.79*sin(i*3.84),4.16+.497*cos(i),-2+.40*sin(i),.75,.568,.53,0,'soft','gem')
 }
}
function willow(t){
 let x=loc.drip,v=t-cue.drip,a=.38*gauss(v-.183,.244)+(v>0?.25*sin(v*16)*exp(-2.65*v):0)
 begin(x+.17,3.9,-.025,0,0,a)
 bar('#604a2e',.042,1.36,1.68,-1.68,-.18,-1.23,0)
 for(let i=0;i<13;i++){
   let e=i%2?-1:1
   solid('feather',i%3?'#559639':'#a7ba46',.08*i-.12+e*.121,-1.186+.14*i,-i*.071,.343,.083,.179,0,e*.52,.845*e)
 }
 end()
 for(let i=0;i<8;i++){
   let u=v-i*.061,y=2.44-5.21*u*u
   if(u>0&&y>0)bud('#d3f7f8',x+.21*i*sin(i)+u*.58,y,.076*i,.031,.061,.037,'metal')
 }
}
function drawPier(t,L){
 let wind=gust(t),rand=rng(3048)
 for(let i=0;i<95;i++){
   let span=35/95,x=271+(i+.5)*span,y=-deckDrop(x,t)
   let wood=['#874238','#9b5b49','#855053','#9f5c47','#874541'][Math.floor(rand()*5)]
   box(wood,x,y-.091,0,span-.015,.178,6,0,'plank')
   if(i%2==0)box('#6e3932',x,y-.186,0,.166,.124,5.3)
   for(let z of [-2.54,2.54]){
    disk(brass,x,y-.074,z,.028,.029)
    bud('#544246',x,y,z,.027,.008,.027)
   }
   for(let j=0;j<3;j++)box('#67363a',x+.22*(rand()-.5),y-.002,(rand()-.5)*3,.008,.002,.33+rand()*.71)
 }
 for(let i=0;i<=18;i++){
   let x=271+35*i/18,z=-2.751
   for(let k of [-1,1]){
    let h=k==1?.147:.86
    bar('#623a31',.118,x,-.66,z*k,x,h,z*k)
    bar('#c8966b',.123,x,h-.061,z*k,x,h,z*k)
    if(k<0)continue
    for(let j=0;j<7&&i<18;j++){
      let f=j/7,g=(j+1)/7
      bar('#d49358',.026,x+1.944*f,.679-.2*sin(f*Math.PI),z,x+1.944*g,.679-.2*sin(g*Math.PI),z)
    }
    if(i%3===0){
      bar('#634131',.048,x,.49,z,x,3.82,z)
      bud('#efd277',x,3.89,z,.093,.113,.093,'light')
      ribbon('flag'+i,i%2?'#ed5254':'#ffbb3a',false,u=>{
         let v=sin(5*u-7*t+i)*(.146*wind+.091)*u
         return [x-u*1.1,3.55+v-.198*u*(1-wind),z+.188*u*sin(5*u+t*6),.281-.243*u,.1*u]
      })
    }
   }
   for(let j=0;j<13;j++){
     let a=x+rand(),zz=-2.87-rand()*.462,h=rand()*1.13
     let dx=.11*sin(t*3+j*2)-.49*wind
     bar('#277064',.023,a,-.45,zz,a+dx,h,zz)
     if(j%4===1)bud('#c18241',a+dx,h,zz,.046,.173,.046,-dx)
   }
 }
 if(t>162&&t<167){
   for(let i=0;i<5;i++){
    let d=t-164.29-i*.181
    if(d>0&&d<1.88)solid('wire','#e2ad84',loc.deck,-.443,-3.33,d*.78+.12,d*.57+.14,.144,Math.PI/2,0,0,'wet')
   }
 }
}
function bend(base,curb){
 // The return path curves over the inlet, on short stone piers.
 for(let j=0;j<26;j++){
   let a=(j+.5)*Math.PI/52
   begin(288-9*sin(a),0,-19.3+9*cos(a),0,-a)
   box(base,0,-.25,0,.75,.495,6.18)
   for(let i of [-1,1])box(curb,0,.018,i*2.98,.75,.049,.184)
   if(j%4===0){
     bar('#693f32',.06,0,0,2.97,0,.69,2.97)
     bud('#ffe3a1',0,.76,2.97,.086,.1,.086,'light')
   }
   end()
 }
 box(base,279,-.25,-23,6.17,.49,7.5)
 for(let i=310;i<395;i+=10.8){
   bar('#272436',.064,i,0,-14.46,i,2.72,-14.46)
   for(let j of [-1,1]){
     bar('#594235',.048,i,2.48,-14.46,i+.356*j,2.72,-14.46)
     bud('#ffe7a4',i+.356*j,2.828,-14.46,.122,.198,.13,'light')
     bud('#633e36',i+.356*j,3.004,-14.46,.167,.086,.151)
   }
 }
}
