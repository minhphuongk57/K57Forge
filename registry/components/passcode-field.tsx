"use client";

import { useId, useRef, useState } from "react";

export interface PasscodeFieldProps {
  label?: string;
  hint?: string;
  length?: number;
  accent?: string;
  ink?: string;
  cell?: string;
  size?: number;
  radius?: number;
  gap?: number;
  /** Return false, or a promise of false, to reject the code. */
  onComplete?: (code: string) => boolean | Promise<boolean>;
}

type Status = "idle" | "checking" | "ok" | "bad";

const css = `
@keyframes kf-code-in{from{translate:0 60%;opacity:0}}
@keyframes kf-code-caret{50%{opacity:0}}
@keyframes kf-code-no{20%{translate:-9px}40%{translate:8px}60%{translate:-5px}80%{translate:3px}}
@keyframes kf-code-yes{50%{translate:0 -10px}}
@media (prefers-reduced-motion:reduce){.kf-code *{animation:none!important}}
`;

/** A one-time code input: one real field behind, individual cells in front, so paste and autofill just work. */
export function PasscodeField({
  label = "Enter the code we sent you",
  hint = "Try 575757",
  length = 6,
  accent = "#146c54",
  ink = "#16211d",
  cell = "#e3ece6",
  size = 58,
  radius = 10,
  gap = 8,
  onComplete = (code) => code === "575757",
}: PasscodeFieldProps) {
  const id = useId();
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const input = useRef<HTMLInputElement>(null);

  async function change(raw: string) {
    const next = raw.replace(/\D/g, "").slice(0, length);
    setCode(next);
    if (next.length < length) return setStatus("idle");
    setStatus("checking");
    setStatus((await onComplete(next)) ? "ok" : "bad");
  }

  const message = { idle: hint, checking: "Checking…", ok: "Code accepted.", bad: "That code is not right. Check the message and try again." }[status];
  const tone = status === "bad" ? "#b3261e" : accent;

  return (
    <div className="kf-code" style={{ color: ink }}>
      <style href="kf-passcode-field" precedence="default">
        {css}
      </style>
      <label htmlFor={id} className="mb-3 block font-semibold">{label}</label>
      <div className="relative w-fit" style={{ animation: status === "bad" ? "kf-code-no .4s" : undefined }}>
        <div className="flex" style={{ gap }} aria-hidden>
          {Array.from({ length }, (_, i) => {
            const active = focused && i === Math.min(code.length, length - 1);
            return (
              <span
                key={i}
                className="grid place-items-center font-semibold tabular-nums transition-shadow duration-150"
                style={{
                  width: size,
                  height: size * 1.18,
                  fontSize: size * 0.5,
                  borderRadius: radius,
                  background: cell,
                  boxShadow: active || status === "bad" || status === "ok" ? `inset 0 0 0 2.5px ${tone}` : "inset 0 -2px 0 #0002",
                  animation: status === "ok" ? `kf-code-yes .4s ${i * 50}ms` : undefined,
                }}
              >
                {code[i] ? (
                  <span key={code[i]} style={{ animation: "kf-code-in .22s cubic-bezier(.2,1.4,.4,1)" }}>{code[i]}</span>
                ) : (
                  active && <span className="h-1/2 w-0.5" style={{ background: accent, animation: "kf-code-caret 1s steps(1) infinite" }} />
                )}
              </span>
            );
          })}
        </div>
        <input
          ref={input}
          id={id}
          value={code}
          onChange={(e) => change(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-describedby={`${id}-hint`}
          aria-invalid={status === "bad"}
          className="absolute inset-0 size-full cursor-text opacity-0"
        />
      </div>
      <p id={`${id}-hint`} role="status" className="mt-3 text-sm" style={{ color: status === "idle" ? undefined : tone }}>
        {message}
      </p>
    </div>
  );
}
