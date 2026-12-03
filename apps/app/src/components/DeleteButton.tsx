"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type ApiFail } from "@/lib/client";
import { Icon } from "./ui";

export function DeleteButton({ resource, id, redirectTo, label = "Eliminar", small = false, confirmText }: { resource: string; id: string; redirectTo?: string; label?: string; small?: boolean; confirmText?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function onClick() {
    if (!confirm(confirmText ?? "¿Seguro que quieres eliminarlo? Esta acción no se puede deshacer.")) return;
    setBusy(true);
    try {
      await api(`/api/v1/${resource}/${id}`, { method: "DELETE" });
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (e) {
      alert((e as ApiFail).error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" onClick={onClick} disabled={busy} className={`btn-danger ${small ? "btn-sm" : ""}`} aria-label={label}>
      <Icon name="trash" className="h-4 w-4" />
      {!small && label}
    </button>
  );
}
