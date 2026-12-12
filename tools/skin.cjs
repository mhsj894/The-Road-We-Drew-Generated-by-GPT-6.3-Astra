// Original procedural skin atlas for the articulated pelican.
// All dimensions below are in the local section coordinates of profile.js.
// Run with Node.js. There are no image, font, or native package dependencies.
const fs=require('node:fs'),path=require('node:path')
const {station}=require('../src/profile.js')
const W=1536,H=224,{sin,cos,exp,abs,sqrt,min,max,atan2,floor,PI}=Math
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,curve=x=>x*x*(3-2*x)
const s=(a,b,x)=>curve(sat((x-a)/(b-a))),g=(x,w)=>exp(-x*x/(w*w))
const ring=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h))
const pigment=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const shade=(a,l)=>[a[0]+l,a[1]+l,a[2]+l]
const texture=Buffer.alloc(W*H*6)
let seed=0xe6d1530
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const grain=Float32Array.from({length:512*512},()=>2*random()-1)
function n(x,y){
  let i=floor(x),j=floor(y),u=curve(x-i),v=curve(y-j),h=i&511,k=(i+1)&511,a=(j&511)*512,b=((j+1)&511)*512
  return mix(mix(grain[a+h],grain[a+k],u),mix(grain[b+h],grain[b+k],u),v)
}
function noise(x,y,d){
  x/=d;y/=d
  return n(x,y)*.51+n(x*2.27+41,y*2.27)*.27+n(x*4.45,y*4.45-21)*.15+n(x*8.4,y*8.4)*.07
}
function colours(x,y){
  return [n(x/2.1,y/2.1),n(x/6.7,y/6.4),noise(x,y,38),noise(x+51,y,118)]
}
// The edge of the face mask is broken up by short, backwards-swept feather barbs.
function face(x,y,detail){
  let [micro,scale,cloud,mottle]=detail
  let dx=x-769,dy=y-421,rad=sqrt(dx*dx+dy*dy),a=atan2(dy,dx)
  let Y=y+.00106*(x-712)**2+5*cloud
  let fibre=n(x*.065,Y*.63)*.65+n(x*.028,Y*.32)*.55
  let ivory=[239,232,223],down=[169,157,150]
  let colour=pigment(ivory,down,.47*s(335,654,y)+.22*s(535,347,x))
  let root=abs(dy+12-.135*dx)-(.00094*dx*dx)
  let corner=mix(562,737,s(35,163,root))
  let edge=x-corner+23*fibre+24*mottle+9*cloud
  let upper=y-(336+.00118*(x-697)**2+16*fibre+7*cloud)
  let lower=(581-.0012*(x-706)**2)-y+49*s(813,994,x)-11*fibre
  let skin=s(-25,19,min(edge,upper,lower))
  colour=shade(colour,14*fibre+6*mottle+3*scale+4*micro)
  let flesh=pigment([185,105,100],[225,162,147],s(275,626,y)*.51+.31+.29*mottle)
  flesh=pigment(flesh,[154,77,77],.39*g(rad-79,34)+.29*g(y-350,23))
  // The orbital folds wrap around a separate eyeball and continue toward the bill.
  let radius=rad+.032*dx+1.7*scale+3*cloud+1.96*sin(4*a)+1.36*cos(7*a)
  let grain=n(x*.411,y*.409)
  let pores=14*micro+12*scale+15*cloud+9*n(x*.833,y*.79)
    -(s(.16,.66,grain)*52-6)*s(47,107,rad)
    -11*g(dy-(.00043*dx*dx-61)+2*scale,4.4)
  let pleats=(9*sin(radius*.63)+6*sin(radius*1.446)+9*cos(a*39))*g(rad-64,22)
  let rills=14*n(dx*.039,(dy+.11*dx)*.34)*s(59,126,rad)
  let umbra=-36*g(radius-48,4.4)+16*g(radius-55,4.1)-13*g(radius-62,3.4)
  flesh=shade(flesh,pores+pleats+rills+umbra-21*ring(dx,dy+48,93,17))
  flesh=pigment(flesh,[222,188,157],.71*g(rad-44,6))
  colour=pigment(colour,flesh,skin)
  return colour
}
// Directional streaks trace the growth of keratin along the culmen. The nares
// are short dark slits under a raised lip, not painted circles.
function upper(x,y,f,h){
  let d=colours(x,y),[fine,scale,cloud,mottle]=d
  let v=f+.019*cloud+.014*scale+.032*sin(.012*x)
  let y0=507+.226*(x-1119),warp=(y-y0)+.0024*max(0,1120-x)**2
  let stripes=10*n(x/58,warp*.25)+7*n(x/31,warp*.79)+5*n(x/75,warp*.099)
  let bridge=face(x,y,d)
  let shell=pigment([181,112,107],[234,179,138],s(840,2080,x))
  shell=pigment(shell,[187,166,167],.86*g(v-.41,.214)+.33*mottle)
  shell=pigment(shell,[245,209,152],.66*g(f-.096,.135)+.5*s(2002,2190,x))
  shell=pigment(shell,[148,49,38],.86*g(v-.83,.054))
  let ridge=-24*g(v-.57,.047)+18*g(v-.64,.052)-17*g(v-.205,.04)
  let notch=ring(x-1044,y-482-.157*(x-1044),41,5.4),rim=ring(x-1046,y-476-.157*(x-1046),43,3.6)
  shell=shade(shell,ridge+stripes+7*fine+6*cloud+9*mottle-148*notch+67*rim+21*g(v-.31,.031)+27*g(v-.72,.043)+19*n(x*.087,warp*.11))
  shell=pigment(shell,[111,56,46],.84*s(.87,.985,v))
  shell=pigment(shell,[118,72,49],.58*s(2164,2232,x)*s(.22,.86,v))
  let boundary=x-935+(y-464)*.49+17*cloud+24*mottle
  return pigment(bridge,shell,s(-94,93,boundary))
}
// Upper lip, ramus and elastic gular skin. The fine channels run in fans
// from the base of the lower mandible, intersected by much finer broken vessels.
function jaw(x,y,f,h){
  let [fine,scale,cloud,mottle]=colours(x,y)
  let lipWidth=min(59,h*.49)+18*g(x-1160,262)-19*g(x-585,138)
  let v=(f*h+4*cloud+1.77*scale)/max(1.6,lipWidth)
  let tuck=s(630,953,x)*s(2094,1720,x)
  let bone=pigment([211,151,131],[157,161,176],tuck*(.8+.31*mottle))
  bone=pigment(bone,[231,188,139],.48*s(1615,2099,x)+.33*g(v-.62,.23))
  let grooves=14*n(x/66,12*v)+9*n(x/21,v*27)+10*cos(v*12+cloud)+17*n(x/16+32,y/8-17)
  bone=shade(bone,grooves-25*g(v-.94,.073)-36*g(v-.05,.097)+13*g(v-.25,.09)+8*fine+9*cloud)
  let dx=x-392,dy=y-674
  let angle=atan2(dy,dx),q=.038*mottle+.01*cloud+.004*scale
  let fan=(angle+q)*sqrt(dx)*.2
  let sag=(y-603+.121*(x-1000)+12*cloud+5*scale)*.072
  let stretch=s(651,1456,x)
  let pleat=mix(n(dx*.009,fan*18)+.5*n(dx*.014,fan*39),n(x*.01,sag)+.46*n(x*.019,2.4*sag),stretch)
  let waves=sin(38*fan+1.1*cloud)
  let stria=(y-.00010*(x-1232)**2)*.249+cloud*.75+scale*.22
  let furrows=n(x*.018,stria)*.74+n(x*.013,stria*.51)*.62
  let fold=19*pleat-19*g(pleat+.55,.12)+11*waves*(1-stretch)
    +(12*furrows-39*g(furrows-.28,.172)+21*g(furrows+.12,.145))*(.52+stretch*.6)
  let colour=pigment([205,121,70],[235,162,95],s(860,1911,x)*.83+.32*mottle)
  colour=pigment(colour,[156,69,46],.46*s(.52,1,f)+.3*g(v-1,.43))
  colour=pigment(colour,[240,191,132],.6*s(1960,2217,x))
  let vesselX=x-(y-672)*.344+24*mottle+11*cloud+3*scale
  let veins=0
  for(let [base,tilt,l] of [[660,.66,798],[792,.11,934],[1047,-.43,877],[1360,-.69,820],[882,.28,887],[1959,-1.13,756],[990,-1.36,811],[1227,.61,871],[824,-.74,853],[1137,-1.03,839],[1324,.53,762],[1420,.93,811],[660,-1.64,794],[778,-.49,966],[927,.72,877]]){
    let u=vesselX-base-tilt*(y-709)
    let trunk=g(u,1.41)+.32*g(u,3.8)
    let branches=g(u-.603*(y-l+47),1.11)*s(l-47,l-22,y)+g(u+.53*(y-l+85),1.37)*s(l-88,l-72,y)
    let off=u+.87*(y-l+147)-4*n(y*.11,x*.04)
    let twig=g(off,1.39)*s(l-154,l-127,y)*s(l-3,l-63,y)
    veins+=s(l,l-49,y)*(trunk+.77*branches+.81*twig)*(.91+.31*sin(base))
  }
  colour=shade(colour,fold+12*cloud+8*scale+7*fine+13*mottle-38*g(v-1,.102)-19*veins)
  colour[1]-=13*veins;colour[2]-=5*veins
  let masked=pigment(bone,colour,s(.77,1.03,v))
  return pigment(masked,[94,51,45],.78*s(.143,.002,v))
}
for(let k=0;k<2;k++)for(let i=0;i<W;i++){
  let [x,top,bottom]=station(k,(i+.5)/W),h=max(.1,bottom-top)
  for(let j=0;j<H;j++){
    let f=sat(((j+.5)/H-.011)/.978),y=top+f*h
    let col=(k?jaw:upper)(x,y,f,h)
    let off=((k*H+j)*W+i)*3
    for(let c=0;c<3;c++)texture[off+c]=max(0,min(255,Math.round(col[c])))
  }
}
const target=path.resolve(__dirname,'../src/pigment.js')
fs.mkdirSync(path.dirname(target),{recursive:true})
fs.writeFileSync(target,'// Original procedural albedo. Two RGB8 surfaces, 1536 by 224 texels each.\nconst pelicanRGB="'+texture.toString('base64')+'"\n')
console.log(target,texture.length,'bytes')
