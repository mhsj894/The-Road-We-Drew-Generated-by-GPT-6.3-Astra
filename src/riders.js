// The hubs, crank and frame all use the same local road tangent.
const steel='#98a9b5', graphite='#212637', leather='#64392c',brass='#db8f38',saffron='#f9ab32'
function bike3(o){
 const {g,t,pedal:q,spin}=o,low=g==3,last=g==5
 let paint=low?'#15559a':last?'#079995':'#e4622e',tire=low?'#252435':'#161e2a',line=low?'#f28939':last?'#ffbf60':'#ffedc8',m=low?'hard':'metal'
 for(let j of [-1,1]){
  let x=AX*j
  begin(x,.51,0,0,0,-spin)
  solid(low?'rough':'wheel',tire,0,0,0,1,1,1,0,0,0,low?'hard':'soft')
  hoop(steel,0,0,0,.415)
  if(!low)for(let side of [-1,1]){
    hoop(line,0,0,side*.035,.443,'wire','soft')
    hoop('#3c3c45',0,0,side*.041,.475,'wire','soft')
  }
  let N=low?10:18
  for(let i=0;i<N;i++){
    let a=TAU*i/N
    bar(low?'#909da7':'#b2b7c1',low?.009:.005,0,0,i%2?.048:-.048,.409*cos(a),.409*sin(a),0,'metal')
  }
  disk(steel,0,0,0,.065,.24,m)
  box(line,0,.351,0,.088,.033,.028,0,m)
  if(last)box('#ffdcb5',0,-.309,0,.064,.033,.025,0,m)
  end()
  for(let side of [-1,1]){
   let z=.092*side
   bar(paint,.028,x,.51,z,j==1?.636:-.284,1.105,z*.54,m)
   if(j===-1)bar(paint,.021,x,.51,z,-.1,.6,z*.45,m)
   disk(line,x,.51,.129*side,.037,.02,m)
   if(!low)bar(steel,.011,x,.51,z,x+j*.522,.68,z*.31,m)
  }
  if(!low){
    let n=19
    for(let i=0;i<n;i++){
      let a=.34+(i+.5)*2.45/n
      box(last?paint:'#593039',x+.554*cos(a),.51+.554*sin(a),0,.078,.022,.145,a+Math.PI*.5,m)
    }
  }
 }
 for(let a of [[-.1,.6,.621,1.079],[-.1,.6,-.351,1.284],[-.275,1.108,.639,1.036],[.638,.99,.531,1.318]]){
   let [x,y,u,v]=a;bar(paint,.039,x,y,0,u,v,0,m)
 }
 if(!low){
   bar(line,.012,-.215,1.117,.036,.504,1.057,.036,'metal')
   bar(brass,.046,.619,1.039,0,.588,1.119,0,'metal')
   bar(line,.044,-.286,1.112,0,-.31,1.165,0,'metal')
   bar(steel,.022,-.33,1.19,0,-.373,1.33,0,'metal')
   for(let h=0;h<2;h++)hoop(steel,-.42,1.277,h?.087:-.087,.043,'ring')
 }
 orb(leather,-.346,1.34,0,.247,.064,.174,-.032,m,low?'gem':'bud')
 bar(steel,.026,.52,1.3,0,.648,1.465,0,m)
 bar(steel,.026,.648,1.465,-.37,.648,1.465,.37,m)
 for(let i of [-1,1]){
   let z=.377*i
   bar(leather,.045,.678,1.465,z,.421,1.49,z)
   bar(steel,.016,-.86,.51,.102*i,-1.053,1.136,.194*i)
   bar(steel,.021,-1.146,1.135,i*.19,-.37,1.138,i*.19,m)
 }
 box(low?'#9f512c':leather,-.837,1.145,0,.63,.039,.355)
 if(!low){
   for(let j=0;j<4;j++)box(brass,-1.08+.154*j,1.17,0,.02,.009,.344)
   bud(brass,.618,1.54,.239,.073,.065,.073,0,'metal')
   disk('#f53732',-1.107,1.121,.19,.047,.032)
   if(!last){
    bar(brass,.025,-1.045,1.12,.16,-1.22,1.32,.642,'metal')
    hoop(brass,-1.22,1.32,.642,.04,'ring')
   }
   else {
    bar(brass,.023,.55,1.32,0,1.078,1.445,.06,'metal')
    hoop(brass,1.078,1.438,.06,.046,'ring')
    for(let i=-1;i<=1;i+=2){
     box('#934730',-.879,1.016,.21*i,.438,.297,.16)
     box('#be6b36',-.879,1.14,.21*i,.46,.119,.19)
     box(leather,-.88,1.08,.313*i,.053,.174,.021)
     box(brass,-.88,1.04,.33*i,.072,.043,.012)
    }
   }
 }
 disk(graphite,-.1,.6,0,.129,.122)
 hoop(line,-.1,.6,.071,.125,'ring')
 for(let side of [-1,1]){
  bar(graphite,.013,-.86,.51+.057*side,.075,-.1,.6+.125*side,.075)
  let a=q+(side===1?0:Math.PI),x=-.1+.26*cos(a),y=.6-.26*sin(a),z=.199*side
  bar(steel,.023,-.1,.6,z*.58,x,y,z*.58,'metal')
  box(tire,x,y,z,.22,.044,.181,0,m)
  box(line,x,y,z+side*.092,.097,.021,.01)
  // Two-segment inverse kinematics.
  let v=V(x-.061+.278,y+.076-1.41,0),len=v.length(),bend=sqrt(max(.001,.539**2-len*len*.25))
  let kx=-.278+.5*v.x-v.y/len*bend,ky=1.41+.5*v.y+v.x/len*bend
  bar('#da7221',.049,-.278,1.41,z,kx,ky,z*1.21)
  bud(saffron,kx,ky,z*1.21,.061)
  bar(saffron,.041,kx,ky,z*1.21,x-.061,y+.076,z)
  orb('#eb7924',x+.015,y+.074,z,.177,.054,.106,-.056,'soft',low?'gem':'bud')
  if(!low)for(let j=-1;j<=1;j++)bud('#ff962d',x+.123,y+.063,z+.062*j,.1,.035,.043)
 }
}
function tie(o,wine){
 const {g,pedal:q,t}=o
 let wind=gust(t)
 for(let j of [-1,1]){
  let c=j===1?wine:g==5?'#0f656c':'#971634',z=j*.077
  let pass=g==4?win(t,146.52,147.81,152.54,153.71):0
  ribbon('tie'+g+j,c,true,u=>{
   let a=u*(j==1?1.52:1.36),x=-.071-a,y=2.257+.098*sin(a*4.91-t*5.23+j)*a+.131*wind*a-.34*a*pass
   return [x,y,z+.114*sin(a*4.61-t*3.52)*a+.179-.353*pass,.094-.039*u,.36*sin(6.1*u-4.27*t+j)]
  })
 }
}
function bird3(o,bike,lamp){
 const {g,x,z,t,pedal:q}=o,low=g==3,last=g==5,ivory=low?'#fff4d8':'#fff9e8',wing=low?'#244982':last?'#1f3b51':'#636382'
 let type=low?'gem':'ball',m=low?'hard':'soft'
 function egg(c,x,y,z,w,h,d,a=0){orb(c,x,y,z,w,h,d,a,m,type)}
 let help=win(t,123.37,123.85,125.24,126.15),reach=win(t,146.56,148.22,151.41,152.85),crane=win(t,109.01,109.64,109.87,110.47)
 let startled=gauss(t-135.97,.29),nod=last?.19*gauss(t-152.36,.24):low?.18*gauss(t-126.49,.22):0
 let wind=gust(t),duck=low?win(t,110.63,111.15,112,112.85):last?-.31*win(t,146.89,148.43,151.31,152.7)+.74*wind:startled*.78
 let lean=(low?help*.155:0)+.126*duck
 let follow=.038*sin(q*2-.86)+bike.sway
 let by=1.802+follow-.116*duck,bx=-.214+.031*sin(q)+lean
 let flap=.078*sin(q*2-1.4)+wind*.1*sin(14*t)
 let yaw=0,tilt=-.038+.047*sin(q-.64)-nod,chin=0
 if(low){
  yaw=-2.67*win(t,97.71,98.55,99.04,99.83)-.66*win(t,118.5,119.44,120,121.95)-.27*help
  tilt+=.17*gauss(t-98.26,.23)-.131*crane
 }else if(last){
  yaw=-.76*win(t,146.61,148.13,151.42,152.76)-.41*win(t,151.83,152.62,152.83,153.58)-2.73*win(t,180.36,182.26,184.52,186.48)
  tilt+=.119*win(t,147,148,151.33,152.51)+.137*win(t,180,181.8,184.5,186)-.123*wind
 }else{
  yaw=-2.72*win(t,125.04,125.95,126.62,127.81)-2.58*win(t,146.3,147.8,151.54,153.14)
  tilt+=.37*win(t,135.93,136.85,138.47,139.78)+.112*gauss(t-141.21,.319)-.18*gauss(t-123.91,.27)
 }
 begin(x,bike.y,z,bike.tilt,bike.turn,bike.angle)
 bike3(o)
 let hx=.267+.06*cos(q)+.254*duck+.058*wind+.146*crane-.13*gauss(t-109.07,.29),hy=2.542+follow+.037*sin(q*2-1.24)-.319*duck+.06*gust(t),hz=.026*sin(q)
 if(yaw<0)hx+=.26*(cos(yaw)-1)
 if(!low&&!last&&reach>.0001){
   let tip=V(lamp[0],lamp[1]+.183,lamp[2]).applyMatrix4(stack.at(-1).clone().invert())
   let delta=tip.clone().sub(V(-.22,2.503,.59)),dz=delta.length()
   let ay=-Math.PI+atan2(delta.z,-delta.x)
   let az=Math.asin(clamp(delta.y/dz,-1,1))+.054
   yaw=mix(yaw,ay,reach);tilt=mix(tilt,az,reach)
   let head=tip.clone().sub(V(1.345,-.075,0).applyEuler(new T.Euler(0,ay,az,'YXZ')))
   hx=mix(hx,head.x,reach);hy=mix(hy,head.y,reach);hz=mix(hz,head.z,reach)
 }
 // feathers of the tail and rump
 for(let i=-2;i<=2;i++){
  let a=i*.14
  egg(abs(i)==2?wing:ivory,bx-.703,by+.166+.046*cos(i),.118*i,.42,.11,.114,-.25-.06*i+flap)
 }
 egg(ivory,bx,by,0,.782,.509,.494,-.12-.21*duck)
 let neck=new T.CubicBezierCurve3(V(bx+.286,by+.094,0),V(bx-.16,by+.421,.033),V(hx-.18,hy-.23,hz),V(hx,hy,hz))
 for(let i=0;i<=(low?4:10);i++){
   let u=i/(low?4:10),a=neck.getPoint(u),r=.279-.09*sin(u*3.13)
   egg(ivory,a.x,a.y,a.z,r,r*1.195,r)
 }
 if(!low){
   let a=neck.getPoint(.521),col=last?'#0aa2a1':'#d42e43'
   egg(col,a.x,a.y,a.z,.325,.124,.34,.07)
   egg(col,a.x-.181,a.y+.042,a.z+.175,.142,.141,.121)
   tie(o,col)
 }
 for(let j of [-1,1]){
  let front=j>0,w=low&&front?help:0
  begin(bx-.11,by+.014,j*.37,0,0,flap*.65)
  egg(wing,-.168,-.023,0,.593,.238,.151,.1)
  if(!low)for(let i=0;i<7;i++){
   let u=i/6
   solid('feather',i<3?wing:i==3?'#8095a0':'#d1cec2',-.33+.17*u,-.145+.236*u,j*.092,.42,.079,.083,0,.046*j,-.22+.51*u+flap)
  }
  egg(low?'#dfebe6':'#f5e8cf',-.047,.051,j*.121,.468,.263,.143,.054)
  if(!low)for(let i=0;i<7;i++){
   let a=i*.28-.895
   solid('feather',i%2?'#f9f4df':'#fffbec',-.213+.225*sin(a),.021-.121*sin(a)+.035*cos(a*2.7),j*.221,.22,.083,.066,0,0,.13+a*.29+.04*sin(q-i*.5))
  }
  end()
  let a=V(bx+.154,by+.079,.435*j),hand=V(.506,1.524,.378*j)
  if(w>0){
    let other=rider(4,t),mb=chassis(other)
    let rack=V(-.832,1.227,-.136).applyEuler(new T.Euler(mb.tilt,mb.turn,mb.angle,'YXZ')).add(V(other.x,mb.y,other.z)).applyMatrix4(stack.at(-1).clone().invert())
    hand.lerp(rack,w)
  }
  let mid=a.clone().lerp(hand,.56);mid.z+=j*.092;mid.y+=.05+.106*w
  bar(ivory,.124+.042*w,...a.toArray(),...mid.toArray());egg(ivory,mid.x,mid.y,mid.z,.151,.137,.131)
  bar(ivory,.09+.027*w,...mid.toArray(),...hand.toArray());egg(wing,hand.x,hand.y,hand.z,.13+.046*w,.078,.106,-.39+.34*w)
  if(w>.03)for(let n=0;n<3;n++)egg(wing,hand.x+.051*w,hand.y-.025*w,hand.z+w*(n-1)*.063,.093*w,.066*w,.053*w,-.53)
  if(!low)for(let k=0;k<3;k++)egg('#d9e1d7',hand.x-.112-k*.053,hand.y+.069+k*.043,hand.z+j*.056,.128,.046,.048,-.677)
 }
 begin(hx,hy,hz,0,yaw,tilt)
 egg(ivory,0,0,0,.444,.406,.391)
 for(let i=-1;i<=1;i++)egg(ivory,-.298,.206,i*.082,.253,.081,.103,-.35+.168*i+flap)
 let open=low?.139*gauss(t-98.22,.138):.009+.012*sin(q)
 begin(0,0,0,0,0,-open)
 solid(low?'lowPouch':'pouch',low?'#ff8730':last?'#ff8340':'#ff9753',0,0,0,1,1,1,0,0,0,m)
 if(!low)for(let j of [-1,1])for(let i=0;i<6;i++){
   let x=.403+i*.104
   bud('#ffb36f',x,-.233+.018*i,j*(.22-.009*i),.009,.055,.008,-.43)
 }
 end()
 solid(low?'lowBill':'beak',low?'#ffc238':'#ffbb36',0,0,0,1,1,1,0,0,0,m)
 if(!low)egg('#ffe59e',.776,.044,0,.437,.021,.023,-.068)
 let blink=1-.975*win((t+g*.627)%3.62,1.42,1.51,1.55,1.66)
 for(let i of [-1,1]){
   egg('#d27328',.467,.015,.227*i,.057,.019,.016,-.02)
   egg('#c97b47',.195,.102,.298*i,.148,.163,.073)
   egg('#fffeeb',.204,.106,.313*i,.128,.14*blink,.086)
   egg('#25394b',.246,.106,.382*i,.079,.096*blink,.043)
   egg('#0d192b',.258,.107,.406*i,.052,.074*blink,.029)
   if(blink>.37)bud('#fffffa',.275,.152,.428*i,.021,.022,.022,0,'light')
   egg(wing,.176,.266-.032*duck,.286*i,.102,.022,.033,-.16-.23*duck)
   egg('#f8bf8a',.131,-.055,.363*i,.075,.031,.024)
 }
 if(low){
   egg('#158979',-.066,.341,0,.422,.221,.387,-.08)
   egg('#0a615d',.31,.285,0,.378,.053,.326,-.049)
   egg('#fac458',-.12,.562,0,.066,.052,.068)
 }else if(last){
   egg('#19435b',-.051,.338,0,.425,.275,.421,-.032)
   egg('#552f26',-.029,.35,0,.445,.102,.435)
   for(let j of [-1,1]){
     begin(.278,.411,j*.183,0,-j*.371,0)
     egg('#b7652e',0,0,0,.081,.158,.175)
     hoop('#f7bf52',.066,0,0,.141,'ring','metal',Math.PI/2)
     orb('#286889',.071,0,0,.067,.124,.126,0,'metal')
     bud('#b4f0ff',.127,.046,.019,.015,.031,.056,0,'light');end()
   }
   egg('#f5aa45',-.081,.605,0,.061,.033,.056)
 }else for(let i=0;i<5;i++)egg('#fff3ce',-.101-i*.045,.322,.042*(i-2),.199,.075,.101,-.69+.183*i+flap)
 end();end()
}
