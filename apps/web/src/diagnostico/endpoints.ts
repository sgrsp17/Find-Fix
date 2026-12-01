import {
  diagnosisAnswersSchema,
  diagnosisConcludeRequestSchema,
  diagnosisQuestionnaireSchema,
  diagnosisRefineRequestSchema,
  diagnosisStartRequestSchema,
  photoAnalysisSchema,
  type DiagnosisAnswers,
  type DiagnosisQuestion,
  type DiagnosisQuestionnaire,
  type ImageAdequacy,
} from '@findfix/shared'
import type { Endpoint, PayloadRequest, Where } from 'payload'

import { ErroIA, obterFornecedor, type FornecedorIA } from '../lib/ai'
import { ImagemInvalidaErro, lerImagem } from '../lib/ai/imagem'
import { estadoDoLimite } from '../lib/ai/limite'
import { avisoDeSeguranca, normalizarPerguntaIA, perguntasIniciais } from '../lib/ai/regras'
import type { Diagnostico } from '../payload-types'

/** Máximo de chamadas ao modelo por diagnóstico (análise, refinar, concluir e repetições). */
const MAX_CHAMADAS = 5

const MENSAGENS_FOTO: Record<Exclude<ImageAdequacy, 'ok'>, string> = {
  fora_do_tema:
    'Esta fotografia não parece mostrar um problema na casa. Tira uma fotografia do que queres reparar.',
  conteudo_improprio:
    'Esta fotografia não pode ser analisada. Usa uma fotografia do problema em casa.',
  pessoas_visiveis:
    'A fotografia mostra pessoas. Tira outra só do problema, sem pessoas nem dados pessoais.',
  ilegivel: 'A fotografia está demasiado escura ou desfocada. Tira outra com mais luz.',
}

const erro = (status: number, mensagem: string, extra: Record<string, unknown> = {}) =>
  Response.json({ erro: mensagem, ...extra }, { status })

async function lerCorpo(req: PayloadRequest): Promise<unknown> {
  try {
    return await req.json?.()
  } catch {
    return undefined
  }
}

/** O fornecedor pode não estar configurado (produção sem chave): responde 503 em vez de simular. */
function fornecedorOuErro(): FornecedorIA | Response {
  try {
    return obterFornecedor()
  } catch (e) {
    if (e instanceof ErroIA) return erro(503, 'O assistente não está disponível neste momento.')
    throw e
  }
}

function erroDoFornecedor(e: unknown): Response {
  if (e instanceof ErroIA) {
    if (e.codigo === 'indisponivel') {
      return erro(
        503,
        'O assistente não está disponível neste momento. Tenta novamente daqui a pouco.',
      )
    }
    return erro(502, 'Não foi possível analisar o pedido. Tenta novamente.')
  }
  throw e
}

/** Cada resposta tem de ser de uma pergunta conhecida e de opções que existem nessa pergunta. */
function respostasValidas(perguntas: DiagnosisQuestion[], respostas: DiagnosisAnswers): boolean {
  return Object.entries(respostas).every(([id, escolhidas]) => {
    const pergunta = perguntas.find((p) => p.id === id)
    if (!pergunta) return false
    if (pergunta.tipo === 'unica' && escolhidas.length > 1) return false
    return escolhidas.every((o) => pergunta.opcoes.some((opcao) => opcao.id === o))
  })
}

type DiagnosticoDoCliente = { diagnostico: Diagnostico; questionario: DiagnosisQuestionnaire }

/** Carrega um diagnóstico em curso do cliente da sessão, com o questionário já validado. */
async function carregarEmCurso(req: PayloadRequest): Promise<DiagnosticoDoCliente | Response> {
  const id = req.routeParams?.id
  if (typeof id !== 'string') return erro(404, 'Diagnóstico não encontrado.')

  let diagnostico: Diagnostico
  try {
    diagnostico = await req.payload.findByID({
      collection: 'diagnosticos',
      id,
      depth: 0,
      overrideAccess: true,
    })
  } catch {
    return erro(404, 'Diagnóstico não encontrado.')
  }
  // Mesma resposta para "não existe" e "é de outro cliente": não revela que o id existe.
  if (diagnostico.cliente !== req.user?.id) return erro(404, 'Diagnóstico não encontrado.')
  if (diagnostico.estado !== 'em_curso') return erro(409, 'Este diagnóstico já terminou.')

  const questionario = diagnosisQuestionnaireSchema.safeParse(diagnostico.questionario)
  if (!questionario.success) return erro(409, 'Este diagnóstico não pode continuar.')
  if (questionario.data.chamadas >= MAX_CHAMADAS) {
    return erro(429, 'Foi atingido o número máximo de tentativas deste diagnóstico.')
  }
  return { diagnostico, questionario: questionario.data }
}

const naoAutenticado = () => erro(401, 'Inicia sessão como cliente para usar o assistente.')

/** Só clientes usam o assistente (o profissional e a equipa não fazem diagnósticos). */
const clienteDaSessao = (req: PayloadRequest): number | null =>
  req.user?.collection === 'clientes' ? req.user.id : null

