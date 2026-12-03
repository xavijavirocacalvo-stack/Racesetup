export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="wrap max-w-3xl py-16">
      <p className="channel mb-3">Legal</p>
      <h1 className="h-display text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-graphite-400">Última actualización: {updated}</p>
      <p className="mt-6 rounded border border-signal-amber/50 bg-signal-amber/10 p-4 text-sm text-signal-amber">
        Documento base. Los campos entre corchetes deben completarse con los datos reales del titular y el texto debe ser revisado por un profesional jurídico antes de la publicación comercial.
      </p>
      <div className="prose-legal mt-8">{children}</div>
    </div>
  );
}
