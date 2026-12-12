// Evaluate the moving hook, ring and actual upper bill geometry at 30 Hz.
const {open}=require('./browser.cjs'),{pathToFileURL}=require('node:url'),fs=require('node:fs')
;(async()=>{
 const {browser,page}=await open()
 try{
   await page.goto(pathToFileURL('render.html')+'?batch')
   const result=await page.evaluate(()=>{
     const sheet=surface(1320,800),ctx=sheet.getContext('2d'),distances=[]
     let j=0
     for(let i=4448;i<=4535;i++){
       let t=i/30
       frame(t)
       let lamp=lightPosition(t),handle=V(lamp[0]+.196*sin(lamp[3]),lamp[1]+.196*cos(lamp[3]),lamp[2])
       let error=Infinity
       actors3.traverseVisible(ob=>{
         const pts=ob.geometry?.attributes?.position
         if(pts?.count!==239*65)return
         const tip=V().fromBufferAttribute(pts,238*65+16).applyMatrix4(ob.matrixWorld)
         error=Math.min(error,tip.distanceTo(handle))
       })
       distances.push(error)
       if((i-4448)%8===0||i===4535){
         const [x,y]=project(...handle.toArray())
         ctx.drawImage(out,x-151,y-59,302,184,j%4*330,Math.floor(j/4)*266,330,201)
         ctx.fillStyle='#162435';ctx.fillRect(j%4*330,Math.floor(j/4)*266+201,330,65)
         ctx.fillStyle='white';ctx.font='22px monospace';ctx.fillText(t.toFixed(3)+' s',j%4*330+16,Math.floor(j/4)*266+242)
         j++
       }
     }
     return {frames:distances.length,maxGapMm:Math.round(Math.max(...distances)*1e4)/10,jpg:sheet.toDataURL('image/jpeg',.94).split(',')[1]}
   })
   const {jpg,...report}=result
   fs.writeFileSync('review/contact.jpg',Buffer.from(jpg,'base64'))
   console.log(report)
   if(!Number.isFinite(report.maxGapMm)||report.maxGapMm>14)throw Error('Bill outside the grip tolerance')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
