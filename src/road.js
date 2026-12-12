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
 let [x,y,z,a]=pos,gun='#45362b',bronze='#ac6f36',gold='#e6ae61'
 // The wire bail's top is exactly .196 m above the centre of the glass.
 begin(x,y,z,0,0,-a)
 hoop('#f6c161',0,.125,0,.071,'bail','brushed')
 hoop('#ffdf87',0,.125,.0038,.071,'loop','light')
 solid('chimney','#ffef91',0,-.02,0,.101,.202,.101,0,0,0,'light')
 solid('chimney','#fffddb',0,-.017,.005,.099,.173,.099,0,0,0,'light')
 for(let i of [-1,1]){
   let y0=i*.111-.02
   solid('chimney',gun,0,y0,0,.115,.032,.115,0,0,0,'brushed')
   solid('chimney',bronze,0,y0-i*.012,0,.119,.015,.119,0,0,0,'brushed')
   solid('chimney',gold,0,y0-i*.021,0,.11,.004,.11,0,0,0,'metal')
   bar('#fffde0',.0028,i*.073,-.115,.075,i*.073,.072,.075,'light')
 }
 orb('#594332',0,.098,0,.109,.032,.109,0,'brushed')
 solid('chimney',gun,0,.124,0,.057,.024,.057,0,0,0,'brushed')
 for(let i=0;i<8;i++){
   let dx=cos(i*TAU/8+.19),dz=sin(i*TAU/8+.19)
   if(i%2===0)bar(bronze,.0067,.109*dx,-.119,.109*dz,.109*dx,.086,.109*dz,'metal')
   bud('#30251e',.07*dx,.118,.07*dz,.009,.007,.009)
   bud(gold,.111*dx,-.131,.111*dz,.005,.005,.005,0,'metal')
 }
 for(let k of [-1,1])disk(gold,k*.067,.1,.072,.008,.012,'metal')
 end()
 if(t>=156&&t<176)for(let i=0;i<15;i++){
  let r=.37+.21*sin(3*t+i*6.9)+.024*i
  let q=t*(1.97+.14*i)+3*i
  let f=x+r*cos(q)-2.56*gust(t)*(i%4/4),b=y+.44+r*sin(q*1.54),c=z+.38*sin(q)
  let glint=(.008+.004*sin(q*8))*win(t,156,158.89,170,175)
  if(glint>.0004){
   bud(i%3?'#ffe47c':'#fffce7',f,b,c,glint,glint*.9,glint,0,'light')
   for(let k of [-1,1])bud('#fff5cb',f+glint*k,b+glint*.5,c,glint,glint*.29,glint*.29,k*.86*sin(t*49+i),'wet')
  }
 }
}
function drawRoad(t,L,cast){
 let {cx,w}=L,start=Math.floor(cx-24),stop=Math.ceil(cx+26)
 if(!cache.chimney)roadAssets()
 surfaceTime.value=t
 let bike=rider(4,t)
 surfaceRider.value.set(bike.x,0,bike.z)
 let base=rampColor(t,110,'#cfb08f',137,'#b7987b',163,'#998671')
 let curb=rampColor(t,110,'#eddaab',137,'#dbc095',163,'#9a958e')
 let paint=rampColor(t,110,'#caa384',137,'#8c735f',163,'#595263')
 for(let [a,b] of [[86,loc.bridge],[loc.bridge+6.7,271],[306,424]]){
   if(cx<a-38||cx>b+38)continue
   let broad=a>=306,mid=0,depth=broad?9.6:6
   let step=.9,N=Math.ceil((b-a)/step);step=(b-a)/N
   let cut=broad?a:a+Math.min(N,Math.floor((176-a)/step))*step
   box(paint,(a+b)/2,-.34,mid,b-a,.497,depth)
   box('#795944',(a+b)/2,-.295,mid,b-a,.42,depth+.04)
   if(b>cut)box(base,(b+cut)*.5,-.055,mid,b-cut,.11,depth,0,'paving')
   for(let i=max(0,Math.floor((start-a)/step));i<min(N,(stop-a)/step);i++){
     let x=a+step*(i+.5),rand=rng(i*71+226)
     if(x<cut){
       let pad=x>166&&x<171?paving(x,0,t):0
       for(let j=-1;j<=1;j++){
         let land=base.clone().multiplyScalar(.937+rand()*.147)
         box(land,x,-.055+pad+.002*(rand()-.5),j*2,step-.008,.11,1.991)
         if(i%2==0&&j===-1)box(curb,x,.006,-2.42,.64,.011,.052)
       }
     }
     for(let j of [-1,1]){
       let z=mid+(depth*.5-.125)*j
       if(x<176)box(curb,x,.047,z,step-.012,.118,.25)
       else if(!(broad&&j===-1&&x<325)){
         let stone=curb.clone().multiplyScalar(.65+.37*rand())
         solid('capstone',stone,x,.044,z,step-.007,.114,.251,0,0,0,'limestone')
         box('#6f5741',x,.0035,z-j*.129,step-.003,.006,.023)
         if(rand()>.57){
           for(let i=0;i<6;i++){
             let u=x+.107*(rand()-.5),v=z-.145*j,h=.022+.076*rand()
             bar(rand()>.5?'#757835':'#9c883d',.004,u,.001,v,u+.074*(rand()-.5),h,v+rand()*.079)
           }
         }
       }
       if(!broad&&j<0&&x>141&&x<174&&abs(x-loc.gate)>1.45){
         box('#b78861',x,.294,z,step-.013,.47,.34)
         box('#f0c695',x,.568,z,step-.012,.117,.43)
       }
     }
   }
 }
 if(cx>287)promenadeLights(L)
 if(cx<160)drawBridge(t)
 if(abs(cx-loc.gate)<19)drawGate(t)
 if(abs(cx-loc.stone)<17){
   orb('#5f5549',loc.stone,.022,.71,.267,.133,.216,.064,'limestone');shadow(loc.stone,.001,.71,.818,.594)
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
 if(cx>247&&cx<352)farTowpath(t,L,base,curb)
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
 // Small fragments of shale mark the low edge of the water in the road shader.
 let seed=rng(Math.floor(x*86))
 for(let i=0;i<12;i++){
  let a=seed()*TAU,k=.009+.029*seed()
  solid('seed',i%2?'#6e6054':'#907756',x+cos(a)*r,.004,z+sin(a)*s,k,k*.36,k*.7,0,a,0,'limestone')
 }
}
function waves(t,hit,x,z,force){
 let u=t-hit
 if(u<-.16||u>2.1)return
 let rand=rng(327)
 for(let i=0;i<95;i++){
  let v=u+.12-rand()*.24,side=i%2?1:-1,k=(1+rand()*3.12)*force
  let y=k*v-5.3*v*v
  let dx=rand()*2.72-2.16,dz=(1+rand()*1.57)*side,r=.006+rand()**2*.023
  if(y>0){bud(i%3?'#b5deee':'#7cbfdb',x+v*dx,y,z+v*dz,r,r*1.61,r,(.4-v)*dx,'wet');bud('#fff2bf',x+v*dx+.2*r,y+.58*r,z+v*dz+.62*r,r*.36,r*.53,r*.34,0,'light')}
 }
 for(let i=0;i<3;i++){
  let v=u-i*.193
  if(v>0&&v<1.238)solid('wire','#d2f9f6',x,.021,z,.1+v*.73,.1+v*.93,.13*(1-v*.49),Math.PI/2,0,0,'wet')
 }
}
function swallow(t){
 let f=S(135.75,138.68,t),x=loc.splash+.77+5.43*f,y=.171+2.89*f+.714*sin(f*Math.PI),z=-1.23-.98*f
 begin(x,y,z,0,0,.4*sin(f*Math.PI))
 orb('#21384b',0,0,0,.242,.12,.119,.166)
 bud('#fff0c5',.082,-.065,.037,.123,.086,.115)
 orb('#233b4b',.175,.084,0,.116,.112,.113);orb('#b54c27',.224,.041,0,.067,.053,.101)
 bud(graphite,.216,.111,.106,.023);bud('#fffefa',.224,.119,.126,.006, .006,.006,0,'light')
 bud('#362219',.315,.074,0,.074,.014,.027);bud('#e1a561',.316,.067,0,.073,.006,.021)
 for(let j of [-1,1]){
   solid('feather','#2c3c44',-.281,.022,j*.066,.181,.013,.029,0,j*.34,-.166);bar('#7c553a',.009,.018,-.091,.04*j,.034,-.161,.046*j);bar('#624236',.006,.034,-.161,.046*j,.087,-.168,.05*j);begin(.006,.061,j*.079,-j*(f===1||f===0?.05:1.09*sin(t*31)),0,0)
   let spread=win(t,135.65,135.97,138.48,138.75); for(let k=0;k<9;k++){let u=k/8; solid('feather',k%2?'#2a4959':'#365262',-.114+.074*u,.01+.002*k,j*(.042+spread*(.139+.117*u)),.141+.014*u+.141*spread,.018,.029+.026*spread,0,j*(-.151-.44*u-.69*spread),-.124)}end()
 }
 end()
 if(t>130){
  let r=rng(131),u=loc.splash+6.986,colors=['#586730','#747937','#42522a','#705a2b','#8a832e']
  bar('#56402c',.103,u-.27,-.05,-2.64,u-.014,1.87,-2.37,'limestone')
  bar('#5c412c',.081,u-.014,1.8,-2.37,u-.078,2.94,-2.23,'limestone')
  bar('#5c412c',.052,u-.078,2.94,-2.23,u+.154,3.6,-2.47)
  bar('#654335',.036,u-.068,2.94,-2.235,u-.843,2.94,-2.21)
  bar('#654335',.021,u-.843,2.94,-2.21,u-1.27,3.108,-2.34)
  for(let i=0;i<26;i++){
    let dx=(r()-.5)*2.7,x=u+dx,y=3.62+.86*r()-.225*abs(dx),z=-2.26+r()-.5
    bar('#654834',.028,u-.064,2.683+r()*.44,-2.32,u+dx*.47,y-.419,z)
    bar('#5c402b',.017,u+dx*.47,y-.419,z,x,y,z)
    for(let j=0;j<4;j++){
      let a=x+r()*.62-.31,b=y+r()*.47-.12,c=z+r()*.53-.26
      bar('#715331',.008,x,y,z,a,b,c)
      for(let k=0;k<8;k++)solid('gem',colors[Math.floor(r()*5)],a+.247*r()-.114,b+.201*r()-.105,c+.18*r()-.09,.061+.051*r(),.009,.041,r(),r()*3.,r()*1.34-.68)
    }
  }
 }
}
function willow(t){
 let x=loc.drip,v=t-cue.drip,a=.38*gauss(v-.183,.244)+(v>0?.25*sin(v*16)*exp(-2.65*v):0)
 let r=rng(4282)
 begin(x+.09,3.836,-.025,0,0,a)
 bar('#604a2e',.029,1.36,1.68,-1.68,-.18,-1.23,0,'limestone')
 for(let j=0;j<7;j++){
   let u=.17+j*.119,h=-.48+j*.202,z=-.36-j*.109
   let w=j?u+(j%2?1:-1)*(.24+.36*r()):-.18,l=j?h-.24-.43*r():-1.23
   if(j)bar('#675234',.011,u,h,z,w,l,z+.151)
   else {u=.74;h=.49;z=-.998}
   for(let i=0;i<15;i++){
     let s=i/15,size=.103+r()*.096+(!j&&!i?.101:0),ang=-.67+.84*r()+.146*sin(3*t+i*.6+j*11)+(i%2?Math.PI:0)
     begin(mix(w,u,s),mix(l,h,s),mix(j?z+.151:0,z,s),.27+r()*.62,.17+r()*.96,ang)
     solid('blade',['#626a2d','#8e9030','#646c24','#4a5a1c','#909240'][Math.floor(r()*5)],size*.92,0,0,size,.041,.121)
     bar('#b3a152',.002,0,0,.002,size*1.753,.002,.002)
     end()
   }
 }
 end()
 for(let i=0;i<8;i++){
   let u=v-i*.061,y=2.614-5.21*u*u
   if(u>0&&y>0)bud('#d3f7f8',x+.144+.048*i*sin(i)+u*.58,y,.076*i,.031,.061,.037,'metal')
 }
}
function drawPier(t,L){
 let wind=gust(t),rand=rng(3048)
 for(let i=0;i<95;i++){
   let span=35/95,x=271+(i+.5)*span,y=-deckDrop(x,t)
   let wood=['#855338','#865d4b','#765447','#986248','#86533d'][Math.floor(rand()*5)]
   if(abs(x-L.cx)>22)continue
   solid('cedar',wood,x,y-.09,0,span-.006,.178,6,0,0,0,'plank')
   for(let j of [-1,1]){
    if(i%2===0)box('#543e29',x,y-.233,0,.17,.109,5.3)
    for(let side of [-1,1]){
      let ax=x+.097*side,bz=j*2.512
      solid('tube','#342b22',ax,y,bz,.023,.002,.023)
      solid('tube','#826343',ax,y+.001,bz,.014,.003,.014,0,0,0,'brushed')
    }
   }
 }
 for(let i=0;i<=18;i++){
   let x=271+35*i/18,z=-2.751
   let r=rng(173*i+6181)
   if(abs(x-L.cx)>21)continue
   for(let k of [-1,1]){
    let h=k===1?.826:.08
    if(k===-1&&i%3)continue
    bar('#533c2d',.096,x,-.66,z*k,x,h,z*k,'limestone')
    bar('#98754c',.098,x,h-.014,z*k,x,h+.003,z*k,'limestone')
    for(let b of [-.041,-.092])bar('#524438',.101,x,h+b-.02,z*k,x,h+b,z*k,'brushed')
    shadow(x,0,z*k,.55,.53)
    if(k!==1)continue
    for(let j=0;j<4;j++)solid('loop',j===1?'#a77c52':'#8b693f',x,.587+.017*j,z,.103,.103,.224,Math.PI/2)
    let prev
    for(let j=0;j<=23&&i<18;j++){
      let f=j/23,a=x+35/18*f,b=.613-.184*sin(f*Math.PI),c=z+.035*wind*sin(f*Math.PI)
      if(prev){
        bar(j%2?'#b08755':'#936339',.021,prev[0],prev[1],prev[2],a,b,c)
        bar('#c59a62',.006,prev[0],prev[1]+.013,prev[2]+.009,a,b+.011,c+.014)
      }
      prev=[a,b,c]
    }
    if(i%3===0&&i>=6){
      bar('#5f4431',.031,x,.49,z,x,3.765,z,'brushed')
      for(let y of [.913,3.037,3.635,3.75])bar('#dba060',.041,x,y-.028,z,x,y,z,'brushed')
      bud('#df994c',x,3.79,z,.066,.069,.066,0,'metal')
      bar('#dbc790',.007,x-.052,.874,z,x-.052,3.68,z)
      ribbon('flag'+i,i%2?'#c8492d':'#e5a747',false,u=>{
         let v=sin(7.2*u-7*t+i)*(.121*wind+.058)*u
         return [x-u*1.1,3.44+v-.236*u*(1-wind),z+.152*u*sin(7*u+t*6)+.027*u*sin(19*u+7*t),.222-.218*u,.194*sin(6*u+t*4)]
      })
    }
   }
   for(let j=0;j<21;j++){
     let a=x+r()*1.59,zz=-2.99-r()*.59,h=.19+r()**2*.98
     let dx=.077*sin(t*3+j*2)-.432*wind+.27*(r()-.5)
     let green=['#456028','#777335','#405032','#8c8045'][j%4]
     bar(green,.009,a,-.45,zz,a+dx,h,zz)
     if(j%6===1)bud('#986534',a+dx,h,zz,.027,.132,.027,-dx)
     if(j%2===1){
      let angle=atan2(h*.4,dx*.5+.114)
      solid('blade',green,a+dx*.64+.052,h*.64,zz,.257,.026,.022,0,.23,angle)
     }
   }
 }
 if(t>162&&t<167){
   for(let i=0;i<5;i++){
    let d=t-164.29-i*.181
    if(d>0&&d<1.88)solid('wire','#e2ad84',loc.deck,-.443,-3.33,d*.78+.12,d*.57+.14,.144,Math.PI/2,0,0,'wet')
   }
 }
}
