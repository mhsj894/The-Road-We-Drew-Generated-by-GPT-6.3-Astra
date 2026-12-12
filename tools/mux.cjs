const cp=require('node:child_process'),fs=require('node:fs')
function mux(files){
 let dest='film/The_Road_We_Drew.mp4'
 cp.execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-fflags','+genpts','-framerate','30','-f','h264','-i','concat:'+files.join('|'),'-i','film/score.m4a','-map','0:v:0','-map','1:a:0','-c','copy','-bsf:v','h264_metadata=video_full_range_flag=1:matrix_coefficients=6:colour_primaries=1:transfer_characteristics=13','-video_track_timescale','30','-movflags','+faststart','-metadata','title=一路成形 · THE ROAD WE DREW',dest],{stdio:'inherit'})
 let s=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_streams','-of','json',dest]))
 let v=s.streams[0],a=s.streams[1]
 console.log(v.codec_name,v.width,v.height,v.nb_frames,v.duration,a.codec_name,a.duration)
 if(v.nb_frames!=6000||v.width!=1920||v.height!=1080||Math.abs(+a.duration-200)>.06)throw Error('Output verification failed')
 cp.execFileSync('ffmpeg',['-v','error','-xerror','-i',dest,'-f','null','-'],{stdio:'inherit'})
 console.log('All frames decoded.')
}
module.exports=mux;if(require.main===module)mux(process.argv.slice(2))
