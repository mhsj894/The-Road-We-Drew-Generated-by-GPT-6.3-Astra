// Re-light and reframe an instant of the pier for the *external* sleeve.
const {open}=require('./browser.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
async function cover(){
 const {browser,page}=await open()
 try{
   await page.goto(pathToFileURL('render.html')+'?batch')
   let data=await page.evaluate(()=>{
      initStage(1920,1080)
      let t=161.22,L=lens(t)
      Object.assign(L,{yaw:.072,cx:x5(t)-1.881,w:8.66,h:1.724,pitch:.098,tele:0})
      showStage(t,L)
      let wash=p.createLinearGradient(0,0,1380,0)
      wash.addColorStop(0,'#0b122bf2');wash.addColorStop(.47,'#141939dc');wash.addColorStop(.71,'#171d3d63');wash.addColorStop(1,'#191b3300')
      rect(0,0,W,H,wash)
      let title='一路成形'
      p.shadowColor='#091132a0';p.shadowBlur=12
      p.letterSpacing='8px'
      label(title,130,459,146,'#fffbeb','left','Noto Serif SC',580)
      p.shadowBlur=0
      p.letterSpacing='10px'
      label('THE ROAD WE DREW',136,606,37,'#ffdda0','left','Georgia',400)
      p.letterSpacing='0px'
      let g=p.createLinearGradient(112,0,806,0)
      g.addColorStop(0,'#fbd18400');g.addColorStop(.28,'#fbd184');g.addColorStop(1,'#fbd184')
      path('M108 330 Q279 319 390 328 Q422 331 451 328 Q476 325 491 331 Q592 341 700 325',null,g,2.7)
      for(let j of [0,1]){
        save(652+41*j,312,1,-.24)
        p.beginPath();for(let i=0;i<=90;i++){let a=TAU*i/90,r=13.6+.49*sin(4*a+j);p.lineTo(r*cos(a),r*sin(a))}style(null,'#ffdc9a',2.4)
        pop()
      }
      line('#ffdc9a',2.4,652,312,667,296,685,295,672,310,652,312,667,296,672,310)
      line('#ffdc9a',2.4,693,312,683,289,690,288)
      line('#ffdc9a',2.6,662,295,670,294)
      return out.toDataURL('image/jpeg',.963).split(',')[1]
   })
   fs.writeFileSync('film/cover.jpg',Buffer.from(data,'base64'))
 }finally{await browser.close()}
}
cover().catch(e=>{console.error(e);process.exitCode=1})
