// Metres, seconds, right handed. +X downstream, +Z toward the river path camera.
const TAU=Math.PI*2, {sin,cos,abs,min,max,pow,sqrt,atan2,exp}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v)), mix=(a,b,u)=>a+(b-a)*u
function S(a,b,t){let v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
const win=(t,a,b,c,d)=>S(a,b,t)*(1-S(c,d,t)),gauss=(t,w)=>exp(-((t/w)**2))
function key(t,...k){let v=k[1];for(let i=2;i<k.length;i+=2)v=mix(v,k[i+1],S(k[i-2],k[i],t));return v}
function rng(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
// Integrals of velocity ramps. All rotations can be sampled in either direction.
function R(t,a,b){return t<=a?0:t>=b?t-(a+b)*.5:(t-a)**2/((b-a)*2)}
const x0=t=>1.85*R(t,31.75,33.3)-1.85*R(t,43,46)+2.49*R(t,46.45,48.45)-1.26*R(t,49.7,51.6)
const x1=t=>x0(46)+3.04+2.6*R(t,46.45,48.45)-2*R(t,54.9,56.45)+2.15*R(t,57.25,58.85)-2.63*R(t,65.9,68.4)+.99*R(t,72.75,74)
const x2=t=>x1(70.86)+2.25*(t-70.86)+.55*R(t,74,75.5)-2.8*R(t,91.35,94)+1.86*R(t,98.12,99.45)-1.05*R(t,101.25,102.52)
const x3=t=>x2(94)+2.42*(t-97.62)-2.15*R(t,107.15,109.12)+2.18*R(t,110.3,112.35)-1.54*R(t,126.48,128.7)
const x4=t=>x3(123.75)+1.98+2.45*(t-123.75)-1.59*R(122-t,0,2)-1.25*R(t,143.6,147)-.81*R(t,152.6,154.8)
const x5=t=>x4(150)-2.945+1.2*(t-150)-1.88*R(148-t,0,2)+2.6*R(t,152,154)-.9*R(t,155.8,158)-1.46*R(t,179.8,184.7)+.95*R(t,186.35,189)
const travel=[x0,x1,x2,x3,x4,x5],RADIUS=.51,AX=.86
const cue={line:39.25,push:46.45,flower:56.85,petal:60.14,branch:68.55,release:72.9,leaf:84.5,plate:94,lock:96.58,call:98.14,windmill:109.65,stone:123.66,splash:135.65,drip:141.22,pick:148.25,hang:151.17,deck:164.3}
const loc={flower:x1(cue.flower)+1.43,branch:x1(70.4)+1.49,bump:x1(63),plate:x2(94)+AX,bridge:x2(94)+1.72,gate:x3(cue.windmill)+1.63,stone:x4(cue.stone)+AX,splash:x4(cue.splash)+AX,drip:x4(cue.drip)+1.54,deck:x5(cue.deck)+AX}
const wording='使用 SVG 绘制一个鹈鹕骑自行车的 2D 动画，以 HTML 的形式交付。'
const stamps=(()=>{let t=7,rand=rng(104),a=Array.from(wording,(c,i)=>{t+=.1+rand()*.14+('G画，L'.includes(c)?.33:0)+(i>wording.length-5?.13:0);return t});return a.map(x=>7+8.78*(x-7)/(t-7))})()
function rider(g,t){
 let x=travel[g](t),z=[0,0,.87*win(t,67,69,73,78),.93*win(t,92,96,100,105)-.48*win(t,117,120,124,126),.615*win(t,117,120,126,130)-.46*win(t,143,147,153,157),.62*win(t,143,147,155,160)][g]
 let join=S([175,175.2,176.2,174,172.52,172][g],[182,181.1,181,179.7,178.9,181][g],t)
 if(t>=170){
   // Two curved ranks. Latecomers follow the upper towpath.
   let dx=[-10.35,-8.36,-5.9,-4.14,-1.75,0][g],lane=[-3.19,2.65,-3.45,2.94,-3.12,2.55][g]
   let rel=dx+(g==0?-2.15*(1-S(182.9,187.8,t)):0)+.12*sin(.86*t+g)*S(179,184,t)+.12*sin(t*.73+g*2)*S(184,190,t)
   if(g<5){
     let far=[-8.23,.12,-12.77,-1.61,-8.6][g]
     let speed=[-2.29,-1.46,2.11,-1.89,-4.99][g],endAt=[182.6,181,181.32,180,179.4][g]
     x=x5(t)+rel+speed*R(endAt-t,0,2.45)
     z=mix(far,lane,join)
   }else {z=join*lane;x+=rel}
   z+=.19*sin(t*.63+g*1.23)*S(179,183,t)
 }
 let d=x
 if(t>170&&mergeDistance[g]){let j=clamp((t-170)*60,0,1799.99),k=Math.floor(j);d+=mix(mergeDistance[g][k],mergeDistance[g][k+1],j-k)}
 let bounce=0
 if(g===1&&t<48)bounce=.52*gauss(t-42.96,.29)+.75*gauss(t-44.37,.34)
 let pedal=d/(RADIUS*1.74)+g*1.91+bounce+.28*sin(8*t)*win(t,50,50.4,51.7,52.2)*(g==0)
 return {g,t,x,z,d,spin:d/RADIUS,pedal,bounce}
}
// Integrate the extra distance travelled across the two converging lanes.
const mergeDistance=[]
for(let g=0;g<6;g++){
 let extra=[0],prev=rider(g,170)
 for(let i=1;i<=1800;i++){
   let next=rider(g,170+i/60),dx=next.x-prev.x
   extra.push(extra[i-1]+Math.hypot(dx,next.z-prev.z)-dx);prev=next
 }
 mergeDistance[g]=extra
}
function lens(t){
 let a=x0(t),b=x1(t),c=x2(t),d=x3(t),e=x4(t),f=x5(t)
 let cx=a+.66
 cx=mix(cx,a+1.82,S(39.75,44,t))
 cx=mix(cx,b+.62,S(49.2,53.4,t))
 cx+=.35*win(t,65,68,68.4,70)
 cx=mix(cx,c+.5,S(70.54,75.85,t))
 cx+=2.37*win(t,89.15,93.85,96.5,99.95)
 cx=mix(cx,d+.59,S(97.8,103.3,t))
 cx+=.44*win(t,105.6,109,110.4,113.5)
 cx=mix(cx,e+.63,S(120.3,130.5,t))
 cx-=1.69*win(t,143,147.8,151.7,154.38)
 cx=mix(cx,f+.65,S(153.4,157.6,t))-5.28*S(172.6,181.7,t)-1.22*win(t,177,181.88,183,187.7)
 let w=key(t,24,8.6,38,7.93,43,10.35,49,9.86,54,7.74,57.2,6.98,62.5,8.35,67,10.65,71.5,10.15,76,8.55,81,9.42,84,7.58,88,10.4,94,13.8,98.5,12.32,103,9.9,107.55,8.18,110,8.92,114.8,7.73,120,10.69,124.5,9.52,128,10.09,132.7,7.06,137.6,8.5,143,8.12,146.8,10.46,149.8,8.66,153.8,10.33,158,8.5,163,8.03,168,8.79,172,10.62,177,15.7,182,19.74,187,17.85,191,17.75,200,22.6)
 let yaw=key(t,90,0,96,-.125,99,.035,106.7,.64,110,.38,116,.49,121,-.037,124,-.07,129,-.3,134,.28,140,.56,145,.18,149,.135,152,.13,158,-.59,161,-.32,166,.22,170,.71,174,.47,181,.12,190,.235,200,.18)
 let pitch=key(t,88,0,94,.143,99,.195,105,.12,109,.155,116,.086,121,.19,125.7,.224,130,.116,135,.15,141,.082,148,.178,153,.157,158,.12,162,.068,165,.157,169,.218,173,.187,179,.37,183,.456,190,.453,200,.27)
 let h=key(t,24,1.29,37,1.36,43,1.51,53,1.39,64,1.47,76,1.5,86,1.48,93,1.68,101,1.45,110,1.44,116,1.31,120,1.47,127,1.57,133,1.41,137.6,1.35,142,1.53,149,1.51,154,1.43,162,1.39,171,1.54,179,1.7,183,1.92,193,1.89,200,2.38)
 return {cx,w,h,yaw,pitch}
}
const intervals=[[22,54],[39,78],[66,107.9],[93.45,131.8],[114.6,158.1],[143.2,200]]
function actors(t){
 return intervals.flatMap(([a,b],g)=>t>=a&&t<b||t>=[171.11,171.11,170.03,171.11,171.11,172][g]?[rider(g,t)]:[]).sort((a,b)=>a.z-b.z)
}
function gust(t){return win(t,80.5,82.6,85.56,87.7)+win(t,159.48,161.6,164.9,167.8)}
function bridgeAngle(t){return 1.16*(1-S(94.03,96.58,t))+.015*gauss(t-96.73,.09)}
function gateAngle(t){return 1.5*win(t,109.68,111.17,113.36,115.65)}
function lampPoint(t){
 let a=rider(4,t),b=rider(5,t),q=S(148.39,151.17,t)
 return [mix(a.x-1.22,b.x+1.078,q),mix(1.32,1.445,q)+.73*win(t,148.32,149.61,149.7,151.18),mix(a.z+.642,b.z+.06,q)]
}
if(typeof module!=='undefined')module.exports={cue,loc,stamps,actors,lens,rider,travel,R,S,win,gauss,clamp,rng,mix,key,gust,TAU}


