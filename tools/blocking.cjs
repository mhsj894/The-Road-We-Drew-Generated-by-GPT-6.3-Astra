let m=require('../src/time')
function inspect(t,g){
 let {cx,w,h,yaw:a,pitch:b}=m.lens(t)
 let r=m.rider(g,t),z=r.z,x=r.x-cx
 let u=x*Math.cos(a)-z*Math.sin(a),v=(x*Math.sin(a)+z*Math.cos(a)),l=w*.5/(Math.tan(29*Math.PI/360)*16/9)
 let depth=(l-Math.cos(b)*v-Math.sin(b)*(1.5-h))/l
 let s=.5+u/(w*depth),y=.5+((h-1.5)*Math.cos(b)+v*Math.sin(b))/(w*.5625*depth)
 return Math.round(s*1000)/10+','+Math.round(y*1000)/10
}
for(let t of [93.45,102,104,105,105.4,106,107,108,109,114.6,115,117,130,131.8,143.2,156,158.1,169,170,171,172,173,174,175,176,177,178,179,180,181,182,186,190]) console.log(t,[0,1,2,3,4,5].map(g=>g<2&&t<169?'':inspect(t,g)).join(' | '))