/** POST /api/diagnosticos/iniciar: analisa a fotografia e devolve a primeira ronda de perguntas. */
const iniciar: Endpoint = {
  path: '/iniciar',
  method: 'post',
  handler: async (req) => {
    const clienteId = clienteDaSessao(req)
    if (clienteId === null) return naoAutenticado()

    const corpo = diagnosisStartRequestSchema.safeParse(await lerCorpo(req))
    if (!corpo.success) {
      return erro(400, corpo.error.issues[0]?.message ?? 'Pedido inválido.')
    }
    const { mediaId, descricao, local } = corpo.data

    const limite = await estadoDoLimite(req.payload, clienteId)
    if (limite.restantes === 0) {
      return erro(
        429,
        limite.motivo === 'global'
          ? 'O assistente atingiu o limite diário. Tenta novamente amanhã.'
          : 'Já usaste os teus diagnósticos de hoje. Podes fazer um novo amanhã.',
        { restantes: 0 },
      )
    }

    const fornecedor = fornecedorOuErro()
    if (fornecedor instanceof Response) return fornecedor

    // A fotografia tem de ser do próprio cliente (mesma resposta para "não existe" e "é de outro").
    const media = await req.payload
      .findByID({ collection: 'media', id: mediaId, depth: 0, overrideAccess: true })
      .catch(() => null)
    const dono = media?.dono
    if (!media || !dono || dono.relationTo !== 'clientes' || dono.value !== clienteId) {
      return erro(404, 'Fotografia não encontrada.')
    }

    let imagem
    try {
      imagem = await lerImagem(media)
    } catch (e) {
      if (e instanceof ImagemInvalidaErro) return erro(400, e.message)
      throw e
    }

    // O diagnóstico é criado antes de chamar a IA: conta para o limite mesmo que a fotografia seja recusada.
    const diagnostico = await req.payload.create({
      collection: 'diagnosticos',
      overrideAccess: true,
      data: {
        cliente: clienteId,
        area: 'construcao',
        problemaDescrito: descricao,
        local,
        fotografias: [media.id],
        estado: 'em_curso',
      },
    })

    let analise
    try {
      analise = await fornecedor.analisarFotografia(imagem, { descricao, local })
    } catch (e) {
      // O filtro de segurança do modelo recusou a imagem: tratar como inadequada.
      if (e instanceof ErroIA && e.codigo === 'bloqueado') {
        analise = { adequacao: 'conteudo_improprio' as const, sinais: [], perguntasExtra: [] }
      } else {
        // Falha do serviço: não gasta o limite do cliente.
        await req.payload.delete({
          collection: 'diagnosticos',
          id: diagnostico.id,
          overrideAccess: true,
        })
        return erroDoFornecedor(e)
      }
    }

    if (analise.adequacao !== 'ok') {
      // Foto inadequada: cancela e apaga o ficheiro. O registo fica (conta para o limite) sem a foto.
      await req.payload.update({
        collection: 'diagnosticos',
        id: diagnostico.id,
        overrideAccess: true,
        data: { estado: 'cancelado', sinais: analise, fotografias: [] },
      })
      await req.payload.delete({ collection: 'media', id: media.id, overrideAccess: true })
      return erro(422, MENSAGENS_FOTO[analise.adequacao], {
        codigo: 'foto_inadequada',
        restantes: limite.restantes - 1,
      })
    }

    const perguntas = [
      ...perguntasIniciais(analise),
      ...analise.perguntasExtra.map(normalizarPerguntaIA),
    ]
    const questionario: DiagnosisQuestionnaire = {
      etapa: 'perguntas',
      chamadas: 1,
      ronda1: perguntas,
      respostas1: null,
      ronda2: [],
      respostas2: null,
    }
    await req.payload.update({
      collection: 'diagnosticos',
      id: diagnostico.id,
      overrideAccess: true,
      data: { sinais: analise, questionario },
    })

    return Response.json({ id: diagnostico.id, perguntas, restantes: limite.restantes - 1 })
  },
}

