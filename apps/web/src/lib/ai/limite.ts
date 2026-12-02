import type { Payload } from 'payload'

const UM_DIA_MS = 24 * 60 * 60 * 1000

const inteiroPositivo = (valor: string | undefined, omissao: number) => {
  const n = Number(valor)
  return Number.isInteger(n) && n > 0 ? n : omissao
}

/**
 * Limites de diagnósticos (o plano gratuito do Gemini tem quota). Contam-se os diagnósticos
 * iniciados nas últimas 24 horas, incluindo os cancelados por fotografia inadequada (anti-abuso).
 */
export const limites = () => ({
  porUtilizador: inteiroPositivo(process.env.AI_LIMITE_DIAGNOSTICOS_DIA, 3),
  global: inteiroPositivo(process.env.AI_LIMITE_GLOBAL_DIA, 100),
})

export type EstadoLimite = {
  /** Diagnósticos que o cliente ainda pode iniciar (0 se atingiu o limite pessoal ou o global). */
  restantes: number
  motivo: 'pessoal' | 'global' | null
}

export async function estadoDoLimite(
  payload: Payload,
  clienteId: number | string,
): Promise<EstadoLimite> {
  const desde = new Date(Date.now() - UM_DIA_MS).toISOString()
  const max = limites()

  const [doCliente, total] = await Promise.all([
    payload.count({
      collection: 'diagnosticos',
      overrideAccess: true,
      where: { and: [{ cliente: { equals: clienteId } }, { createdAt: { greater_than: desde } }] },
    }),
    payload.count({
      collection: 'diagnosticos',
      overrideAccess: true,
      where: { createdAt: { greater_than: desde } },
    }),
  ])

  if (total.totalDocs >= max.global) return { restantes: 0, motivo: 'global' }
  const restantes = Math.max(0, max.porUtilizador - doCliente.totalDocs)
  return { restantes, motivo: restantes === 0 ? 'pessoal' : null }
}
