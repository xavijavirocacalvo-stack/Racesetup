export type AssistantIntent = "explain" | "diff" | "incomplete" | "history" | "daySummary" | "free";

export type AssistantRequest = {
  intent: AssistantIntent;
  question?: string;
  setupA?: string;
  setupB?: string;
  trackdayId?: string;
  circuitId?: string;
  term?: string;
};

export type Block =
  | { type: "text"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "notice"; tone: "info" | "warning" | "safety"; text: string };

export type AssistantResponse = {
  title: string;
  blocks: Block[];
  /** Qué datos del usuario se han usado (transparencia). */
  sources: string[];
  provider: string;
  /** Acciones sugeridas para continuar la conversación */
  followUps?: { label: string; request: AssistantRequest }[];
};

/**
 * Contrato de proveedor. Hoy solo existe el proveedor local (reglas + estadística, coste 0).
 * Un futuro proveedor LLM debe implementar esta interfaz y su salida pasará por la misma política de seguridad.
 */
export interface AssistantProvider {
  id: string;
  answer(req: AssistantRequest, userId: string): Promise<AssistantResponse>;
}
