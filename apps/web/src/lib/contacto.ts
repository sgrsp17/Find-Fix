/** Perfis do formulário de contacto. Partilhados pela coleção `contactos` e pelo formulário do site. */
export const PERFIS_CONTACTO = [
  { value: 'investidor', label: 'Investidor' },
  { value: 'parceiro', label: 'Parceiro tecnológico' },
  { value: 'profissional', label: 'Profissional de reparações ou remodelações' },
  { value: 'outro', label: 'Outro' },
] as const

export type PerfilContacto = (typeof PERFIS_CONTACTO)[number]['value']

export const isPerfilContacto = (valor: unknown): valor is PerfilContacto =>
  PERFIS_CONTACTO.some((perfil) => perfil.value === valor)

export const LIMITE_NOME = 100
export const LIMITE_MENSAGEM = 2000
