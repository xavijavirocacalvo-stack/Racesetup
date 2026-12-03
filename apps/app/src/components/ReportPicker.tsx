"use client";
import { useState } from "react";
import { ReportActions } from "./ReportActions";

export function ReportPicker({ kind, options, empty }: { kind: "trackday" | "setup"; options: { value: string; label: string }[]; empty: string }) {
  const [id, setId] = useState(options[0]?.value ?? "");
  if (!options.length) return <p className="text-sm text-graphite-300">{empty}</p>;
  return (
    <div className="space-y-3">
      <select className="input" value={id} onChange={(e) => setId(e.target.value)} aria-label={kind === "trackday" ? "Jornada" : "Setup"}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {id && <ReportActions href={`/api/v1/reports/${kind}?id=${id}`} filename={`racesetup-${kind}.pdf`} />}
    </div>
  );
}
