import type {
  DiagnosisAnswers,
  DiagnosisQuestion,
  DiagnosisSignal,
  PhotoAnalysis,
} from '@findfix/shared'

/**
 * Regras fixas (sem IA) que ligam o que se vê na fotografia às perguntas que um profissional
 * experiente faria. São revistas por nós e previsíveis: para afinar o diagnóstico edita-se esta lista.
 */

const SIM_NAO_NAO_SEI = [
  { id: 'sim', rotulo: 'Sim' },
  { id: 'nao', rotulo: 'Não' },
  { id: 'nao_sei', rotulo: 'Não sei' },
]

const ROTULOS_SINAIS: Record<DiagnosisSignal, string> = {
  canos_visiveis: 'Canos visíveis',
  esquentador_caldeira: 'Esquentador ou caldeira',
  humidade_bolor: 'Humidade ou bolor',
  infiltracao_teto: 'Infiltração no teto',
  fissuras: 'Fissuras',
  tomada_quadro_eletrico: 'Tomada ou quadro elétrico',
  fios_expostos: 'Fios expostos',
  marcas_queimado: 'Marcas de queimado',
  vidros_partidos: 'Vidros partidos',
}

/** Sinais com que o modelo tem pelo menos alguma certeza (sim ou incerto). */
const sinaisPresentes = (analise: PhotoAnalysis, estados: ('sim' | 'incerto')[]) =>
  analise.sinais.filter((s) => estados.includes(s.estado as 'sim' | 'incerto')).map((s) => s.sinal)

/** Perguntas da primeira ronda: confirmar o que se vê e perguntas que dependem dos sinais. */
export function perguntasIniciais(analise: PhotoAnalysis): DiagnosisQuestion[] {
  const sim = new Set(sinaisPresentes(analise, ['sim']))
  const algum = new Set(sinaisPresentes(analise, ['sim', 'incerto']))
  const tem = (...sinais: DiagnosisSignal[]) => sinais.some((s) => algum.has(s))

  const perguntas: DiagnosisQuestion[] = []

  if (algum.size > 0) {
    perguntas.push({
      id: 'sinais_confirmados',
      titulo: 'Confirma o que vemos na fotografia',
      tipo: 'multipla',
      opcoes: [
        ...[...algum].map((sinal) => ({ id: sinal, rotulo: ROTULOS_SINAIS[sinal] })),
        { id: 'nenhum', rotulo: 'Nenhum destes' },
      ],
      sugeridas: [...sim],
    })
  }

  perguntas.push({
    id: 'desde_quando',
    titulo: 'Desde quando acontece?',
    tipo: 'unica',
    opcoes: [
      { id: 'hoje', rotulo: 'Desde hoje' },
      { id: 'dias', rotulo: 'Há alguns dias' },
      { id: 'semanas', rotulo: 'Há semanas ou mais' },
    ],
    sugeridas: [],
  })

  if (tem('canos_visiveis', 'esquentador_caldeira')) {
    perguntas.push({
      id: 'cheiro_gas',
      titulo: 'Sente cheiro a gás no espaço ou na casa?',
      tipo: 'unica',
      opcoes: SIM_NAO_NAO_SEI,
      sugeridas: [],
    })
  }

  if (tem('canos_visiveis', 'humidade_bolor', 'infiltracao_teto')) {
    perguntas.push({
      id: 'agua_ativa',
      titulo: 'Há água a pingar ou a escorrer neste momento?',
      tipo: 'unica',
      opcoes: SIM_NAO_NAO_SEI,
      sugeridas: [],
    })
  }

  if (tem('tomada_quadro_eletrico', 'fios_expostos', 'marcas_queimado')) {
    perguntas.push({
      id: 'sinais_eletricos',
      titulo: 'Notaste algum destes sinais?',
      tipo: 'multipla',
      opcoes: [
        { id: 'faiscas', rotulo: 'Faíscas, fumo ou cheiro a queimado' },
        { id: 'aquecimento', rotulo: 'Marcas escuras ou aquecimento' },
        { id: 'nenhum', rotulo: 'Nenhum destes sinais' },
      ],
      sugeridas: sim.has('marcas_queimado') ? ['aquecimento'] : [],
    })
  }

  if (tem('fissuras')) {
    perguntas.push({
      id: 'fissura_cresce',
      titulo: 'A fissura aumentou nos últimos tempos?',
      tipo: 'unica',
      opcoes: SIM_NAO_NAO_SEI,
      sugeridas: [],
    })
  }

  if (tem('vidros_partidos')) {
    perguntas.push({
      id: 'vidro_solto',
      titulo: 'Há vidro solto ou risco de ferimento?',
      tipo: 'unica',
      opcoes: SIM_NAO_NAO_SEI,
      sugeridas: [],
    })
  }

  return perguntas
}

const escolheu = (respostas: DiagnosisAnswers, pergunta: string, opcao: string) =>
  respostas[pergunta]?.includes(opcao) ?? false

/**
 * Aviso de segurança determinístico: não depende da IA, para nunca falhar em situações de perigo.
 * Devolve `null` quando as respostas não indicam risco imediato.
 */
export function avisoDeSeguranca(respostas: DiagnosisAnswers): string | null {
  if (escolheu(respostas, 'cheiro_gas', 'sim')) {
    return 'Se sentes cheiro a gás, não uses chamas nem interruptores, abre as janelas, fecha a válvula do gás e sai de casa. Liga para a emergência (112) ou para o número de emergência do teu fornecedor de gás.'
  }
  if (escolheu(respostas, 'sinais_eletricos', 'faiscas')) {
    return 'Se houver faíscas, fumo ou cheiro a queimado, não uses a tomada. Afasta-te e procura assistência urgente; em perigo imediato, liga 112.'
  }
  if (escolheu(respostas, 'vidro_solto', 'sim')) {
    return 'Afasta pessoas e animais da zona do vidro partido e evita mexer-lhe sem proteção.'
  }
  return null
}

/** Texto de uma resposta, com os rótulos das opções, para ir no pedido ao modelo. */
export function descreverRespostas(
  perguntas: DiagnosisQuestion[],
  respostas: DiagnosisAnswers,
): string {
  return perguntas
    .map((p) => {
      const escolhidas = (respostas[p.id] ?? [])
        .map((id) => p.opcoes.find((o) => o.id === id)?.rotulo)
        .filter(Boolean)
      return `- ${p.titulo}: ${escolhidas.length > 0 ? escolhidas.join(', ') : 'sem resposta'}`
    })
    .join('\n')
}

/**
 * Limpa uma pergunta gerada pelo modelo: não se confia no que ele devolve. Garante que as opções
 * têm ids únicos, que as sugeridas são ids de opções que existem e que o id não colide com o das
 * perguntas das regras (por isso começa por "ia_").
 */
export function normalizarPerguntaIA(pergunta: DiagnosisQuestion): DiagnosisQuestion {
  const vistos = new Set<string>()
  const opcoes = pergunta.opcoes.filter((o) => !vistos.has(o.id) && vistos.add(o.id))
  return {
    ...pergunta,
    id: pergunta.id.startsWith('ia_') ? pergunta.id : `ia_${pergunta.id}`,
    opcoes,
    sugeridas: pergunta.sugeridas.filter((id) => vistos.has(id)),
  }
}
