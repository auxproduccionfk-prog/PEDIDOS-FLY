import "server-only";

/**
 * Intentos fallidos de ingreso (modo demostración, en memoria): captcha tras 3 fallos y
 * bloqueo de 15 minutos tras 10. En producción se guardan en `login_attempts` (PLAN §6.1).
 */
const WINDOW_MS = 15 * 60 * 1000;
const g = globalThis as unknown as { __loginFails?: Map<string, number[]> };
const fails = () => (g.__loginFails ??= new Map<string, number[]>());

function recent(key: string): number[] {
  const t = Date.now() - WINDOW_MS;
  const list = (fails().get(key) ?? []).filter((x) => x > t);
  fails().set(key, list);
  return list;
}

export const failedCount = (email: string) => recent(email.trim().toLowerCase()).length;
export const needsCaptcha = (email: string) => failedCount(email) >= 3;
export const isBlocked = (email: string) => failedCount(email) >= 10;
export function recordFailure(email: string) {
  recent(email.trim().toLowerCase()).push(Date.now());
}
export function clearFailures(email: string) {
  fails().delete(email.trim().toLowerCase());
}