/** POST /api/diagnosticos/:id/refinar: segunda ronda de perguntas e aviso de segurança. */
const refinar: Endpoint = {
  path: '/:id/refinar',
  method: 'post',
  handler: async (req) => {
    if (clienteDaSessao(req) === null) return naoAutenticado()

    const corpo = diagnosisRefineRequestSchema.safeParse(await lerCorpo(req))
    if (!corpo.success) return erro(400, 'Pedido inválido.')

    const atual = await carregarEmCurso(req)
    if (atual instanceof Response) return atual
    const { diagnostico, questionario } = atual
    if (questionario.etapa !== 'perguntas') return erro(409, 'Este passo já foi feito.')
    if (!respostasValidas(questionario.ronda1, corpo.data.respostas)) {
      return erro(400, 'As respostas não correspondem às perguntas.')
    }

    const sinais = photoAnalysisSchema.safeParse(diagnostico.sinais)
    if (!sinais.success) return erro(409, 'Este diagnóstico não pode continuar.')
    const fornecedor = fornecedorOuErro()
    if (fornecedor instanceof Response) return fornecedor

    // Conta a tentativa antes de chamar o modelo, para repetições também terem limite.
    await req.payload.update({
      collection: 'diagnosticos',
      id: diagnostico.id,
      overrideAccess: true,
      data: { questionario: { ...questionario, chamadas: questionario.chamadas + 1 } },
    })

    let resposta
    try {
      resposta = await fornecedor.refinar({
        descricao: diagnostico.problemaDescrito,
        local: diagnostico.local ?? '',
        sinais: sinais.data,
        perguntas: questionario.ronda1,
        respostas: corpo.data.respostas,
      })
    } catch (e) {
      return erroDoFornecedor(e)
    }

    // Sem repetir ids da primeira ronda (as respostas das duas rondas juntam-se por id).
    const idsUsados = new Set(questionario.ronda1.map((p) => p.id))
    const perguntas = resposta.perguntas
      .map(normalizarPerguntaIA)
      .filter((p) => !idsUsados.has(p.id))
    const aviso = avisoDeSeguranca(corpo.data.respostas) ?? resposta.aviso

    await req.payload.update({
      collection: 'diagnosticos',
      id: diagnostico.id,
      overrideAccess: true,
      data: {
        questionario: {
          ...questionario,
          chamadas: questionario.chamadas + 1,
          etapa: 'refinado',
          respostas1: corpo.data.respostas,
          ronda2: perguntas,
        } satisfies DiagnosisQuestionnaire,
      },
    })

    return Response.json({ resumo: resposta.resumo, perguntas, aviso })
  },
}

/** POST /api/diagnosticos/:id/concluir: resultado final e profissional sugerido. */
const concluir: Endpoint = {
  path: '/:id/concluir',
  method: 'post',
  handler: async (req) => {
    if (clienteDaSessao(req) === null) return naoAutenticado()

    const corpo = diagnosisConcludeRequestSchema.safeParse(await lerCorpo(req))
    if (!corpo.success) return erro(400, 'Pedido inválido.')

    const atual = await carregarEmCurso(req)
    if (atual instanceof Response) return atual
    const { diagnostico, questionario } = atual
    if (questionario.etapa !== 'refinado' || !questionario.respostas1) {
      return erro(409, 'Falta responder às perguntas anteriores.')
    }
    if (!respostasValidas(questionario.ronda2, corpo.data.respostas)) {
      return erro(400, 'As respostas não correspondem às perguntas.')
    }

    const sinais = photoAnalysisSchema.safeParse(diagnostico.sinais)
    if (!sinais.success) return erro(409, 'Este diagnóstico não pode continuar.')
    const fornecedor = fornecedorOuErro()
    if (fornecedor instanceof Response) return fornecedor

    const respostas = diagnosisAnswersSchema.parse({
      ...questionario.respostas1,
      ...corpo.data.respostas,
    })
    const local = diagnostico.local ?? ''

    await req.payload.update({
      collection: 'diagnosticos',
      id: diagnostico.id,
      overrideAccess: true,
      data: { questionario: { ...questionario, chamadas: questionario.chamadas + 1 } },
    })

    let resultado
    try {
      resultado = await fornecedor.concluir({
        descricao: diagnostico.problemaDescrito,
        local,
        sinais: sinais.data,
        perguntas: [...questionario.ronda1, ...questionario.ronda2],
        respostas,
        disponibilidade: corpo.data.disponibilidade,
      })
    } catch (e) {
      return erroDoFornecedor(e)
    }
    resultado = { ...resultado, aviso: avisoDeSeguranca(respostas) ?? resultado.aviso }

    const profissionalSugeridoId = await procurarProfissional(req, resultado.profissao, local)

    await req.payload.update({
      collection: 'diagnosticos',
      id: diagnostico.id,
      overrideAccess: true,
      data: {
        estado: 'finalizado',
        resultado,
        urgencia: resultado.urgencia,
        causasProvaveis: resultado.causasProvaveis.map((descricao) => ({ descricao })),
        precoMinimo: resultado.precoMinimo,
        precoMaximo: resultado.precoMaximo,
        especialidadeRecomendada: resultado.profissao,
        profissionalSugerido: profissionalSugeridoId,
        questionario: {
          ...questionario,
          respostas2: corpo.data.respostas,
        },
      },
    })

    return Response.json({ resultado, profissionalSugeridoId })
  },
}

/** O profissional da especialidade com melhor classificação, de preferência na mesma localização. */
async function procurarProfissional(
  req: PayloadRequest,
  profissao: string,
  local: string,
): Promise<number | null> {
  const procurar = async (extra: Where[]) => {
    const { docs } = await req.payload.find({
      collection: 'profissionais',
      depth: 0,
      limit: 1,
      sort: '-classificacaoMedia',
      overrideAccess: true,
      where: {
        and: [
          { areaTrabalho: { equals: 'construcao' } },
          { especialidade: { like: profissao } },
          ...extra,
        ],
      },
    })
    return docs[0]?.id ?? null
  }
  return (await procurar([{ localizacao: { like: local } }])) ?? (await procurar([]))
}

export const endpointsDiagnostico: Endpoint[] = [iniciar, refinar, concluir]
