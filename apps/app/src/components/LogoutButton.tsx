"use client";
import { useRouter } from "next/navigation";
import { Icon } from "./ui";

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    navigator.serviceWorker?.controller?.postMessage("logout");
    router.push("/login");
    router.refresh();
  }
  return (
    <button type="button" onClick={logout} className={compact ? "text-graphite-300 hover:text-lime" : "btn-ghost w-full justify-start"} aria-label="Cerrar sesión" title="Cerrar sesión">
      <Icon name="logout" className="h-4 w-4" />
      {!compact && "Cerrar sesión"}
    </button>
  );
}
