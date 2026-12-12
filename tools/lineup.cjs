// A six-frame contact print, cropped from the MP4 itself (no re-rendering or compositing).
// Rebuild after the final encode with node tools/lineup.cjs.
'use strict'
const {execFileSync}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path')
const {createCanvas,loadImage}=require('./browser.cjs').local('@napi-rs/canvas')
const root=path.resolve(__dirname,'..')
const source=path.join(root,'film','The_Road_We_Drew.mp4')
const target=path.join(root,'review','lineup.jpg')
// Time in seconds, caption, horizontal centre, top and height on a 1920 x 1080 master.
// Each crop preserves some of the riverbank and holds the ground line near 91%.
const shots=[
 [37.1,'线稿',827,68,877],
 [55.4,'平涂',842,8,970],
 [80.3,'纸片',876,119,793],
 [113.7,'低多边形',893,32,904],
 [130.3,'白羽',821,103,904],
 [163.9,'灰羽',861,84,967]
]
function extract(t){
  const png=execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-ss',String(t),
    '-i',source,'-map','0:v:0','-frames:v','1','-c:v','png','-f','image2pipe','pipe:1'],
    {maxBuffer:16*1024*1024,windowsHide:true})
  return loadImage(png)
}
async function printLineup(frameAt=extract){
 const cell=1080,h=860,gutter=24,side=36,top=36,caption=96,rowGap=18
 const width=side*2+3*cell+2*gutter,height=top+2*(h+caption)+rowGap+12
 const canvas=createCanvas(width,height),ctx=canvas.getContext('2d')
 ctx.fillStyle='#f6f2e9'
 ctx.fillRect(0,0,width,height)
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality='high'
 ctx.textBaseline='middle'
 for(let [i,[time,title,cx,sy,sh]] of shots.entries()){
   const image=await frameAt(time)
   const x=side+i%3*(cell+gutter),y=top+Math.floor(i/3)*(h+caption+rowGap)
   const sw=sh*cell/h,sx=cx-sw/2
   if(image.width!==1920||image.height!==1080||sx<0||sy<0||sx+sw>image.width||sy+sh>image.height)
      throw Error('Expected an uncropped 1920 x 1080 master at '+time+'s.')
   ctx.drawImage(image,sx,sy,sw,sh,x,y,cell,h)
   const baseline=y+h+caption/2
   ctx.textAlign='left'
   ctx.font='bold 44px "Segoe UI",sans-serif'
   ctx.fillStyle='#a4542d'
   ctx.fillText('G'+i,x+3,baseline)
   ctx.font='bold 42px "Noto Serif SC","Microsoft YaHei",serif'
   ctx.fillStyle='#1e3037'
   ctx.fillText(title,x+101,baseline)
   ctx.textAlign='right'
   ctx.font='33px "Consolas",monospace'
   ctx.fillStyle='#646c69'
   const tc=String(Math.floor(time/60)).padStart(2,'0')+':'+(time%60).toFixed(1).padStart(4,'0')
   ctx.fillText(tc,x+cell-3,baseline+1)
 }
 return canvas
}
if(require.main===module)printLineup().then(canvas=>{
 fs.mkdirSync(path.dirname(target),{recursive:true})
 fs.writeFileSync(target,canvas.toBuffer('image/jpeg',96))
 console.log('review/lineup.jpg',canvas.width+' × '+canvas.height)
}).catch(e=>{console.error(e);process.exitCode=1})
module.exports={printLineup}
