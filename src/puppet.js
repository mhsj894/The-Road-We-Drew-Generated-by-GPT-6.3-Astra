const sea='#244758', red='#ea5842', honey='#ffb332'
function branchHeight(t){return 2.03+1.26*win(t,68.52,70.27,72.86,73.38)+(t>=73.35?.25*sin(13*(t-73.35))*exp(-2.22*(t-73.35)):0)}
function elevation(x){return .121*gauss(x-loc.bump,.49)+.055*gauss(x-loc.bump-1.13,.48)}
function paperPose(o){
 const {g,t,pedal:q,x}=o
 let hop=g==1?33*(elevation(x+.7)+elevation(x-.7)):0,lean=gust(t)*+(g==2),duck=g==2?win(t,69.2,70.39,71.74,73.32):0
 let bob=(g?.88*sin(2*q-.35*g):Math.round(sin(q*2)*2))*(t>31.85)+o.bounce*7-hop
 let flip=g==1?win(t,47.52,48.29,49.15,49.91):0
 let tx=-19+lean*11+duck*14,ty=-176+bob+duck*19
 let hx=28+lean*24+duck*41+4*sin(q-.5)-47*flip,hy=-254+1.7*bob+lean*19+duck*62+4*sin(2*q-.7)
 let a=.026+.034*sin(q),sx=cos(Math.PI*flip),u=0
 if(g===0){
   hx=21+Math.round(2*cos(q));hy=-250+2*bob;a=.058
   let down=win(t,37.48,39.22,39.64,40.66),effort=win(t,44.4,46.15,47.2,48.36)
   let ax=gauss(t-45.08,.32)
   hx-=ax*18;hy-=ax*9
   tx+=down*31+effort*19;ty+=down*12+effort*7
   a=mix(a,1.03,down);a=mix(a,.49,effort)
   let target=(x1(t)-x-1.13)*100
   hx=mix(hx,174-132*cos(a)+8*sin(a),down);hy=mix(hy,-1-132*sin(a)-8*cos(a),down)
   hx=mix(hx,clamp(target,182,207)-132*cos(a)+8*sin(a),effort);hy=mix(hy,-113-132*sin(a)-8*cos(a),effort)
 }else if(g==1){
   a+=.24*gauss(t-50.08,.17)+o.bounce*.22
   u=win(t,56.03,56.87,57.1,57.73)
   a+=.35*u
   hx=mix(hx,(loc.flower-x)*100-132*cos(a)+8*sin(a),u);hy=mix(hy,-195-132*sin(a)-8*cos(a),u)
   a+=.42*sin((t-58.16)*13)*gauss(t-58.32,.25)+.68*sin((t-59.82)*13)*gauss(t-59.99,.265)
   hy-=12*gauss(t-60.13,.22);a+=.15*win(t,57.38,57.9,59.44,59.75)
   u=win(t,67.49,68.48,72.84,73.55)
   a=mix(a,.21-.73*win(t,68.51,70.3,72.88,73.41),u)
   hx=mix(hx,(loc.branch-x)*100-132*cos(a)+8*sin(a),u);hy=mix(hy,-branchHeight(t)*100-132*sin(a)-8*cos(a)+2,u)
   tx+=u*13
 }else{
   a+=.17*duck+.14*lean-.72*gauss(t-84.52,.203)+.19*gauss(t-84.21,.21)
   hy-=18*gauss(t-84.58,.25)
   a+=.18*win(t,92.1,93.45,94.48,95.4)-.14*win(t,95.8,96.3,97.7,98.1)+.18*gauss(t-98.45,.23)
 }
 return {hx,hy,tx,ty,a,sx,duck,bob,tipX:hx+sx*(132*cos(a)-8*sin(a)),tipY:hy+132*sin(a)+8*cos(a)}
}
function pedalFoot(o,side){
 let {g,pedal}=o,a=pedal+(side==-1?Math.PI:0)
 let x=-10+26*cos(a),y=-60+26*sin(a),x0=-23,y0=-149
 let d=Math.hypot(x-x0,y-y0),out=sqrt(max(0,53**2-(d*.47)**2))*.56
 let kx=(x+x0)*.5+out,ky=(y+y0)*.5-(x-x0)*.25
 let c=g?(side==1?'#ed9237':'#ab522e'):'#191b19'
 line(g?sea:c,g?5:3,-10,-60,x,y)
 if(g)line(flat,10,x0,y0,kx,ky,x-6,y-6)
 line(c,g?6:3.3,x0,y0,kx,ky,x-6,y-6)
 line(g?flat:c,g?6:3.3,x-14,y+2,x+14,y+2)
 if(g)path('M'+(x-10)+' '+(y-9)+' q5 -10 12 0 l14 6 q4 6 -6 5 l-20 -2z',side==1?'#ffb237':'#d87732',flat,2.3)
 else line(c,3,x-6,y-6,x+9,y-2)
}
function puppet(o){
 let {t,g,spin:q}=o,{hx,hy,tx,ty,a,sx,duck,bob,tipX,tipY}=paperPose(o)
 let sketch=!g,cut=g==2,c=sketch?'#161a1b':cut?'#394955':flat,b=sketch?3.2:cut?2.1:3.6
 let color=sketch?c:g==1?red:'#17867e',body=sketch?white:cut?'#fff4d5':'#fffdf4'
 function pencil(start,duration,len){
   p.setLineDash(t<32?[max(.001,len*S(start,start+duration,t)),len+90]:[])
 }
 for(let j of [-1,1]){
   save(86*j,-51,1,q)
   if(sketch){
     if(j==-1)wheel0(t)
     else if(t>=28){pencil(28,.83,330);oval(0,0,51,50.4,null,c,b)}
     if(t>28.62){pencil(28.63,.63,180);line(c,2.1,1,-49,0,1,43,25);line(c,1.9,0,1,-39,31)}
   }else{
     dot(0,0,47,cut?'#fcfcfc12':null,c,8.1)
     dot(0,0,42.7,null,'#fff3cd',3.3);dot(0,0,40.6,null,cut?sea:c,1.35)
     for(let i=0;i<(cut?14:10);i++){let a=TAU*i/(cut?14:10);line('#475168',1.15,0,0,40*cos(a),40*sin(a))}
     dot(0,-44,3.45,honey)
     if(cut)path('M-46 3 A46 46 0 0 1 30 -35',null,'#a68a66',1.3)
   }
   pop()
 }
 if(t<28.61)return
 if(t>=29.2)pedalFoot(o,-1)
 if(!sketch){
   path('M-86 -60 L-10 -75 A15 15 0 1 1 -10 -45 L-86 -44 A8 8 0 0 1 -86 -60Z',cut?'#fac45b':'#ffd395',c,2.7)
   line(c,3,-88,-51,-113,-113,-54,-113,-70,-87);line(c,6,-113,-113,-56,-113)
   path('M-140 -66 A56 56 0 0 1 -38 -81 M35 -72 A55 55 0 0 1 137 -70',null,c,6)
   path('M-140 -66 A56 56 0 0 1 -38 -81 M35 -72 A55 55 0 0 1 137 -70',null,color,3.4)
 }
 pencil(28.76,.84,670)
 let frame=[-86,-51,-29,-111,61,-106,-10,-60,-86,-51,-29,-111,-10,-60]
 if(!sketch){line(c,9,...frame);line(c,9,86,-51,66,-70,56,-126)}
 line(color,sketch?3.5:5.1,...frame);line(color,sketch?3.5:5.1,86,-51,66,-70,56,-126)
 pencil(29.02,.56,200)
 line(c,sketch?3:5.2,56,-125,66,-147,42,-147)
 line(c,sketch?3.5:6,-29,-111,-34,-133)
 oval(-35,-133,sketch?16:21,sketch?3:6,sketch?white:'#533843',c,b,.06)
 p.setLineDash([])
 if(!sketch){
   line('#60363a',8,40,-147,55,-147)
   for(let i of [-1,1])dot(i*86,-51,6,honey,c,2.4)
   dot(-10,-60,15,body,c,3);dot(-10,-60,6,c);dot(61,-132,6.5,honey,c,1.8)
   if(cut){rect(-107,-130,43,16,'#ad5941',4,c,1.8);rect(-110,-135,49,8,'#d88e52',4,c,1.8);rect(-95,-135,6,21,'#77443e')}
 }
 if(t>=29.48)pedalFoot(o,1)
 if(t<29.55)return
 let tail=sketch?'M-55 -8 L-87 -23 L-66 9':cut?'M-42 -16 L-108 -40 L-84 -12 L-96 -14 L-65 12Z':'M-39 -19 Q-116 -57 -93 -29 Q-120 -34 -71 6Z'
 save(tx,ty,1,.055*sin(o.pedal))
 pencil(29.53,.63,300);path(tail,body,c,b)
 if(sketch)oval(0,0,68,42,white,c,b,.091)
 else{
   path('M-77 -25 Q-22 -66 34 -38 Q69 -22 64 13 Q58 56 -4 49 Q-65 46 -77 -25Z',body,c,b)
   if(cut)path('M-66 4 Q-2 50 54 18 Q37 68 -38 38Z','#e9c899')
 }
 pop()
 pencil(29.82,.87,282)
 let d='M'+(tx+39)+' '+(ty+2)+' C'+(tx+4)+' '+(ty-40)+' '+(hx-40)+' '+(hy+55)+' '+hx+' '+hy
 path(d,null,c,sketch?32:49);path(d,null,body,sketch?26:42)
 p.setLineDash([])
 save(tx,ty,1,.095*sin(o.pedal*2-g*.5)+duck*.23)
 if(cut){
   path('M-76 -4 Q-65 35 -30 41 L3 34 L18 23 L15 7 L-38 -26Z','#264864',c,b)
   for(let i=0;i<4;i++){save(-46+i*14,2-.3*i,1,.06-i*.055);path('M30 -20 Q-10 -34 -41 12 L-22 9 L-25 22 L-4 17 L-5 27 Q34 22 30 -20Z',['#386f78','#69aaa0','#c2d9bc','#ffeab8'][i],c,1.6);pop()}
 }else if(sketch)path('M-40 -8 Q0 -29 16 3 Q-14 24 -40 -8Z',body,c,2.8)
 else{path('M-69 -5 Q-19 -41 23 2 Q17 34 -19 28 Q-69 23 -69 -5Z','#a9d5d9',c,b);path('M-67 -4 Q-19 -46 20 -1 C-5 16 -13 4 -15 4 Q-31 19 -43 4 Q-66 12 -67 -4Z',body,c,b)}
 pop()
 if(!sketch){
   let dx=g==1?win(t,71.05,71.42,71.62,72.05):0
   let to=mix(46,72,dx)
   d='M'+(tx+8)+' '+(ty-6)+' Q'+(tx+30)+' '+(ty+21-55*dx)+' '+to+' '+(-148-30*dx)
   path(d,null,c,21);path(d,null,body,14)
   if(!cut){save(hx-16,hy+41,1,.15);path('M-9 2 Q-42 -22 -94 -6 L-76 4 L-81 14 Q-48 7 -16 25Z','#27aca0',c,2.6);path('M-27 -4 Q4 7 23 -11 L23 7 Q0 22 -27 12Z','#38c9ba',c,2.4);pop()}
 }
 if(t<30.1)return
 // Draw the front and three-quarter cels separately so a head turn keeps its volume.
 if(g===1&&abs(sx)<.56){
   save(hx,hy)
   path('M-34 26 Q-53 -18 -17 -39 L-22 -48 L-5 -43 L-7 -51 L12 -42 Q49 -26 36 22 Q0 53 -34 26Z',body,c,b)
   for(let j of [-1,1]){
     let ex=j*16+sx*7
     oval(ex,-12,11,13,'#fff',c,2.5)
     oval(ex+sx*6,-10,5.7,7,c);dot(ex+sx*6+2,-13,1.87,'#fff')
     path('M'+(ex-9)+' -29 q8 -6 16 -1',null,c,2)
   }
   let k=sx*107
   path('M-23 6 Q'+(k-26)+' 81 '+k+' 50 Q'+(k+31)+' 47 23 6Z','#ff9540',c,b)
   path('M-23 6 Q0 -2 23 6 L'+(k+11)+' 21 Q'+k+' 26 '+(k-13)+' 21Z','#ffcb40',c,b)
   pop()
 }else{
 save(hx,hy,sx<0?-1:1,0,1)
 if(sketch){pencil(30.12,.58,273);oval(0,0,36,35,body,c,b);line(c,2.6,-17,-32,-26,-44,-9,-36,-12,-48,2,-35)}
 else{
   path('M-27 27 Q-52 4 -37 -18 L-54 -27 L-32 -29 L-42 -42 Q-35 -45 -18 -38 Q13 -56 33 -26 Q50 1 29 28 Q-1 47 -27 27Z',body,c,b)
   if(cut){save(-8,-34,1,-.17);path('M-33 -3 Q-29 -32 4 -28 Q25 -29 37 -8 L19 2Z','#bb3b37',c,2);rect(-33,-10,69,13,'#ee6242',5,c,2.5);dot(-9,-28,8,honey,c,1.5);pop()}
 }
 if(t>30.54){
   save(0,0,abs(sx),a,1)
   pencil(30.5,.98,359)
   path(sketch?'M11 2 Q72 0 132 8 Q114 36 55 42 Q25 41 11 2Z':'M7 3 Q78 -2 132 8 C118 30 92 51 48 47 Q13 47 7 3Z',sketch?body:cut?'#e6783b':'#ff9340',c,b)
   if(!sketch){path('M23 24 Q46 46 100 26 Q57 60 23 24Z',cut?'#c0552f':'#f1743c');path('M9 3 Q22 -13 57 -6 L126 2 Q140 5 130 13 Q75 9 28 14 Q14 15 9 3Z',cut?'#ffc556':'#ffcb40',c,b);line('#ffe999',3,31,-2,81,1);dot(29,6,2.5,'#94502a')}
   else path('M11 6 Q29 -8 132 8',null,c,b)
   pop()
   p.setLineDash([])
   let blink=g?(1-win((t+.73*g)%3.68,1.1,1.19,1.23,1.32))*(1-.87*gauss(t-84.27,.23)):1
   if(sketch)dot(10,-12,3.85,c)
   else if(blink>.1){
     oval(11,-14,12.5,14.7*blink,'#ffffff',c,2.6)
     oval(15,-12+(t>56.65&&t<60?4:0),6,8*blink,c);dot(17,-16,1.95,'white')
     path('M1 -32 Q8 -38 16 -34',null,c,2.3)
     oval(-9,5,8,4,'#fca487',null,0,.17)
   }else{path('M1 -13 Q13 -9 22 -15',null,c,3.25)}
 }
 pop()
 }
 if(g==1&&t>=56.85&&t<60.14){save(tipX,tipY,1,a);oval(-2,-10,7,14,'#ef5f83','#bc395d',1.5,.46);pop()}
}


