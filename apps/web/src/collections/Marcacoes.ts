import type { CollectionConfig, SelectFieldSingleValidation } from 'payload'
import { select } from 'payload/shared'

import {
  adminOnly,
  type ColecaoUtilizador,
  equipaOnlyField,
  equipaOr,
  equipaOrField,
  marcacaoParticipant,
} from '../access'
import { campoDono } from '../fields/dono'
import type { Marcacoe as Marcacao } from '../payload-types'

type Estado = Marcacao['estado']

// Mudanças de estado que cada parte pode fazer. A equipa pode fazer qualquer uma;
// "concluida" e "cancelada" são finais.
const TRANSICOES: Record<ColecaoUtilizador, Partial<Record<Estado, Estado[]>>> = {
  clientes: { pendente: ['cancelada'], confirmada: ['cancelada'] },
  profissionais: { pendente: ['confirmada', 'cancelada'], confirmada: ['concluida', 'cancelada'] },
}

const validarEstado: SelectFieldSingleValidation = (value, options) => {
  const valido = select(value, options)
  if (valido !== true) return valido
  const { operation, previousValue, req } = options
  const user = req.user
  if (operation !== 'update' || value === previousValue) return true
  if (!user || user.collection === 'equipa') return true
  const colecao = user.collection as ColecaoUtilizador
  const permitidos = TRANSICOES[colecao]?.[previousValue as Estado] ?? []
  return (
    permitidos.includes(value as Estado) ||
    `Não é possível mudar a marcação de "${previousValue}" para "${value}".`
  )
}

/** Marcações e Agendamentos de serviços entre Clientes e Profissionais. */
export const Marcacoes: CollectionConfig = {
  slug: 'marcacoes',
  labels: { singular: 'Marcação', plural: 'Marcações' },
  admin: {
    useAsTitle: 'servico',
    defaultColumns: ['servico', 'data', 'hora', 'cliente', 'profissional', 'estado'],
  },
  access: {
    create: equipaOr('clientes'), // o cliente pede a marcação, sempre em nome próprio
    read: marcacaoParticipant,
    update: marcacaoParticipant,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'servico',
      type: 'text',
      label: 'Serviço a realizar',
      required: true,
    },
    {
      name: 'estado',
      type: 'select',
      label: 'Estado da marcação',
      required: true,
      defaultValue: 'pendente',
      // Começa sempre pendente; depois só muda segundo as TRANSICOES.
      access: { create: equipaOnlyField },
      validate: validarEstado,
      options: [
        { label: 'Pendente', value: 'pendente' },
        { label: 'Confirmada', value: 'confirmada' },
        { label: 'Concluída', value: 'concluida' },
        { label: 'Cancelada', value: 'cancelada' },
      ],
    },
    campoDono('cliente', 'clientes', 'Cliente'),
    {
      name: 'profissional',
      type: 'relationship',
      relationTo: 'profissionais',
      label: 'Profissional / Especialista',
      required: true,
      // O cliente escolhe o profissional ao pedir; depois só a equipa o muda.
      access: { update: equipaOnlyField },
    },
    {
      name: 'data',
      type: 'date',
      label: 'Data da marcação',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
        },
      },
    },
    {
      name: 'hora',
      type: 'text',
      label: 'Hora (ex: 14:00)',
      required: true,
    },
    {
      name: 'localidade',
      type: 'text',
      label: 'Localidade',
      required: true,
    },
    {
      name: 'morada',
      type: 'text',
      label: 'Morada (Rua, número, andar)',
    },
    {
      name: 'descricao',
      type: 'textarea',
      label: 'Descrição do problema ou trabalho',
    },
    {
      name: 'notas',
      type: 'textarea',
      label: 'Notas adicionais / Informações úteis para a visita',
    },
    {
      name: 'precoPrevisto',
      type: 'number',
      label: 'Preço / Orçamento previsto (€)',
      min: 0,
      // O orçamento é do profissional: o cliente não o define nem o altera.
      access: { create: equipaOnlyField, update: equipaOrField('profissionais') },
    },
    {
      name: 'fotografias',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Fotografias do problema / local',
    },
  ],
}
