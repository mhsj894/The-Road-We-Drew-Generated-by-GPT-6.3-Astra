// Lens focus follows the rider. Compute the blur disc in inverse depth,
// then integrate in linear light without carrying a sharp rider into the background.
function makeLens(w,h){
 let target,quad,screen,opt
 function prepare(){
  target=new T.WebGLRenderTarget(w,h,{
    samples:4,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
    type:gl.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  })
  opt={film:{value:target.texture},distanceMap:{value:target.depthTexture},focus:{value:12},aperture:{value:0},px:{value:new T.Vector2(1/w,1/h)}}
  screen=new T.OrthographicCamera(-1,1,1,-1,0,2)
  quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:opt,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 vUv;
     void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D film,distanceMap;
    uniform float focus,aperture;
    varying vec2 vUv;
    uniform vec2 px;
    float disc(vec2 xy){
      float z=texture2D(distanceMap,xy).x;
      float invZ=mix(1./.055,1./180.,z);
      return clamp((abs(1.-focus*invZ)-.112)*aperture,0.,10.);
    }
    void main(){
      float r=disc(vUv);
      vec3 col=texture2D(film,vUv).rgb;
      if(r>.45){
        vec2 d=vec2(1.,0.);
        float n=1.;
        for(int i=0;i<24;i++){
          d=mat2(-.73737,.67549,-.67549,-.73737)*d;
          vec2 xy=vUv+px*d*r*sqrt((float(i)+.4)/24.);
          float a=smoothstep(.12,.6,disc(xy)/r);
          col+=texture2D(film,xy).rgb*a;
          n+=a;
        }
        col/=n;
      }
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }))
  quad.frustumCulled=false
 }
 return function(t,L){
   let strength=win(t,114,121,170,181)*(3.65+7.12*(L.tele||0))
   if(strength<.45||!gl.capabilities.isWebGL2){gl.render(scene,cam);return}
   if(!target)prepare()
   opt.focus.value=cam.position.distanceTo(V(L.cx,L.h,0))
   opt.aperture.value=strength
   gl.setRenderTarget(target)
   gl.render(scene,cam)
   gl.setRenderTarget(null)
   gl.render(quad,screen)
 }
}
