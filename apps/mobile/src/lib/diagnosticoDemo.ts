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
  perguntas: [
    {
      id: 'desde_quando',
      titulo: 'Desde quando acontece?',
      tipo: 'unica',
      opcoes: [
        { id: 'hoje', rotulo: 'Desde hoje' },
        { id: 'ontem', rotulo: 'Desde ontem' },
        { id: 'semanas', rotulo: 'Há semanas ou mais' },
      ],
      sugeridas: ['ontem'],
    },
    {
      id: 'outras_tomadas',
      titulo: 'As outras tomadas funcionam?',
      tipo: 'unica',
      opcoes: [
        { id: 'sim', rotulo: 'Sim, as outras funcionam' },
        { id: 'nao', rotulo: 'Não' },
        { id: 'nao_sei', rotulo: 'Não sei' },
      ],
      sugeridas: ['sim'],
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
      sugeridas: ['nenhum'],
    },
  ],
};

export const REFINAR_DEMO: DiagnosisRefineResponse = {
  resumo:
    'Como as outras tomadas funcionam e não notaste sinais de alerta, vamos focar o pedido nesta tomada.',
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
    resumo: 'Lisboa · Só uma tomada · Desde ontem',
    nota: 'O relato sugere uma avaria elétrica a avaliar. Um eletricista pode verificar a tomada e a instalação. Só a avaliação profissional confirma a causa.',
    profissao: 'Eletricista',
    urgencia: 'medium',
    aviso: null,
    causasProvaveis: ['Ligação solta ou tomada danificada'],
    precoMinimo: null,
    precoMaximo: null,
  },
};
