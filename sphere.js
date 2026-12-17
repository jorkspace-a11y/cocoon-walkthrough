let gl,program,yaw=0,pitch=0,fov=1,serial=0,drag,flat
function setup(c){
 gl=location.protocol==='file:'?null:c.getContext('webgl',{alpha:false})
 if(!gl){flat=c.getContext('2d');return}
 program=gl.createProgram()
 function shader(type,code){
 const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){uv=p;gl_Position=vec4(p,0.,1.);}')
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;uniform sampler2D tex;uniform vec4 view;
 void main(){
 vec3 d=normalize(vec3(uv.x*view.z,uv.y,view.w));
 float a=view.y;
 d.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*d.yz;
 float u=fract(.5+(atan(d.x,d.z)+view.x)/6.2831853);
 gl_FragColor=texture2D(tex,vec2(u,.5-asin(clamp(d.y,-1.,1.))/3.14159265));
 }`)
 gl.linkProgram(program);gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
}
async function loadSphere(url){
 const token=++serial,c=sphere
 el('status').textContent='Loading view…'
 try{
 if(!gl&&!flat)setup(c)
 let image=new Image();image.src=url;await image.decode()
 if(token!==serial||mode!=='pano')return
 const max=gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):4096
 if(image.width>max){
 const tmp=document.createElement('canvas');tmp.width=max;tmp.height=max/2
 tmp.getContext('2d').drawImage(image,0,0,tmp.width,tmp.height);image=tmp
 }
 if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
 else flat.image=image
 yaw=pitch=0;fov=1;paint();el('status').textContent=''
 }catch(e){if(token===serial&&mode==='pano')el('status').textContent='View unavailable. Select another room.';console.error(e)}
}
function paint(){
 const c=sphere,r=Math.min(devicePixelRatio,2)
 if(!c.clientHeight)return
 const w=Math.round(c.clientWidth*r),h=Math.round(c.clientHeight*r)
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 if(gl){
 gl.viewport(0,0,w,h);gl.uniform4f(gl.getUniformLocation(program,'view'),yaw,pitch,w/h,fov*Math.max(1,w/h*.72));gl.drawArrays(gl.TRIANGLES,0,3)
 }else if(flat?.image){
 const size=Math.max(w,h*2)*2*fov,x=w/2-size/2-(yaw%(2*Math.PI))*size/(2*Math.PI)
 for(let i=-2;i<=2;i++)flat.drawImage(flat.image,x+i*size,Math.max(h-size/2,Math.min(0,h/2-size/4+pitch*size/(2*Math.PI))),size,size/2)
 }
}
function turn(x,y,z=0){yaw+=x;pitch=Math.max(-1.5,Math.min(1.5,pitch+y));fov=Math.max(.8,Math.min(3,fov+z));paint()}
const surface=document.getElementById('sphere')
surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
surface.onpointermove=e=>{if(!drag)return;const k=2.2/(surface.clientHeight*fov);turn((drag[0]-e.clientX)*k,(e.clientY-drag[1])*k);drag=[e.clientX,e.clientY]}
surface.onlostpointercapture=()=>drag=null
surface.onwheel=e=>{e.preventDefault();turn(0,0,-e.deltaY*.001)}
document.querySelectorAll('#zoom button').forEach((b,i)=>b.onclick=()=>turn(0,0,i?.28:-.28))

