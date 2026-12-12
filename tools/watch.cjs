// Decode and play the delivered file at 1x, including its last silent frames.
const {open}=require('./browser.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
;(async()=>{
 const {page,browser}=await open()
 try{
   await page.goto(pathToFileURL('index.html').href)
   await page.waitForFunction(()=>v.readyState>=3)
   await page.screenshot({path:'review/player.jpg',quality:93})
   await page.evaluate(()=>{
     window.logStart=performance.now();window.statusLog=[]
     for(const event of ['play','playing','pause','ended','error','waiting','stalled','seeking'])v.addEventListener(event,()=>statusLog.push({event,at:v.currentTime}))
     let tick=0
     v.addEventListener('timeupdate',()=>{if(v.currentTime>tick){console.log('playing',v.currentTime.toFixed(2),v.getVideoPlaybackQuality().totalVideoFrames);tick+=20}})
   })
   await page.click('#play')
   await page.waitForFunction(()=>v.ended||v.error,null,{timeout:245000,polling:180})
   let report=await page.evaluate(()=>{
     let {totalVideoFrames,droppedVideoFrames,corruptedVideoFrames}=v.getVideoPlaybackQuality()
     return {statusLog,width:v.videoWidth,height:v.videoHeight,time:v.currentTime,elapsed:(performance.now()-logStart)/1000,ended:v.ended,error:v.error?.message,totalVideoFrames,droppedVideoFrames,corruptedVideoFrames,decodedAudioBytes:v.webkitAudioDecodedByteCount}
   })
   console.log(report);if(!report.ended||report.time!==200||report.error||report.corruptedVideoFrames)throw Error('playback incomplete')
   await page.click('#replay');await page.waitForFunction(()=>v.currentTime>.4&&v.currentTime<2)
   await page.click('#play');await page.click('#sound')
   report.controls=await page.evaluate(()=>({paused:v.paused,replayed:v.currentTime<3,muted:v.muted}))
   console.log(report.controls)
   fs.writeFileSync('review/playback.json',JSON.stringify(report,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
