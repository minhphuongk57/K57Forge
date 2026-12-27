"use client";

import { useId, useState, type PointerEvent } from "react";

export interface GreenhouseBed {
  id: string;
  crop: string;
  /** Soil moisture in percent. */
  moisture: number;
  days: number;
}

export interface GreenhouseDashboardProps {
  site?: string;
  beds?: GreenhouseBed[];
  /** Air temperature for each hour from midnight, in °C. */
  temperatures?: number[];
  low?: number;
  high?: number;
  dry?: number;
  canvas?: string;
  panel?: string;
  ink?: string;
  leaf?: string;
  line?: string;
  radius?: number;
}

const sampleBeds: GreenhouseBed[] = [
  { id: "A1", crop: "Tomato", moisture: 62, days: 9 },
  { id: "A2", crop: "Tomato", moisture: 58, days: 9 },
  { id: "A3", crop: "Basil", moisture: 31, days: 3 },
  { id: "A4", crop: "Pepper", moisture: 66, days: 21 },
  { id: "B1", crop: "Cucumber", moisture: 74, days: 5 },
  { id: "B2", crop: "Cucumber", moisture: 71, days: 5 },
  { id: "B3", crop: "Lettuce", moisture: 47, days: 2 },
  { id: "B4", crop: "Chard", moisture: 55, days: 6 },
  { id: "C1", crop: "Strawberry", moisture: 28, days: 1 },
  { id: "C2", crop: "Strawberry", moisture: 52, days: 1 },
  { id: "C3", crop: "Aubergine", moisture: 64, days: 30 },
  { id: "C4", crop: "Mint", moisture: 81, days: 4 },
];

const sampleTemperatures = [16.2, 15.8, 15.4, 15.1, 14.9, 15.2, 16.4, 18.3, 20.6, 22.9, 24.8, 26.1, 27.4, 28.2, 28.6, 27.9, 26.3, 24.4, 22.5, 20.9, 19.4, 18.3, 17.5, 16.9];

const W = 640;
const H = 220;
const PAD = { left: 34, right: 12, top: 12, bottom: 26 };

