// Endereço da API (apps/web). As variáveis EXPO_PUBLIC_* entram no bundle: nunca pôr segredos aqui.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

/** Cabeçalhos dos pedidos JSON, com o token da sessão quando existe (o Payload usa "JWT", não "Bearer"). */
export function cabecalhosApi(token?: string | null): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `JWT ${token}` } : {}),
  };
}
