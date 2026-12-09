import type { DiagnosisQuestion, DiagnosisSignal, PhotoAnalysis } from '@findfix/shared'

import type { FornecedorIA } from './fornecedor'
import { avisoDeSeguranca, descreverRespostas } from './regras'

/** Profissão sugerida por sinal; serve para demonstrar o fluxo sem gastar quota. */
const PROFISSAO_POR_SINAL: Record<DiagnosisSignal, string> = {
  canos_visiveis: 'Canalizador',
  esquentador_caldeira: 'Técnico de AVAC',
  humidade_bolor: 'Pedreiro',
  infiltracao_teto: 'Pedreiro',
  fissuras: 'Pedreiro',
  tomada_quadro_eletrico: 'Eletricista',
  fios_expostos: 'Eletricista',
  marcas_queimado: 'Eletricista',
  vidros_partidos: 'Carpinteiro',
}

const CAUSAS_POR_SINAL: Partial<Record<DiagnosisSignal, string[]>> = {
  humidade_bolor: [
    'Condensação por falta de ventilação',
    'Infiltração de água do exterior ou de uma canalização',
  ],
  infiltracao_teto: ['Infiltração pela cobertura ou pelo andar de cima'],
  canos_visiveis: ['Fuga numa ligação ou num cano danificado'],
  fissuras: ['Movimentos ou retração do material da parede'],
  tomada_quadro_eletrico: ['Ligação solta ou tomada danificada'],
}

// Palavras da descrição que fazem a análise simulada "ver" um sinal.
const PALAVRAS: [RegExp, DiagnosisSignal][] = [
  [/tomada|el[eé]tric|disjuntor|interruptor|quadro/i, 'tomada_quadro_eletrico'],
  [/cano|torneira|fuga|esquentador/i, 'canos_visiveis'],
  [/humidade|bolor|mofo|mancha/i, 'humidade_bolor'],
  [/fissura|rachad|racha/i, 'fissuras'],
  [/vidro|janela/i, 'vidros_partidos'],
]

/** Uma pergunta de aprofundamento por sinal confirmado (o modelo real gera as suas). */
const APROFUNDAR: Partial<Record<DiagnosisSignal, DiagnosisQuestion>> = {
  humidade_bolor: {
    id: 'ia_onde_humidade',
    titulo: 'Onde aparece a humidade ou o bolor?',
    tipo: 'multipla',
    opcoes: [
      { id: 'teto', rotulo: 'No teto' },
      { id: 'paredes', rotulo: 'Nas paredes' },
      { id: 'chao', rotulo: 'Junto ao chão ou rodapé' },
    ],
    sugeridas: [],
  },
  tomada_quadro_eletrico: {
    id: 'ia_quantas_tomadas',
    titulo: 'Quantas tomadas estão afetadas?',
    tipo: 'unica',
    opcoes: [
      { id: 'uma', rotulo: 'Só uma' },
      { id: 'varias', rotulo: 'Mais do que uma' },
    ],
    sugeridas: [],
  },
  fissuras: {
    id: 'ia_largura_fissura',
    titulo: 'Como é a fissura?',
    tipo: 'unica',
    opcoes: [
      { id: 'fina', rotulo: 'Fina, como um cabelo' },
      { id: 'larga', rotulo: 'Larga, cabe uma moeda' },
    ],
    sugeridas: [],
  },
}

const PERGUNTA_GENERICA: DiagnosisQuestion = {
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
 * Fornecedor simulado: respostas determinísticas a partir de palavras da descrição e dos sinais
 * confirmados. Uma descrição com "fora do tema" ou "impróprio" simula uma fotografia inadequada.
 */
export const fornecedorSimulado: FornecedorIA = {
  async analisarFotografia(_imagem, { descricao }): Promise<PhotoAnalysis> {
    if (/fora do tema/i.test(descricao)) return { adequacao: 'fora_do_tema', sinais: [] }
    if (/impr[oó]prio/i.test(descricao)) return { adequacao: 'conteudo_improprio', sinais: [] }
    const sinais = PALAVRAS.filter(([regex]) => regex.test(descricao)).map(([, sinal]) => ({
      sinal,
      estado: 'sim' as const,
      confianca: 0.9,
    }))
    return { adequacao: 'ok', sinais }
  },

  async refinar({ confirmados, perguntas, respostas }) {
    const especificas = confirmados.flatMap((s) => APROFUNDAR[s] ?? [])
    return {
      resumo: descreverRespostas(perguntas, respostas)
        .split('\n')
        .slice(0, 3)
        .join('; ')
        .replace(/- /g, ''),
      aviso: avisoDeSeguranca(respostas),
      perguntas: especificas.length > 0 ? especificas : [PERGUNTA_GENERICA],
    }
  },

  async concluir({ confirmados, descricao, local, respostas, disponibilidade }) {
    const principal = confirmados[0]
    const profissao = principal ? PROFISSAO_POR_SINAL[principal] : 'Técnico de manutenção'
    const aviso = avisoDeSeguranca(respostas)
    const causas = confirmados.flatMap((s) => CAUSAS_POR_SINAL[s] ?? []).slice(0, 4)
    return {
      titulo: descricao.length > 60 ? `${descricao.slice(0, 57)}...` : descricao,
      resumo: `${local} · ${disponibilidade.quando} · ${disponibilidade.horario}`,
      nota: `O relato sugere um problema a avaliar no local. Um(a) ${profissao.toLowerCase()} pode verificar a situação. Só a avaliação profissional confirma a causa.`,
      profissao,
      urgencia: aviso || respostas.evolucao?.includes('piorar') ? 'high' : 'medium',
      aviso,
      causasProvaveis:
        causas.length > 0 ? causas : ['Causa a confirmar no local (resultado simulado)'],
      precoMinimo: 40,
      precoMaximo: 120,
    }
  },
}
