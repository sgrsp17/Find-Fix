import type { CollectionConfig } from 'payload'

import { adminOnly, equipaOnly, equipaOrDono } from '../access'
import { endpointsDiagnostico } from '../diagnostico/endpoints'
import { campoDono } from '../fields/dono'

/** Diagnósticos e análises geradas pelo assistente de Inteligência Artificial. */
export const Diagnosticos: CollectionConfig = {
  slug: 'diagnosticos',
  labels: { singular: 'Diagnóstico IA', plural: 'Diagnósticos IA' },
  admin: {
    useAsTitle: 'problemaDescrito',
    defaultColumns: [
      'problemaDescrito',
      'estado',
      'especialidadeRecomendada',
      'urgencia',
      'cliente',
      'createdAt',
    ],
  },
  // Rotas do assistente: /api/diagnosticos/iniciar, /:id/refinar e /:id/concluir.
  endpoints: endpointsDiagnostico,
  access: {
    // Só as rotas /api/diagnostico (que aplicam o limite por utilizador) criam diagnósticos.
    create: equipaOnly,
    // Descrições e fotografias da casa do cliente: só o próprio e a equipa (RGPD).
    read: equipaOrDono('cliente', 'clientes'),
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    campoDono('cliente', 'clientes', 'Cliente'),
    {
      name: 'estado',
      type: 'select',
      label: 'Estado',
      required: true,
      defaultValue: 'em_curso',
      options: [
        { label: 'Em curso', value: 'em_curso' },
        { label: 'Finalizado', value: 'finalizado' },
        { label: 'Cancelado (fotografia inadequada)', value: 'cancelado' },
      ],
    },
    {
      name: 'area',
      type: 'select',
      label: 'Área do problema',
      required: true,
      options: [
        { label: 'Construção / Reparação', value: 'construcao' },
        { label: 'Design de Interiores / Remodelação', value: 'interiores' },
      ],
    },
    {
      name: 'problemaDescrito',
      type: 'textarea',
      label: 'Descrição fornecida pelo cliente',
      required: true,
    },
    {
      name: 'local',
      type: 'text',
      label: 'Onde precisa de ajuda',
    },
    {
      name: 'fotografias',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Fotografias do problema',
    },
    {
      name: 'urgencia',
      type: 'select',
      label: 'Nível de urgência avaliado',
      options: [
        { label: 'Baixa', value: 'low' },
        { label: 'Média', value: 'medium' },
        { label: 'Alta', value: 'high' },
      ],
    },
    {
      name: 'causasProvaveis',
      type: 'array',
      label: 'Causas prováveis identificadas pela IA',
      fields: [
        {
          name: 'descricao',
          type: 'text',
          label: 'Causa',
          required: true,
        },
      ],
    },
    {
      name: 'precoMinimo',
      type: 'number',
      label: 'Estimativa mínima de preço (€)',
    },
    {
      name: 'precoMaximo',
      type: 'number',
      label: 'Estimativa máxima de preço (€)',
    },
    {
      name: 'especialidadeRecomendada',
      type: 'text',
      label: 'Especialidade recomendada (ex: Eletricista, Canalizador)',
    },
    {
      name: 'sinais',
      type: 'json',
      label: 'Análise da fotografia (sinais visuais e adequação)',
    },
    {
      name: 'questionario',
      type: 'json',
      label: 'Perguntas feitas e respostas do cliente',
    },
    {
      name: 'resultado',
      type: 'json',
      label: 'Resultado completo devolvido ao cliente',
    },
    {
      name: 'profissionalSugerido',
      type: 'relationship',
      relationTo: 'profissionais',
      label: 'Profissional sugerido',
    },
  ],
}
