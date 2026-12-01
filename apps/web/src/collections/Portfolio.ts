import type { CollectionConfig } from 'payload'

import { equipaOr, equipaOrDono } from '../access'
import { campoDono } from '../fields/dono'

/** Portfólio de projetos realizados pelos Profissionais. */
export const Portfolio: CollectionConfig = {
  slug: 'portfolio',
  labels: { singular: 'Projeto do Portfólio', plural: 'Portfólio' },
  admin: {
    useAsTitle: 'titulo',
    defaultColumns: [
      'titulo',
      'profissional',
      'servicoEspecialidade',
      'localidade',
      'dataConclusao',
    ],
  },
  access: {
    read: () => true, // Visível no perfil público do profissional
    create: equipaOr('profissionais'), // cada profissional gere o seu portfólio
    update: equipaOrDono('profissional', 'profissionais'),
    delete: equipaOrDono('profissional', 'profissionais'),
  },
  fields: [
    {
      name: 'titulo',
      type: 'text',
      label: 'Título do trabalho',
      required: true,
    },
    campoDono('profissional', 'profissionais', 'Profissional'),
    {
      name: 'servicoEspecialidade',
      type: 'text',
      label: 'Serviço / Especialidade realizada',
      required: true,
    },
    {
      name: 'descricao',
      type: 'textarea',
      label: 'Descrição do trabalho e resultado final',
    },
    {
      name: 'localidade',
      type: 'text',
      label: 'Localidade',
    },
    {
      name: 'dataConclusao',
      type: 'date',
      label: 'Data de conclusão',
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
        },
      },
    },
    {
      name: 'fotografias',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Fotografias do projeto',
    },
  ],
}
