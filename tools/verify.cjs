// Compare the decoded MP4 with the live timeline at matching cinematographic cues.
const {open}=require('./browser.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
;(async()=>{
 let {page,browser}=await open()
 try{
   // A virtual origin lets canvas sample the encoded video without changing the browser's security flags.
   const path=require('node:path'),mp4=fs.readFileSync('film/The_Road_We_Drew.mp4')
   await page.route('**/*',route=>{
     const req=route.request(),url=new URL(req.url()),file=url.pathname.slice(1)
     if(url.hostname!=='screen.test'||!/^((lib|src|film)\/)?[a-zA-Z0-9_.-]+$/.test(file))return route.abort()
     if(file.endsWith('.mp4')){
       let [,a,b]=(req.headers().range||'bytes=0-').match(/bytes=(\d+)-(\d*)/)
       a=Number(a);b=Math.min(Number(b)||mp4.length-1,a+12000000)
       return route.fulfill({status:206,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Range':'bytes '+a+'-'+b+'/'+mp4.length},body:mp4.subarray(a,b+1)})
     }
     return fs.existsSync(file)?route.fulfill({path:path.resolve(file)}):route.abort()
   })
   await page.goto('https://screen.test/render.html')
   await page.click('#start');await page.waitForFunction(()=>track.currentTime>.25)
   await page.keyboard.press('Space')
   let results=await page.evaluate(async()=>{
     if(!track.paused||!gl)throw Error('Live projection did not pause')
     const v=document.createElement('video');v.src='film/The_Road_We_Drew.mp4';v.muted=true;v.preload='auto'
     await new Promise((ok,fail)=>{v.onloadeddata=ok;v.onerror=fail})
     let c=surface(480,270).getContext('2d',{willReadFrequently:true})
     function pixels(el){c.drawImage(el,0,0,480,270);return c.getImageData(0,0,480,270).data}
     let comparisons=[]
     for(let t of [3,16.1,17.2,19.1,25,33,39,46.4,56.9,70.2,71.5,84.1,91.2,95.4,100,109.7,124,131.2,135.8,141.2,148.4,149.9,151.2,159.4,164.4,178.2,182.1,184.3,188.5,193.5,197.9,199.9]){
       await new Promise(ok=>{v.onseeked=ok;v.currentTime=t+.009})
       frame(t)
       const a=pixels(out),b=pixels(v)
       let sum=0
       for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i])
       comparisons.push({t,avgRGBDifference:+(sum*4/(3*a.length)).toFixed(3)})
     }
     return {duration:track.duration,renderer:gl.getContext().getParameter(gl.getContext().getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),comparisons}
   })
   console.log(results)
   fs.writeFileSync('review/comparison.json',JSON.stringify(results,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
