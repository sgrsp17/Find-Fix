// Endereço da API (apps/web). As variáveis EXPO_PUBLIC_* entram no bundle: nunca pôr segredos aqui.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

/**
 * Mensagem em PT-PT para uma resposta de erro da API. As mensagens do Payload vêm em inglês,
 * por isso não se mostram diretamente ao utilizador.
 */
export function mensagemErroApi(status: number, mensagemPorOmissao: string): string {
  if (status === 401 || status === 403) {
    return 'A tua sessão expirou ou não tens permissão. Inicia sessão novamente.';
  }
  if (status >= 500) return 'O servidor está indisponível. Tenta novamente daqui a pouco.';
  return mensagemPorOmissao;
}

/** Confirma a palavra-passe atual tentando iniciar sessão com ela (a API não tem outro modo). */
export async function confirmarPalavraPasse(
  colecao: 'clientes' | 'profissionais',
  email: string,
  password: string,
): Promise<boolean> {
  const res = await fetch(`${API_BASE_URL}/api/${colecao}/login`, {
    method: 'POST',
    headers: cabecalhosApi(),
    body: JSON.stringify({ email, password }),
  });
  return res.ok;
}

/** Cabeçalhos dos pedidos JSON, com o token da sessão quando existe (o Payload usa "JWT", não "Bearer"). */
export function cabecalhosApi(token?: string | null): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `JWT ${token}` } : {}),
  };
}

/**
 * Sessão do modo de demonstração (login sem servidor, ver login.tsx). O token é falso e a API
 * recusa-o, por isso nestes casos os ecrãs simulam o resultado em vez de chamar a API.
 */
export function sessaoDemo(token?: string | null): boolean {
  return Boolean(token?.startsWith('demo-'));
}
