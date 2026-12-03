"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type ApiFail } from "@/lib/client";

export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function run(path: string, method: string, body?: unknown, confirmText?: string) {
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true);
    try {
      await api(path, { method, body });
      router.refresh();
    } catch (e) {
      alert((e as ApiFail).error);
    } finally {
      setBusy(false);
    }
  }
  return { busy, run };
}

export function UserActions({ id, role, status, self }: { id: string; role: string; status: string; self: boolean }) {
  const { busy, run } = useAction();
  if (self) return <span className="text-xs text-graphite-400">Tú</span>;
  return (
    <div className="flex flex-wrap justify-end gap-1">
      <button disabled={busy} className="btn-ghost btn-sm" onClick={() => run(`/api/v1/admin/users/${id}`, "PATCH", { status: status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" }, status === "ACTIVE" ? "¿Suspender este usuario? Se cerrarán sus sesiones." : undefined)}>
        {status === "ACTIVE" ? "Suspender" : "Reactivar"}
      </button>
      <button disabled={busy} className="btn-ghost btn-sm" onClick={() => run(`/api/v1/admin/users/${id}`, "PATCH", { role: role === "ADMIN" ? "USER" : "ADMIN" }, role === "ADMIN" ? "¿Quitar permisos de administrador?" : "¿Conceder permisos de administrador?")}>
        {role === "ADMIN" ? "Quitar admin" : "Hacer admin"}
      </button>
      <button disabled={busy} className="btn-danger btn-sm" onClick={() => run(`/api/v1/admin/users/${id}`, "DELETE", undefined, "Se eliminará la cuenta y TODOS sus datos de forma permanente. ¿Continuar?")}>Eliminar</button>
    </div>
  );
}

export function SimpleAction({ path, method, label, confirmText, danger, body }: { path: string; method: string; label: string; confirmText?: string; danger?: boolean; body?: unknown }) {
  const { busy, run } = useAction();
  return <button disabled={busy} className={`${danger ? "btn-danger" : "btn-ghost"} btn-sm`} onClick={() => run(path, method, body, confirmText)}>{label}</button>;
}
