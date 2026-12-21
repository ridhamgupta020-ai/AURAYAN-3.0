type CodeExchange = (code: string) => Promise<unknown>;

const exchanges = new Map<string, Promise<unknown>>();

/** Deduplicates React StrictMode and repeated callback effects for one PKCE code. */
export function exchangeOAuthCodeOnce(code: string, exchange: CodeExchange): Promise<unknown> {
  const existing = exchanges.get(code);
  if (existing) return existing;

  const pending = Promise.resolve().then(() => exchange(code));
  exchanges.set(code, pending);
  return pending;
}
