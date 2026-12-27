"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

export interface StackCard {
  title: string;
  body: string;
  meta: string;
}

export interface CardStackScrollProps {
  cards?: StackCard[];
  first?: string;
  last?: string;
  ink?: string;
  paper?: string;
  radius?: number;
  /** Visible strip of each covered card, in pixels. */
  peek?: number;
  shrink?: number;
  tilt?: number;
}

const sampleCards: StackCard[] = [
  { title: "Listen to the building", body: "We spend the first week with a sound meter and a notebook, at every hour the room is used.", meta: "Week 1" },
  { title: "Model the echo", body: "A digital twin shows which surfaces throw sound back, and which you can leave alone.", meta: "Weeks 2 to 3" },
  { title: "Hang the baffles", body: "Felt, cork and birch panels go up overnight, so the restaurant opens as usual.", meta: "Week 4" },
  { title: "Measure again", body: "Same hours, same seats. You get both recordings side by side.", meta: "Week 5" },
];

interface CardProps extends Required<Pick<CardStackScrollProps, "first" | "last" | "ink" | "paper" | "radius" | "peek" | "shrink" | "tilt">> {
  card: StackCard;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

function Card({ card, index, total, progress, first, last, ink, paper, radius, peek, shrink, tilt }: CardProps) {
  const reduced = useReducedMotion();
  const depth = total - 1 - index;
  const start = index / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - depth * shrink]);
  const rotate = useTransform(progress, [start, Math.min(1, start + 1 / total)], [0, depth ? (index % 2 ? tilt : -tilt) : 0]);
  const share = Math.round((index / Math.max(1, total - 1)) * 100);
  return (
    <div className="sticky top-0 grid h-[100svh] place-items-center px-5">
      <motion.article
        className="@container flex h-[62svh] max-h-[34rem] w-full max-w-4xl origin-top flex-col justify-between p-[clamp(1.5rem,5vw,3.5rem)] shadow-[0_-10px_40px_-12px_#0005]"
        style={{
          scale: reduced ? 1 : scale,
          rotate: reduced ? 0 : rotate,
          y: index * peek,
          borderRadius: radius,
          background: `color-mix(in oklch, ${last} ${share}%, ${first})`,
          color: share > 50 ? paper : ink,
        }}
      >
        <p className="font-medium">{card.meta}</p>
        <div>
          <h3 className="text-[clamp(2rem,8.5cqw,5rem)] leading-[.95] font-semibold tracking-tight text-balance">{card.title}</h3>
          <p className="mt-5 max-w-[48ch] text-lg leading-relaxed">{card.body}</p>
        </div>
      </motion.article>
    </div>
  );
}

/** Cards that pin and pile up as you scroll, each one settling at a slightly careless angle. */
export function CardStackScroll({
  cards = sampleCards,
  first = "#cfe0f5",
  last = "#1d2f6f",
  ink = "#101b3d",
  paper = "#f4f7ff",
  radius = 20,
  peek = 22,
  shrink = 0.04,
  tilt = 1.6,
}: CardStackScrollProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section ref={ref} className="relative" style={{ height: `${cards.length * 100}svh` }}>
      {cards.map((card, index) => (
        <Card key={card.title} {...{ card, index, first, last, ink, paper, radius, peek, shrink, tilt }} total={cards.length} progress={scrollYProgress} />
      ))}
    </section>
  );
}
