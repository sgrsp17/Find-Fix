import type { DiagnosisQuestion, PhotoAnalysis } from '@findfix/shared'

import type { FornecedorIA } from './fornecedor'
import { avisoDeSeguranca, descreverRespostas } from './regras'

/** Profissão e causas prováveis por sinal dominante; serve para demonstrar o fluxo sem gastar quota. */
const PROFISSAO_POR_SINAL = {
  canos_visiveis: 'Canalizador',
  esquentador_caldeira: 'Técnico de AVAC',
  humidade_bolor: 'Pedreiro',
  infiltracao_teto: 'Pedreiro',
  fissuras: 'Pedreiro',
  tomada_quadro_eletrico: 'Eletricista',
  fios_expostos: 'Eletricista',
  marcas_queimado: 'Eletricista',
  vidros_partidos: 'Carpinteiro',
} as const

const PALAVRAS: [RegExp, keyof typeof PROFISSAO_POR_SINAL][] = [
  [/tomada|luz|el[eé]tric|disjuntor|interruptor/i, 'tomada_quadro_eletrico'],
  [/cano|torneira|[aá]gua|fuga|esquentador/i, 'canos_visiveis'],
  [/humidade|bolor|mofo|mancha/i, 'humidade_bolor'],
  [/fissura|rachad|racha/i, 'fissuras'],
  [/vidro|janela/i, 'vidros_partidos'],
]

const PERGUNTA_EXTRA: DiagnosisQuestion = {
  id: 'ia_frequencia',
  titulo: 'O problema acontece sempre ou só às vezes?',
  tipo: 'unica',
  opcoes: [
    { id: 'sempre', rotulo: 'Sempre' },
    { id: 'as_vezes', rotulo: 'Só às vezes' },
  ],
  sugeridas: [],
}

/**
 * Fornecedor simulado: respostas determinísticas a partir de palavras da descrição.
 * Para testar o cancelamento, uma descrição com "fora do tema" ou "impróprio" simula uma fotografia inadequada.
 */
export const fornecedorSimulado: FornecedorIA = {
  async analisarFotografia(_imagem, { descricao }): Promise<PhotoAnalysis> {
    if (/fora do tema/i.test(descricao)) {
      return { adequacao: 'fora_do_tema', sinais: [], perguntasExtra: [] }
    }
    if (/impr[oó]prio/i.test(descricao)) {
      return { adequacao: 'conteudo_improprio', sinais: [], perguntasExtra: [] }
    }
    const sinais = PALAVRAS.filter(([regex]) => regex.test(descricao)).map(([, sinal]) => ({
      sinal,
      estado: 'sim' as const,
      confianca: 0.9,
    }))
    return { adequacao: 'ok', sinais, perguntasExtra: [PERGUNTA_EXTRA] }
  },

  async refinar({ sinais, perguntas, respostas }) {
    const aviso = avisoDeSeguranca(respostas)
    return {
      resumo: descreverRespostas(perguntas, respostas)
        .split('\n')
        .slice(0, 3)
        .join('; ')
        .replace(/- /g, ''),
      aviso,
      perguntas: [
        {
          id: 'quantas_afetadas',
          titulo: sinais.sinais.some((s) => s.sinal === 'tomada_quadro_eletrico')
            ? 'Quantas tomadas estão afetadas?'
            : 'Quantas zonas estão afetadas?',
          tipo: 'unica',
          opcoes: [
            { id: 'uma', rotulo: 'Só uma' },
            { id: 'varias', rotulo: 'Mais do que uma' },
          ],
          sugeridas: [],
        },
      ],
    }
  },

  async concluir({ sinais, descricao, local, respostas, disponibilidade }) {
    const principal = sinais.sinais.find((s) => s.estado === 'sim')?.sinal
    const profissao = principal ? PROFISSAO_POR_SINAL[principal] : 'Técnico de manutenção'
    return {
      titulo: descricao.length > 60 ? `${descricao.slice(0, 57)}...` : descricao,
      resumo: `${local} · ${disponibilidade.quando} · ${disponibilidade.horario}`,
      nota: `O relato sugere uma avaria a avaliar. Um(a) ${profissao.toLowerCase()} pode verificar o local. Só a avaliação profissional confirma a causa.`,
      profissao,
      urgencia: avisoDeSeguranca(respostas) ? 'high' : 'medium',
      aviso: avisoDeSeguranca(respostas),
      causasProvaveis: ['Desgaste ou avaria no componente identificado (resultado simulado)'],
      precoMinimo: 40,
      precoMaximo: 120,
    }
  },
}
