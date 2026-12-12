// The riverbank. All illustration and cut-paper layers share the bikes' 100 units/metre.
// Parallax is relative to the trees alongside the road, which remain in world coordinates.
const flatFilm=(()=>{
 const leafColors=['#f8ad36','#e36644','#ffe186','#8bb543','#42a384','#95c566']
 let fibres
 function paperTooth(){
   if(!fibres){
     let c=surface(360,360),u=c.getContext('2d'),d=u.createImageData(360,360),r=rng(2345)
     for(let i=0;i<d.data.length;i+=4){let v=r()+r()-1
       d.data[i]=d.data[i+1]=d.data[i+2]=v<0?24:255
       d.data[i+3]=Math.abs(v)*28
     }
     u.putImageData(d,0,0);u.strokeStyle='#735d4422'
     for(let i=0;i<380;i++){
       let x=r()*360,y=r()*360;u.beginPath();u.moveTo(x,y);u.lineTo(x+5*r()-2.5,y+7*r()-3.5);u.stroke()
     }
     fibres=p.createPattern(c,'repeat')
   }
   return fibres
 }
 function leaf(x,y,r,a,col,fold=0){
   save(x,y,r,a)
   path('M-1 0 Q-.24 -1.18 1 -.06 Q.12 1.15 -1 0Z',col)
   if(fold){
     path('M-1 0 Q.12 .08 1 -.06 Q.12 1.15 -1 0Z','#5435312b')
     path('M-.58 -.19 L-.35 -.01 L-.15 .22 M-.14 -.28 L.11 0 L.27 .21',null,'#fff8ce6b',.044)
     path('M-1.19 .04 Q-.56 -.11 .75 0',null,'#fff3bb',.04)
   }
   pop()
 }
 function flower(x,y,r,k,rot=0,missing=false){
   save(x,y,r,rot)
   for(let i=0;i<7;i++){
     if(!missing||i!==5)oval(0,-.55,.263,.486,k)
     p.rotate(TAU/7)
   }
   dot(0,0,.424,'#ffb733');dot(.086,-.133,.139,'#ffe17b')
   pop()
 }
 function cloud(x,y,sc,t,dep){
   save(x,y,sc)
   let shape='M-98 0 A26 23 0 0 1 -66 -23 A44 44 0 0 1 13 -30 A22 23 0 0 1 51 -24 A39 30 0 0 1 94 0Z'
   if(dep){save(2,6);p.globalAlpha*=dep;path(shape,'#448c9c38');pop()}
   path(shape,'#fffef4')
   rect(-119,0,207,9,'#fffef4',6);rect(81,0,32,9,'#fffef4',7)
   rect(-54,18,102+14*sin(t*.83+x*.003),6,'#fffef4',5)
   pop()
 }
 function tree(x,y,s,kind,t,depth){
   save(x,y,s,.017*sin(1.9*t+kind))
   let greens=['#47b583','#99c956','#59b99f','#f4b74b','#7fb954','#228e81'],j=kind%greens.length,k=greens[j]
   const trunk=depth?'#83534a':'#985141',shape='M-11 0 Q-2 -77 -3 -154 L2 -154 Q3 -73 12 0ZM-2 -83L-41 -127 L-2 -96 M2 -118 L45 -169 L2 -127'
   if(j%3==0){
     dot(-38,-167,66,k);dot(20,-207,81,k);dot(58,-149,48,k)
     for(let i=0;i<8;i++){let a=TAU*i/8;leaf(67*cos(a),-191+64*sin(a),9,a,'#fff8a651')}
   }else if(j%3==1){
     rect(-62,-301,124,214,k,72)
     for(let i=0;i<3;i++)leaf(16-i*18,-245+i*21,10,-.79,'#fbf6a952')
   }else {
     path('M0 -319 Q-8 -322 -77 -153 Q-98 -96 -10 -94 Q96 -84 67 -153 Q14 -321 0 -319Z',k)
     if(depth)path('M0 -319 Q11 -321 67 -153 Q96 -84 -10 -94Z','#23575e22')
   }
   path(shape,trunk)
   if(j==0||j==3)for(let i=0;i<4;i++){let a=i*1.511;dot(56*cos(a),-184+53*sin(a),7.2,j?'#fff5bf':'#ffcb59')}
   pop()
 }
 function bush(x,y,k,col,t,dep){
   save(x,y,k,.038*sin(t*1.8+k*5))
   for(let i=0;i<6;i++){
     let a=(i-2.5)*.518
     oval(23*sin(a),-20*cos(a),11+1.5*sin(i),26+5*sin(x+i),col,null,0,a)
     if(dep)line('#f2ffc968',1.4,0,0,30*sin(a),-30*cos(a))
   }
   pop()
 }
 function sign(x,y){
   save(x,y)
   rect(-5,-156,10,158,'#815349',4)
   path('M-44 -164 H41 L68 -139 L41 -113 H-44Z','#fff8cc','#a36547',4)
   line('#e56948',6,-19,-139,34,-139);line('#e56948',6,21,-152,34,-139,21,-126)
   dot(-34,-154,2,'#805344');dot(-34,-123,2,'#805344')
   pop()
 }
 function firstBloom(t){
   // The contact at cue.flower plucks one of seven petals. The remaining six oscillate.
   let dt=max(t-cue.flower,0),bend=win(t,56.81,57.08,57.09,57.35)
   let x=35*bend+(dt>.5?31*sin(13*(dt-.5))*exp(-3*(dt-.5)):0),y=-195+18*bend+x*x*.001
   for(let i=0;i<5;i++){
      let q=i*21-39,h=53+16*cos(i*1.32)
      line('#288d76',3,q,-13,q*1.27,-h)
      flower(q*1.27,-h,13-i*.6,i%2?'white':'#ff8572',.12*sin(i+2*t))
   }
   path('M8 -10 Q-13 -108 '+x+' '+y,null,'#288360',5.6)
   leaf(-22+x*.23,-102,27,.61,'#51b674');leaf(20+x*.33,-134,27,-.61,'#49aa7a')
   bush(6,-9,.86,'#5caf69',t,false)
   flower(x,y,27,'#ef5f83',-.73+.33*bend+.04*sin(t*4),t>=cue.flower)
 }
 function bloomFlight(t,cx){
   if(t<cue.petal||t>62.5)return
   let dt=t-cue.petal,o=rider(1,cue.petal),{tipX,tipY,a}=paperPose(o)
   let x=(o.x-cx)*100+tipX+201*dt-84*dt*dt+22*sin(dt*5),y=tipY-96*dt+112*dt*dt
   save(x,y,1,a+dt*6.6)
   oval(-2,-10,7,14,'#ef5f83','#bc395d',1.5,.46)
   pop()
 }
 function canopy(t){
   let h=-100*branchHeight(t)-132*S(73.6,74.7,t),ty=h+320
   // Articulated tip. The portion nearest the beak is also the lowest point of the branch.
   save(0,-320)
   path('M241 301 Q273 96 236 -7 Q195 -84 212 -317 L251 -317 Q223 -110 286 -139 L365 -235 L378 -225 Q300 -89 264 -78 Q311 131 293 301Z','#85524a')
   path('M272 296 Q283 148 268 53 L279 76 Q294 168 295 296Z','#663e42')
   for(let i=0;i<19;i++){
     let a=i*2.4;dot(223+154*cos(a),-182+66*sin(a),74+13*sin(a*2),i%3==2?'#5bad6a':i%3==1?'#2c996d':'#89c762')
   }
   let c='M271 -43 Q208 '+(15+ty*.28)+' 0 '+(ty-5)
   path(c,null,'#603a3c',17);path(c,null,'#995e44',11)
   for(let i=1;i<11;i++){
     let a=i/11,b=1-a,x=b*b*271+2*b*a*208,y=-43*b*b+2*b*a*(15+ty*.28)+a*a*(ty-5)
     let z=i%2?1:-1
     line('#85524a',4,x,y,x-16,y+z*23)
     leaf(x-25,y+z*30,30,.65*-z+.061*sin(2*t+i),['#3c9b65','#98be45','#efa746','#167e64'][i%4],1)
     if(i%3==2)leaf(x-2,y+z*26,19,1*z,'#76b85a',1)
   }
   leaf(4,ty-33,23,.9,'#e7a635',1)
   pop()
 }
 function falling(t,cx,level){
   if(t<72.85||t>78)return
   let r=rng(571)
   for(let i=0;i<28;i++){
     let dt=t-72.85-r()*.5,dx=230*r(),dy=127*r(),ph=6*r()
     if(dt<=0||i%3!==level)continue
     let k=level==0?.56:level==1?1:1+S(0,1.9,dt)*3.1
     let y=-289-dy+dt*(102+25*level)+21*sin(ph+dt*4)
     let x=(loc.branch-cx)*100+dx+(49+43*level)*dt+45*sin(dt*2+ph)
     if(level==2)x-=dt*dt*99
     leaf(x,y,13*k,ph+2.33*dt,leafColors[i%6],1)
   }
 }
 function hillLayer(cx,w,offset,parallax,h,amplitude,col){
   const dx=(cx-75)*100*parallax+offset,pts=[]
   for(let i=Math.floor((dx-w)/45);i<=Math.ceil((dx+w)/45);i++){
     let y=h-amplitude*(.44+.25*sin(i*.44)+.18*cos(i*.915)+.11*sin(3*i)+.08*cos(i*.3))
     pts.push(i*45-dx,y)
   }
   pts.push(w+60,0,-w-60,0)
   save(0,10);poly(pts,'#386f7136');pop();poly(pts,col)
   for(let i=2;i<pts.length-6;i+=2){
     if(pts[i-1]<=pts[i+1]||pts[i+3]<=pts[i+1])continue
     let x=pts[i],y=pts[i+1]
     poly([x,y,x-45,pts[i-1],x-63,y+60,x-26,y+30,x-7,y+53],'#ffefca55')
   }
 }
 function hamlet(x,h,s,t){
   save(x,h,s)
   for(let i=0;i<12;i++){
     let x=i*26,y=-18-13*cos(i*2)-18*gauss(i-5,4)
     if(i==6)y-=21
     rect(x,y,34,-y,i%2?'#fff4d4':'#e9d6b1')
     rect(x+27,y+1,9,-y,'#b18e72')
     for(let j=0;j<2;j++)rect(x+4+j*13,y+6,6,8,'#7b6765')
     poly([x-6,y,x+16,y-(i==6?37:17),x+39,y],i%2?'#b35942':'#dd804d')
   }
   for(let i=0;i<8;i++){
     let x=15+i*44
     oval(x,-20+5*sin(i),7,23+4*cos(i),'#357a72')
   }
   rect(-35,-8,411,11,'#438e76',5)
   pop()
 }
 function sail(x,y,s,t){
   save(x,y,s,.03*sin(t*2+x*.015))
   path('M-43 -7 L35 -7 L25 1 H-25Z','#5c5045')
   line('#766251',2,3,-8,3,-89)
   poly([0,-88,-34,-16,0,-11],'#fff8dd')
   path('M8 -69 Q27 -47 34 -14 L7 -14Z','#ffcb80')
   poly([3,-89,-16,-84,3,-79],'#e76440')
   oval(0,5,44,2,'#ffedca91')
   pop()
 }
function horizon(t,cx,w,dep){
   let offset=(cx-75)*100
   hillLayer(cx,w,170,.075,-174,143,'#b2d7ce')
   hillLayer(cx,w,1838,.17,-149,119,'#79b7ad')
   hillLayer(cx,w,-18,.25,-132,66,'#528f90')
   hamlet(278-offset*.3,-129,.6,t);hamlet(1296-offset*.3,-129,.8,t)
   for(let i=-5;i<27;i++){
     let x=i*96-offset*.3
     if(abs(x)<w+80)oval(x,-139,72,14+8*cos(i*2),'#609d83')
   }
   // Three cutouts delineate the river and the warm bank on the camera side.
   rect(-w,-131,w*2,151,gradient(0,-131,0,-21,'#8bcfcb','#68bcbf','#3c9a9f'))
   let r=rng(992)
   for(let i=0;i<380;i++){
     let x=r()*4100-785-offset*.48,y=-129+88*r(),q=r()
     if(abs(x)>w+30)continue
     rect(x+5*sin(2*t+i),y,4+r()*29,1+q*1.7,i%3?'#fffbdbac':'#357c8c69',2)
   }
   for(let i=0;i<3;i++)sail(342+903*i-offset*.422,-91+13*sin(i*2)+1.2*cos(t*2),.54+.24*sin(i),t)
   let points=[]
   for(let x=-w-14;x<w+27;x+=12)points.push(x,-49+10*sin((x+offset*.75)*.016)+6*sin((x+offset*.75)*.039))
   points.push(w+65,200,-w-65,200)
   poly(points,'#b6c77a')
   save(0,12);poly(points,'#629e6d');pop()
 }
 function reeds(x,y,s,t,fg){
   save(x,y,s)
   let r=rng((s*3681)|0),gustStrength=gust(t)
   for(let i=0;i<10;i++){
     let d=i*10-50,h=26+i*3.8+24*r(),bend=12*sin(t*3.5+i*.5)+d*.49-gustStrength*h*.89
     let col=fg?['#154d55','#236264','#307d6c'][i%3]:['#276f60','#438f6b','#68a566'][i%3]
     let top=d+bend,m=-h*(1-.24*gustStrength)
     path('M'+d+' 0 Q'+(d-5)+' '+(.65*m)+' '+top+' '+m+' Q'+(d+4)+' '+(.5*m)+' '+(d+9)+' 0Z',col)
     if(i%3==0){
       let a=atan2(1.5*bend,-m)
       oval(top,m,3.8,16,fg?'#f4ae4a':'#f1bf65',null,0,a)
       line('#fbdf9a',1.2,top,m,top+22*sin(a),m-22*cos(a))
     }
   }
   pop()
 }
 function gale(t,cx,w,fg){
   if(t<80||t>88)return
   let u=t-80,g=gust(t),r=rng(704)
   save();p.globalAlpha*=g
   for(let i=0;i<42;i++){
     let x=(r()*2390-177*u)-980,y=-50-r()*416+45*sin(t*1.6+i)
     if(i%2!=fg||abs(x)>w+66)continue
     leaf(x,y,fg?10:6.7,2*sin(i*8+u),leafColors[i%6],1)
   }
   if(!fg){
     for(let i=0;i<6;i++){
       let x=(242*i-u*293+2100)%1390-695
       save(x,-270+117*sin(i*2.1)+32*cos(u+i),.8,sin(t+i)*.14)
       path('M-113 -10 q86 -16 108 -2 q22 14 11 24 q-18 10 -18 -6 q1 -29 96 -16',null,'#fffbd68f',2)
       pop()
     }
   }
   pop()
 }
 function faceLeaf(t,cx){
   if(t<81.6||t>86.5)return
   let o=rider(2,t),{hx,hy,a}=paperPose(o)
   let land=S(81.6,83.63,t),swat=S(84.14,84.55,t),loft=S(84.51,86.44,t)
   let x=(o.x-cx)*100+hx+17+514*(1-land)+42*swat+96*sin(loft*4)-617*loft
   let y=hy-10+(1-land)*(96*sin(t*5)+41)-44*swat-63*sin(loft*5)+220*loft
   save(x,y,.78+.22*land+3.87*loft,.31+1.7*sin(t*4)*(1-land)+swat*1.6-loft*6)
   path('M-57 6 Q-26 -2 -4 -5',null,'#77422b',3)
   path('M-44 3 Q-15 -54 52 -11 Q18 42 -44 3Z','#dd6031','#91492f',1.2)
   path('M-44 3 Q-15 -54 52 -11 Q-5 -11 -44 3Z','#ffac2c')
   path('M-44 3 Q-9 -8 42 -10 M-27 -2 L-14 -17 M-7 -6 L6 -22 M12 -8 L25 -18 M-27 -1 L-8 13 M-5 -5 L13 10 M13 -7 L27 4',null,'#fff1a0',1.56)
   pop()
 }
 function roadside(t,cx,w,dep){
   let X=x=>(x-cx)*100
   // The flat trees give way to several overlapping banks upon the branch release.
   let trees=[[27.95,1.02,0],[33.42,.73,1],[34.27,.55,1],[38.84,1.09,2],[43.39,.68,0],[44.56,.57,1],[51.5,.82,4],[52.25,.7,3],[57.33,1.2,0],[63.2,1,2],[67.15,.83,0],[68.15,.61,1],[80.33,1.2,5],[81.5,.72,4],[86.95,.92,0],[94.8,.79,3],[95.83,1.16,1],[101,1.07,4],[116.7,1.19,1],[117.73,.9,3],[124.75,1,5],[129,.8,1]]
   for(let [x,s,j] of trees){
     let a=X(x)
     if(abs(a)>w+160)continue
     let grow=x==27.95?S(43.2,46.92,t):1
     if(grow>0)tree(a,-16-dep*29,s*grow,j,t,x>77)
   }
   for(let x of [36.16,60.07,88.34,123.2])if(abs(X(x))<w+70)sign(X(x),-19)
   let k=rng(6481)
   for(let i=0;i<145;i++){
     let x=24+i*.76+.61*k(),a=X(x),s=.34+.59*k(),c=k(),q=k()
     if(abs(a)>w+118)continue
     if(x>82&&c>.45){reeds(a,-15,s*1.63,t,false);continue}
     if(c<.54)bush(a,-7-dep*18,s,i%3?'#83bd56':'#50ad80',t,x>77)
     if(q>.59&&abs(x-loc.flower)>1.02){
       save(a,-9,.7+.54*c,.05*sin(x+t*2))
       line('#2f9077',2,0,0,0,-41)
       leaf(-8,-21,10,.51,'#418f65')
       flower(0,-43,10,i%3==0?'#ff6f51':'#fffdeb',.13*sin(t*2+i))
       pop()
     }else if(c<.68)line('#37946f',2,a-9,-20,a,-9,a+7,-21)
   }
   if(t>54&&t<59.8){save(X(loc.flower));firstBloom(t);pop()}
   if(t>65&&t<77){save(X(loc.branch));canopy(t);pop()}
 }
 function road(t,cx,w,dep){
   if(t<35.34)return
   let X=x=>(x-cx)*100
   if(t<51){
     // The line grows at wheel speed. Its curl is released just as the bill presses down.
     let start=X(x0(35.34)+.86),end=X(x0(t)+.86)+S(35.5,37.3,t)*88+S(39.71,42,t)*460
     let y=-win(t,36,38.61,38.84,39.26)*(41+7*sin(5*t))
     let d='M'+start+' 0 H'+max(start,end-73)+' Q'+max(start,end-23)+' 0 '+end+' '+y
     path(d,null,'#16191b',2.85)
   }
   if(t<41)return
   let left=max(-w-20,X(21.8)),grow=S(41.2,48.6,t),band=grow*(10+10*S(50,65,t)+36*S(65.7,69.1,t)+3*dep),depth=band*.87
   let pts=[]
   if(left>w+5)return
   for(let x=left;x<w+14;x+=6){
     let h=-100*elevation(x/100+cx)
     pts.push(x,h)
   }
   let shape=(up,down,col)=>{
     let a=[],b=[]
     for(let i=0;i<pts.length;i+=2){
       let s=S(21.8,24.5,pts[i]*.01+cx)
       a.push(pts[i],pts[i+1]+up*s)
       b.unshift(pts[i],pts[i+1]+down*s)
     }
     poly(a.concat(b),col)
   }
   shape(-depth,band+9,'#c86d47');shape(-depth+2,band+3,'#ffc373');shape(-depth+3,band*.79,'#ffdf97')
   if(dep>0){
     save();p.globalAlpha*=dep
     let r=rng(950)
     for(let i=0;i<166;i++){
       let x=X(70+i*.409),y=r()*79-35
       if(abs(x)>w)continue
       rect(x,y,10+13*sin(i*2)**2,2+i%3,i%2?'#da904678':'#fff3c47e',3)
     }
     pop()
   }
 }
function front(t,cx,w,dep){
   // Closer strips cross the frame faster, leaving gaps around the important contacts.
   let off=(cx-77)*155,r=rng(94)
   for(let i=0;i<81;i++){
     let x=119*i-off+33*r(),k=.8+.86*r()
     if(abs(x)>w+145)continue
     if(i%3==1)reeds(x,182,k,t,true)
     if(i%3!=2)bush(x,174,2.4*k,i%2?'#216766':'#305e62',t,true)
     if(i%3==0){
       for(let j=0;j<4;j++)leaf(x-49+j*32,127+13*sin(j),42,1.3*j+t*.03,'#64a367',1)
     }
   }
   for(let z of [1348,2797,7850]){
     let x=z-(cx-77)*194
     if(abs(x)>w+240)continue
     save(x,123,1,-.034)
     path('M-33 16 Q-10 -246 -22 -398 L-111 -529 L-31 -460 L-37 -761 H55 L29 -311 L96 -384 L30 -238 L61 36Z','#234e54')
     for(let i=0;i<6;i++){dot(-54+49*i,-608+105*sin(i),96,'#245956')}
     pop()
   }
 }
 // The nearer wing unfolds back toward the first rider's outstretched wing.
 // Its tip follows the first rider's hand for the short interval of contact.
 function brush(t,cx){
   let u=win(t,71.08,71.43,71.615,72.02)
   if(!u)return
   let o=rider(2,t),x=(o.x-cx)*100,y=o.z*48
   let q=paperPose(o)
   save(x+q.tx-12,y+q.ty+2,u)
   let tx=(x1(t)-o.x)*100+72-(q.tx-12),ty=-178-y-q.ty-2
   let tip=mix(-63,tx,win(t,71.24,71.43,71.615,71.92))
   let v=mix(3,ty,u)
   p.rotate(atan2(-v,-tip));p.scale(Math.hypot(tip,v)/70,1)
   path('M8 -10 Q-14 -38 -70 0 L-53 9 L-57 17 L-35 14 L-27 22 Q-10 22 8 10Z','#285475','#2c464d',2.7)
   path('M10 -10 Q-17 -31 -59 -3 L-43 2 L-47 10 L-27 8 L-20 17 Q-2 14 10 5Z','#83b6a1','#274653',2.2)
   path('M16 -9 Q-6 -29 -44 -8 L-32 -5 L-34 3 L-21 0 L-18 9 Q4 8 15 4Z','#fff2cb','#274653',2.1)
   pop()
 }
 return function(t){
   let {cx,w,h}=lens(t),scale=1920/w,w2=w*50,dep=S(72.91,76.85,t)
   rect(0,0,1920,1080,white)
   save(960,540+scale*h,scale*.01)
   if(t>41){
     let sky=S(43.33,51.8,t),X=x=>(x-cx)*100
     save();p.globalAlpha*=sky
     rect(-w2,-730,2*w2,1120,'#b9e8ee')
     if(dep){
       save();p.globalAlpha*=dep
       rect(-w2,-660,2*w2,690,gradient(0,-448,0,-141,'#65bed6','#bae4df','#fff3c7'))
       pop()
     }
     dot(w2*.68-14*sin(t*.31),-h*100-w2*.348,41,'#ffdd75')
     let x=(cx-42)*100
     for(let i=-3;i<9;i++){
       let a=i*431-x*.283+5*(t-44)
       if(abs(a)>w2+154)continue
       cloud(a,-303+43*sin(i*3.8)-59*dep,.68+.29*cos(i*1.37),t,dep)
     }
     pop()
     // Rounded silhouettes flatten the horizon until the first leaf falls.
     save();p.globalAlpha*=S(46.81,51.21,t)
     for(let i=-2;i<15;i++){
       let a=i*266-(cx-28)*54
       if(abs(a)>w2+300)continue
       oval(a,29,231,128+34*sin(4*i),i%2?'#92cf98':'#a5d88b')
     }
     pop()
     let left=X(23.1)-67*sky
     if(left<w2){
       save(left,0)
       let span=w2-left+32
       path('M-27 0 Q17 -27 103 -37 L'+span+' -37 V415 H188 Q206 221 31 115 Q-42 70 -27 0Z','#b9d878')
       path('M-27 0 Q31 -17 141 -15 L'+span+' -15 V157 H119 Q-53 106 -27 0Z','#cfe68c')
       pop()
     }
     if(dep){
       save();p.globalAlpha*=dep
       horizon(t,cx,w2,dep)
       pop()
     }
     roadside(t,cx,w2,dep)
     falling(t,cx,0)
     gale(t,cx,w2,0)
   }
   road(t,cx,w2,dep)
   for(let o of actors(t)){
     let x=(o.x-cx)*100
     if(abs(x)>w2+230)continue
     let el=o.g===1?elevation:()=>0,left=el(o.x-.86),right=el(o.x+.86)
     let y=-50*(left+right)+o.z*48,angle=atan2(left-right,1.72)
     if(o.g===2)oval(x,y+1,138,7,'#593d4248')
     save(x,y,1,angle)
     puppet(o)
     pop()
   }
   if(t>41){
     bloomFlight(t,cx)
     brush(t,cx)
     falling(t,cx,1)
     if(dep){save();p.globalAlpha*=dep;front(t,cx,w2,dep);pop()}
     gale(t,cx,w2,1)
     faceLeaf(t,cx)
     falling(t,cx,2)
   }
   pop()
   if(dep){save();p.globalAlpha*=dep;rect(0,0,W,H,paperTooth());pop()}
 }
})()
