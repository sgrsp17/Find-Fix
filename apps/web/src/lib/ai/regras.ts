import {
  diagnosisSignalSchema,
  type DiagnosisAnswers,
  type DiagnosisQuestion,
  type DiagnosisSignal,
  type PhotoAnalysis,
} from '@findfix/shared'

/**
 * Regras fixas (sem IA) do questionário. São revistas por nós e previsíveis: para afinar o
 * diagnóstico edita-se este ficheiro.
 *
 * 1.ª ronda: confirmar o que se vê, perguntas gerais iguais para todos e perguntas de segurança
 *    só para o que a fotografia mostra com muita certeza.
 * 2.ª ronda: só sobre o que o cliente confirmou (regras abaixo + perguntas da IA).
 */

/** A partir desta confiança, um "sim" conta como visto: vem pré-marcado e traz as perguntas dele. */
const CONFIANCA_ALTA = 0.8
/** Abaixo disto o sinal nem se mostra ao cliente, para não perguntar pelo que não está na foto. */
const CONFIANCA_MINIMA = 0.5

const SIM_NAO_NAO_SEI = [
  { id: 'sim', rotulo: 'Sim' },
  { id: 'nao', rotulo: 'Não' },
  { id: 'nao_sei', rotulo: 'Não sei' },
]

export const ROTULOS_SINAIS: Record<DiagnosisSignal, string> = {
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

/** Perguntas gerais da 1.ª ronda: servem para qualquer problema e não dependem da fotografia. */
const PERGUNTAS_GERAIS: DiagnosisQuestion[] = [
  {
    id: 'desde_quando',
    titulo: 'Desde quando notas o problema?',
    tipo: 'unica',
    opcoes: [
      { id: 'hoje', rotulo: 'Desde hoje' },
      { id: 'dias', rotulo: 'Há alguns dias' },
      { id: 'semanas', rotulo: 'Há algumas semanas' },
      { id: 'meses', rotulo: 'Há meses ou mais' },
    ],
    sugeridas: [],
  },
  {
    id: 'evolucao',
    titulo: 'O problema está a piorar?',
    tipo: 'unica',
    opcoes: [
      { id: 'piorar', rotulo: 'Sim, está a piorar' },
      { id: 'igual', rotulo: 'Está igual' },
      { id: 'nao_sei', rotulo: 'Não sei' },
    ],
    sugeridas: [],
  },
  {
    id: 'area_afetada',
    titulo: 'Que área está afetada?',
    tipo: 'unica',
    opcoes: [
      { id: 'pequena', rotulo: 'Um ponto ou zona pequena' },
      { id: 'divisao', rotulo: 'Grande parte de uma divisão' },
      { id: 'varias', rotulo: 'Várias divisões' },
    ],
    sugeridas: [],
  },
  {
    id: 'reparacao_anterior',
    titulo: 'Já tentaste resolver ou houve alguma reparação?',
    tipo: 'unica',
    opcoes: [
      { id: 'nao', rotulo: 'Não' },
      { id: 'proprio', rotulo: 'Sim, tentei eu' },
      { id: 'profissional', rotulo: 'Sim, um profissional' },
    ],
    sugeridas: [],
  },
]

/** Sinais em que a análise tem confiança suficiente para os mostrar ao cliente. */
const sinaisPossiveis = (analise: PhotoAnalysis): DiagnosisSignal[] => [
  ...new Set(
    analise.sinais
      .filter((s) => s.estado !== 'nao' && s.confianca >= CONFIANCA_MINIMA)
      .map((s) => s.sinal),
  ),
]

/** Sinais claramente visíveis na fotografia. */
const sinaisVistos = (analise: PhotoAnalysis): Set<DiagnosisSignal> =>
  new Set(
    analise.sinais
      .filter((s) => s.estado === 'sim' && s.confianca >= CONFIANCA_ALTA)
      .map((s) => s.sinal),
  )

/**
 * Perguntas específicas (segurança e urgência) de cada sinal. Na 1.ª ronda aplicam-se aos sinais
 * vistos com muita certeza; na 2.ª, aos que o cliente confirmou e ainda não tiveram estas perguntas.
 */
export function perguntasDosSinais(sinais: Iterable<DiagnosisSignal>): DiagnosisQuestion[] {
  const presentes = new Set(sinais)
  const tem = (...lista: DiagnosisSignal[]) => lista.some((s) => presentes.has(s))
  const perguntas: DiagnosisQuestion[] = []

  if (tem('esquentador_caldeira')) {
    perguntas.push({
      id: 'cheiro_gas',
      titulo: 'Sentes cheiro a gás no espaço ou na casa?',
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
      sugeridas: presentes.has('marcas_queimado') ? ['aquecimento'] : [],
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

/** 1.ª ronda: confirmar o que se vê, perguntas gerais e as dos sinais vistos com muita certeza. */
export function perguntasIniciais(analise: PhotoAnalysis): DiagnosisQuestion[] {
  const possiveis = sinaisPossiveis(analise)
  const vistos = sinaisVistos(analise)
  const perguntas: DiagnosisQuestion[] = []

  if (possiveis.length > 0) {
    perguntas.push({
      id: 'sinais_confirmados',
      titulo: 'Confirma o que vemos na fotografia',
      tipo: 'multipla',
      opcoes: [
        ...possiveis.map((sinal) => ({ id: sinal, rotulo: ROTULOS_SINAIS[sinal] })),
        { id: 'nenhum', rotulo: 'Nenhum destes' },
      ],
      sugeridas: possiveis.filter((s) => vistos.has(s)),
    })
  }

  return [...perguntas, ...PERGUNTAS_GERAIS, ...perguntasDosSinais(vistos)]
}

/** Perguntas da 2.ª ronda, para o questionário não se alongar. */
const MAX_PERGUNTAS_RONDA2 = 4

/**
 * 2.ª ronda: primeiro as regras dos sinais confirmados que ainda não tiveram perguntas (ex.: a
 * segurança de uma tomada que a fotografia não mostrava com certeza), depois as da IA. Sem repetir
 * ids da 1.ª ronda: as respostas das duas rondas juntam-se por id.
 */
export function perguntasSegundaRonda(
  ronda1: DiagnosisQuestion[],
  confirmados: DiagnosisSignal[],
  perguntasIA: DiagnosisQuestion[],
): DiagnosisQuestion[] {
  const usados = new Set(ronda1.map((p) => p.id))
  return [...perguntasDosSinais(confirmados), ...perguntasIA.map(normalizarPerguntaIA)]
    .filter((p) => !usados.has(p.id) && usados.add(p.id))
    .slice(0, MAX_PERGUNTAS_RONDA2)
}

/** Sinais que o cliente confirmou na 1.ª ronda: a 2.ª ronda e o diagnóstico só partem destes. */
export function sinaisConfirmados(respostas: DiagnosisAnswers | null): DiagnosisSignal[] {
  return (respostas?.sinais_confirmados ?? []).flatMap((id) => {
    const sinal = diagnosisSignalSchema.safeParse(id)
    return sinal.success ? [sinal.data] : []
  })
}

/** Os sinais confirmados em texto, para o pedido ao modelo. */
export function descreverSinais(sinais: DiagnosisSignal[]): string {
  return sinais.length > 0
    ? sinais.map((s) => ROTULOS_SINAIS[s]).join(', ')
    : 'nenhum (o cliente não confirmou nada na fotografia; usa só a descrição)'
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
