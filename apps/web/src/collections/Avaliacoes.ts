import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  PayloadRequest,
} from 'payload'

import { adminOnly, authenticatedOnly } from '../access'
import type { Avaliacoe as Avaliacao, Profissionai as Profissional } from '../payload-types'

const idDe = (valor: number | Profissional) => (typeof valor === 'object' ? valor.id : valor)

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
    create: authenticatedOnly,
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
    {
      name: 'cliente',
      type: 'relationship',
      relationTo: 'clientes',
      label: 'Cliente que avaliou',
      required: true,
    },
    {
      name: 'marcacao',
      type: 'relationship',
      relationTo: 'marcacoes',
      label: 'Marcação associada (opcional)',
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
