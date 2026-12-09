import { professionalDistancesSchema, type ProfessionalDistance } from '@findfix/shared';
import { API_BASE_URL, cabecalhosApi, sessaoDemo } from './api';

/** Ex.: 1,7 km */
export const formatarDistancia = (km: number) => `${km.toFixed(1).replace('.', ',')} km`;

/**
 * Distâncias (calculadas no servidor com o PostGIS) da localização guardada no perfil a cada
 * profissional, por id. É informação extra: se falhar, a lista mostra-se sem distâncias.
 */
export async function obterDistancias(
  token: string | null,
): Promise<Record<string, ProfessionalDistance>> {
  if (!token || sessaoDemo(token)) return {};
  try {
    const res = await fetch(`${API_BASE_URL}/api/profissionais/distancias`, {
      headers: cabecalhosApi(token),
    });
    const resposta = professionalDistancesSchema.safeParse(await res.json().catch(() => null));
    if (!res.ok || !resposta.success) return {};
    return Object.fromEntries(resposta.data.docs.map((d) => [d.id, d]));
  } catch {
    return {};
  }
}
