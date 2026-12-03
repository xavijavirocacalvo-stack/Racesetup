import Link from "next/link";
export default function NotFound() {
  return (
    <div className="grid-bg grid min-h-[60vh] place-items-center px-6 text-center">
      <div><p className="channel">404 · Fuera de pista</p><h1 className="h-display mt-3 text-6xl">Página no encontrada</h1><Link href="/" className="btn-primary mt-8">Volver al inicio</Link></div>
    </div>
  );
}
