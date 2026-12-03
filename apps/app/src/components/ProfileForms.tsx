"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type ApiFail } from "@/lib/client";

function Status({ s }: { s: { ok: boolean; text: string } | null }) {
  return s ? <p role="status" className={`text-sm ${s.ok ? "text-lime" : "text-signal-red"}`}>{s.text}</p> : null;
}

export function ProfileForm({ name, pressureUnit, locale }: { name: string; pressureUnit: string; locale: string }) {
  const router = useRouter();
  const [s, setS] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await api("/api/v1/me", { method: "PATCH", body: { name: fd.get("name"), pressureUnit: fd.get("pressureUnit"), locale: fd.get("locale") } });
      setS({ ok: true, text: "Perfil actualizado." });
      router.refresh();
    } catch (err) {
      setS({ ok: false, text: (err as ApiFail).error });
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label" htmlFor="pf-name">Nombre</label><input id="pf-name" name="name" defaultValue={name} className="input" required minLength={2} maxLength={80} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="pf-unit">Unidad de presión en listados</label><select id="pf-unit" name="pressureUnit" defaultValue={pressureUnit} className="input"><option value="bar">bar</option><option value="psi">psi</option></select></div>
        <div><label className="label" htmlFor="pf-locale">Idioma</label><select id="pf-locale" name="locale" defaultValue={locale} className="input"><option value="es">Español</option><option value="en">English (beta)</option></select></div>
      </div>
      <button className="btn-primary">Guardar</button>
      <Status s={s} />
    </form>
  );
}

export function PasswordForm() {
  const [s, setS] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (fd.get("password") !== fd.get("password2")) return setS({ ok: false, text: "Las contraseñas no coinciden." });
    try {
      await api("/api/v1/me/password", { method: "POST", body: { current: fd.get("current"), password: fd.get("password") } });
      setS({ ok: true, text: "Contraseña actualizada." });
      form.reset();
    } catch (err) {
      setS({ ok: false, text: (err as ApiFail).error });
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label" htmlFor="pw-current">Contraseña actual</label><input id="pw-current" name="current" type="password" autoComplete="current-password" className="input" required /></div>
      <div><label className="label" htmlFor="pw-new">Nueva contraseña</label><input id="pw-new" name="password" type="password" autoComplete="new-password" className="input" required minLength={10} /></div>
      <div><label className="label" htmlFor="pw-new2">Repite la nueva contraseña</label><input id="pw-new2" name="password2" type="password" autoComplete="new-password" className="input" required /></div>
      <button className="btn-secondary">Cambiar contraseña</button>
      <Status s={s} />
    </form>
  );
}

export function DeleteAccountForm() {
  const router = useRouter();
  const [s, setS] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!confirm("Se eliminarán tu cuenta y TODOS tus datos de forma permanente. ¿Continuar?")) return;
    setBusy(true);
    try {
      await api("/api/v1/me", { method: "DELETE", body: { password: fd.get("password"), confirm: fd.get("confirm") } });
      router.push("/login");
      router.refresh();
    } catch (err) {
      setS({ ok: false, text: (err as ApiFail).error });
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-graphite-300">Esta acción elimina definitivamente tu cuenta, motos, setups, neumáticos, jornadas y tiempos. Te recomendamos exportar tus datos antes.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label" htmlFor="del-pw">Contraseña</label><input id="del-pw" name="password" type="password" autoComplete="current-password" className="input" required /></div>
        <div><label className="label" htmlFor="del-confirm">Escribe ELIMINAR</label><input id="del-confirm" name="confirm" className="input" required pattern="ELIMINAR" autoComplete="off" /></div>
      </div>
      <button className="btn-danger" disabled={busy}>{busy ? "Eliminando…" : "Eliminar mi cuenta y mis datos"}</button>
      <Status s={s} />
    </form>
  );
}
