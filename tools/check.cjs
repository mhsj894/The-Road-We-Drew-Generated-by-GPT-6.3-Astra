const {open}=require('./browser.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
async function check(){
 const {browser,page}=await open()
 await page.goto(pathToFileURL('render.html')+'?batch')
 const list=process.argv.slice(2).map(Number)
 const times=list.length?list:[3,15.95,17.14,18.86,22.33,26.75,31.92,39.25,46.45,57,69.9,71.5,84,89,91,94.12,96.75,99.84,105,109.65,111.32,118,122.7,123.91,125.9,132.56,135.93,137.05,141.26,145.75,148.31,149.82,151.17,153.22,157.3,160.4,164.48,169.6,173.3,176.8,179,181.53,184.2,188.8,193.9,197.8]
 let group=list.length?list.length:12
 for(let i=0;i<times.length;i+=group){
 const {jpg,stats}=await page.evaluate(({times,cols})=>{
    const cw=cols===1?1920:576,ch=cw*9/16,canvas=surface(cw*cols,ch*Math.ceil(times.length/cols)),ctx=canvas.getContext('2d')
    for(let [i,t] of times.entries()){
      frame(t);let x=i%cols*cw,y=Math.floor(i/cols)*ch;ctx.drawImage(out,x,y,cw,ch)
      if(cols>1){ctx.fillStyle='#12223b';ctx.fillRect(x,y,59,20);ctx.fillStyle='white';ctx.font='14px monospace';ctx.fillText(t,x+3,y+15)}
    }
    return {jpg:canvas.toDataURL('image/jpeg',.94).split(',')[1],stats:gl&&gl.info.render}
 },{times:times.slice(i,i+group),cols:group===1?1:group===2||group===4?2:3})
 let file='review/'+(list.length?(list.length===1?'still'+list[0]:'sample'):'check'+i)+'.jpg'
 fs.writeFileSync(file,Buffer.from(jpg,'base64'))
 console.log(file,stats)
 }
 await browser.close()
}
check().catch(e=>{console.error(e);process.exit(1)})
