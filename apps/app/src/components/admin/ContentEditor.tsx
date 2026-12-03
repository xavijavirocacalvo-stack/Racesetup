"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type ApiFail } from "@/lib/client";

type Item = { id?: string; kind: string; title: string; body: string; published: boolean; position: number };

export function ContentEditor({ item }: { item?: Item }) {
  const router = useRouter();
  const [open, setOpen] = useState(!item);
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = { kind: fd.get("kind"), title: fd.get("title"), body: fd.get("body"), published: fd.get("published") === "on", position: Number(fd.get("position") || 0) };
    try {
      if (item?.id) await api(`/api/v1/admin/content/${item.id}`, { method: "PATCH", body });
      else await api("/api/v1/admin/content", { method: "POST", body });
      setErr(null);
      if (!item) e.currentTarget.reset();
      else setOpen(false);
      router.refresh();
    } catch (er) {
      setErr((er as ApiFail).error);
    }
  }
  async function del() {
    if (!item?.id || !confirm("¿Eliminar este contenido?")) return;
    await api(`/api/v1/admin/content/${item.id}`, { method: "DELETE" });
    router.refresh();
  }
  if (item && !open) {
    return (
      <div className="flex gap-1">
        <button className="btn-ghost btn-sm" onClick={() => setOpen(true)}>Editar</button>
        <button className="btn-danger btn-sm" onClick={del}>Eliminar</button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[160px_1fr_100px]">
      <select name="kind" defaultValue={item?.kind ?? "faq"} className="input" aria-label="Tipo"><option value="faq">FAQ (app)</option><option value="announcement">Aviso en panel</option><option value="changelog">Novedad</option></select>
      <input name="title" defaultValue={item?.title} placeholder="Título" className="input" required minLength={2} maxLength={200} aria-label="Título" />
      <input name="position" type="number" defaultValue={item?.position ?? 0} className="input" aria-label="Orden" />
      <textarea name="body" defaultValue={item?.body} placeholder="Contenido" className="input sm:col-span-3" required minLength={2} maxLength={8000} aria-label="Contenido" />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={item?.published ?? true} className="accent-lime" />Publicado</label>
      <div className="flex gap-2 sm:col-span-2 sm:justify-end">
        {item && <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancelar</button>}
        <button className="btn-primary">{item ? "Guardar" : "Crear contenido"}</button>
      </div>
      {err && <p className="text-sm text-signal-red sm:col-span-3">{err}</p>}
    </form>
  );
}

export function SettingsForm({ s }: { s: { registrationOpen: boolean; maintenanceMode: boolean; announcement: string; supportEmail: string } }) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await api("/api/v1/admin/settings", { method: "PUT", body: { registrationOpen: fd.get("registrationOpen") === "on", maintenanceMode: fd.get("maintenanceMode") === "on", announcement: String(fd.get("announcement") ?? ""), supportEmail: String(fd.get("supportEmail") ?? "") } });
      setMsg({ ok: true, t: "Configuración guardada." });
      router.refresh();
    } catch (er) {
      setMsg({ ok: false, t: (er as ApiFail).error });
    }
  }
  return (
    <form onSubmit={submit} className="max-w-xl space-y-4">
      <label className="flex items-center gap-3"><input type="checkbox" name="registrationOpen" defaultChecked={s.registrationOpen} className="h-4 w-4 accent-lime" /><span><b>Registro abierto</b><br /><span className="text-xs text-graphite-300">Permite crear nuevas cuentas.</span></span></label>
      <label className="flex items-center gap-3"><input type="checkbox" name="maintenanceMode" defaultChecked={s.maintenanceMode} className="h-4 w-4 accent-lime" /><span><b>Modo mantenimiento</b><br /><span className="text-xs text-graphite-300">Solo los administradores pueden iniciar sesión.</span></span></label>
      <div><label className="label" htmlFor="ann">Banner global (vacío = ninguno)</label><input id="ann" name="announcement" defaultValue={s.announcement} maxLength={300} className="input" /></div>
      <div><label className="label" htmlFor="sup">Email de soporte</label><input id="sup" name="supportEmail" type="email" defaultValue={s.supportEmail} className="input" required /></div>
      <button className="btn-primary">Guardar configuración</button>
      {msg && <p className={`text-sm ${msg.ok ? "text-lime" : "text-signal-red"}`}>{msg.t}</p>}
    </form>
  );
}
