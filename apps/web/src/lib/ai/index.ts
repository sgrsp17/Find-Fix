import { criarFornecedorGemini } from './gemini'
import { ErroIA, type FornecedorIA } from './fornecedor'
import { fornecedorSimulado } from './simulado'

export { ErroIA } from './fornecedor'
export type { FornecedorIA, Imagem } from './fornecedor'

/**
 * Escolhe o fornecedor de IA:
 * - `AI_MODE=mock` usa sempre o modo simulado (demonstração e testes, sem gastar quota);
 * - com `GEMINI_API_KEY` usa o Gemini;
 * - sem chave, só em desenvolvimento cai no simulado. Em produção devolve erro, para nunca mostrar
 *   resultados inventados a quem pensa estar a usar a IA real.
 */
export function obterFornecedor(): FornecedorIA {
  if (process.env.AI_MODE === 'mock') return fornecedorSimulado

  const chave = process.env.GEMINI_API_KEY
  if (chave) return criarFornecedorGemini(chave, process.env.GEMINI_MODEL || undefined)

  if (process.env.NODE_ENV !== 'production') return fornecedorSimulado
  throw new ErroIA('indisponivel', 'O serviço de IA não está configurado.')
}
