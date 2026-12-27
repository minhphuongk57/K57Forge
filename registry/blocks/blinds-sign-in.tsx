"use client";

import { useId, useState, type FormEvent } from "react";

export interface BlindsSignInProps {
  heading?: string;
  action?: string;
  accent?: string;
  paper?: string;
  ink?: string;
  sky?: string;
  dusk?: string;
  slats?: number;
  radius?: number;
  duration?: number;
  onSubmit?: (credentials: { email: string; password: string }) => void;
}

/** A sign-in form beside a window. The blinds close while you type your password. */
export function BlindsSignIn({
  heading = "Good evening",
  action = "Sign in",
  accent = "#b3402a",
  paper = "#f6efe6",
  ink = "#2b1d1a",
  sky = "#f0a35e",
  dusk = "#6b3f69",
  slats = 14,
  radius = 6,
  duration = 420,
  onSubmit,
}: BlindsSignInProps) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [typing, setTyping] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const closed = typing && !shown;

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = {
      email: /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter an email address, such as name@example.com.",
      password: password.length >= 8 ? undefined : "Your password has at least 8 characters.",
    };
    setErrors(found);
    if (found.email || found.password) {
      document.getElementById(`${id}-${found.email ? "email" : "password"}`)?.focus();
      return;
    }
    onSubmit?.({ email, password });
  }

  const field = "mt-2 w-full border-[1.5px] bg-white/60 px-4 py-3 text-base outline-(--accent) focus-visible:outline-3";
  const error = (text: string | undefined, key: string) =>
    text && <p id={`${id}-${key}-error`} className="mt-2 text-sm font-medium text-[#a3211a]">{text}</p>;

  return (
    <section className="grid min-h-full md:grid-cols-2" style={{ background: paper, color: ink, ["--accent" as string]: accent }}>
      <form noValidate onSubmit={submit} className="mx-auto grid w-full max-w-md content-center gap-6 px-6 py-14">
        <h2 className="mb-2 text-5xl font-semibold tracking-tight">{heading}</h2>
        <div>
          <label htmlFor={`${id}-email`} className="font-medium">Email</label>
          <input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email && `${id}-email-error`}
            className={field}
            style={{ borderRadius: radius, borderColor: errors.email ? "#a3211a" : `${ink}88` }}
          />
          {error(errors.email, "email")}
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${id}-password`} className="font-medium">Password</label>
            <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)} className="cursor-pointer text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-(--accent)">
              {shown ? "Hide password" : "Show password"}
            </button>
          </div>
          <input
            id={`${id}-password`}
            type={shown ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setTyping(true)}
            onBlur={() => setTyping(false)}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password && `${id}-password-error`}
            className={field}
            style={{ borderRadius: radius, borderColor: errors.password ? "#a3211a" : `${ink}88` }}
          />
          {error(errors.password, "password")}
        </div>
        <button type="submit" className="cursor-pointer py-3.5 text-base font-semibold text-white hover:brightness-110 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-(--accent)" style={{ background: accent, borderRadius: radius }}>
          {action}
        </button>
      </form>

      <div aria-hidden className="relative min-h-72 overflow-hidden perspective-[1200px]" style={{ background: `linear-gradient(${dusk}, ${sky} 72%, #f9dfa6)` }}>
        <div className="absolute bottom-[21%] left-1/2 size-52 -translate-x-1/2 rounded-full bg-[#fff1cf] shadow-[0_0_120px_40px_#fff1cf88]" />
        <svg viewBox="0 0 400 160" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-2/5 w-full">
          <path d="M0 78 60 42l44 32 58-56 66 62 40-26 60 40 72-34v104H0z" fill={dusk} opacity=".55" />
          <path d="M0 160V104l40-14v-22h34v30l30 4V74h26v40l54-10V84h44v30l40-6V92h30v24l42-12 60 14v42z" fill={ink} />
        </svg>
        <div className="absolute inset-0 flex flex-col">
          {Array.from({ length: slats }, (_, i) => (
            <span
              key={i}
              className="flex-1 shadow-[0_2px_6px_#0004] transition-transform ease-[cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none"
              style={{
                background: `linear-gradient(#fff8, #fff0 30%, #0002), ${paper}`,
                transform: `rotateX(${closed ? 0 : 82}deg)`,
                transitionDuration: `${duration}ms`,
                transitionDelay: `${i * 18}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
