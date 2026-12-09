import type {
  DiagnosisConcludeResponse,
  DiagnosisRefineResponse,
  DiagnosisStartResponse,
} from '@findfix/shared';

/**
 * Exemplo do assistente para a sessão de demonstração (login sem servidor): não chama a API
 * nem usa a quota da IA. Segue o caso do mockup: uma tomada da sala que deixou de funcionar.
 */
export const INICIO_DEMO: DiagnosisStartResponse = {
  id: 'demo',
  restantes: 3,
  // Mesma estrutura da 1.ª ronda real: confirmar o que se vê, perguntas gerais e segurança.
  perguntas: [
    {
      id: 'sinais_confirmados',
      titulo: 'Confirma o que vemos na fotografia',
      tipo: 'multipla',
      opcoes: [
        { id: 'tomada_quadro_eletrico', rotulo: 'Tomada ou quadro elétrico' },
        { id: 'nenhum', rotulo: 'Nenhum destes' },
      ],
      sugeridas: ['tomada_quadro_eletrico'],
    },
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
    {
      id: 'sinais_eletricos',
      titulo: 'Notaste algum destes sinais?',
      tipo: 'multipla',
      opcoes: [
        { id: 'faiscas', rotulo: 'Faíscas, fumo ou cheiro a queimado' },
        { id: 'aquecimento', rotulo: 'Marcas escuras ou aquecimento' },
        { id: 'nenhum', rotulo: 'Nenhum destes sinais' },
      ],
      sugeridas: [],
    },
  ],
};

export const REFINAR_DEMO: DiagnosisRefineResponse = {
  resumo: 'Confirmaste a tomada e não notaste sinais de alerta: vamos focar o pedido nesta avaria.',
  aviso:
    'Se houver faíscas, fumo ou cheiro a queimado, não uses a tomada. Afasta-te e procura assistência urgente; em perigo imediato, liga 112.',
  perguntas: [
    {
      id: 'quantas_afetadas',
      titulo: 'Quantas tomadas estão afetadas?',
      tipo: 'unica',
      opcoes: [
        { id: 'uma', rotulo: 'Só esta tomada' },
        { id: 'varias', rotulo: 'Mais do que uma' },
      ],
      sugeridas: [],
    },
  ],
};

export const CONCLUIR_DEMO: DiagnosisConcludeResponse = {
  profissionalSugeridoId: null,
  resultado: {
    titulo: 'Tomada da sala sem funcionar',
    resumo: 'Lisboa · Só uma tomada · Há alguns dias',
    nota: 'O relato sugere uma avaria elétrica a avaliar. Um eletricista pode verificar a tomada e a instalação. Só a avaliação profissional confirma a causa.',
    profissao: 'Eletricista',
    urgencia: 'medium',
    aviso: null,
    causasProvaveis: ['Ligação solta ou tomada danificada'],
    precoMinimo: null,
    precoMaximo: null,
  },
};
