const args=new URLSearchParams(location.search), track=document.querySelector('audio'),button=document.querySelector('button')
function frame(t){
 p=main;save()
 if(t<28)room(t)
 else if(t<92.4)flatFilm(t)
 if(t>89.82){
  if(!gl)initStage(1920,1080)
  showStage(t,lens(t),S(89.82,92.4,t))
 }
 pop()
}
if(args.has('batch'))button.hidden=true
else {
 frame(0);initStage(1920,1080)
 frame(162.4);frame(0)
 let request
 function tick(){
   frame(track.currentTime)
   if(!track.paused)request=requestAnimationFrame(tick)
 }
 async function run(){
   if(track.ended)track.currentTime=0
   await track.play();button.hidden=true;cancelAnimationFrame(request);tick()
 }
 function toggle(){if(track.paused)run();else {track.pause();button.hidden=false}}
 button.onclick=toggle;out.onclick=toggle
 track.onended=()=>{frame(200);button.hidden=false;button.textContent='↻　重映'}
 document.onkeydown=e=>{
   if(e.code==='Space'){e.preventDefault();toggle()}
   else if(e.key==='m')track.muted=!track.muted
   else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){track.currentTime=clamp(track.currentTime+(e.key==='ArrowRight'?5:-5),0,200);frame(track.currentTime)}
 }
}
