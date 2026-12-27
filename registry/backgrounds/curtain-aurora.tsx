"use client";

import { useEffect, useRef, type ReactNode } from "react";

export interface CurtainAuroraProps {
  children?: ReactNode;
  low?: string;
  high?: string;
  night?: string;
  /** Number of folds across the width. */
  folds?: number;
  height?: number;
  brightness?: number;
  speed?: number;
}

const fragment = `
precision highp float;
uniform vec2 resolution, pointer;
uniform vec3 low, high, night;
uniform float time, folds, height, brightness;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.15; }
void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  float ratio = resolution.x / resolution.y;
  vec3 color = night * (0.55 + 0.6 * (1.0 - uv.y));
  float star = hash(floor(gl_FragCoord.xy / 2.0));
  color += step(0.9988, star) * 0.7 * (0.5 + 0.5 * sin(time * 2.0 + star * 9000.0));
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float x = uv.x * ratio + k * 3.7;
    float bend = (fbm(vec2(x * 0.7 + time * 0.05, k + time * 0.04)) - 0.5) * 0.55;
    float base = 0.2 + k * 0.13 + bend + (pointer.y - 0.5) * 0.12 * (k + 1.0) * exp(-3.0 * abs(uv.x - pointer.x));
    float up = uv.y - base;
    float rays = fbm(vec2((x + bend * 1.5) * folds + time * 0.12 * (k + 1.0), uv.y * 0.6 - time * 0.03));
    float reach = height * (0.45 + rays);
    float curtain = smoothstep(-0.015, 0.03, up) * exp(-max(up, 0.0) / (reach * 0.42));
    curtain *= 0.22 + 1.1 * rays * rays;
    color += mix(low, high, clamp(up / reach * 1.4, 0.0, 1.0)) * curtain * brightness * (1.0 - k * 0.22);
  }
  color = color / (1.0 + color * 0.35);
  gl_FragColor = vec4(color + (hash(gl_FragCoord.xy + time) - 0.5) / 160.0, 1.0);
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

/** An aurora with real curtains: rays rise from a moving lower edge and fade with height. */
export function CurtainAurora({
  children,
  low = "#3ddc97",
  high = "#7a4fd0",
  night = "#0a1430",
  folds = 5,
  height = 0.62,
  brightness = 1.1,
  speed = 1,
}: CurtainAuroraProps) {
  const canvas = useShader(fragment, { low: rgb(low), high: rgb(high), night: rgb(night), folds, height, brightness, speed });
  return (
    <div className="relative isolate size-full min-h-80 overflow-hidden" style={{ background: night }}>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 size-full" />
      {children}
    </div>
  );
}
