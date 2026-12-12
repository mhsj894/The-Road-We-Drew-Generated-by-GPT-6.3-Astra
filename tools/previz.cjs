// Compact vector animatic of the camera and choreography. Reuses the production curves.
const {local}=require('./browser.cjs'),{createCanvas}=local('@napi-rs/canvas')
const {actors,lens,loc,stamps,S,win,rider}=require('../src/time.js')
const cp=require('node:child_process'),fs=require('node:fs')
const W=640,H=360, fps=10,C=createCanvas(W,H),q=C.getContext('2d'),sheet=createCanvas(1600,1350),u=sheet.getContext('2d')
const shots=[4,14,25,33,39.3,46.42,57.2,70.35,72.5,84.2,96.5,99.55,109.6,123.7,136,149,151.2,164.5,177,181.8,184.5,188,193,198.5]
function seg(c,w,...a){q.beginPath();q.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)q.lineTo(a[i],a[i+1]);q.lineWidth=w;q.strokeStyle=c;q.stroke()}
function oval(c,x,y,w,h,l=0){q.beginPath();q.ellipse(x,y,w,h,0,0,6.283);if(l){q.strokeStyle=c;q.lineWidth=l;q.stroke()}else{q.fillStyle=c;q.fill()}}
function frame(t){
 q.fillStyle=t<22?'#16233b':'#fffefa';q.fillRect(0,0,W,H);q.save()
 if(t<22){q.fillStyle='#fdfbf7';let pad=100-60*S(3,15,t);q.fillRect(pad,30,W-pad*2,304)
 q.fillStyle='#224144';q.font='14px Microsoft YaHei';q.fillText(t<18?'使用 SVG 绘制一个鹈鹕骑自行车的 2D 动画，以 HTML 的形式交付。'.slice(0,stamps.filter(v=>v<=t).length)+'|':t<20?'思考中…':'○',pad+23,181)
 }else{
 const {cx,w,h,yaw,pitch}=lens(t),sc=W/w,k=Math.sin(pitch)
 q.translate(W/2,H/2);q.scale(sc,-sc);q.translate(0,-h)
 const project=(x,z)=>[(x-cx)*Math.cos(yaw)-z*Math.sin(yaw),-k*((x-cx)*Math.sin(yaw)+z*Math.cos(yaw))]
 q.globalAlpha=S(41,54,t)*(1-S(193,198,t));q.fillStyle=t<132?'#bbded8':t<153?'#f3b39b':'#6578a0';q.fillRect(-w,-w,w*2,w*2)
 for(let i=-6;i<=6;i++)oval('#659890',i*3-cx*.22%3,0,3,2+1.8*Math.sin(i+Math.floor(cx*.22/3)))
 q.fillStyle='#97b9bf';q.fillRect(-w,-w,w*2,w+.8)
 q.globalAlpha=1-S(193,198.8,t);if(t>=35)seg(t<45?'#22262a':'#d0976c',t<45?.03:.35+6*k,...project(t<43?rider(0,35).x:cx-w,0),...project(t<43?rider(0,t).x+1.3:cx+w,0))
 q.globalAlpha=1-S(191,197,t)
 for(let [n,x] of Object.entries(loc)){
 let [a,b]=project(x,0);if(Math.abs(a)>w||t>172)continue
 let v={flower:2.1,branch:1.85+1.3*win(t,68.55,70,72.9,73.4),gate:2+1.4*win(t,109.6,111.5,113,115),drip:2.38}[n]||.07
 if(n=='bridge'){let r=(1-S(94,96.6,t))*1.16;seg('#835543',.2,a,b,a+6.4*Math.cos(r),b+6.4*Math.sin(r))}
 else {seg('#53554e',.083,a,0,a,b+v);oval('#e0874e',a,b+v,.24,.21)}
 }
 for(let r of actors(t)){
 let {g,x,z,spin,pedal}=r,[a,b]=project(x,z);let col=['#24272f','#ee5936','#447f64','#476394','#a46235','#164966'][g],duck=g==2?win(t,69,70,72,73):0
 q.save();q.translate(a,b);q.scale(1+z*.028,1+z*.028)
 for(let j of [-1,1]){oval('#252e42',.86*j,.51,.51,.51,.052);seg('#252e42',.02,.86*j,.51,.86*j+.51*Math.cos(spin),.51-.51*Math.sin(spin));seg(col,.065,.86*j,.51,-.23,1.22,.63,1.18,.86*j,.51,0,.63,-.23,1.22);seg('#fba744',.1,0,1.53,j*.27*Math.cos(pedal),.63-j*.27*Math.sin(pedal))}
 let flip=(g==4&&win(t,146,148,152,153)>.46||g==5&&win(t,181,182,184,186)>.55)?-1:1
 let y=2.49-duck*.6-(g==0?1.36*win(t,38,39.1,39.4,40):0),X=.27*flip
 seg('#fff',.46,-.3,1.78,X,y)
 oval('#fff',-.17,1.72,.74,.5);oval(col,-.23,1.7,.54,.27)
 oval('#fff',X,y,.42,.38);oval('#222',X+.12*flip,y+.09,.072,.072)
 seg(g?'#ffb856':col,.18,X,y-.08,X+(1.28+.28*(g==0?win(t,45,46,47,48):0))*flip,y-.15)
 if(g==3&&t>123&&t<126)seg('#fff',.15,0,1.8,.93,1.14)
 if(g==4&&t<151.2||g==5&&t>=151.2)oval('#ffe788',g==4?-1:1,1.08,.18,.2)
 q.restore()
 }
 }
 q.restore()
 q.font='bold 14px Consolas';q.fillStyle='#203549';q.fillRect(5,5,67,21);q.fillStyle='#fff';q.fillText(t.toFixed(1)+' s',10,21)
}
async function main(){
 let v=cp.spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate',''+fps,'-i','-','-preset','veryfast','-crf','24','-pix_fmt','yuv420p','review/animatic.mp4'],{stdio:['pipe','inherit','inherit']})
 for(let i=0;i<200*fps;i++){frame(i/fps);if(!v.stdin.write(Buffer.from(C.data())))await require('events').once(v.stdin,'drain')}
 v.stdin.end()
 shots.forEach((t,i)=>{frame(t);u.drawImage(C,i%4*400,Math.floor(i/4)*225,400,225)})
 fs.writeFileSync('review/animatic.jpg',sheet.toBuffer('image/jpeg',86))
}
main()
