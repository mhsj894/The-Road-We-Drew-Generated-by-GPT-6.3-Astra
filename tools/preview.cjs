// Full duration web edition. Keep the soundtrack bit-for-bit.
const {execFileSync}=require('node:child_process')
const {statSync}=require('node:fs')
process.chdir(require('node:path').resolve(__dirname,'..'))
const master='film/The_Road_We_Drew.mp4',output='film/preview.mp4'
execFileSync('ffmpeg',[
 '-hide_banner','-y','-i',master,
 '-vf','scale=1920:1080:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
 '-c:v','libx264','-preset','medium','-crf','18','-maxrate','3300k','-bufsize','6500k','-threads','8','-g','60',
 '-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
 '-c:a','copy','-movflags','+faststart','-video_track_timescale','30000',output
],{stdio:'inherit'})
const {streams:[v,a]}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',output]))
if(statSync(output).size>=100*1024*1024||v.nb_frames!='6000'||v.width!==1920||v.height!==1080||v.duration!=200||a.duration!=200)throw Error('Preview verification failed')
console.log(output,v.width,v.height,v.nb_frames,v.duration,a.duration)
