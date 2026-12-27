"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";

export interface MatcapKnotProps {
  light?: string;
  body?: string;
  shade?: string;
  backdrop?: string;
  /** Turns around the axis of symmetry. */
  p?: number;
  /** Turns through the middle. */
  q?: number;
  tube?: number;
  /** Sides of the tube. Three makes a blade, 40 makes a pipe. */
  sides?: number;
  spin?: number;
}

interface Turn {
  x: number;
  y: number;
  vx: number;
  vy: number;
  held: boolean;
}

/** Paints a lit sphere on a canvas. As a matcap it shades the whole mesh, with no lights in the scene. */
function paintMatcap(light: string, body: string, shade: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const base = ctx.createRadialGradient(92, 76, 6, 128, 128, 150);
  base.addColorStop(0, light);
  base.addColorStop(0.32, body);
  base.addColorStop(0.86, shade);
  base.addColorStop(1, light);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.filter = "blur(9px)";
  ctx.fillStyle = light;
  ctx.globalAlpha = 0.8;
  ctx.fillRect(40, 52, 74, 15);
  ctx.globalAlpha = 0.35;
  ctx.fillRect(150, 196, 60, 10);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function Knot({ light, body, shade, p, q, tube, sides, spin, turnRef }: Required<Omit<MatcapKnotProps, "backdrop">> & { turnRef: { current: Turn } }) {
  const group = useRef<Group>(null);
  // Shrink to fit when the canvas is narrower than the knot.
  const fit = useThree((state) => Math.min(1, state.viewport.width / 3.7));
  const matcap = useMemo(() => paintMatcap(light, body, shade), [light, body, shade]);
  useEffect(() => () => matcap.dispose(), [matcap]);

  useFrame((_, delta) => {
    const t = turnRef.current;
    if (!t.held) {
      t.vx *= 0.96;
      t.vy = t.vy * 0.96 + spin * 0.0004;
      t.x += t.vx;
      t.y += t.vy;
    }
    if (!group.current) return;
    const ease = Math.min(1, delta * 14);
    group.current.rotation.x += (t.x - group.current.rotation.x) * ease;
    group.current.rotation.y += (t.y - group.current.rotation.y) * ease;
  });

  return (
    <group ref={group} scale={fit}>
      <mesh>
        <torusKnotGeometry args={[1, tube, 260, sides, p, q]} />
        <meshMatcapMaterial key={sides < 12 ? "flat" : "smooth"} matcap={matcap} flatShading={sides < 12} />
      </mesh>
    </group>
  );
}

/** A solid knot you can pick up and throw into a spin. Shaded by a tiny painted matcap instead of lights. */
export function MatcapKnot({
  light = "#fff3d6",
  body = "#e2543b",
  shade = "#471339",
  backdrop = "#f2c9b8",
  p = 2,
  q = 3,
  tube = 0.36,
  sides = 40,
  spin = 1,
}: MatcapKnotProps) {
  const root = useRef<HTMLDivElement>(null);
  const turn = useRef<Turn>({ x: 0.4, y: 0.3, vx: 0, vy: 0, held: false });
  const [running, setRunning] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(query.matches);
    sync();
    query.addEventListener("change", sync);
    const seen = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    seen.observe(root.current!);
    return () => {
      query.removeEventListener("change", sync);
      seen.disconnect();
    };
  }, []);

  function drag(event: PointerEvent) {
    const t = turn.current;
    if (!t.held) return;
    t.vy = event.movementX * 0.009;
    t.vx = event.movementY * 0.009;
    t.x += t.vx;
    t.y += t.vy;
  }

  return (
    <div
      ref={root}
      role="img"
      aria-label="A three-dimensional knot"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        turn.current.held = true;
      }}
      onPointerMove={drag}
      onPointerUp={() => (turn.current.held = false)}
      onPointerCancel={() => (turn.current.held = false)}
      className="size-full min-h-80 cursor-grab touch-none active:cursor-grabbing"
      style={{ background: backdrop }}
    >
      <Canvas flat dpr={[1, 1.75]} frameloop={running ? "always" : "never"} camera={{ position: [0, 0, 4.6], fov: 42 }}>
        <Knot {...{ light, body, shade, p, q, tube, sides }} turnRef={turn} spin={still ? 0 : spin} />
      </Canvas>
    </div>
  );
}
