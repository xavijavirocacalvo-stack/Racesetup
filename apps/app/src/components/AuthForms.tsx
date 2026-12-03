"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, type ApiFail } from "@/lib/client";

function Err({ msg }: { msg?: string | null }) {
  return msg ? (
    <p role="alert" className="rounded border border-signal-red/50 bg-signal-red/10 px-3 py-2 text-sm text-signal-red">
      {msg}
    </p>
  ) : null;
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      await api("/api/v1/auth/login", { method: "POST", body: { email: fd.get("email"), password: fd.get("password") } });
      const next = params.get("next");
      router.push(next && next.startsWith("/app") ? next : "/app");
      router.refresh();
    } catch (err) {
      setError((err as ApiFail).error);
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <div className="flex justify-between">
          <label className="label" htmlFor="password">Contraseña</label>
          <Link href="/recuperar" className="text-xs text-graphite-300 hover:text-lime">¿La has olvidado?</Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <Err msg={error} />
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}

export function RegisterForm({ legalUrl }: { legalUrl: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<Record<string, string[] | undefined>>({});
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFieldErr({});
    const fd = new FormData(e.currentTarget);
    if (fd.get("password") !== fd.get("password2")) {
      setFieldErr({ password2: ["Las contraseñas no coinciden"] });
      setBusy(false);
      return;
    }
    try {
      await api("/api/v1/auth/register", {
        method: "POST",
        body: { name: fd.get("name"), email: fd.get("email"), password: fd.get("password"), acceptTerms: fd.get("acceptTerms") === "on" },
      });
      router.push("/app?bienvenida=1");
      router.refresh();
    } catch (err) {
      const f = err as ApiFail;
      setError(f.error);
      setFieldErr(f.details ?? {});
      setBusy(false);
    }
  }
  const fe = (k: string) => fieldErr[k]?.[0] && <p className="mt-1 text-xs text-signal-red">{fieldErr[k]![0]}</p>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">Nombre</label>
        <input id="name" name="name" autoComplete="name" required minLength={2} maxLength={80} className="input" />
        {fe("name")}
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
        {fe("email")}
      </div>
      <div>
        <label className="label" htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} className="input" aria-describedby="pw-help" />
        <p id="pw-help" className="mt-1 text-xs text-graphite-400">Mínimo 10 caracteres, con letras y números.</p>
        {fe("password")}
      </div>
      <div>
        <label className="label" htmlFor="password2">Repite la contraseña</label>
        <input id="password2" name="password2" type="password" autoComplete="new-password" required className="input" />
        {fe("password2")}
      </div>
      <label className="flex items-start gap-2 text-xs text-graphite-300">
        <input type="checkbox" name="acceptTerms" required className="mt-0.5 h-4 w-4 accent-lime" />
        <span>
          Acepto las <a className="link" href={`${legalUrl}/condiciones`} target="_blank" rel="noreferrer">condiciones de uso</a> y la{" "}
          <a className="link" href={`${legalUrl}/privacidad`} target="_blank" rel="noreferrer">política de privacidad</a>.
        </span>
      </label>
      {fe("acceptTerms")}
      <Err msg={error} />
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Creando cuenta…" : "Crear cuenta gratuita"}</button>
    </form>
  );
}

export function ForgotForm() {
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ message: string }>("/api/v1/auth/forgot", { method: "POST", body: { email: new FormData(e.currentTarget).get("email") } });
      setDone(r.message);
    } catch (err) {
      setError((err as ApiFail).error);
    } finally {
      setBusy(false);
    }
  }
  if (done) return <p className="rounded border border-lime/40 bg-lime/10 px-4 py-3 text-sm text-lime" role="status">{done}</p>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Email de tu cuenta</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <Err msg={error} />
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Enviando…" : "Enviar enlace"}</button>
    </form>
  );
}

export function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const token = params.get("token");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("password") !== fd.get("password2")) return setError("Las contraseñas no coinciden.");
    setBusy(true);
    setError(null);
    try {
      await api("/api/v1/auth/reset", { method: "POST", body: { token, password: fd.get("password") } });
      setOk(true);
      setTimeout(() => router.push("/login"), 1500);
    } catch (err) {
      setError((err as ApiFail).error);
      setBusy(false);
    }
  }
  if (!token) return <Err msg="Enlace incompleto. Solicita uno nuevo desde «¿Has olvidado tu contraseña?»." />;
  if (ok) return <p className="rounded border border-lime/40 bg-lime/10 px-4 py-3 text-sm text-lime" role="status">Contraseña actualizada. Redirigiendo al inicio de sesión…</p>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="password">Nueva contraseña</label>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} className="input" />
        <p className="mt-1 text-xs text-graphite-400">Mínimo 10 caracteres, con letras y números.</p>
      </div>
      <div>
        <label className="label" htmlFor="password2">Repite la contraseña</label>
        <input id="password2" name="password2" type="password" autoComplete="new-password" required className="input" />
      </div>
      <Err msg={error} />
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Guardando…" : "Cambiar contraseña"}</button>
    </form>
  );
}
