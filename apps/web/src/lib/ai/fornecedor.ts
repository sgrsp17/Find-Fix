import type {
  DiagnosisAnswers,
  DiagnosisQuestion,
  DiagnosisRefineResponse,
  DiagnosisResult,
  PhotoAnalysis,
} from '@findfix/shared'

export type Imagem = { mimeType: string; base64: string }

export type ContextoDiagnostico = { descricao: string; local: string }

export type ContextoRefinar = ContextoDiagnostico & {
  sinais: PhotoAnalysis
  perguntas: DiagnosisQuestion[]
  respostas: DiagnosisAnswers
}

export type ContextoConcluir = ContextoRefinar & {
  disponibilidade: { quando: string; horario: string }
}

/**
 * Motivos pelos quais o fornecedor de IA não devolveu um resultado utilizável.
 * - `bloqueado`: o filtro de segurança do modelo recusou a imagem ou o texto.
 * - `indisponivel`: falha de rede, quota esgotada ou tempo excedido.
 * - `invalida`: a resposta não cumpre o esquema esperado.
 */
export class ErroIA extends Error {
  constructor(
    readonly codigo: 'bloqueado' | 'indisponivel' | 'invalida',
    mensagem: string,
  ) {
    super(mensagem)
    this.name = 'ErroIA'
  }
}

/** Contrato do fornecedor de IA: permite trocar o Gemini pelo modo simulado (ou outro fornecedor). */
export interface FornecedorIA {
  /** Avalia se a fotografia serve e identifica os sinais visuais. */
  analisarFotografia(imagem: Imagem, contexto: ContextoDiagnostico): Promise<PhotoAnalysis>
  /** Segunda ronda de perguntas, adaptada às respostas da primeira. */
  refinar(contexto: ContextoRefinar): Promise<DiagnosisRefineResponse>
  /** Resultado final do diagnóstico. */
  concluir(contexto: ContextoConcluir): Promise<DiagnosisResult>
}
