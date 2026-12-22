// Draws a 360 degree photo on a canvas with WebGL: one triangle covers the screen and the shader looks up each pixel's direction.
export function sphere(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: false })
  if (!gl) return null
  const program = gl.createProgram()
  const shader = (type: number, code: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, code)
    gl.compileShader(s)
    gl.attachShader(program, s)
  }
  shader(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}')
  shader(
    gl.FRAGMENT_SHADER,
    `precision highp float;varying vec2 uv;uniform sampler2D tex;uniform vec4 view;
    void main(){vec3 d=normalize(vec3(uv.x*view.z,uv.y,view.w));float a=view.y;
    d.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*d.yz;
    float u=fract(.5+(atan(d.x,d.z)+view.x)/6.2831853);
    gl_FragColor=texture2D(tex,vec2(u,.5-asin(clamp(d.y,-1.,1.))/3.14159265));}`,
  )
  gl.linkProgram(program)
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const view = gl.getUniformLocation(program, 'view')
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number

  let request = 0
  let yaw = 0, pitch = 0, zoom = 1, loaded = false
  function paint() {
    const r = Math.min(devicePixelRatio, 2)
    const w = Math.round(canvas.clientWidth * r), h = Math.round(canvas.clientHeight * r)
    if (!w || !h || !loaded) return
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
    gl!.viewport(0, 0, w, h)
    gl!.uniform4f(view, yaw, pitch, w / h, zoom * Math.max(1, (w / h) * 0.72))
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }
  return {
    paint,
    turn(x: number, y: number, z = 0) {
      yaw += x
      pitch = Math.max(-1.5, Math.min(1.5, pitch + y))
      zoom = Math.max(0.8, Math.min(3, zoom + z))
      paint()
    },
    async load(src: string) {
      const token = ++request
      let image: TexImageSource
      if ('createImageBitmap' in window) {
        // Decode (and shrink for phones with small textures) off the main thread, so the upload below is a plain copy.
        const blob = await (await fetch(src)).blob()
        if (token !== request) return
        let bitmap = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
        if (bitmap.width > max) {
          const big = bitmap
          bitmap = await createImageBitmap(big, { resizeWidth: max, resizeHeight: max / 2, resizeQuality: 'high' })
          big.close()
        }
        if (token !== request) { bitmap.close(); return }
        image = bitmap
      } else {
        const element = new Image()
        element.src = src
        await element.decode()
        if (token !== request) return
        image = element
        // Phones can hold smaller textures than the photo, so shrink it first.
        if (element.width > max) {
          const fit = document.createElement('canvas')
          Object.assign(fit, { width: max, height: max / 2 })
          fit.getContext('2d')!.drawImage(element, 0, 0, max, max / 2)
          image = fit
        }
      }
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      if (image instanceof ImageBitmap) image.close()
      yaw = pitch = 0
      zoom = 1
      loaded = true
      paint()
    },
  }
}
