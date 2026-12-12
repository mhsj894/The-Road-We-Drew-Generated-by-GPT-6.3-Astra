// node tools/export.cjs [first-frame] [exclusive-end] 
// Export a deterministic elementary stream. Node 20+, playwright and local Edge.
const fs=require('node:fs'),cp=require('node:child_process'),{pathToFileURL}=require('node:url')
const {open}=require('./browser.cjs')
const first=+process.argv[2]||0,last=+process.argv[3]||6000
const file='review/take-'+first+'-'+last+'.h264'
async function run(){
 fs.mkdirSync('review',{recursive:true});fs.mkdirSync('film',{recursive:true})
 const {page,browser}=await open()
 try{
 await page.goto(pathToFileURL('render.html')+'?batch')
 const target=fs.openSync(file,'w'),start=Date.now()
 await page.exposeFunction('packet',(data,n)=>{
   fs.writeSync(target,Buffer.from(data,'base64'))
   if(n%300===0||n===last)console.log('frame',n,'of',last,((Date.now()-start)/1000).toFixed(2),'s')
 })
 try{
 await page.evaluate(async({first,last})=>{
   let config={codec:'avc1.640028',avc:{format:'annexb'},width:1920,height:1080,bitrate:21200000,framerate:30,latencyMode:'realtime',hardwareAcceleration:'prefer-hardware'}
   if(!(await VideoEncoder.isConfigSupported(config)).supported)config.hardwareAcceleration='no-preference'
   let count=first,err,pending=Promise.resolve(),chunk=''
   const enc=new VideoEncoder({error:e=>err=e,output:frame=>{
     if(Math.abs(frame.timestamp-Math.round(count*1e6/30))>12)err=new Error('Non-sequential frame '+count+' timestamp '+frame.timestamp)
     const b=new Uint8Array(frame.byteLength);frame.copyTo(b)
     for(let j=0;j<b.length;j+=24576)chunk+=String.fromCharCode(...b.subarray(j,j+24576))
     count++
     if(count%20===0||count===last){
       let text=btoa(chunk),n=count;chunk=''
       pending=pending.then(()=>packet(text,n))
     }
   }})
   enc.configure(config)
   for(let i=first;i<last;i++){
     frame(i/30)
     let f=new VideoFrame(out,{timestamp:Math.round(i*1e6/30),duration:33333})
     enc.encode(f,{keyFrame:i===first||i%60===0});f.close()
     if(i%4===3)await new Promise(ok=>setTimeout(ok,0))
     if(enc.encodeQueueSize>3||i-count>6)await enc.flush()
     if(i%60===59)await pending
     if(err)throw err
   }
   await enc.flush();await pending;enc.close()
   if(err||count!==last)throw err||new Error(count+' frames supplied')
 },{first,last})
 }finally{fs.closeSync(target)}
 }finally{await browser.close()}
 if(first===0&&last===6000)require('./mux.cjs')([file])
}
run().catch(err=>{console.error(err);process.exitCode=1})
