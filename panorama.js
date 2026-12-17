/* Elegant Cocoon and Kokoon. Camera angles are measured from the centre of each equirectangular render. */
(() => {
  'use strict';

  const rooms = {
    // landscape yaw, portrait yaw, pitch and landscape/portrait vertical fields of view, in degrees
    exterior: [0, 4, 4, 86, 108],
    lounge: [18, 6, -10, 86, 101],
    suite: [-3, -3, -4, 80, 108],
    bath: [-10, 6, -3, 81, 98],
    'k-exterior': [0, 6, -7, 86, 110],
    'k-terrace': [-4, -4, -10, 90, 106],
    'k-lounge': [-25, -23, -7, 89, 105],
    'k-study': [-2, -2, -2, 86, 103],
    'k-suite': [-3, -3, -7, 94, 109],
    'k-bath': [0, 0, 0, 94, 108]
  };
  const base = new URL('assets/pano/', document.currentScript?.src || document.baseURI);
  const radians = Math.PI / 180;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  let active;

  // One full-screen triangle. Each fragment casts its own ray through a perspective camera.
  const vertex = `
    attribute vec2 xy;
    varying vec2 screen;
    void main() {
      screen = xy;
      gl_Position = vec4(xy, 0., 1.);
    }
  `;
  const fragment = `
    precision highp float;
    uniform sampler2D panorama;
    uniform vec2 fov;
    uniform vec2 tilt;
    uniform float yaw;
    varying vec2 screen;
    void main() {
      vec2 point = screen * fov;
      float y = point.y * tilt.x + tilt.y;
      float z = tilt.x - point.y * tilt.y;
      float lon = atan(point.x, z) + yaw;
      float lat = atan(y, length(vec2(point.x, z)));
      vec2 uv = vec2(fract(.5 + lon / 6.28318530718), .5 - lat / 3.14159265359);
      gl_FragColor = texture2D(panorama, uv);
    }
  `;

  function renderer(canvas, image, signal) {
    const gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:false, stencil:false});
    if (!gl || gl.isContextLost()) throw new Error('WebGL unavailable');
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    const texture = gl.createTexture();
    signal.addEventListener('abort', () => {
      gl.useProgram(null);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    }, {once:true});
    for (const [kind, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const index = gl.getAttribLocation(program, 'xy');
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, 2, gl.FLOAT, false, 0, 0);
    const fov = gl.getUniformLocation(program, 'fov');
    const tilt = gl.getUniformLocation(program, 'tilt');
    const yaw = gl.getUniformLocation(program, 'yaw');
    const target = gl.TEXTURE_2D;
    gl.bindTexture(target, texture);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const maxWidth = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    if (image.naturalWidth > maxWidth) {
      const small = document.createElement('canvas');
      small.width = maxWidth;
      small.height = maxWidth / 2;
      small.getContext('2d').drawImage(image, 0, 0, small.width, small.height);
      image = small;
    }
    gl.texImage2D(target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    if (gl.getError() !== gl.NO_ERROR) throw new Error('Panorama texture unavailable');
    return (x, y, tan) => {
      const aspect = canvas.width / canvas.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(fov, tan * aspect, tan);
      gl.uniform2f(tilt, Math.cos(y * radians), Math.sin(y * radians));
      gl.uniform1f(yaw, x * radians);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  function camera(canvas, view, draw, signal) {
    const on = (name, fn, options) => canvas.addEventListener(name, fn, {...options, signal});
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const initial = {cursor:canvas.style.cursor, touchAction:canvas.style.touchAction};
    Object.assign(canvas.style, {cursor:'grab', touchAction:'none'});
    let x = 0, y = view[2], scale = 1;
    let vx = 0, vy = 0, raf = 0, lastFrame = 0, lastMove = 0;
    const pointers = new Map();
    const aspect = () => canvas.width / canvas.height;
    const blend = (wide, tall) => tall + (wide - tall) * clamp((aspect() - .6) / .9, 0, 1);
    const span = () => {
      const angle = blend(view[3], view[4]);
      return Math.min(Math.tan(angle * radians / 2) / scale, 2 / aspect(), 1.45);
    };
    function shift(dx, dy) {
      x = (x + dx) % 360;
      y = clamp(y + dy, -79, 79);
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function stop() { vx = vy = 0; }
    let lastScale=-1;
    function informZoom(){
      if(lastScale===scale)return;
      lastScale=scale;
      canvas.dispatchEvent(new CustomEvent('magnification',{detail:scale}));
    }
    function frame(time) {
      raf = 0;
      informZoom();
      const dt = clamp(time - lastFrame, 1, 36);
      lastFrame = time;
      if (!pointers.size && Math.abs(vx) + Math.abs(vy) > .002) {
        shift(vx * dt, vy * dt);
        const decay = Math.exp(-dt / 160);
        vx *= decay;
        vy *= decay;
        schedule();
      }
      draw(x + blend(view[0], view[1]), y, span());
    }
    function resize() {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2, 3200 / Math.max(w, h));
      const width = Math.max(1, Math.round(w * ratio));
      const height = Math.max(1, Math.round(h * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      draw(x + blend(view[0], view[1]), y, span());
    }
    function zoom(delta) {
      stop();
      scale = clamp(scale * Math.pow(1.22, delta), .78, 3.4);
      schedule();
    }
    function pinch() {
      const [a, b] = pointers.values();
      return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
    }
    on('pointerdown', event => {
      if (event.button !== 0 || pointers.size >= 2) return;
      canvas.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, event);
      canvas.style.cursor = 'grabbing';
      lastMove = event.timeStamp;
      stop();
    });
    on('pointermove', event => {
      const prev = pointers.get(event.pointerId);
      if (!prev) return;
      const previousSize = pointers.size === 2 ? pinch() : 0;
      pointers.set(event.pointerId, event);
      if (previousSize) {
        scale = clamp(scale * pinch() / previousSize, .78, 3.4);
      } else {
        const pixel = 2 * span() / radians / Math.max(1, canvas.clientHeight);
        const dx = (prev.clientX - event.clientX) * pixel;
        const dy = (event.clientY - prev.clientY) * pixel;
        shift(dx, dy);
        const dt = Math.max(8, event.timeStamp - lastMove);
        vx = vx * .55 + .45 * clamp(dx / dt, -.25, .25);
        vy = vy * .55 + .45 * clamp(dy / dt, -.25, .25);
      }
      lastMove = event.timeStamp;
      schedule();
    });
    function release(event) {
      if (!pointers.delete(event.pointerId)) return;
      if (pointers.size || event.timeStamp - lastMove > 85 || reducedMotion.matches || event.type !== 'pointerup') stop();
      if (!pointers.size) canvas.style.cursor = 'grab';
      schedule();
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) on(name, release);
    on('wheel', event => {
      event.preventDefault();
      event.stopPropagation();
      const unit = event.deltaMode === 0 ? 1 : event.deltaMode === 1 ? 16 : 100;
      zoom(clamp(-event.deltaY * unit / 100, -2, 2));
    }, {passive:false});
    const observer = new ResizeObserver(resize);
    signal.addEventListener('abort', () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      Object.assign(canvas.style, initial);
    }, {once:true});
    observer.observe(canvas);
    resize();
    informZoom();
    return {
      zoom,
      magnification(n){stop();scale=clamp(n,.78,3.4);schedule();},
      pan(dx, dy) { stop(); shift(dx, dy); schedule(); },
      reset() { stop(); x = 0; y = view[2]; scale = 1; schedule(); }
    };
  }

  function close() {
    active?.controller.abort();
    active = null;
  }

  function open(canvas, room, onReady, onError) {
    close();
    if (!Object.hasOwn(rooms, room)) return onError?.(new Error('Unknown panorama'));
    const controller = new AbortController();
    const {signal} = controller;
    active = {controller};
    function failed(error) {
      if (signal.aborted) return;
      close();
      onError?.(error);
    }
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      failed(new Error('WebGL context lost'));
    }, {signal});
    // The texture is in its own classic script so it can be loaded on demand
    // without fetch, cross-origin permissions or a local development server.
    const script = document.createElement('script');
    const image = new Image();
    script.src = new URL(room + '.js', base).href;
    script.onPanorama = data => { image.src = data; };
    script.onload = () => {
      script.remove();
      if (!image.src) failed(new Error('Missing panorama'));
    };
    script.onerror = () => failed(new Error('Unable to load panorama'));
    image.onerror = () => failed(new Error('Unable to decode panorama'));
    image.onload = () => {
      if (signal.aborted) return;
      try {
        const draw = renderer(canvas, image, signal);
        active.controls = camera(canvas, rooms[room], draw, signal);
      } catch (error) {
        failed(error);
        return;
      }
      image.removeAttribute('src');
      onReady?.();
    };
    signal.addEventListener('abort', () => {
      script.onPanorama = script.onload = script.onerror = image.onload = image.onerror = null;
      script.remove();
      image.removeAttribute('src');
    }, {once:true});
    document.head.append(script);
  }

  window.CocoonPanorama = {
    open, close,
    magnification: n => active?.controls?.magnification(n),
    zoom: delta => active?.controls?.zoom(delta),
    pan: (dx, dy) => active?.controls?.pan(dx, dy),
    reset: () => active?.controls?.reset()
  };
})();
