"use client";

import { useEffect, useRef, type ReactNode } from "react";

export interface ContourFieldProps {
  children?: ReactNode;
  paper?: string;
  line?: string;
  peak?: string;
  /** Number of contour lines between the lowest and highest ground. */
  levels?: number;
  scale?: number;
  weight?: number;
  /** Height of the hill that follows the pointer. */
  hill?: number;
  speed?: number;
}

const fragment = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 resolution, pointer;
uniform vec3 paper, line, peak;
uniform float time, levels, scale, weight, hill;
vec2 grad(vec2 p) { float a = fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453) * 6.2831 + time * 0.25; return vec2(cos(a), sin(a)); }
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(dot(grad(i), f), dot(grad(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
             mix(dot(grad(i + vec2(0, 1)), f - vec2(0, 1)), dot(grad(i + 1.0), f - 1.0), u.x), u.y);
}
void main() {
  vec2 aspect = vec2(resolution.x / resolution.y, 1.0);
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 p = uv * aspect * scale;
  float ground = 0.5 + noise(p) * 0.7 + noise(p * 2.3 + 9.0) * 0.18;
  float d = length((uv - pointer) * aspect);
  ground += hill * exp(-d * d * 14.0);
  float level = ground * levels;
  float width = fwidth(level);
  float near = abs(fract(level - 0.5) - 0.5) / width;
  float index = 1.0 - step(0.5, mod(floor(level + 0.5), 5.0));
  float stroke = 1.0 - smoothstep(weight * (0.5 + index * 0.6), weight * (0.5 + index * 0.6) + 1.0, near);
  vec3 tint = mix(paper, peak, smoothstep(0.55, 1.35, ground) * 0.55);
  vec3 ink = mix(line, peak, smoothstep(0.75, 1.2, ground));
  gl_FragColor = vec4(mix(tint, ink, stroke * (0.55 + index * 0.45)), 1.0);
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
    gl.getExtension("OES_standard_derivatives");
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

/** A living topographic map. The pointer pushes up a hill and the contour lines flow around it. */
export function ContourField({
  children,
  paper = "#eef0e4",
  line = "#5b7a5e",
  peak = "#c2562d",
  levels = 16,
  scale = 2.2,
  weight = 1.1,
  hill = 0.5,
  speed = 1,
}: ContourFieldProps) {
  const canvas = useShader(fragment, { paper: rgb(paper), line: rgb(line), peak: rgb(peak), levels, scale, weight, hill, speed });
  return (
    <div className="relative isolate size-full min-h-80 overflow-hidden" style={{ background: paper }}>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 size-full" />
      {children}
    </div>
  );
}
