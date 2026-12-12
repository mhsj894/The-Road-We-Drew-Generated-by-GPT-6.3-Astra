// Extract the actual delivered H.264 frames, not the JS preview.
const {execFileSync}=require('node:child_process')
const {createCanvas,loadImage}=require('./browser.cjs').local('@napi-rs/canvas'),fs=require('node:fs')
const reels=[
 [1.8,16.13,17.24,19.14,24.71,33.7,39.31,46.41,49.04,57.29,69.94,71.51,73.61,84.36,91.1],
 [93.94,95.56,96.89,98.48,100.48,107,109.61,110.64,119,123.9,125.8,131.7,135.84,137.64,141.39],
 [145.96,148.38,149.67,151.42,153.04,156.4,159.39,164.58,168.72,174.92,178.16,180.8,183.45,185.79,189.55,194.13,197.97,199.97]
]
const input='film/The_Road_We_Drew.mp4'
async function run(){
  let sheet=createCanvas(1440,5*270),ctx=sheet.getContext('2d')
  let p=0
  for(let [i,times] of reels.entries()){
   let canvas=createCanvas(1728,324*Math.ceil(times.length/3)),q=canvas.getContext('2d')
   for(let [k,t] of times.entries()){
    const buf=execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-ss',String(Math.min(199.965,Math.round(t*30)/30)),'-i',input,'-frames:v','1','-vf','scale=768:432:flags=lanczos','-c:v','png','-f','image2pipe','pipe:1'],{maxBuffer:2048000})
    let photo=await loadImage(buf)
    let x=k%3*576,y=Math.floor(k/3)*324
    q.drawImage(photo,x,y,576,324)
    q.fillStyle='#0d1729c9';q.fillRect(x,y,77,22);q.fillStyle='white';q.font='15px Consolas';q.fillText((Math.floor(t/60))+':'+(t%60).toFixed(2).padStart(5,'0'),x+4,y+16)
    if([[1,5,7,9,11,13],[1,4,6,9,13],[2,6,8,14]][i].includes(k)){
      ctx.drawImage(photo,480*(p%3),Math.floor(p/3)*270,480,270);p++
    }
   }
   fs.writeFileSync('review/reel'+(i+1)+'.jpg',canvas.toBuffer('image/jpeg',94))
  }
  fs.writeFileSync('review/storyboard.jpg',sheet.toBuffer('image/jpeg',96))
}
run().catch(e=>{console.error(e);process.exitCode=1})
