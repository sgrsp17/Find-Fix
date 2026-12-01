import type { Access, CollectionConfig, Where } from 'payload'

import { adminOnly, authenticatedOnly, equipaOnlyField } from '../access'

const COLECOES_DONO = ['clientes', 'profissionais'] as const
type ColecaoDono = (typeof COLECOES_DONO)[number]

const isColecaoDono = (colecao: unknown): colecao is ColecaoDono =>
  COLECOES_DONO.includes(colecao as ColecaoDono)

/** Filtro "o ficheiro é do utilizador da sessão" (dono é uma relação com clientes ou profissionais). */
const doUtilizador = (colecao: ColecaoDono, id: number | string): Where => ({
  and: [{ 'dono.relationTo': { equals: colecao } }, { 'dono.value': { equals: id } }],
})

/**
 * Ficheiros públicos (fotografia de perfil, portfólio) são visíveis por todos.
 * Os restantes (documentos, fotografias de diagnósticos e marcações) só pelo dono e pela equipa.
 */
const lerMedia: Access = ({ req: { user } }) => {
  if (user?.collection === 'equipa') return true
  const publico: Where = { publico: { equals: true } }
  if (!user || !isColecaoDono(user.collection)) return publico
  return { or: [publico, doUtilizador(user.collection, user.id)] }
}

/** Só o dono (ou a equipa) substitui ou edita um ficheiro. */
const alterarMedia: Access = ({ req: { user } }) => {
  if (user?.collection === 'equipa') return true
  if (!user || !isColecaoDono(user.collection)) return false
  return doUtilizador(user.collection, user.id)
}

/** Ficheiros e imagens (fotografias de perfil, portfólio, pedidos e documentação). */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Ficheiro / Imagem', plural: 'Ficheiros e Imagens' },
  upload: {
    staticDir: 'media',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 512,
        position: 'centre',
      },
    ],
    adminThumbnail: 'thumbnail',
    // Lista explícita: "image/*" aceitaria SVG, que pode conter scripts e é servido no domínio da API.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  },
  access: {
    read: lerMedia,
    create: authenticatedOnly,
    update: alterarMedia,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Descrição / Texto alternativo',
    },
    {
      name: 'publico',
      type: 'checkbox',
      label: 'Visível para todos (ex: fotografia de perfil ou do portfólio)',
      defaultValue: false,
    },
    {
      name: 'dono',
      type: 'relationship',
      relationTo: [...COLECOES_DONO],
      label: 'Carregado por',
      // Vem sempre da sessão (como o campoDono): a app não escolhe o dono do ficheiro.
      access: { update: equipaOnlyField },
      hooks: {
        beforeValidate: [
          ({ operation, req: { user }, value }) =>
            operation === 'create' && user && isColecaoDono(user.collection)
              ? { relationTo: user.collection, value: user.id }
              : value,
        ],
      },
    },
  ],
}
