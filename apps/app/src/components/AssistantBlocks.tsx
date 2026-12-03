import type { AssistantResponse, Block } from "@/lib/assistant/types";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return <>{parts.map((p, i) => (p.startsWith("**") ? <strong key={i} className="text-white">{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>))}</>;
}

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case "text":
      return <p className="text-sm leading-relaxed text-graphite-200"><Rich text={b.text} /></p>;
    case "list":
      return (
        <ul className="space-y-1.5 text-sm text-graphite-200">
          {b.items.map((it, i) => (
            <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 bg-lime" /><span><Rich text={it} /></span></li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded border border-graphite-700">
          <table className="table-rs">
            <thead><tr>{b.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j > 0 ? "num" : ""}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    case "notice": {
      const tone = b.tone === "safety" ? "border-signal-amber/50 bg-signal-amber/10 text-signal-amber" : b.tone === "warning" ? "border-signal-red/40 bg-signal-red/10 text-signal-red" : "border-signal-blue/40 bg-signal-blue/10 text-signal-blue";
      return <p className={`rounded border px-3 py-2 text-xs leading-relaxed ${tone}`}>{b.text}</p>;
    }
  }
}

export function AssistantAnswer({ res }: { res: AssistantResponse }) {
  return (
    <div className="space-y-3">
      <p className="font-display text-lg font-bold uppercase">{res.title}</p>
      {res.blocks.map((b, i) => <BlockView key={i} b={b} />)}
      {res.sources.length > 0 && <p className="channel pt-1">Datos usados: {res.sources.join(" · ")}</p>}
    </div>
  );
}
