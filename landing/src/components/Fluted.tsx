import { useEffect, useRef } from 'react'
import { calm } from '../useScrollRect'

// A picture behind reeded glass: each rib holds a squeezed slice of the image, stretched into vertical streaks,
// and the ribs bend harder near the pointer. Falls back to the plain picture without WebGL.
const FRAG = `precision mediump float;
uniform sampler2D tex;uniform vec2 res;uniform vec2 img;uniform vec3 m;uniform float rib;
void main(){
  vec2 p=gl_FragCoord.xy;
  float l=fract(p.x/rib);float i=floor(p.x/rib);
  float near=m.z*exp(-pow((p.x-m.x)/(res.x*.16),2.)-pow((p.y-m.y)/(res.y*.6),2.));
  float bend=.5+near*1.8;
  float x=(i+.5)*rib+(l-.5)*rib*(1.+bend*2.);
  float y=p.y+(l-.5)*(l-.5)*res.y*(.06+near*.3);
  vec2 uv=vec2(x,y)/res;
  float ra=res.x/res.y,ia=img.x/img.y;
  uv=(uv-.5)*(ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.))+.5;
  vec3 c=texture2D(tex,clamp(vec2(uv.x,1.-uv.y),0.,1.)).rgb;
  float shade=.8+.32*sin(l*3.14159)-.22*smoothstep(.9,1.,l);
  gl_FragColor=vec4(c*shade,1.);
}`

export default function Fluted({ src }: { src: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = canvas.current
    const gl = c?.getContext('webgl', { alpha: false })
    if (!c || !gl) return
    const program = gl.createProgram()
    for (const [type, code] of [
      [gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, code)
      gl.compileShader(s)
      gl.attachShader(program, s)
    }
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    const u = (name: string) => gl.getUniformLocation(program, name)
    const mouse = { x: 0, y: 0, z: 0, to: 0 }
    let raf = 0, size = [1, 1]

    const draw = () => {
      raf = 0
      const r = Math.min(devicePixelRatio, 1.5)
      const w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r)
      if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h })
      mouse.z += (mouse.to - mouse.z) * 0.1
      gl.viewport(0, 0, w, h)
      gl.uniform2f(u('res'), w, h)
      gl.uniform2f(u('img'), size[0], size[1])
      gl.uniform3f(u('m'), mouse.x * r, h - mouse.y * r, mouse.z)
      gl.uniform1f(u('rib'), Math.max(14, w / 46))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (Math.abs(mouse.to - mouse.z) > 0.01) raf = requestAnimationFrame(draw)
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const image = new Image()
    image.src = src
    image.decode().then(() => {
      size = [image.width, image.height]
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      c.style.opacity = '1'
      schedule()
    }, () => {})
    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect()
      const inside = e.clientY > b.top && e.clientY < b.bottom
      Object.assign(mouse, { x: e.clientX - b.left, y: e.clientY - b.top, to: inside && e.pointerType === 'mouse' ? 1 : 0 })
      if (inside || mouse.z > 0.01) schedule()
    }
    if (!calm()) addEventListener('pointermove', move, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
    }
  }, [src])

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden bg-cover bg-center" style={{ backgroundImage: `url(${src})` }}>
      <canvas ref={canvas} className="size-full opacity-0 transition-opacity duration-500" />
      <div className="absolute inset-0 bg-[#0a0a0a]/50" />
    </div>
  )
}
