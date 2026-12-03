import * as React from "react";
import { MARK_PATH } from "./constants";

type MarkProps = { size?: number; className?: string; title?: string };

/** Isotipo RACESETUP: cuadro negro con traza de telemetría lima y punto de ápice. */
export function LogoMark({ size = 32, className, title = "RACESETUP" }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} role="img" aria-label={title}>
      <rect width="48" height="48" rx="6" fill="#111315" />
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="5.25" fill="none" stroke="#34383D" strokeWidth="1.5" />
      <path d={MARK_PATH} fill="none" stroke="#B7F000" strokeWidth="3.6" strokeLinecap="square" strokeLinejoin="miter" />
      <circle cx="22" cy="15" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}

/** Logotipo completo: isotipo + wordmark (RACE en blanco, SETUP en lima). */
export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: size * 0.35 }}>
      <LogoMark size={size} />
      <span
        style={{
          fontFamily: '"Barlow Condensed", system-ui, sans-serif',
          fontWeight: 800,
          fontStyle: "italic",
          fontSize: size * 0.82,
          letterSpacing: "0.02em",
          lineHeight: 1,
        }}
      >
        <span style={{ color: "#FFFFFF" }}>RACE</span>
        <span style={{ color: "#B7F000" }}>SETUP</span>
      </span>
    </span>
  );
}
