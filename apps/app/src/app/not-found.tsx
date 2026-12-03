import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid-bg grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="channel-lime">Error 404 · Fuera de pista</p>
        <h1 className="page-title mt-3">Esta página no existe</h1>
        <p className="mt-3 text-graphite-300">O no tienes acceso a ella.</p>
        <Link href="/app" className="btn-primary mt-6">Volver al panel</Link>
      </div>
    </main>
  );
}