function TemperatureChart({ values, low, high, line, ink, panel }: { values: number[]; low: number; high: number; line: string; ink: string; panel: string }) {
  const [hour, setHour] = useState<number | null>(null);
  const id = useId();
  const min = Math.floor(Math.min(low, ...values) / 5) * 5;
  const max = Math.ceil(Math.max(high, ...values) / 5) * 5;
  const x = (i: number) => PAD.left + (i / (values.length - 1)) * (W - PAD.left - PAD.right);
  const y = (v: number) => H - PAD.bottom - ((v - min) / (max - min)) * (H - PAD.top - PAD.bottom);
  const ticks = Array.from({ length: (max - min) / 5 + 1 }, (_, i) => min + i * 5);
  const clock = (i: number) => `${String(i).padStart(2, "0")}:00`;

  function read(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * W;
    const i = Math.round(((at - PAD.left) / (W - PAD.left - PAD.right)) * (values.length - 1));
    setHour(Math.max(0, Math.min(values.length - 1, i)));
  }

  return (
    <figure className="m-0">
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full touch-pan-y" role="img" aria-labelledby={id} onPointerMove={read} onPointerDown={read} onPointerLeave={() => setHour(null)}>
          <title id={id}>{`Air temperature today, from ${Math.min(...values)} to ${Math.max(...values)} °C`}</title>
          <rect x={PAD.left} width={W - PAD.left - PAD.right} y={y(high)} height={y(low) - y(high)} fill={line} opacity={0.12} />
          <text x={W - PAD.right - 6} y={y(high) + 15} textAnchor="end" fontSize="11" fill={ink} opacity={0.75}>Target range</text>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke={ink} opacity={0.12} />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill={ink} opacity={0.75}>{t}°</text>
            </g>
          ))}
          {[0, 6, 12, 18, 23].map((i) => (
            <text key={i} x={x(i)} y={H - 7} textAnchor={i === 0 ? "start" : i === 23 ? "end" : "middle"} fontSize="11" fill={ink} opacity={0.75}>{clock(i)}</text>
          ))}
          <path d={values.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join("")} fill="none" stroke={line} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {hour !== null && (
            <g>
              <line x1={x(hour)} x2={x(hour)} y1={PAD.top} y2={H - PAD.bottom} stroke={ink} opacity={0.4} />
              <circle cx={x(hour)} cy={y(values[hour])} r={5} fill={line} stroke={panel} strokeWidth={2} />
            </g>
          )}
        </svg>
        {hour !== null && (
          <div className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap shadow-md" style={{ left: `${Math.min(88, Math.max(12, (x(hour) / W) * 100))}%`, background: ink, color: panel }}>
            <strong>{values[hour].toFixed(1)} °C</strong> at {clock(hour)}
          </div>
        )}
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer underline underline-offset-4">Show as table</summary>
        <div className="mt-2 max-h-44 overflow-auto">
          <table className="w-full text-left tabular-nums">
            <thead><tr><th scope="col">Hour</th><th scope="col">Temperature</th></tr></thead>
            <tbody>{values.map((v, i) => <tr key={i}><td>{clock(i)}</td><td>{v.toFixed(1)} °C</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

/** A dashboard shaped like the place it describes: the floor plan is the navigation, and dry beds ask for water. */
export function GreenhouseDashboard({
  site = "Glasshouse 2",
  beds = sampleBeds,
  temperatures = sampleTemperatures,
  low = 16,
  high = 26,
  dry = 35,
  canvas = "#e3e8dd",
  panel = "#fafbf6",
  ink = "#1d2a20",
  leaf = "#23683c",
  line = "#b4511e",
  radius = 10,
}: GreenhouseDashboardProps) {
  const [watered, setWatered] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState(beds[2]?.id ?? beds[0].id);
  const level = (b: GreenhouseBed) => watered[b.id] ?? b.moisture;
  const thirsty = beds.filter((b) => level(b) < dry);
  const bed = beds.find((b) => b.id === selected) ?? beds[0];
  const water = (ids: string[]) => setWatered((w) => ({ ...w, ...Object.fromEntries(ids.map((id) => [id, 68])) }));
  const above = temperatures.filter((t) => t > high).length;

  const button = "cursor-pointer px-4 py-2.5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-55";

  return (
    <div className="min-h-full p-4 text-[15px] md:p-7" style={{ background: canvas, color: ink }}>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-3xl font-semibold tracking-tight">{site}</h1>
          <p className="m-0 mt-1" role="status">
            {thirsty.length ? `${thirsty.length} ${thirsty.length === 1 ? "bed needs" : "beds need"} water: ${thirsty.map((b) => b.id).join(", ")}.` : "Every bed has enough water."}
          </p>
        </div>
        <button type="button" disabled={!thirsty.length} onClick={() => water(thirsty.map((b) => b.id))} className={button} style={{ background: leaf, color: panel, borderRadius: radius, outlineColor: leaf }}>
          Water dry beds
        </button>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <section aria-label="Floor plan" className="border-[3px] p-3 md:p-5" style={{ borderColor: ink, background: `repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), ${ink}1c calc(25% - 1px) 25%)` }}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4">
            {beds.map((b) => {
              const m = level(b);
              const isDry = m < dry;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={selected === b.id}
                  onClick={() => setSelected(b.id)}
                  className="relative flex aspect-5/6 cursor-pointer flex-col justify-between overflow-hidden p-3 text-left focus-visible:outline-3 focus-visible:outline-offset-3 md:aspect-4/5"
                  style={{ background: panel, borderRadius: radius, outlineColor: leaf, boxShadow: selected === b.id ? `0 0 0 3px ${ink}` : `0 0 0 1px ${ink}33` }}
                >
                  <span aria-hidden className="absolute inset-x-0 bottom-0 transition-[height] duration-700 motion-reduce:transition-none" style={{ height: `${m * 0.62}%`, background: `color-mix(in oklab, ${leaf} ${Math.round(m * 0.45)}%, ${panel})` }} />
                  <span className="relative">
                    <span className="block font-semibold">{b.crop}</span>
                    <span className="block opacity-80">{b.id}</span>
                  </span>
                  <span className="relative">
                    <span className="block text-2xl font-semibold tabular-nums">{m}%</span>
                    <span className="block text-sm font-medium">{isDry ? "⚠ Dry" : "Moist"}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-6 mb-0 text-center text-sm font-medium">Door</p>
        </section>

        <div className="grid content-start gap-5">
          <section aria-live="polite" className="p-5" style={{ background: panel, borderRadius: radius }}>
            <h2 className="m-0 text-2xl font-semibold tracking-tight">{bed.crop} in {bed.id}</h2>
            <dl className="mt-4 mb-5 grid grid-cols-2 gap-4">
              <div><dt>Soil moisture</dt><dd className="m-0 text-3xl font-semibold tabular-nums">{level(bed)}%</dd></div>
              <div><dt>Next harvest</dt><dd className="m-0 text-3xl font-semibold tabular-nums">{bed.days === 1 ? "Tomorrow" : `${bed.days} days`}</dd></div>
            </dl>
            <button type="button" disabled={level(bed) >= 68} onClick={() => water([bed.id])} className={button} style={{ borderRadius: radius, boxShadow: `inset 0 0 0 1.5px ${ink}`, outlineColor: leaf }}>
              {level(bed) >= 68 ? "Watered" : `Water ${bed.id}`}
            </button>
          </section>
          <section className="p-5" style={{ background: panel, borderRadius: radius }}>
            <h2 className="m-0 mb-1 text-lg font-semibold">Air temperature today</h2>
            <p className="m-0 mb-4">{above ? `Above the target range for ${above} hours.` : "Inside the target range all day."}</p>
            <TemperatureChart values={temperatures} {...{ low, high, line, ink, panel }} />
          </section>
        </div>
      </div>
    </div>
  );
}
