import type { Access, FieldAccess, Where } from 'payload'

type Perfil = 'suporte' | 'admin'

const isEquipa = (user: { collection?: string } | null | undefined) => user?.collection === 'equipa'

/** Utilizador da equipa (suporte ou admin). */
export const equipaOnly: Access = ({ req: { user } }) => isEquipa(user)

/** Utilizador da equipa (para permissões a nível de campo individual). */
export const equipaOnlyField: FieldAccess = ({ req: { user } }) => isEquipa(user)

/** Só o admin técnico da equipa. */
export const adminOnly: Access = ({ req: { user } }) =>
  isEquipa(user) && (user as { perfil?: Perfil } | null)?.perfil === 'admin'

/** Só o admin técnico da equipa (para permissões a nível de campo individual). */
export const adminOnlyField: FieldAccess = ({ req: { user } }) =>
  isEquipa(user) && (user as { perfil?: Perfil } | null)?.perfil === 'admin'

/** Qualquer utilizador com sessão iniciada (equipa, cliente ou profissional). */
export const authenticatedOnly: Access = ({ req: { user } }) => Boolean(user)

export type ColecaoUtilizador = 'clientes' | 'profissionais'

/** A equipa ou qualquer utilizador da coleção indicada (por exemplo, só clientes avaliam). */
export const equipaOr =
  (colecao: ColecaoUtilizador): Access =>
  ({ req: { user } }) =>
    isEquipa(user) || user?.collection === colecao

/** O mesmo que equipaOr, para permissões a nível de campo individual. */
export const equipaOrField =
  (colecao: ColecaoUtilizador): FieldAccess =>
  ({ req: { user } }) =>
    isEquipa(user) || user?.collection === colecao

/**
 * A equipa vê tudo; um cliente/profissional só vê o próprio registo.
 * Compara também a coleção: os ids são sequenciais em cada uma, por isso o cliente 1
 * e o profissional 1 são pessoas diferentes.
 */
export const equipaOrSelf =
  (colecao: ColecaoUtilizador): Access =>
  ({ req: { user } }) => {
    if (!user) return false
    if (isEquipa(user)) return true
    if (user.collection !== colecao) return false
    return { id: { equals: user.id } }
  }

/** Para campos: só a equipa ou o próprio utilizador (dados pessoais fora do perfil público). */
export const equipaOrSelfField =
  (colecao: ColecaoUtilizador): FieldAccess =>
  ({ req: { user }, id }) =>
    isEquipa(user) || (user?.collection === colecao && user.id === id)

/** A equipa vê tudo; um cliente/profissional só vê os documentos de que é dono (ver campoDono). */
export const equipaOrDono =
  (campo: string, colecao: ColecaoUtilizador): Access =>
  ({ req: { user } }) => {
    if (!user) return false
    if (isEquipa(user)) return true
    if (user.collection !== colecao) return false
    return { [campo]: { equals: user.id } }
  }

/** Permite acesso ao dono do documento (campo profissional) ou à equipa. */
export const equipaOrProfissionalOwner: Access = ({ req: { user } }): boolean | Where => {
  if (!user) return false
  if (isEquipa(user)) return true
  if (user.collection === 'profissionais') {
    return { profissional: { equals: user.id } }
  }
  return false
}

/** Acesso para marcações: a equipa vê tudo, o cliente e o profissional vêem as suas próprias marcações. */
export const marcacaoParticipant: Access = ({ req: { user } }): boolean | Where => {
  if (!user) return false
  if (isEquipa(user)) return true
  if (user.collection === 'clientes') {
    return { cliente: { equals: user.id } }
  }
  if (user.collection === 'profissionais') {
    return { profissional: { equals: user.id } }
  }
  return false
}
