// Draw in a 1920 x 1080 frame. Paper puppets are made at 100 units per metre.
const out=document.querySelector('#film'),W=1920,H=1080,ink='#182738',paper='#fffcf3',white='#fffefa',flat='#26324a'
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
let main=out.getContext('2d',{alpha:false}),p=main
function save(x=0,y=0,s=1,r=0,sy=s){p.save();p.translate(x,y);if(r)p.rotate(r);p.scale(s,sy)}
const pop=()=>p.restore()
function style(fill,line,width=1){if(fill){p.fillStyle=fill;p.fill()}if(line){p.lineCap=p.lineJoin='round';p.strokeStyle=line;p.lineWidth=width;p.stroke()}}
function oval(x,y,w,h,f,c,b=1,a=0){p.beginPath();p.ellipse(x,y,w,h,a,0,TAU);style(f,c,b)}
function dot(x,y,r,f,c,b){oval(x,y,r,r,f,c,b)}
function rect(x,y,w,h,f,r=0,c,b=1){p.beginPath();if(r)p.roundRect(x,y,w,h,r);else p.rect(x,y,w,h);style(f,c,b)}
function path(d,f,c,b=1){
 let a=new Path2D(d)
 if(f){p.fillStyle=f;p.fill(a)}
 if(c){p.strokeStyle=c;p.lineCap=p.lineJoin='round';p.lineWidth=b;p.stroke(a)}
}
function poly(arr,f,c,b){p.beginPath();p.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2)p.lineTo(arr[i],arr[i+1]);if(f)p.closePath();style(f,c,b)}
const line=(c,b,...a)=>poly(a,null,c,b)
function gradient(x,y,a,b,...colors){let g=p.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
function glow(x,y,r,color,s=1){save(x,y,1,0,s);let g=p.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');dot(0,0,r,g);pop()}
function label(str,x,y,sz,col,align='left',font='Microsoft YaHei',weight=400){p.font=weight+' '+sz+'px "'+font+'",sans-serif';p.textAlign=align;p.textBaseline='middle';p.fillStyle=col;p.fillText(str,x,y)}
function enter(t){
 let m=win(t,17.05,17.17,17.25,17.46)
 rect(0,0,W,H,gradient(0,0,970,1080,'#0d1c2c','#12131e','#040910'))
 save(999,550,1,-.164,.84);p.transform(1,0,.17,1,0,0)
 for(let row=-2;row<=2;row++)for(let col=-3;col<=2;col++){
  if(row===0&&(col===-1||col===1))continue
  let big=!row&&!col,light=big?'#466175':'#273548',w=big?1016:307,depth=big?m:0
  save(col*349,row*378+depth*26)
  p.shadowColor='#02070f';p.shadowBlur=25;p.shadowOffsetY=20
  rect(-w/2,-140,w,322,gradient(0,-80,0,180,light,'#060c17','#2e4456'),42)
  p.shadowBlur=p.shadowOffsetY=0
  rect(-w/2+7,-158,w-14,293,gradient(-298,-130,300,137,big?'#668294':'#3a5165',light,'#182338'),40,'#7897a9',3)
  rect(-w/2+12,-151,w-24,275,gradient(-90,-170,60,132,big?'#435970':'#202b3d',light),33)
  if(big){p.shadowColor='#caf5ff';p.shadowBlur=19;label('Enter',-360,20,94,'#f3ffff','left','Segoe UI');line('#edffff',13,338,-45,338,20,198,20);line('#edffff',13,241,-23,196,20,241,61);p.shadowBlur=0}
  else label(['L','K','O','＋','{','}','|','?','↑',';','⌥','⌘','_'][(row*6+col+29)%13],0,16,69,'#aecadd','center','Segoe UI')
  pop()
 }
 pop();glow(220,10,1494,'#89e2ff21')
}
function emblem(x,y,sc,col){
 save(x,y,sc,.15)
 for(let i=0;i<6;i++){p.rotate(TAU/6);path('M0 0 Q-14 -20 0 -32 Q14 -20 0 0',null,col,3.2)}
 dot(0,0,3,col);pop()
}
function wheel0(t){
 let k=S(23.45,27.86,t)
 // irregular loop. open end turns into the valve when the wheel starts to roll
 if(!k)return
 p.beginPath();for(let i=0;i<=135*k;i++){let a=i/135*TAU-2.22,r=50.8+1.07*sin(3*a)+.64*sin(5*a+.2);p.lineTo(r*cos(a),r*sin(a))}style(null,'#141719',3.5)
}
function room(t){
 if(t>=16.74&&t<17.78){enter(t);return}
 let align=S(.45,16.5,t),push=S(17.9,27.99,t),k=mix(.625,.963,align),slide=S(19.86,21.36,t)
 let preview={x:325,y:228,w:1270,h:714.375}
 // Camera aligns to the display and then pushes into the paper itself.
 let target=1920/1270,sc=mix(k,target,push)
 let offX=mix(990-30*align,960,push),offY=mix(480+49*align,540-(preview.y+preview.h/2-540)*target,push)
 rect(0,0,W,H,gradient(0,0,1510,930,'#070d1c','#14283a','#081021'))
 glow(957,435,990,'#66a8cd48');glow(47,488,463,'#f4a86936')
 for(let i=0;i<11;i++)rect(1480+i*61,0,42,831,gradient(0,0,0,921,'#0c152262','#010b1473'))
 // A few reflected docking lights, the edge of a speaker, a ceramic cup.
 for(let i=0;i<7;i++)glow(40+i*32,554+26*sin(i*1.4),i%2?16:27,i%3?'#ffb2778e':'#ffe3bca0')
 rect(0,790,W,290,gradient(0,790,0,1080,'#121e2b','#243448','#0b101a'))
 glow(931,858,936,'#89daff6b',.24)
 save(offX,offY,sc,-.033*(1-align));p.transform(1,0,-.063*(1-align),1,0,0)
 rect(-132,490,264,151,gradient(-140,0,139,0,'#141e2a','#293445','#0b1724'))
 rect(-352,629,704,42,'#101722',19,'#496477',2)
 // Reflective surround and bevel.
 p.shadowBlur=76;p.shadowColor='#65beff2a'
 rect(-994,-574,1988,1162,'#070c13',42,gradient(-880,-525,647,410,'#566e80','#203144','#151f2a','#81909c'),5)
 p.shadowBlur=0
 dot(885,563,3.6,'#b2e4ee')
 save(-960,-540)
 let back=gradient(0,0,0,H,'#f7fafb','#edf3f7','#ecf1f6')
 rect(0,0,W,H,back,12);p.clip()
 rect(0,0,W,72,'#f8fafa');line('#d8dee4',1.5,0,72,W,72)
 ;['#ed8e7b','#f4c05e','#80b69e'].forEach((c,i)=>dot(41+i*29,36,8,c))
 rect(673,13,574,45,'#e8eef2',15);label('画布工作室',949,36,19,'#727f8d','center')
 for(let i=0;i<3;i++)dot(1842+i*12,36,3,'#788392')
 if(t<17.78){
   emblem(960,340,1.56,'#24394a')
   label('今天，想画点什么？',960,444,48,'#1e2b38','center','Microsoft YaHei',600)
   p.shadowBlur=43;p.shadowColor='#3854731c';p.shadowOffsetY=16
   rect(273,532,1374,211,'#ffffff',37,'#d6e0e7',2);p.shadowOffsetY=0;p.shadowBlur=0
   let n=stamps.filter(a=>a<=t).length,str=wording.slice(0,n)
   label(str,322,597,35,'#152635')
   let x=324+p.measureText(str).width
   if(t>7||sin(6.1*t)>.06)rect(x,574,3.2,45,'#225469')
   dot(338,683,24,'#fff','#d8e0e5',1.8);line('#627283',2.6,326,683,350,683);line('#627283',2.6,338,671,338,695)
   dot(1575,678,34,n?'#203746':'#cfdae0');line('#ffffff',4,1575,692,1575,663);line('#ffffff',4,1562,676,1575,663,1588,676)
 }else{
   let yy=203-69*slide
   rect(489,yy-41,1115,82,'#dae6ec',37);label(wording,1564,yy,28.5,'#1f3240','right')
   emblem(277,345-97*slide,.83,'#264455')
   if(t<20.6){save();p.globalAlpha=1-S(19.95,20.53,t);label('思考中',370,347,28,'#537084')
   for(let i=0;i<3;i++)dot(468+12*i,351-5*sin(7.4*t-i),3,'#536d7b');pop()}
   save();p.globalAlpha=S(20,20.83,t)
   p.shadowColor='#374c651c';p.shadowBlur=30
   rect(325,228,1270,714.375,white,14,'#d0dbe1',1.2);p.shadowBlur=0
   let L=lens(28),s=1270/L.w
   save(960+(-.86-.66)*s,228+714.375/2+(L.h-.51)*s,s/100)
   wheel0(t);pop();pop()
 }
 // Glass reflections and a receding subpixel screen texture.
 save();p.globalAlpha=(1-S(18,26.7,t))
 poly([0,0,740,0,358,1080,0,1080],gradient(0,410,446,573,'#afcfee40','#c1daf420','#fdffff15'))
 poly([1420,0,1711,0,1190,1080,920,1080],'#ffffff17')
 for(let i=0;i<1080;i+=3)rect(0,i,1920,.62,'#0a3a7312')
 glow(1777,42,585,'#fffcf376')
 pop();pop();pop()
 if(t<13.5){
   let drift=align*446
   save(891,1003+drift,1.05,-.031,.49);p.transform(1,0,-.14,1,0,0)
   rect(-658,-126,1316,369,'#354759',32,'#667889',2)
   for(let j=0;j<5;j++)for(let i=0;i<18;i++){
     let x=-628+i*70,y=-107+j*65
     rect(x,y,63,60,'#0c121d',7,'#101f2e',2)
     rect(x+2,y,60,49,gradient(x,y,x,y+45,'#364c62','#1c2c3f'),6,'#608097',1)
     rect(x+23,y+21,11,4,'#a9daef',2)
   }pop()
   save(168,894+drift,.92)
   oval(6,80,142,22,'#05091494');oval(-80,-10,58,54,null,'#152335',21);rect(-86,-130,172,211,gradient(-89,0,93,0,'#060b16','#112032','#31485f','#63889e'),27);oval(0,-115,86,20,'#0b1220','#59758b',4);pop()
 }
 let vig=p.createRadialGradient(960,540,313,960,540,1198)
 vig.addColorStop(0,'#00122200');vig.addColorStop(1,'#0711209d')
 save();p.globalAlpha=1-S(9,26,t);rect(0,0,W,H,vig);pop()
}
