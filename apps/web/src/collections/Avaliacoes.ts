import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  PayloadRequest,
  RelationshipFieldSingleValidation,
} from 'payload'

import { adminOnly, equipaOr } from '../access'
import { campoDono } from '../fields/dono'
import type { Avaliacoe as Avaliacao } from '../payload-types'

// Uma relação pode chegar como id ou como documento já carregado.
const idDe = (valor: number | { id: number }) => (typeof valor === 'object' ? valor.id : valor)

/**
 * Só se avalia um serviço feito: a marcação tem de estar concluída e ser deste cliente com
 * este profissional. Evita avaliações de quem nunca contratou o profissional.
 */
const validarMarcacao: RelationshipFieldSingleValidation = async (value, { data, req }) => {
  if (typeof value !== 'number' && typeof value !== 'string') {
    return 'Indica a marcação concluída que queres avaliar.'
  }
  const marcacao = await req.payload.findByID({
    collection: 'marcacoes',
    id: value,
    depth: 0,
    disableErrors: true,
    req,
  })
  if (!marcacao || marcacao.estado !== 'concluida') {
    return 'Só é possível avaliar marcações concluídas.'
  }
  const { cliente, profissional } = data as Partial<Avaliacao>
  const corresponde =
    cliente != null &&
    profissional != null &&
    idDe(marcacao.cliente) === idDe(cliente) &&
    idDe(marcacao.profissional) === idDe(profissional)
  return corresponde || 'A marcação não corresponde a este cliente e profissional.'
}

/** Recalcula a classificação média e o total de avaliações guardados no profissional. */
async function atualizarClassificacao(profissionalId: number, req: PayloadRequest) {
  const { docs } = await req.payload.find({
    collection: 'avaliacoes',
    where: { profissional: { equals: profissionalId } },
    select: { classificacao: true },
    pagination: false,
    depth: 0,
    req,
  })
  const soma = docs.reduce((total, a) => total + a.classificacao, 0)
  await req.payload.update({
    collection: 'profissionais',
    id: profissionalId,
    data: {
      totalAvaliacoes: docs.length,
      // Sem avaliações não há média (null), em vez de um 5 que o profissional não ganhou.
      classificacaoMedia: docs.length ? Math.round((soma / docs.length) * 10) / 10 : null,
    },
    req,
  })
}

const recalcularAposAlterar: CollectionAfterChangeHook<Avaliacao> = async ({
  doc,
  previousDoc,
  req,
}) => {
  await atualizarClassificacao(idDe(doc.profissional), req)
  // Se a equipa mudou a avaliação de profissional, o anterior também tem de ser recalculado.
  const anterior = previousDoc?.profissional ? idDe(previousDoc.profissional) : null
  if (anterior && anterior !== idDe(doc.profissional)) await atualizarClassificacao(anterior, req)
  return doc
}

const recalcularAposApagar: CollectionAfterDeleteHook<Avaliacao> = async ({ doc, req }) => {
  await atualizarClassificacao(idDe(doc.profissional), req)
  return doc
}

/** Avaliações e comentários recebidos pelos Profissionais. */
export const Avaliacoes: CollectionConfig = {
  slug: 'avaliacoes',
  labels: { singular: 'Avaliação', plural: 'Avaliações' },
  admin: {
    useAsTitle: 'comentario',
    defaultColumns: ['profissional', 'cliente', 'classificacao', 'createdAt'],
  },
  access: {
    read: () => true, // Públicas para serem exibidas nos perfis dos especialistas
    create: equipaOr('clientes'), // só clientes avaliam, e sempre em nome próprio (campoDono)
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: {
    afterChange: [recalcularAposAlterar],
    afterDelete: [recalcularAposApagar],
  },
  fields: [
    {
      name: 'profissional',
      type: 'relationship',
      relationTo: 'profissionais',
      label: 'Profissional avaliado',
      required: true,
    },
    campoDono('cliente', 'clientes', 'Cliente que avaliou'),
    {
      name: 'marcacao',
      type: 'relationship',
      relationTo: 'marcacoes',
      label: 'Marcação concluída que é avaliada',
      required: true,
      unique: true, // uma avaliação por marcação
      validate: validarMarcacao,
    },
    {
      name: 'classificacao',
      type: 'number',
      label: 'Classificação (1 a 5 estrelas)',
      required: true,
      min: 1,
      max: 5,
    },
    {
      name: 'comentario',
      type: 'textarea',
      label: 'Comentário sobre o serviço',
    },
  ],
}
