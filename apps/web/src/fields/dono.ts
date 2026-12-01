import type { RelationshipField } from 'payload'

import { equipaOnlyField, type ColecaoUtilizador } from '../access'

/**
 * Relação com o dono do documento (o cliente ou o profissional que o criou).
 * Não se confia no valor enviado pela app: quando um cliente/profissional cria o documento,
 * o dono é sempre o utilizador da sessão. Depois disso, só a equipa o pode mudar.
 */
export const campoDono = (
  name: string,
  relationTo: ColecaoUtilizador,
  label: string,
): RelationshipField => ({
  name,
  type: 'relationship',
  relationTo,
  label,
  required: true,
  access: { update: equipaOnlyField },
  hooks: {
    // beforeValidate corre antes da validação de "required", por isso a app pode omitir o campo.
    beforeValidate: [
      ({ operation, req: { user }, value }) =>
        operation === 'create' && user?.collection === relationTo ? user.id : value,
    ],
  },
})
