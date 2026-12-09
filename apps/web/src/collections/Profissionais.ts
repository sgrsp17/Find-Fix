import type { CollectionConfig } from 'payload'

import { adminOnly, adminOnlyField, equipaOrSelf, equipaOrSelfField } from '../access'
import { endpointDistancias } from '../lib/distancias'

// Dados pessoais e fiscais: o perfil é público, mas estes campos só os vê o próprio e a equipa (RGPD).
const dadosPrivados = { read: equipaOrSelfField('profissionais') }

// Escritos só pelos hooks do servidor (Local API, que ignora estas regras).
const calculadoPeloServidor = { create: () => false, update: () => false }

/** Profissionais / Especialistas: entram pela app (JWT) e têm perfil público na plataforma. */
export const Profissionais: CollectionConfig = {
  slug: 'profissionais',
  labels: { singular: 'Profissional', plural: 'Profissionais' },
  admin: { useAsTitle: 'nome' },
  auth: { tokenExpiration: 60 * 60 * 24 * 7 },
  // GET /api/profissionais/distancias: distância de cada profissional a quem pede (PostGIS).
  endpoints: [endpointDistancias],
  access: {
    admin: () => false,
    create: () => true, // registo aberto
    read: () => true, // clientes podem consultar profissionais e ver o perfil público
    update: equipaOrSelf('profissionais'),
    delete: adminOnly,
  },
  fields: [
    // Junta-se ao campo de email da autenticação; só muda quem o pode ler.
    { name: 'email', type: 'email', access: dadosPrivados },

    // -------------------------------------------------------------------------
    // Informações Pessoais
    // -------------------------------------------------------------------------
    {
      name: 'nome',
      type: 'text',
      label: 'Nome completo',
      required: true,
    },
    {
      name: 'telemovel',
      access: dadosPrivados,
      type: 'text',
      label: 'Telemóvel',
    },
    {
      name: 'dataNascimento',
      access: dadosPrivados,
      type: 'date',
      label: 'Data de nascimento',
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
        },
      },
    },
    {
      name: 'nacionalidade',
      access: dadosPrivados,
      type: 'text',
      label: 'Nacionalidade',
      defaultValue: 'Portugal',
    },
    {
      name: 'localizacao',
      type: 'text',
      label: 'Localização principal (ex: Lisboa)',
    },
    {
      name: 'fotoPerfil',
      type: 'upload',
      relationTo: 'media',
      label: 'Fotografia de perfil',
    },

    // -------------------------------------------------------------------------
    // Informações do Negócio e Atividade
    // -------------------------------------------------------------------------
    {
      name: 'titular',
      access: dadosPrivados,
      type: 'text',
      label: 'Titular do negócio / Nome fiscal',
    },
    {
      name: 'nif',
      access: dadosPrivados,
      type: 'text',
      label: 'NIF / NIPC',
    },
    {
      name: 'emailProfissional',
      type: 'email',
      label: 'Email profissional',
    },
    {
      name: 'areaTrabalho',
      type: 'select',
      label: 'Área de trabalho',
      options: [
        { label: 'Construção', value: 'construcao' },
        { label: 'Design de Interiores', value: 'design_interiores' },
      ],
    },
    {
      name: 'especialidade',
      type: 'text',
      label: 'Especialidade principal (ex: Eletricista, Canalizador, Designer)',
    },
    {
      name: 'competencias',
      type: 'array',
      label: 'Competências e tags de serviços',
      fields: [
        {
          name: 'nome',
          type: 'text',
          label: 'Competência',
          required: true,
        },
      ],
    },
    {
      // Guardado como geometry(Point) no PostGIS. É privado: a app só recebe a distância,
      // arredondada, calculada em /api/profissionais/distancias.
      name: 'coordenadas',
      access: dadosPrivados,
      type: 'point',
      label: 'Coordenadas aproximadas (longitude, latitude)',
      admin: {
        description:
          'Usadas para calcular a distância aos clientes. Usar o centro da zona, não a morada exata.',
      },
    },
    {
      name: 'raioDeslocacaoKm',
      type: 'number',
      label: 'Raio de deslocação (km)',
      min: 1,
      defaultValue: 20,
    },
    {
      name: 'areaServico',
      type: 'text',
      label: 'Zonas / Área de serviço (ex: Lisboa, Oeiras, Amadora)',
    },
    {
      name: 'morada',
      access: dadosPrivados,
      type: 'text',
      label: 'Morada comercial / Rua',
    },
    {
      name: 'numeroAndar',
      access: dadosPrivados,
      type: 'text',
      label: 'Número do andar (opcional)',
    },
    {
      name: 'numeroPorta',
      access: dadosPrivados,
      type: 'text',
      label: 'Número da porta (opcional)',
    },
    {
      name: 'codigoPostal',
      access: dadosPrivados,
      type: 'text',
      label: 'Código postal',
    },
    {
      name: 'documentos',
      access: dadosPrivados,
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Documentos e certidões da empresa',
    },
    {
      name: 'verificado',
      type: 'checkbox',
      label: 'Profissional verificado pela equipa',
      defaultValue: false,
      // Só o admin da equipa valida a documentação: nem no registo (aberto) o próprio o pode marcar.
      access: {
        create: adminOnlyField,
        update: adminOnlyField,
      },
    },

    // -------------------------------------------------------------------------
    // Estatísticas e Classificação
    // Calculadas a partir das avaliações (ver hooks em Avaliacoes.ts); ninguém as edita pela API.
    // -------------------------------------------------------------------------
    {
      name: 'classificacaoMedia',
      type: 'number',
      label: 'Classificação média (1 a 5)',
      min: 1,
      max: 5,
      access: calculadoPeloServidor,
      admin: {
        readOnly: true,
        step: 0.1,
      },
    },
    {
      name: 'totalAvaliacoes',
      type: 'number',
      label: 'Total de avaliações',
      defaultValue: 0,
      min: 0,
      access: calculadoPeloServidor,
      admin: {
        readOnly: true,
      },
    },
  ],
}
