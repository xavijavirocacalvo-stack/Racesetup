import { localProvider } from "./local";
import type { AssistantProvider } from "./types";

/**
 * Selección de proveedor. Solo "local" está activo (coste 0).
 * Para integrar un LLM en el futuro: crear un proveedor que implemente AssistantProvider,
 * construir su contexto SOLO con datos del usuario autenticado, aplicar safety.ts a la salida
 * y registrarlo aquí detrás de una variable de entorno.
 */
export function getAssistant(): AssistantProvider {
  switch (process.env.ASSISTANT_PROVIDER) {
    default:
      return localProvider;
  }
}
export * from "./types";
