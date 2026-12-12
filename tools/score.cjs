// 《一路成形》   Original score and Foley, generated entirely from oscillators and noise.
// Render with node tools/score.cjs. Only Node and FFmpeg are required.
'use strict'
const {TAU,clamp,win,key,S,mix,gauss,rng,stamps,actors,travel,lens,cue,loc,gust}=require('../src/time.js')
const {spawnSync}=require('node:child_process'), fs=require('node:fs'), path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
for(const dir of ['film','review'])fs.mkdirSync(dir,{recursive:true})
const rand=rng(731194), uni=(u=1)=>u*(2*rand()-1), choose=a=>a[Math.floor(rand()*a.length)]
const {sin,cos,exp,pow,abs,max,min,sqrt,round}=Math
const sr=48000,N=200*sr, samples=t=>round(t*sr), hz=n=>440*2**((n-69)/12)
const make=()=>new Float32Array(N),L=make(),R=make(),verb=make()
const table=fn=>Float32Array.from({length:16385},(_,i)=>fn(TAU*i/16384))
const sine=table(sin)
const bowed=table(a=>{
 let s=0
 for(let n=1;n<=18;n++)s+=sin(n*a+.15*n*n)*exp(-.14*(n-1))*pow(n,-.89)
 return s
})
const shaft=table(a=>sin(a)+.39*sin(2*a)+.45*sin(3*a+.4)+.18*sin(4*a)+.19*sin(5*a)+.1*sin(7*a))
function osc(ph,w=sine){let x=(ph-Math.floor(ph))*16384, j=x|0;return w[j]+(x-j)*(w[j+1]-w[j])}
function write(i,s,l,r,v){L[i]+=s*l;R[i]+=s*r;verb[i]+=s*v}
function segment(t,d,amp,p,v,fn){
 const b=samples(t),n=min(N-b,samples(d)),x=clamp((p+1)*.5)
 const l=amp*sqrt(1-x),r=amp*sqrt(x),w=amp*v,fade=1/min(n*.12,960)
 for(let j=max(-b,0);j<n;j++){
   let y=fn(j/sr,j,j/n)*min(1,(n-j)*fade)
   write(j+b,y,l,r,w)
 }
}
// Decay constants, not gate lengths. Cloth, air, paper and surf are filtered separately.
function noise(t,d,a,p,lo,hi,atk=.012,dec=.3,v=.08,flutter=0){
 let l=0,r=0,al=1-exp(-TAU*hi/sr),ar=1-exp(-TAU*lo/sr),g=1.72*sqrt((1-.5*al)/al)
 const e=exp(-1/(sr*d*dec));let z=1
 segment(t,d,a,p,v,(s,j,u)=>{
   l+=al*(uni()-l);r+=ar*(l-r);z*=e
   return g*(l-r)*min(1,s/atk)*z*(1+flutter*(.32*osc(11*s)+.26*osc(38*s)+.19*osc(163*s)))
 })
}
function mode(t,f,amp,dt,p=0,v=.13,attack=.001,phase=0,gate=999,release=.12){
 const d=min(dt*6,gate+release,200-t),a=1/max(.0001,attack),b=samples(t),n=samples(d),w=f/sr
 let env=1,e=exp(-1/(dt*sr))
 const l=amp*sqrt(clamp((1-p)/2)),r=amp*sqrt(clamp((1+p)/2)),s=amp*v
 for(let j=max(0,-b);j<n;j++){
   let x=j/sr
   let y=env*min(1,x*a,max(0,(gate+release-x)/release),(.0015*(n-j)))*osc(phase+j*w)
   env*=e;write(b+j,y,l,r,s)
 }
}
function sweep(t,d,amp,p,pitch,atk=.03,v=.2,w=sine){
 let ph=0
 segment(t,d,amp,p,v,(s,j,u)=>{
   ph+=pitch(u,s)/sr
   return min(1,u/atk)*(1-u)**1.8*osc(ph,w)
 })
}
// Maple mandolin, felt piano, music box, upright pizzicato.
const timbres={
 mandolin:[[1,.31,1],[1.999,.18,.44],[3.003,.15,.21],[4.004,.09,.13],[5.014,.083,.09],[6.021,.057,.048],[7.04,.061,.052]],
 piano:[[1,.64,.62],[.9985,.72,.38],[2.0005,.44,.31],[2.004,.39,.133],[3.005,.27,.19],[4.013,.21,.09],[5.034,.17,.053],[6.037,.135,.039],[7.071,.102,.031],[8.09,.087,.018]],
 box:[[1,.64,1],[2.003,.26,.19],[3.97,.14,.31],[5.72,.11,.095],[8.22,.053,.023]],
 bass:[[1,.55,1],[2,.38,.53],[2.999,.24,.22],[4.001,.13,.15],[5.005,.09,.12],[7,.043,.08]]
}
function strike(inst,t,note,a,pan=0,gate=1.5){
 let piano=inst==='piano',bass=inst==='bass',box=inst==='box',f=hz(note)*(1+uni(.0009)),v=bass?.11:piano?.36:box?.47:.25
 let vel=a*(1+uni(.075)),atk=piano?.005:bass?.009:box?.002:.0016,sh=clamp((330/f)**.32,.48,1.52)
 for(const [h,d,g] of timbres[inst])if(h*f<17000)mode(t,f*h,vel*g,sh*d,pan,v,atk,uni(.09),gate,piano?.28:.115)
 noise(t,.044,vel*(piano?.12:.225),pan,bass?70:710,bass?700:5340,.001,.17,v*.44)
 if(!box)mode(t,bass?95:219,vel*.21,.014,pan,.09,.001)
}
// Independent stands of bowed strings. Each has its own slow vibrato and bow pressure curve.
function arco(t,note,d,amp,p,players=3){
 for(let k=0;k<players;k++){
   let q=uni(.49),v=4.68+uni(.75),f=hz(note)*(1+uni(.003)),a=.22+rand()*.46
   let ph=rand(),u=uni(.5)
   segment(t+uni(.055),d,amp/Math.sqrt(players),clamp(p+uni(.225),-.95,.95),.43,(s,j,x)=>{
     ph+=f/sr*(1+.00335*osc(s*v+u)+.001*osc(.7*s+q))
     return S(0,a,s)*(1-S(.58,1,x))*(.9+.12*osc(.83*s+q)+.076*osc(1.83*s+u))*osc(ph,bowed)
   })
 }
}
function reed(t,note,len,a,p){
 let f=hz(note),ph=0,z=0,v=4.7+rand()
 segment(t,len+.19,a,p,.39,(s,j,u)=>{
   ph+=f/sr*(1-.019*max(0,1-s/.077)+.0051*osc(v*s)*S(.135,.31,s))
   z+=.31*(uni()-z)
   return S(0,min(len*.35,.07),s)*(1-S(len*.71,len+.19,s))*(1+.026*osc(v*s))*
     (osc(ph)+.17*osc(2*ph)+.107*osc(3*ph)+.035*osc(4*ph)+.12*z)
 })
}
function woody(t,a,p,k=1,v=.12){
 noise(t,.076,a*.46,p,141,3800,.001,.132,v)
 for(let [f,b,dt] of [[214,.9,.043],[352,.52,.027],[583,.29,.019],[1005,.19,.011],[2621,.125,.008]])mode(t,k*f,a*b,dt,p,v,.00054)
}
function tin(t,a,p,k=1,ring=.3){
 for(let [f,b,d] of [[1210,1,1],[1721,.56,.86],[2989,.37,.72],[3888,.29,.55],[5299,.163,.35]])mode(t,k*f,a*b,d*ring,p,.28,.0008)
 noise(t,.035,a*.95,p,1100,6700,.0009,.107,.04)
}
function brush(t,a,p,d=.17){noise(t,d,a,p,3100,11100,.006,.22,.16,.92);noise(t+.002,d*.41,a*.53,p,900,4500,.002,.16,.16)}
// "Little Circles". 96 bpm, D major. A three-note turn first heard in a key return.
// Voices are ordered bass, then the separate fingers of the left hand.
const chords={
 D:[38,50,57,62,66,69], E:[40,52,59,62,67,71], A:[33,52,57,61,64,69],
 G:[31,50,55,59,62,69], F:[42,50,57,62,66,69], B:[35,50,57,59,62,66],
 C:[37,52,57,61,64,71], S:[33,52,55,59,62,69], J:[43,50,54,59,62,67],
 M:[43,50,55,58,62,64], H:[42,52,57,61,64,69], T:[33,52,55,61,64,69],
 L:[47,54,57,62,66,69], V:[38,50,57,64,66,69]
}
const harmony=[
 'DVDGFDESAT',     // cursor and ink
 'DGBCGFESAT',     // a push
 'DCEBJFGEAT',     // under the paper canopy
 'DCHBGFEGSAT',    // timber
 'LGFCBGFEMSA',    // the lantern
 'DCHBGFEA',       // wind
 'BGFEMSDV',       // the wait
 'GMD'             // a last turn
].join('')
// Relative times in eighth notes, slightly late on offbeats.
const melodies={
 D:['0/62 2/66 3/69 6/64','0/69 1/71 3/69 5/66 6/64','0/74 3/69 4/66 6/64 7/62'],
 V:['0/62 2/66 3/69 6/64','0/66 3/64 5/62'],
 C:['0/64 3/69 4/68 6/69','0/73 2/71 3/69 6/64'],
 G:['0/62 2/67 3/71 6/69','0/67 3/66 5/64 7/62','0/71 2/74 5/69 7/67'],
 J:['0/71 3/69 4/67 6/66','0/67 2/71 3/74 6/69'],
 A:['0/64 2/69 4/73 7/71','0/69 3/64 5/61'],
 B:['0/66 3/62 5/59 7/62','0/71 2/69 3/66 5/62 7/64','0/74 3/71 4/69 6/66'],
 E:['0/64 2/67 3/71 6/69','0/67 1/66 3/64 5/62 6/64'],
 S:['0/64 2/67 3/69 6/71','0/62 3/64 6/67'],
 T:['0/69 3/64 5/61 7/64','0/73 3/69 6/64'],
 F:['0/66 2/69 4/74 7/71','0/69 1/67 3/66 6/64','0/62 2/64 3/66 6/69'],
 H:['0/69 2/73 4/76 6/74 7/73'],L:['0/71 3/69 4/66 6/62'],
 M:['0/70 3/67 5/64','0/67 3/64 5/62']
}
const B=.625
function beat(s){return 21.5+s*B}
let index={}
for(let b=0;b<harmony.length;b++){
 let ch=harmony[b],c=chords[ch],t=beat(b*4),wind=win(b,49,53,59,63)
 let drive=key(b,0,.05,8,.1,10,.55,20,.65,28,.41,30,.8,40,.76,42,.62,48,.58,50,.26,52,.82,55,1,59,.98,61,.72,64,.38,66,.63,68,.15,70,0)
 let notes=melodies[ch][(index[ch]??0)%melodies[ch].length]
 index[ch]=(index[ch]??0)+1
 // Stops leave space for the chain catch, the lock, and the intake of breath.
 if(b<10)notes=['0/62 2/66 3/69','', '','0/62','0/62 2/66 3/69','0/64 4/62','','2/67 3/71','0/69 4/64','2/61 6/64'][b]
 if(b===14)notes='2/71 3/74 7/69'
 if(b===20)notes='0/62 2/66 3/69 6/74'
 if(b===29)notes='0/61 3/64'
 if(b===30)notes='1/62 3/66 4/69 7/74'
 if(b===40)notes='0/69 3/64'
 if(b===49)notes='0/70 3/67 5/64'
 if(b===50)notes='0/62 4/64'
 if(b===51)notes='1/61 4/64'
 if(b===52)notes='0/62 2/66 3/69 6/74'
 if(b>=60)notes=['0/71 3/69 5/66','0/67 2/71 3/74 6/69','0/66 2/69 4/74','0/71 3/67 6/64','0/62 2/67 3/70','0/69 3/67 5/64','0/62 2/66 3/69 6/74','0/69 3/66 5/64','0/62 3/59','0/58 4/55','0/62'][b-60]
 let mel=notes.split(' ').filter(Boolean).map(x=>x.split('/').map(Number))
 mel.forEach(([h,n],i)=>{
   let u=t+B*h/2+uni(.012)+.017*(h%2),len=((mel[i+1]?.[0]??8)-h)*B/2
   let a=(i===0?.092:h===3?.091:.076)*(b===0?.36:b<4?.5:b>=68?.54:b>=52?1.2:1)
   let plucked=b<25||b===60||b>=64,sparse=b<10||b>66
   let pan=b<10?-.08:b>=64?-.28:-.19
   strike(plucked?'mandolin':'piano',u,n,a,pan,max(.44,len*1.32))
   if(!sparse&&((b>=19&&b<=24)||(b>=31&&b<=35)||(b>=42&&b<=47)||(b>=52&&b<=64))){
     reed(u+.019,n,len*.9,a*(.41+.27*drive),.24)
   }
   if((b>=52&&b<=61||b===66)&&h%3===0||[10,20,25,37,41,47,64].includes(b)&&!h){
     strike('box',u+.024,n+12,a*.244,.39,1.12)
   }
   if((b===52||b===66||b===34||b===25)&&h===0)arco(t-.17,n+12,2.84,.018,-.49,2)
 })
 // Open fifths become full chords, then a divided string line.
 if(b>=10&&b<69){
   let sw=key(b,10,.58,17,.76,23,.92,30,.98,40,.87,47,.8,51,.56,53,1,61,.9,65,.65,68,.42)
   let notes=b<19?[1,3]:[1,2,3,4]
   for(let [i,k] of notes.entries())strike(b<19?'mandolin':'piano',t-.014+.019*i,c[k],sw*(i===0?.045:.032),.14+.044*i,1.92)
   let pat= b%3===0?[1,5,3,4,1,2,4,3]:b%3===1?[1,2,3,5,4,2,3,4]:[2,4,5,3,2,3,4,2]
   for(let i=1;i<8;i++){
     if((i%2===0&&b<17)||(b===29&&i>4)||b===50&&i%2===0||b>=63&&i%3!==0)continue
     strike(b<35||b>=58?'mandolin':'piano',t+i*B/2+uni(.019)+(i%2)*.017,c[pat[i]]+(i===7&&b%3===2?12:0),(.024+drive*.014)*(i%2?.86:1)*sw,-.42,.32+rand()*.24)
   }
 }
 if(b>=20&&b<=68){
   let str=key(b,20,.22,26,.46,31,.62,41,.76,48,.83,51,.48,53,.92,56,1,61,.78,64,.68,66,.85,69,.05)
   for(let k of [2,3,4])arco(t-.37,c[k],3.38,str*(k===2?.029:.023),[0,0,-.39,.41,.03][k])
   if(b>=30)arco(t-.21,c[0]+12,3.22,.031*str,.15,2)
   if(b>=52&&b<=60)arco(t+.54,c[4]+12,2.5,.018,.44,3)
 }
 if(b>=23&&b<69){
   let a=key(b,23,.017,29,.056,31,.103,42,.096,51,.052,54,.127,60,.114,63,.075,66,.102,69,.018)
   strike('bass',t,c[0],a,0,1.48)
   if(b!==29&&b<64&&b!==50)strike('bass',t+2*B+uni(.018),c[0]+(b%3===1?7:12),a*.57,0,.79)
 }
 if(b>=9&&b<67){
   for(let i=0;i<8;i++){
     let u=t+i*B/2+.024*(i%2)+uni(.013)
     if(b===29&&i>4)continue
     if(i%2||b>=17)brush(u,(i%2?.014:.008)*drive,.38+uni(.21),i%2?.164:.085)
     if(i===2||i===6)woody(u,drive*(i===2?.031:.043),-.33+uni(.12),1.72+uni(.06))
     if(b>=26&&(i===0||i===4||wind&&i===7))sweep(u,.25,drive*(i===0?.087:.05),-.04,(x,s)=>60+96*exp(-s*48),.008,.07)
     if(wind&&i%2)brush(u+.148,.005*drive*wind,-.53,.09)
   }
 }
}
// Last chord is allowed to decay into the final blank frame.
for(let [i,n] of [38,50,57,66,69].entries())strike('piano',196.48+i*.032,n,.027-.003*i,.05,2.7)
console.log('Scored',harmony.length,'bars.')
// Leave headroom around physical contacts and restore the music on the recoil.
for(let time of Object.values(cue)){
 let a=.7,b=.77
 for(let j=samples(time-a),e=samples(time+b);j<e;j++){
   let duck=1-(time>110?.345:.26)*win(j/sr,time-a,time-.058,time+.195,time+b)
   L[j]*=duck;R[j]*=duck;verb[j]*=duck
 }
}
function waveNoise(t,d,a,p,lo,hi,curve,v=.08,flutter=0){
 let l=0,r=0,al=1-exp(-TAU*hi/sr),ar=1-exp(-TAU*lo/sr),g=1.72*sqrt((1-.5*al)/al)
 let next=0,dv=0
 segment(t,d,a,p,v,(s,j,u)=>{
   if(j%96===0){let x=curve(s+t,u);dv=(x-next)/96}
   next+=dv
   l+=al*(uni()-l);r+=ar*(l-r)
   return g*(l-r)*next*(1+flutter*(.32*osc(11*s)+.26*osc(38*s)+.19*osc(163*s)))
 })
}
function moveNoise(t,d,a,p,q,lo,hi,flutter=.2){
 for(let side of [-1,1])waveNoise(t,d,a,side,lo,hi,(s,u)=>
   sin(Math.PI*u)**1.5*sqrt(clamp(.5+.5*side*mix(p,q,u))),.15,flutter)
}
function chirr(t,p,a,k=1,d=.144){
 sweep(t,d,a,p,u=>k*(731+152*sin(u*3.6)+29*osc(u*7)),.18,.19,shaft)
 noise(t,d,.19*a,p,397,2100,.007,.44,.12,.8)
}
function rattle(t,a,p,k=1){
 tin(t,a*.67,p,1.23*k,.061)
 woody(t+.009,a*.48,p,2.85*k)
 tin(t+.036+uni(.014),a*.43,p,.74*k,.127)
}
function flick(t,a,p,k=1){
 noise(t,.075,a,p,1330,7100,.001,.147,.085)
 mode(t,1752*k,a*.7,.009,p,.1);mode(t,3310*k,a*.35,.006,p,.04)
}
function plop(t,a,p,k=1){
 sweep(t,.148,a,p,u=>k*(492+840*u),.03,.23)
 noise(t,.065,a*.72,p,800,4800,.001,.17,.12)
}
function splash(t,a,p,d=1){
 noise(t,.93*d,.036*a,p,100,870,.023,.27,.17,.65)
 noise(t,.65*d,.041*a,p,840,7540,.031,.24,.22,.68)
 for(let i=0;i<66;i++){
   let dt=(.05+rand()**1.42*.86)*d
   plop(t+dt, (.006+.036*rand()**2)*a*(1-.83*dt/d), p+uni(.25),.6+rand()*4.6)
 }
}
function leaves(t,d,a,p,q){
 moveNoise(t,d,.026*a,p,q,1680,7500,.85)
 for(let i=0;i<round(d*36);i++){
   let f=rand(),dt=f*d,pan=mix(p,q,f)+uni(.1)
   noise(t+dt,.045+rand()*.115,a*(.007+rand()*.019)*sin(Math.PI*f),pan,1762,3400+rand()*4600,.001,.18,.09,.8)
 }
}
// Room and switch travel. The key return supplies the intervals of the first pluck.
for(let p of [-.62,.62]){
 waveNoise(0,26,.0052,p,48,251,t=>win(t,0,.42,17,25.7)*(.8+.14*sin(1.4*t)),.005)
 waveNoise(0,25,.0017,p,140,1500,t=>win(t,0,.45,17,24.5),.005)
}
segment(0,26,.0042,0,0,(s,j,u)=>win(s,0,.65,18,25.85)*(.62*osc(100*s)+.7*osc(59.71*s)+.3*osc(150.04*s)+.18*osc(282*s)))
for(let t=.03;t<7;t+=TAU/6.1)mode(t,1740,.0026,.018,-.22,.05,.006)
function keyCap(t,k,a,p,ret=.079){
 woody(t,.078*a,p,1.36*k,.069)
 noise(t,.06,.053*a,p,720,4800,.0007,.141,.07)
 mode(t,2057*k,.027*a,.019,p,.05,.001)
 mode(t,128,.048*a,.046,p,.07,.002)
 mode(t,328*k,.046*a,.024,p,.08,.006)
 woody(t+ret,.034*a,-p*.42,2.26*k,.063)
 flick(t+ret,.024*a,p,k*1.24)
}
stamps.forEach((t,i)=>keyCap(t,1+uni(.138),.7+uni(.23),uni(.34),.067+uni(.018)))
keyCap(17.17,.714,1.58,.19,.122)
mode(17.17,94,.16,.061,.08,.14,.009)
rattle(17.178,.034,.17,.54)
for(let [i,t] of [18.185,18.81,19.122,20.061].entries()){
 let k=[62,66,69,64][i]
 woody(t,[.041,.035,.023,.019][i],-.34+.17*i,hz(k)/214,.175)
 mode(t,hz(k),.012+.003*i,.15+i*.057,-.28+i*.14,.49,.009)
}
// Graphite catches the paper fibres, then hovers briefly between strokes.
function graphite(t,d,p,q,a){
 moveNoise(t,d,a*.023,p,q,490,3640,.9)
 moveNoise(t,d,a*.014,p,q,2700,11200,.73)
 for(let i=0;i<d*21;i++){
   let u=rand()
   noise(t+u*d,.035,.017*a*rand(),mix(p,q,u),840,5100,.001,.26,.07)
 }
}
for(let [t,d,x,y] of [[23.47,1.13,-.29,-.39],[24.54,1.32,-.39,-.34],[25.78,1.07,-.32,-.28],[26.83,1.01,-.28,-.39],[28,.88,.05,.14],[28.65,.5,-.24,.1],[28.92,.4,.1,-.2],[29.57,.57,-.2,-.07],[30.09,.59,-.06,.06],[30.52,.88,.1,.27],[35.4,1.9,-.22,.17],[37.1,1.78,.07,.21]])graphite(t,d,x,y,t<35?.83:.54)
woody(31.56,.042,.2,3.38)
sweep(cue.line,.36,.064,.26,u=>290+410*exp(-u*6)+52*osc(u*2),.012,.29)
flick(cue.line,.045,.25)
// Bearing squeak and chain links. Events are triggered by actual distance traveled,
// not a metronome. A camera-relative mix keeps outgoing riders alive at the edge.
let last=Array.from({length:6},()=>null),lastSqueak=-1
for(let ti=3200;ti<19750;ti++){
 let t=ti/100,cam=lens(t)
 for(let {g,x,pedal,spin} of actors(t)){
   let pan=(x-cam.cx)/cam.w*1.63
   let level=win(pan,-1.36,-.59,.59,1.36)*(1-S(193.45,197.33,t))*(t>172?.47:1)
   let prev=last[g],now={chain:Math.floor(pedal*5.32),rev:Math.floor(spin/TAU+.11*g),step:Math.floor(pedal/Math.PI)}
   last[g]=now
   if(!prev||level<.05||t>=172&&t<172.12&&g<5)continue
   pan=clamp(pan,-.91,.91)
   if(now.chain!==prev.chain){
      let a=level*(.004+rand()*.006)*(g?1.05:.55)
      flick(t,a,pan,.63+.57*rand())
      if(now.chain%2===0)mode(t,547+uni(35),a,.016,pan,.05)
   }
   if(now.step!==prev.step){
      woody(t,.014*level,pan,1.31+.15*g)
      tin(t+.013,.0047*level,pan,1.37+uni(.085),.042)
   }
   if(now.rev!==prev.rev&&t>lastSqueak+.44&&(!g||now.rev%4===0)){
     chirr(t,pan,level*(g?.009:.027),(.73+g*.097)*(1+uni(.055)),.125+rand()*.099)
     lastSqueak=t
   }
 }
}
function wheelMix(t){
 let g=t<46.5?0:t<70.7?1:t<96?2:t<120.3?3:t<154?4:5
 let rate=clamp((travel[g](t+.02)-travel[g](t-.02))/.096)
 return (.8+.14*sin(t*10)+.042*sin(t*81))*win(t,32,33.6,191.5,196.5)*rate
}
waveNoise(31,166,.006,0,49,425,t=>wheelMix(t)*(.55+.45*S(91,98,t)),.08,.29)
waveNoise(31,166,.0029,.17,670,3680,t=>wheelMix(t)*(.49+.51*S(91,98,t)),.08,.47)
for(let t of [42.96,44.37]){woody(t-.08,.062,.43,1.67);chirr(t-.04,.51,.034,.89,.248);rattle(t+.19,.026,.43)}
woody(cue.push-.11,.053,.083,2.28)
rattle(cue.push-.099,.071,.092,.72)
woody(cue.push,.117,.04,.82)
noise(cue.push,.49,.021,.04,125,986,.023,.42)
strike('box',cue.push+.06,81,.04,.23)
moveNoise(47.46,.7,.012,.29,-.08,600,4877)
woody(50.08,.043,.17,3.41)
sweep(cue.flower,.51,.082,.23,(u,s)=>492+124*sin(37*s)*exp(-s*5)+353*u,.013,.36)
flick(cue.flower,.051,.25,.95)
for(let [i,t] of [58.26,59.923].entries()){
 moveNoise(t-.167,.47,.023,.22,.44,230,1820,.34)
 leaves(t-.075,.29,.59,.35,.19)
 chirr(t+.02,.23,.023,1.44+i*.31,.113)
}
strike('box',cue.petal,86,.047,.28)
leaves(cue.petal,.89,.48,.35,.75)
for(let t of [62.69,63.1,63.31,63.72]){woody(t,.05,.04,.93+uni(.1));rattle(t,.034,.065)}
leaves(cue.branch-.27,1.91,.6,.36,.16)
for(let i=0;i<14;i++)woody(cue.branch+i*.086+uni(.023),.022*(1-i*.041),.24,2.1-.08*i)
sweep(cue.branch,.86,.035,.24,u=>403+181*u+12*osc(u*16),.19,.23,shaft)
woody(70.68,.048,-.03,2.75)
noise(70.68,.25,.028,-.16,470,2720,.012,.26,.22)
leaves(cue.release-.04,1.1,.91,.19,-.44)
sweep(cue.release+.124,.68,.059,-.29,u=>265+153*osc(2.1*u)*exp(-u*2),.043,.29,shaft)
for(let i=0;i<17;i++)leaves(73.54+2.2*rand(),.26+rand()*.44,.23,uni(.85),uni(.78))
leaves(83.24,.91,.71,.75,-.09)
woody(84.07,.037,-.02,2.43)
leaves(cue.leaf-.117,1.07,1.33,.018,.86)
moveNoise(cue.leaf-.11,1.19,.035,0,.88,124,916)
// Counterweight, ratchet and two wooden catches on the drawbridge.
woody(cue.plate,.127,-.22,.64)
tin(cue.plate+.067,.058,-.21,.57,.22)
for(let i=0;i<22;i++){
 let u=(i+1)/23,dt=Math.acos(1-u*2)/Math.PI
 woody(cue.plate+dt*2.46,.025,.34*dt-.2,1.21+uni(.21))
 flick(cue.plate+dt*2.46+.014,.028,-.18,.47+uni(.13))
}
moveNoise(94.23,2.34,.025,.05,.54,48,420,.47)
sweep(94.17,2.26,.028,-.059,u=>172+147*u+4*osc(u*22)+21*osc(u*3),.18,.28,shaft)
for(let [s,a] of [[0,.82],[.16,.32]]){
 let t=cue.lock+s
 woody(t,.19*a,.37,.56,.22)
 mode(t,73,.19*a,.123,.22,.25,.003)
 woody(t+.029,.12*a,.31,1.33)
 noise(t,.26,.048*a,.33,97,2700,.002,.16,.26)
 tin(t+.057,.071*a,.37,.49,.31)
}
function honk(t,p){
 let ph=0,b=0
 segment(t,.41,.09,p,.29,(s,j,u)=>{
   let env=win(u,0,.126,.51,1)
   b+=.28*(uni()-b)
   ph+=(204+76*env-38*u+3*sin(96*s))/sr
   return env*(.56*osc(ph,shaft)+.39*osc(ph*2,shaft)+.18*osc(ph*5)+b*.4)
 })
}
honk(cue.call,.16)
// Locate wheel crossings of each timber and stone on the same distance curves as the rig.
function axle(g,side,x,a,b){
 for(let i=0;i<22;i++){
   let m=(a+b)/2
   if(travel[g](m)+side*.86<x)a=m
   else b=m
 }
 return (a+b)/2
}
for(let g of [3,2])for(let side of [-1,1])for(let i=0;i<=20;i++){
 let t=axle(g,side,loc.bridge+6.7*i/20,97,104)
 let level=(g===3?.031:.019)*(side===1?1:.63)*(1-S(102,104,t))
 woody(t,level*(.75+.5*rand()),g===3?.16:-.3,.7+rand()*.43,.17)
}
woody(cue.windmill,.102,.19,1.94)
for(let i=0;i<17;i++){
 let t=cue.windmill+(i/17)**1.3*1.56
 woody(t,.052,.23,.97+uni(.065))
 flick(t+.02,.028,.23,.56)
}
sweep(109.79,1.67,.029,.22,u=>404+89*u+13*sin(67*u),.15,.17,shaft)
woody(111.48,.11,.017,.65)
moveNoise(113.41,2.14,.018,-.35,-.92,75,750)
woody(115.61,.058,-.81,.71)
for(let x of [166.8,167.7,169.5,170.4])for(let side of [-1,1]){
 let t=axle(3,side,x,113,117),a=side===1?1:.67
 noise(t,.106,.034*a,.09*side,75,2300,.001,.254,.05)
 woody(t,.053*a,.08*side,.84+uni(.1))
 rattle(t+.037,.021*a,.09*side)
}
splash(cue.stone-.1,.52,.32,.55)
woody(cue.stone,.109,.27,.68)
noise(cue.stone,.125,.053,.21,230,2800,.002,.21,.14)
rattle(cue.stone+.052,.064,.19)
moveNoise(cue.stone+.101,.32,.029,-.24,.08,460,3370)
noise(cue.stone+.34,.32,.031,.06,70,1140,.009,.23,.14)
woody(cue.stone+.36,.074,.05,.76)
rattle(cue.stone+.398,.027,.09)
moveNoise(125.21,.76,.016,.13,-.17,340,1830)
splash(cue.splash,1.24,.17)
splash(cue.splash+.68,.81,-.27,.75)
function chirp(t,p,a){
 for(let i=0;i<3;i++){
   let f=1870+uni(290)
   sweep(t+.129*i,.15,a*(1-.26*i),p,u=>f*(1+.63*sin(u*3.71)),.105,.46)
 }
}
chirp(135.89,.38,.021);chirp(136.78,.16,.018)
for(let i=0;i<14;i++)moveNoise(135.77+TAU*i/31,.121,.02-.0011*i,.35-i*.028,.322-i*.028,290,3590,.56)
leaves(cue.drip-.081,.64,.61,.37,.14)
flick(cue.drip,.034,.23)
for(let i=0;i<8;i++)plop(cue.drip+sqrt(2.44/5.21)+i*.061,.036*exp(-i*.19),.028-.038*i,1.46+uni(.61))
function glass(t,a,p){
 for(let [f,w,d] of [[987.77,.84,.34],[1479.98,.59,.48],[1975.35,.34,.69],[2725,.25,.184],[4481,.13,.109]])mode(t,f,w*a,d,p,.49,.003)
 flick(t,a*.64,p,1.09)
}
for(let t of [128.91,132.22,135.74,139.42,142.18,145.69])glass(t,.0074,-.21)
woody(cue.pick,.04,-.013,2.13)
tin(cue.pick,.024,-.013,.77,.17)
glass(cue.pick+.087,.038,-.013)
moveNoise(148.64,1.67,.013,.046,-.19,140,1240)
glass(149.49,.011,-.063)
woody(cue.hang,.061,-.12,1.65)
tin(cue.hang,.044,-.12,.59,.171)
glass(cue.hang+.04,.069,-.12)
for(let [i,t] of [151.49,151.88,152.35,152.9].entries())glass(t,.026*exp(-.46*i),-.161+.031*i)
for(let t of [159.91,160.47,161.38,162.23,163.11,163.92,164.41,164.93,165.38,166.14,167.77])glass(t,.01+rand()*.009,.1)
for(let i=0;i<=95;i++)for(let side of [-1,1]){
 let t=axle(5,side,271+35*i/95,157,172)
 let a=(.021+uni(.006))*(side===1?1:.62)
 woody(t,a,side*.114,.81+uni(.158))
 noise(t,.114,a*.24,side*.12,56,1190,.004,.32)
}
for(let [i,t] of [cue.deck,cue.deck+.595,cue.deck+1.01].entries()){
 let p=.11-i*.19,a=1-i*.21
 woody(t,.122*a,p,.57)
 mode(t,92,.091*a,.148,p,.21,.003)
 sweep(t+.041,.46,.048*a,p,u=>297+151*u+u*24*sin(72*u),.16,.17,shaft)
 rattle(t+.021,.044*a,p)
}
splash(cue.deck+.144,.47,.037,.92)
// The riverside widens. The two sides have uncorrelated wind and current.
for(let side of [-1,1]){
 waveNoise(69,126,.0138,.89*side,54,550,t=>win(t,69,78,190,195)*(.116+.56*gust(t)+.257*S(90,136,t))*(.85+.124*sin(1.74*t+side)+.116*sin(4.1*t+side)),.06)
 waveNoise(68,126,.0054,.82*side,720,4230,t=>win(t,68,79,187,194)*(.15+.42*gust(t)+.34*S(116,135,t))*(.85+.14*sin(1.2*t+side)),.11)
 waveNoise(87,106,.0046,.66*side,260,1650,t=>win(t,87,95,183,193)*(.49+.19*sin(2.3*t+side)+.45*win(t,124,135,170,174)),.15,.25)
}
for(let t of [80.6,82.4,159.69,161.7,163.51]){
 moveNoise(t,3.04,.019,.9,-.84,53,280,.2)
 leaves(t+.12,2.26,.33,.81,-.85)
}
for(let t of [89.65,108.16,118.31,129.54,133.69,144.41,170.08])chirp(t,uni(.83),.0046)
for(let i=0;i<113;i++)plop(91+80*rand(),.003+rand()*.005,uni(.86),.69+rand()*1.62)
for(let t of [174.4,176.9,179.1,181.45,183.76])rattle(t,.016,-.29+uni(.28))
for(let t of [181.82,183.24,184.42,186.91,193.88,195.26,196.66,197.85])chirr(t,-.39,.025*(1-S(195,199,t)),.72+uni(.05),.169)
console.log('Foley printed.')
// Eight non-coincident delay lines mixed by a lossless Householder reflection.
// Short all-pass diffusers soften discrete wall arrivals before the late tail.
for(let n of [359,563,719,1187]){
 let line=new Float32Array(n)
 for(let i=0,k=0;i<N;i++,k=(k+1===n?0:k+1)){
   let y=line[k]-.56*verb[i]
   line[k]=verb[i]+.56*y
   verb[i]=y
 }
}
let lines=[1489,1693,1997,2137,2473,2749,2879,3163].map(n=>new Float32Array(n))
let heads=new Int32Array(8),feedback=new Float32Array(8)
let room=.12
for(let i=0;i<N;i++){
 let x=verb[i],sum=0
 if(i%480===0)room=.68+.095*S(16,23,i/sr)+.06*S(65,130,i/sr)
 for(let j=0;j<8;j++){
   feedback[j]+=.53*(lines[j][heads[j]]-feedback[j])
   sum+=feedback[j]
 }
 for(let j=0;j<8;j++){
   lines[j][heads[j]]=room*(feedback[j]-sum*.25)+x*((j===0||j===3||j===6)?.47:-.268)
   if(++heads[j]===lines[j].length)heads[j]=0
 }
 L[i]+=(feedback[2]+feedback[5]-feedback[0]-feedback[7])*.312+feedback[1]*.134
 R[i]+=(feedback[4]+feedback[6]-feedback[3]-feedback[1])*.312+feedback[7]*.134
}
const block=240,peaks=new Float32Array(N/block+4)
let dcL=0,dcR=0,energy=0,trim=1
for(let i=0;i<N;i++){
 dcL+=.0031*(L[i]-dcL);dcR+=.0031*(R[i]-dcR)
 let l=L[i]-dcL,r=R[i]-dcR
 energy+=.00021*((l*l+r*r)*.5-energy)
 if(i%480===0)trim=key(i/sr,0,1.10,6.5,1.16,18,1.22,29,1.54,53,1.48,73,1.34,99,1.26,160,1.2,185,1.23,196,1.16,199,1)
 let comp=(1+energy/.007)**(-.25)*2.27*trim
 let a=comp*l,b=comp*r,k=Math.floor(i/block)
 peaks[k]=max(peaks[k],abs(a),abs(b))
 L[i]=a;R[i]=b
}
const out=new Float32Array(N*2)
let gain=1,pk=0
for(let i=0;i<N;i++){
 let k=Math.floor(i/block)
 let ceiling=.81/max(.81,peaks[k],peaks[k+1],peaks[k+2],peaks[k+3])
 gain+=(ceiling-gain)*(ceiling<gain?.014:.00019)
 let g=gain*(1-S(198.17,199.32,i/sr))
 for(let j=0;j<2;j++){
   let x=(j?R:L)[i]*g
   if(!Number.isFinite(x))throw Error('Nonfinite sample at '+i)
   pk=max(pk,abs(x));out[2*i+j]=x
 }
}
console.log('Peak',20*Math.log10(pk),'dBFS')
for(let start=0;start<200;start+=10){
 let sum=0
 for(let i=samples(start)*2;i<samples(start+10)*2;i++)sum+=out[i]*out[i]
 console.log(start+' s    RMS', (10*Math.log10(sum/(20*sr))).toFixed(1))
}
let status=spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-vn','-c:a','aac','-b:a','256k','-movflags','+faststart','-metadata','title=一路成形 · Little Circles','film/score.m4a'],{stdio:['pipe','inherit','inherit'],input:Buffer.from(out.buffer)})
if(status.error||status.status)throw status.error||Error('FFmpeg failed with '+status.status)
console.log('film/score.m4a • 48 kHz • 200 s stereo')
