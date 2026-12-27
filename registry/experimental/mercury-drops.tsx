"use client";

import { useEffect, useRef } from "react";

export interface MercuryDropsProps {
  surface?: string;
  metal?: string;
  tint?: string;
  size?: number;
  /** How eagerly neighbouring drops merge. */
  cohesion?: number;
  /** Size of the drop that follows the pointer. */
  finger?: number;
  contrast?: number;
  speed?: number;
}

const fragment = `
precision highp float;
uniform vec2 resolution, pointer;
uniform vec3 surface, metal, tint;
uniform float time, size, cohesion, finger, contrast;
float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float shape(vec2 p) {
  vec2 aspect = vec2(resolution.x / resolution.y, 1.0);
  float d = length(p - (pointer - 0.5) * aspect) - finger;
  for (int i = 0; i < 9; i++) {
    float k = float(i);
    vec2 c = vec2(sin(time * (0.21 + k * 0.023) + k * 2.4), cos(time * (0.17 + k * 0.031) + k * 1.7));
    c *= vec2(0.42 * aspect.x, 0.36);
    d = join(d, length(p - c) - size * (0.55 + 0.45 * fract(k * 0.618)), cohesion);
  }
  return d;
}
float height(vec2 p) { float d = -shape(p); float r = 0.11; float t = clamp(d / r, 0.0, 1.0); return r * sqrt(1.0 - (1.0 - t) * (1.0 - t)); }
vec3 room(vec3 r) {
  float bands = smoothstep(0.08, 0.16, r.y) * smoothstep(0.62, 0.5, r.y) + smoothstep(0.78, 0.84, r.y);
  float side = smoothstep(0.55, 0.75, abs(r.x));
  vec3 c = mix(metal * 0.16, metal, r.y * 0.5 + 0.5);
  c = mix(c, vec3(1.0), bands * 0.85);
  return mix(c, tint, side * 0.75);
}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * resolution) / resolution.y;
  float d = shape(p);
  float px = 1.5 / resolution.y;
  float shadow = smoothstep(0.09, -0.06, shape(p + vec2(-0.018, 0.035)));
  vec3 color = surface * (1.0 - shadow * 0.42);
  color += tint * 0.12 * smoothstep(0.05, 0.0, abs(d + -0.012)) ;
  vec2 e = vec2(0.003, 0.0);
  vec3 n = normalize(vec3(height(p - e.xy) - height(p + e.xy), height(p - e.yx) - height(p + e.yx), 0.006));
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  vec3 body = room(r);
  body = mix(vec3(dot(body, vec3(0.333))), body, 1.0);
  body = (body - 0.5) * contrast + 0.5;
  body += pow(max(dot(n, normalize(vec3(-0.5, 0.7, 0.6))), 0.0), 60.0) * 0.9;
  color = mix(color, body, smoothstep(px, -px, d));
  gl_FragColor = vec4(color, 1.0);
}`;

type Uniforms = Record<string, number | number[]>;

const vertex = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Draws a fragment shader on a canvas. Stops offscreen, and holds one frame for reduced motion. */
function useShader(fragment: string, uniforms: Uniforms) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef(uniforms);
  const redraw = useRef(() => {});

  useEffect(() => {
    live.current = uniforms;
    redraw.current();
  });

  useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl", { antialias: false, powerPreference: "low-power" });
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

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = [0.5, 0.5];
    const eased = [0.5, 0.5];
    let time = 12;
    let last = 0;
    let frame = 0;
    let visible = false;

    const set = (name: string, value: number | number[]) => {
      const at = gl.getUniformLocation(program, name);
      if (typeof value === "number") gl.uniform1f(at, value);
      else if (value.length === 2) gl.uniform2fv(at, value);
      else gl.uniform3fv(at, value);
    };
    const draw = () => {
      set("time", time);
      set("resolution", [el.width, el.height]);
      set("pointer", eased);
      for (const [name, value] of Object.entries(live.current)) set(name, value);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      time += Math.min(0.05, (now - last) / 1000) * (live.current.speed as number);
      last = now;
      eased[0] += (pointer[0] - eased[0]) * 0.06;
      eased[1] += (pointer[1] - eased[1]) * 0.06;
      draw();
      frame = visible && !still ? requestAnimationFrame(loop) : 0;
    };
    redraw.current = () => still && draw();

    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 1.5);
      el.width = Math.max(1, el.clientWidth * scale);
      el.height = Math.max(1, el.clientHeight * scale);
      gl.viewport(0, 0, el.width, el.height);
      draw();
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      pointer[0] = (e.clientX - box.left) / box.width;
      pointer[1] = 1 - (e.clientY - box.top) / box.height;
    };
    resize.observe(el);
    seen.observe(el);
    addEventListener("pointermove", move, { passive: true });
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", move);
      gl.deleteProgram(program);
    };
  }, [fragment]);

  return canvas;
}

/** Liquid metal on a table. Drops merge, stretch and split, and one of them follows your finger. */
export function MercuryDrops({
  surface = "#c9cbb8",
  metal = "#9aa3ad",
  tint = "#d9774a",
  size = 0.12,
  cohesion = 0.16,
  finger = 0.09,
  contrast = 1.15,
  speed = 1,
}: MercuryDropsProps) {
  const canvas = useShader(fragment, { surface: rgb(surface), metal: rgb(metal), tint: rgb(tint), size, cohesion, finger, contrast, speed });
  return <canvas ref={canvas} aria-hidden className="block size-full min-h-80 cursor-none" style={{ background: surface }} />;
}
