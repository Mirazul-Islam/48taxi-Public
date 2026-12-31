// Draws the edge of the open car door (latch, bolts, seals, trim) for components/DoorScene.jsx.
// A ribbon follows the door's shut line, goes back into the car by the door's real depth, and wears
// public/images/door-edge.webp: that edge straightened out, outer skin on the left, cabin on the right.
// It uses the same hinge and lens as the CSS 3D door skin, so the two move as one solid door.
import shape from '../data/door-edge.json';

const ACROSS = 14; // strips across the depth
const BODY = 0.088; // door depth below the window, as a share of the photo width
const FRAME = 0.046; // and around the window, where a door is much thinner

const VERT = `
attribute vec3 p; attribute vec2 uv; attribute float up;
uniform vec2 size; uniform vec4 lens; uniform vec2 turn;
varying vec2 v; varying float l;
void main() {
  vec2 hinge = vec2(size.x, size.y * 0.55);
  vec3 q = vec3(p.x * size.x - hinge.x, p.y * size.y - hinge.y, p.z * size.x);
  float z = -q.x * turn.y + q.z * turn.x;
  float x = q.x * turn.x + q.z * turn.y + hinge.x - lens.x;
  float y = q.y + hinge.y - lens.y;
  float w = 1.0 - z / lens.z;
  vec2 c = vec2(lens.x * 2.0 / size.x - 1.0, 1.0 - lens.y * 2.0 / size.y);
  gl_Position = vec4(x * 2.0 / size.x + c.x * w, -y * 2.0 / size.y + c.y * w, -z / (size.x * 4.0) * w, w);
  v = uv; l = up;
}`;
const FRAG = `
precision mediump float;
uniform sampler2D tex; varying vec2 v; varying float l;
void main() { gl_FragColor = vec4(texture2D(tex, v).rgb * (1.12 + 0.3 * l), 1.0); }`;

function mesh(aspect) {
  const pts = shape.points;
  const n = pts.length;
  const data = [];
  const index = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0];
    let ty = (b[1] - a[1]) / aspect;
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    const inX = ty; // points into the door
    const inY = -tx;
    const s = i / (n - 1);
    const k = Math.min(1, Math.max(0, (s - shape.belt + 0.012) / 0.03));
    const depth = FRAME + (BODY - FRAME) * k * k * (3 - 2 * k);
    for (let j = 0; j <= ACROSS; j++) {
      const u = j / ACROSS;
      // rounded outer fold, a slight taper, then the trim rolls away into the cabin
      const inset = 0.003 * (1 - Math.min(1, u / 0.07)) + 0.009 * u + 0.016 * Math.max(0, (u - 0.86) / 0.14) ** 2;
      data.push(pts[i][0] + inX * inset, pts[i][1] + inY * inset * aspect, -u * depth, u, s, inY);
      if (i && j) {
        const c = i * (ACROSS + 1) + j;
        const d = c - ACROSS - 1;
        index.push(d - 1, d, c - 1, d, c, c - 1);
      }
    }
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

/** Returns { ready, draw(angle, w, h), destroy } or null when WebGL is not available. */
export function createDoorEdge(canvas, aspect, lens) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return null;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, src]) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const { data, index } = mesh(aspect);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  [['p', 3, 0], ['uv', 2, 12], ['up', 1, 20]].forEach(([name, size, off]) => {
    const at = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 24, off);
  });
  const u = (name) => gl.getUniformLocation(prog, name);
  const uSize = u('size');
  const uLens = u('lens');
  const uTurn = u('turn');
  gl.enable(gl.DEPTH_TEST);

  const img = new Image();
  img.src = '/images/door-edge.webp';
  const ready = img.decode().then(() => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  });

  return {
    ready,
    draw(angle, w, h) {
      const k = Math.min(Math.min(window.devicePixelRatio || 1, 2), 1920 / w);
      const cw = Math.round(w * k);
      const ch = Math.round(h * k);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      gl.viewport(0, 0, cw, ch);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uSize, w, h);
      gl.uniform4f(uLens, lens.x * w, lens.y * h, lens.depth * w, 0);
      gl.uniform2f(uTurn, Math.cos(angle), Math.sin(angle));
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
