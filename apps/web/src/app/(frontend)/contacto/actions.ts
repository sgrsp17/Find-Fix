'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { isPerfilContacto, LIMITE_MENSAGEM, LIMITE_NOME, type PerfilContacto } from '@/lib/contacto'

type Campo = 'nome' | 'email' | 'perfil' | 'mensagem'

export type EstadoContacto = {
  estado: 'inicial' | 'sucesso' | 'erro'
  /** Muda a cada resposta, para o formulário voltar a montar com os valores devolvidos. */
  tentativa: number
  erros?: Partial<Record<Campo, string>>
  mensagem?: string
  valores?: { nome: string; email: string; perfil: string; mensagem: string }
}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const texto = (formData: FormData, campo: string) => {
  const valor = formData.get(campo)
  return typeof valor === 'string' ? valor.trim() : ''
}

type Valores = NonNullable<EstadoContacto['valores']>
type Dados = Omit<Valores, 'perfil'> & { perfil: PerfilContacto }

/** Valida o formulário; devolve os dados prontos a guardar ou os erros por campo. */
function validar(
  valores: Valores,
): { dados: Dados } | { erros: NonNullable<EstadoContacto['erros']> } {
  const erros: NonNullable<EstadoContacto['erros']> = {}
  const { nome, email, perfil, mensagem } = valores
  if (!nome) erros.nome = 'Indique o seu nome.'
  else if (nome.length > LIMITE_NOME) erros.nome = `Use no máximo ${LIMITE_NOME} caracteres.`
  if (!EMAIL_VALIDO.test(email)) erros.email = 'Indique um email válido.'
  if (!mensagem) erros.mensagem = 'Escreva a sua mensagem.'
  else if (mensagem.length > LIMITE_MENSAGEM)
    erros.mensagem = `Use no máximo ${LIMITE_MENSAGEM} caracteres.`
  if (!isPerfilContacto(perfil)) {
    erros.perfil = 'Escolha uma opção.'
    return { erros }
  }
  if (Object.keys(erros).length > 0) return { erros }
  return { dados: { nome, email, perfil, mensagem } }
}

/** Guarda uma mensagem do formulário de contacto na coleção `contactos` (visível no /admin). */
export async function enviarContacto(
  anterior: EstadoContacto,
  formData: FormData,
): Promise<EstadoContacto> {
  const tentativa = anterior.tentativa + 1

  // Campo escondido (honeypot): só um bot o preenche. Responde como se tivesse corrido bem.
  if (texto(formData, 'website')) return { estado: 'sucesso', tentativa }

  const valores = {
    nome: texto(formData, 'nome'),
    email: texto(formData, 'email'),
    perfil: texto(formData, 'perfil'),
    mensagem: texto(formData, 'mensagem'),
  }

  const validacao = validar(valores)
  if ('erros' in validacao) {
    return {
      estado: 'erro',
      tentativa,
      erros: validacao.erros,
      valores,
      mensagem: 'Reveja os campos assinalados.',
    }
  }

  try {
    const payload = await getPayload({ config })
    // overrideAccess: o create da coleção está fechado ao público (só esta ação cria contactos).
    await payload.create({
      collection: 'contactos',
      overrideAccess: true,
      data: validacao.dados,
    })
    return { estado: 'sucesso', tentativa }
  } catch (erro) {
    console.error('Falha ao guardar o contacto', erro)
    return {
      estado: 'erro',
      tentativa,
      valores,
      mensagem: 'Não foi possível enviar a mensagem. Tente novamente dentro de momentos.',
    }
  }
}
