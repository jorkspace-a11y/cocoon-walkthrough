import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../useScrollRect'
import { scrolling } from './scrolling'

// A slow mesh gradient behind the investment section (V28; the client asked for "a nice gradient, not only black",
// after the Paper Mesh Gradient on 21st.dev). Four colours of the site, teak green, moss, clay and ink, drift around
// each other. Drawn at a quarter of the screen's pixels, since a soft gradient needs no more, and only while the
// section is on screen. Reduce motion: one still frame. Without WebGL the still picture under it shows.
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;
const vec3 c0=vec3(.12,.25,.18);const vec3 c1=vec3(.30,.22,.12);const vec3 c2=vec3(.17,.20,.15);const vec3 c3=vec3(.05,.06,.045);
vec2 p(float a,float b,float s){return vec2(.5+.38*sin(t*s+a),.5+.34*cos(t*s*.8+b));}
void main(){vec2 u=gl_FragCoord.xy/r;u.x*=r.x/r.y;float k=r.x/r.y;
u+=.06*vec2(sin(u.y*3.1+t*.21),cos(u.x*2.7-t*.17));
vec2 a=p(0.,1.,.11);a.x*=k;vec2 b=p(2.1,.4,.09);b.x*=k;vec2 c=p(4.2,2.5,.13);c.x*=k;vec2 d=p(1.3,3.9,.07);d.x*=k;
float wa=1./pow(distance(u,a)+.05,2.2),wb=1./pow(distance(u,b)+.05,2.2),wc=1./pow(distance(u,c)+.05,2.2),wd=1./pow(distance(u,d)+.05,2.2);
vec3 col=(c0*wa+c1*wb+c2*wc+c3*wd)/(wa+wb+wc+wd);
float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
gl_FragColor=vec4(col+(g-.5)*.018,1.);}`
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

export default function MeshBg() {
  const ref = useRef<HTMLCanvasElement>(null)
  const quiet = useReducedMotion()
  useEffect(() => {
    const cv = ref.current
    const gl = cv?.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' })
    if (!cv || !gl) return
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()!
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p')
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't')
    let raf = 0, on = false, clock = 40, last = 0
    const draw = () => { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, clock); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
    const size = () => {
      const s = 0.5
      cv.width = Math.max(2, Math.round(cv.clientWidth * s)); cv.height = Math.max(2, Math.round(cv.clientHeight * s))
      draw()
      cv.dataset.ready = ''
    }
    // About 30 frames a second, none while the page scrolls (the clock waits too, so nothing jumps after).
    const tick = (now: number) => {
      raf = 0
      if (!on || quiet) return
      if (scrolling(now)) last = 0
      else if (!last || now - last > 30) {
        if (last) clock += Math.min(0.05, (now - last) / 1000)
        last = now
        draw()
      }
      raf = requestAnimationFrame(tick)
    }
    const ro = new ResizeObserver(size)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting; last = 0
      if (on && !quiet && !raf) raf = requestAnimationFrame(tick)
    })
    io.observe(cv)
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf) }
  }, [quiet])
  return <canvas ref={ref} className="v-mesh" aria-hidden="true" />
}
