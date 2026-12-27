"use client";

import { useEffect, useRef } from "react";

export interface HeatPlateProps {
  text?: string;
  /** Colour of the cold metal. */
  steel?: string;
  glow?: string;
  /** Torch power. */
  heat?: number;
  /** Torch radius, as a share of the plate height. */
  torch?: number;
  /** How long the oxide colours stay after the metal cools, in seconds. */
  memory?: number;
  brushing?: number;
  /** Depth of the stamped letters. */
  stamp?: number;
  /** Any CSS font family. Defaults to the one inherited from the page. */
  fontFamily?: string;
  fontWeight?: number;
}

const COLS = 200;

const vertex = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const fragment = `
precision highp float;
uniform vec2 resolution;
uniform vec3 steel, glow;
uniform float brushing, stamp, light;
uniform sampler2D field, mask;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// Interference colours of the oxide film that grows on steel between 200 and 350 °C.
vec3 oxide(float t) {
  vec3 c = vec3(1.0);
  c = mix(c, vec3(1.02, 0.86, 0.50), smoothstep(0.10, 0.24, t));
  c = mix(c, vec3(0.92, 0.57, 0.24), smoothstep(0.24, 0.36, t));
  c = mix(c, vec3(0.62, 0.27, 0.42), smoothstep(0.36, 0.47, t));
  c = mix(c, vec3(0.34, 0.27, 0.78), smoothstep(0.47, 0.58, t));
  c = mix(c, vec3(0.22, 0.48, 0.98), smoothstep(0.58, 0.70, t));
  c = mix(c, vec3(0.58, 0.80, 0.90), smoothstep(0.72, 0.90, t));
  return c;
}
void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 px = 1.0 / resolution;
  vec2 flipped = vec2(uv.x, 1.0 - uv.y);
  float streak = noise(vec2(uv.x * 7.0, gl_FragCoord.y * 0.85)) * 0.6 + noise(vec2(uv.x * 40.0, gl_FragCoord.y * 1.7)) * 0.4;
  float sheen = exp(-pow((uv.x - light + (streak - 0.5) * 0.3 + (uv.y - 0.5) * 0.25) * 2.0, 2.0));
  vec3 color = steel * (0.62 + 0.42 * sheen + (streak - 0.5) * 0.42 * brushing);

  float e = 1.6;
  float m = texture2D(mask, flipped).r;
  float dx = texture2D(mask, flipped + vec2(px.x * e, 0)).r - texture2D(mask, flipped - vec2(px.x * e, 0)).r;
  float dy = texture2D(mask, flipped + vec2(0, px.y * e)).r - texture2D(mask, flipped - vec2(0, px.y * e)).r;
  float bevel = (dx * 0.6 + dy) * stamp;
  color *= 1.0 - m * 0.5 * min(stamp, 1.0);

  vec2 state = texture2D(field, flipped).rg;
  float film = state.g + (streak - 0.5) * 0.05 + (noise(uv * vec2(9.0, 6.0)) - 0.5) * 0.05;
  vec3 tint = oxide(clamp(film, 0.0, 1.0));
  color *= tint * mix(1.0, 1.22, smoothstep(0.15, 0.5, film));

  color -= max(bevel, 0.0) * 0.55 * color;
  color += max(-bevel, 0.0) * 0.6 * mix(vec3(1.0), tint, 0.5);

  float hot = smoothstep(0.62, 1.0, state.r);
  color = mix(color, glow, hot * 0.8);
  color += vec3(1.0, 0.85, 0.5) * pow(hot, 3.0) * 0.75;
  gl_FragColor = vec4(color, 1.0);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** A brushed steel plate you heat with the pointer. It glows, then keeps the straw, purple and blue of tempered steel. */
export function HeatPlate({
  text = "Forge",
  steel = "#aeb6ba",
  glow = "#ff6a1f",
  heat = 1,
  torch = 0.13,
  memory = 14,
  brushing = 0.6,
  stamp = 1,
  fontFamily,
  fontWeight = 800,
}: HeatPlateProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ steel, glow, heat, torch, memory, brushing, stamp });
  const wake = useRef(() => {});

  useEffect(() => {
    live.current = { steel, glow, heat, torch, memory, brushing, stamp };
    wake.current();
  });

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const textures = [gl.createTexture(), gl.createTexture()];
    textures.forEach((texture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
      for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
    });
    gl.uniform1i(at("field"), 0);
    gl.uniform1i(at("mask"), 1);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rows = 1;
    let warm = new Float32Array(COLS);
    let next = new Float32Array(COLS);
    let film = new Float32Array(COLS);
    let pixels = new Uint8Array(COLS * 4);
    const torchAt = { x: 0, y: 0, px: 0, py: 0, touched: -1e9 };
    let frame = 0;
    let last = 0;
    let visible = false;

    const burn = (x0: number, y0: number, x1: number, y1: number, dt: number) => {
      const radius = Math.max(1.5, live.current.torch * rows);
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (radius * 0.4)));
      const power = live.current.heat * dt * 5.2;
      const reach = Math.ceil(radius * 2);
      for (let s = 1; s <= steps; s++) {
        const cx = x0 + ((x1 - x0) * s) / steps;
        const cy = y0 + ((y1 - y0) * s) / steps;
        for (let y = Math.max(0, Math.floor(cy) - reach); y <= Math.min(rows - 1, cy + reach); y++)
          for (let x = Math.max(0, Math.floor(cx) - reach); x <= Math.min(COLS - 1, cx + reach); x++) {
            const d = ((x - cx) ** 2 + (y - cy) ** 2) / (radius * radius);
            const i = y * COLS + x;
            warm[i] = Math.min(1.15, warm[i] + (power * Math.exp(-d * 1.6)) / Math.sqrt(steps));
          }
      }
    };

    const simulate = (dt: number) => {
      const fade = Math.exp(-dt / live.current.memory);
      const cool = Math.exp(-dt * 0.75);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < COLS; x++) {
          const i = y * COLS + x;
          const c = warm[i];
          const l = x ? warm[i - 1] : c;
          const r = x < COLS - 1 ? warm[i + 1] : c;
          const u = y ? warm[i - COLS] : c;
          const d = y < rows - 1 ? warm[i + COLS] : c;
          next[i] = (c + (l + r + u + d - 4 * c) * 0.2) * cool;
          film[i] = Math.max(film[i] * fade, next[i] * 0.92);
          pixels[i * 4] = Math.min(255, next[i] * 255);
          pixels[i * 4 + 1] = Math.min(255, film[i] * 255);
        }
      [warm, next] = [next, warm];
    };

    const draw = () => {
      const o = live.current;
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, COLS, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      gl.uniform2f(at("resolution"), canvas.width, canvas.height);
      gl.uniform3fv(at("steel"), rgb(o.steel));
      gl.uniform3fv(at("glow"), rgb(o.glow));
      gl.uniform1f(at("brushing"), o.brushing);
      gl.uniform1f(at("stamp"), o.stamp);
      gl.uniform1f(at("light"), 0.32 + (torchAt.x / COLS) * 0.36);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // With nobody at the torch, it wanders along the plate by itself.
    const wander = (now: number) => {
      const t = now / 1000;
      return [COLS * (0.5 + 0.44 * Math.sin(t * 0.43)), rows * (0.5 + 0.3 * Math.sin(t * 1.13 + 0.6))];
    };

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (now - torchAt.touched > 5000) {
        const [x, y] = wander(now);
        torchAt.x += (x - torchAt.x) * 0.05;
        torchAt.y += (y - torchAt.y) * 0.05;
        burn(torchAt.px, torchAt.py, torchAt.x, torchAt.y, dt * 0.75);
      } else if (now - torchAt.touched < 120) burn(torchAt.px, torchAt.py, torchAt.x, torchAt.y, dt);
      torchAt.px = torchAt.x;
      torchAt.py = torchAt.y;
      simulate(dt);
      draw();
      frame = visible && !still ? requestAnimationFrame(loop) : 0;
    };

    const letter = () => {
      const c = document.createElement("canvas");
      c.width = canvas.width;
      c.height = canvas.height;
      const ctx = c.getContext("2d")!;
      const family = getComputedStyle(canvas).fontFamily;
      const font = (size: number) => `${fontWeight} ${size}px ${family}`;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.font = font(100);
      const size = Math.min((100 * c.width * 0.86) / Math.max(1, ctx.measureText(text).width), c.height * 0.86);
      ctx.font = font(size);
      const box = ctx.measureText(text);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.filter = `blur(${Math.max(1, size / 130)}px)`;
      ctx.fillText(text, c.width / 2, (c.height + box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    };

    const start = () => {
      const scale = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.max(1, canvas.clientWidth * scale);
      canvas.height = Math.max(1, canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const shape = Math.max(8, Math.min(200, Math.round((COLS * canvas.height) / canvas.width)));
      if (shape !== rows) {
        rows = shape;
        [warm, next, film] = [0, 0, 0].map(() => new Float32Array(COLS * rows));
        pixels = new Uint8Array(COLS * rows * 4);
        // Strike the plate a few times first, so it never starts blank.
        [torchAt.px, torchAt.py] = wander(0);
        for (let t = 0; t < 6500; t += 33) {
          const [x, y] = wander(t);
          burn(torchAt.px, torchAt.py, x, y, 0.028);
          [torchAt.px, torchAt.py, torchAt.x, torchAt.y] = [x, y, x, y];
          simulate(0.033);
        }
      }
      letter();
      draw();
    };
    wake.current = () => !frame && draw();

    const resize = new ResizeObserver(start);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    let alive = true;
    document.fonts.ready.then(() => alive && start());
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * COLS;
      const y = ((e.clientY - box.top) / box.height) * rows;
      if (performance.now() - torchAt.touched > 400) [torchAt.px, torchAt.py] = [x, y];
      Object.assign(torchAt, { x, y, touched: performance.now() });
      if (still) {
        burn(x, y, x, y, 0.03);
        simulate(0.016);
        draw();
      }
    };
    resize.observe(canvas);
    seen.observe(canvas);
    canvas.addEventListener("pointermove", move, { passive: true });
    return () => {
      alive = false;
      visible = false;
      wake.current = () => {};
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener("pointermove", move);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(program);
    };
  }, [text, fontFamily, fontWeight]);

  return <canvas ref={ref} role="img" aria-label={text} className="block size-full min-h-60" style={{ fontFamily, background: steel }} />;
}
