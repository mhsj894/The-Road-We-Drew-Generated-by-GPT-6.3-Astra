const path=require('node:path')
function local(id){
 try{return require(id)}catch{return require(path.resolve(path.dirname(process.execPath),'../node_modules',id))}
}
async function open(){
 const {chromium}=local('playwright')
 const opts={headless:true,channel:process.env.BROWSER||'msedge',args:['--enable-gpu','--ignore-gpu-blocklist','--enable-webgl','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-accelerated-2d-canvas','--autoplay-policy=no-user-gesture-required']}
 const browser=await chromium.launch(opts)
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 page.on('pageerror',e=>console.error(e))
 page.on('console',s=>{if(s.type()!=='warning') console.log(s.text())})
 return {browser,page}
}
module.exports={local,open}
if(require.main===module)(async()=>{let {browser,page}=await open()
await page.goto('file:///'+process.cwd().replaceAll('\\','/')+'/lib/THREE-LICENSE.txt')
console.log(await page.evaluate(async()=>{let c=document.createElement('canvas'),g=c.getContext('webgl2')
return [g&&g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),typeof VideoEncoder,await VideoEncoder.isConfigSupported({codec:'avc1.640028',avc:{format:'annexb'},width:1920,height:1080,framerate:30,bitrate:16000000,hardwareAcceleration:'prefer-hardware'})]}))
await browser.close()})().catch(e=>{console.error(e);process.exit(1)})
