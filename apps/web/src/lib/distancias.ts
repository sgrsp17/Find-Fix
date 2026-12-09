import { coordinatesSchema, type Coordinates, type ProfessionalDistance } from '@findfix/shared'
import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Endpoint, PayloadRequest } from 'payload'

const erro = (status: number, mensagem: string) => Response.json({ erro: mensagem }, { status })

/** Coordenadas guardadas no perfil de quem pede (o Payload devolve os pontos como [lng, lat]). */
async function coordenadasDoPerfil(req: PayloadRequest): Promise<Coordinates | null> {
  const { user } = req
  if (user?.collection !== 'clientes' && user?.collection !== 'profissionais') return null
  const perfil = await req.payload.findByID({
    collection: user.collection,
    id: user.id,
    depth: 0,
    user,
    overrideAccess: false,
  })
  const ponto = perfil.coordenadas
  return ponto ? { lng: ponto[0], lat: ponto[1] } : null
}

/** Arredonda a 100 m: a app não precisa de mais e assim não se deduz a localização exata. */
const arredondarKm = (metros: number) => Math.max(0.1, Math.round(metros / 100) / 10)

/**
 * GET /api/profissionais/distancias?lat=&lng=
 * Distância (em linha reta) de cada profissional com coordenadas ao ponto de origem, calculada
 * pelo PostGIS com ST_Distance sobre geography (metros, no elipsoide). A origem é o GPS do
 * dispositivo (lat/lng) ou, sem ele, as coordenadas do perfil de quem pede.
 */
export const endpointDistancias: Endpoint = {
  path: '/distancias',
  method: 'get',
  handler: async (req) => {
    if (!req.user) return erro(401, 'Inicia sessão para veres as distâncias.')

    const lat = req.searchParams.get('lat')
    const lng = req.searchParams.get('lng')
    let origem: Coordinates | null
    if (lat !== null || lng !== null) {
      const validacao = coordinatesSchema.safeParse({ lat, lng })
      if (!validacao.success) return erro(400, 'Coordenadas inválidas.')
      origem = validacao.data
    } else {
      origem = await coordenadasDoPerfil(req)
    }
    if (!origem) return erro(422, 'Sem localização para calcular as distâncias.')

    const { drizzle } = req.payload.db as unknown as PostgresAdapter
    const pontoOrigem = sql`ST_SetSRID(ST_MakePoint(${origem.lng}, ${origem.lat}), 4326)::geography`
    const { rows } = await drizzle.execute<{ id: number; metros: number; raio_km: number | null }>(
      sql`
        SELECT id,
               ST_Distance(coordenadas::geography, ${pontoOrigem}) AS metros,
               raio_deslocacao_km AS raio_km
        FROM profissionais
        WHERE coordenadas IS NOT NULL
        ORDER BY metros
      `,
    )

    const docs: ProfessionalDistance[] = rows.map((linha) => {
      const metros = Number(linha.metros)
      return {
        id: String(linha.id),
        distanciaKm: arredondarKm(metros),
        // Sem raio definido, assume-se o valor por omissão da coleção (20 km).
        dentroDoRaio: metros <= (linha.raio_km ?? 20) * 1000,
      }
    })
    return Response.json({ docs })
  },
}
