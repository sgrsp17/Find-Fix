import type { CollectionConfig } from 'payload'

import { adminOnly, equipaOnly } from '../access'
import { LIMITE_MENSAGEM, LIMITE_NOME, PERFIS_CONTACTO } from '../lib/contacto'

/** Mensagens enviadas pelo formulário de contacto do website corporativo. */
export const Contactos: CollectionConfig = {
  slug: 'contactos',
  labels: { singular: 'Contacto do site', plural: 'Contactos do site' },
  admin: {
    useAsTitle: 'nome',
    defaultColumns: ['nome', 'email', 'perfil', 'createdAt'],
  },
  access: {
    // Só a Server Action do formulário (que valida e trava bots) cria contactos. A API REST
    // fica fechada ao público para não se tornar uma porta de spam.
    create: equipaOnly,
    // Nomes, emails e mensagens são dados pessoais (RGPD): só a equipa os vê.
    read: equipaOnly,
    update: equipaOnly,
    delete: adminOnly,
  },
  fields: [
    { name: 'nome', type: 'text', label: 'Nome', required: true, maxLength: LIMITE_NOME },
    { name: 'email', type: 'email', label: 'Email', required: true },
    {
      name: 'perfil',
      type: 'select',
      label: 'Perfil',
      required: true,
      options: PERFIS_CONTACTO.map(({ value, label }) => ({ value, label })),
    },
    {
      name: 'mensagem',
      type: 'textarea',
      label: 'Mensagem',
      required: true,
      maxLength: LIMITE_MENSAGEM,
    },
  ],
}
