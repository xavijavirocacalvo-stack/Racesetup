import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ channel, title, subtitle, actions }: { channel?: string; title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {channel && <p className="channel-lime mb-2">{channel}</p>}
        <h1 className="page-title break-words">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-graphite-300">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 no-print">{actions}</div>}
    </header>
  );
}

export function Panel({ title, channel, actions, children, className = "", pad = true }: { title?: string; channel?: string; actions?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`panel ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-graphite-700 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {channel && <p className="channel">{channel}</p>}
            {title && <h2 className="section-title truncate">{title}</h2>}
          </div>
          {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
        </div>
      )}
      <div className={pad ? "panel-pad" : ""}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, accent = false }: { label: string; value: ReactNode; hint?: ReactNode; accent?: boolean }) {
  return (
    <div className="panel relative overflow-hidden px-4 py-3.5">
      {accent && <span className="absolute inset-y-0 left-0 w-[3px] bg-lime" />}
      <p className="channel">{label}</p>
      <p className={`num mt-1 text-2xl font-semibold ${accent ? "text-lime" : "text-white"}`}>{value}</p>
      {hint && <p className="mt-0.5 truncate text-xs text-graphite-300">{hint}</p>}
    </div>
  );
}

export function Empty({ title, text, href, cta }: { title: string; text?: string; href?: string; cta?: string }) {
  return (
    <div className="grid-bg rounded-md border border-dashed border-graphite-500 px-6 py-10 text-center">
      <p className="font-display text-lg font-bold uppercase">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-sm text-graphite-300">{text}</p>}
      {href && cta && (
        <Link href={href} className="btn-primary mt-4">
          {cta}
        </Link>
      )}
    </div>
  );
}

export function KV({ label, value, unit }: { label: string; value: ReactNode; unit?: string }) {
  const emptyVal = value == null || value === "" || value === "—";
  return (
    <div className="min-w-0">
      <dt className="channel truncate">{label}</dt>
      <dd className={`num mt-0.5 text-[15px] ${emptyVal ? "text-graphite-400" : "text-white"}`}>
        {emptyVal ? "—" : value}
        {!emptyVal && unit && <span className="ml-1 text-xs text-graphite-300">{unit}</span>}
      </dd>
    </div>
  );
}

export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

export const ICONS = {
  dashboard: <><path d="M3 13h8V3H3zM13 21h8v-8h-8zM3 21h8v-6H3zM13 3v8h8V3z" /></>,
  moto: <><circle cx="5.5" cy="16.5" r="3.5" /><circle cx="18.5" cy="16.5" r="3.5" /><path d="M5.5 16.5 9 9h5l2 4.5M14 9l1.5-3H19M9 9 7 6H4.5M12.5 13.5h3.5" /></>,
  suspension: <><path d="M12 2v3M12 19v3M8 5h8M8 19h8" /><path d="M9 8l6 2-6 2 6 2-6 2" /></>,
  geometry: <><path d="M3 20 20 3M3 20h17M14 20a11 11 0 0 0-3-8" /></>,
  tire: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="M12 3v5M12 16v5M3 12h5M16 12h5" /></>,
  flag: <><path d="M4 21V4M4 4h13l-2 4 2 4H4" /></>,
  track: <><path d="M5 18c-2-2-2-6 1-8l5-3c3-2 7 0 7 3 0 2-2 3-4 3h-2c-2 0-3 2-1 3l3 1c2 1 1 4-1 4H8c-1 0-2-1-3-3z" /></>,
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></>,
  compare: <><path d="M8 3v18M16 3v18M3 8h5M16 16h5M3 16h5M16 8h5" /></>,
  report: <><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  assistant: <><path d="M12 3l1.9 4.6L19 9.5l-4.1 2.8L16 17l-4-2.6L8 17l1.1-4.7L5 9.5l5.1-1.9z" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  more: <><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></>,
  logout: <><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01" /></>,
  download: <><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></>,
  share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></>,
  upload: <><path d="M12 21V9M7 14l5-5 5 5M4 3h16" /></>,
};

export type IconName = keyof typeof ICONS;
