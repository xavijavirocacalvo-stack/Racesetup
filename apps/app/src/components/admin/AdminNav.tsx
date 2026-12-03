"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  ["/admin", "Estado"],
  ["/admin/usuarios", "Usuarios"],
  ["/admin/contenido", "Contenido"],
  ["/admin/mensajes", "Mensajes"],
  ["/admin/configuracion", "Configuración"],
  ["/admin/errores", "Errores"],
  ["/admin/registros", "Registros"],
] as const;

export function AdminNav() {
  const p = usePathname();
  return (
    <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6" aria-label="Administración">
      {ITEMS.map(([href, label]) => {
        const active = href === "/admin" ? p === href : p.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold ${active ? "border-lime text-lime" : "border-transparent text-graphite-300 hover:text-white"}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
