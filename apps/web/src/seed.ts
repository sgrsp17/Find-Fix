// Povoa a base de dados LOCAL com dados de demonstração: npm run seed -w apps/web
// Corre com a Local API (sem regras de acesso), mas as validações das coleções aplicam-se.
import 'dotenv/config'
import { getPayload, type Payload } from 'payload'

import config from './payload.config'

/** Só a base de dados local (Docker): nunca o Neon nem produção. */
function garantirBaseLocal() {
  const url = process.env.DATABASE_URL ?? ''
  const local = /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(url)
  if (!local || process.env.NODE_ENV === 'production') {
    throw new Error('O seed só corre contra a base de dados local (localhost).')
  }
}

/** A palavra-passe das contas de demonstração vem do .env, nunca do código. */
function palavraPasseDemo(): string {
  const password = process.env.SEED_PASSWORD ?? ''
  if (password.length < 8) {
    throw new Error('Define SEED_PASSWORD no apps/web/.env (pelo menos 8 caracteres).')
  }
  return password
}

type ColecaoUtilizador = 'clientes' | 'profissionais'

/** Ponto [longitude, latitude] no centro de cada zona (nunca a morada exata). */
const ZONAS = {
  lisboaAvenidasNovas: [-9.147, 38.74],
  lisboaBaixa: [-9.139, 38.711],
  amadora: [-9.23, 38.759],
  oeiras: [-9.31, 38.697],
} satisfies Record<string, [number, number]>

/**
 * Devolve o id do utilizador com este email, criando-o se ainda não existir.
 * Se já existir, repõe a palavra-passe do .env e desbloqueia a conta (as credenciais do
 * CONTAS-DEMO.md funcionam sempre) e acrescenta as coordenadas que faltem.
 */
async function obterOuCriarUtilizador(
  payload: Payload,
  colecao: ColecaoUtilizador,
  data: { email: string; nome: string; coordenadas?: [number, number] } & Record<string, unknown>,
  password: string,
): Promise<number> {
  const { docs } = await payload.find({
    collection: colecao,
    where: { email: { equals: data.email } },
    limit: 1,
  })
  const existente = docs[0]
  if (existente) {
    const coordenadas = existente.coordenadas ?? data.coordenadas
    await payload.update({
      collection: colecao,
      id: existente.id,
      data: { password, ...(coordenadas && { coordenadas }) },
    })
    await payload.unlock({
      collection: colecao,
      data: { email: data.email, password },
      overrideAccess: true,
    })
    return existente.id
  }
  const criado = await payload.create({
    collection: colecao,
    data: { ...data, password } as never,
  })
  console.log(`✅ ${colecao}: ${data.nome} criado`)
  return criado.id
}

async function seed() {
  garantirBaseLocal()
  const password = palavraPasseDemo()
  const payload = await getPayload({ config })

  // 1. Especialista e cliente principais (as contas usadas para demonstrar a app)
  const joaoId = await obterOuCriarUtilizador(
    payload,
    'profissionais',
    {
      nome: 'João Ferreira',
      email: 'joao.ferreira@findfix.pt',
      telemovel: '+351 912 345 678',
      dataNascimento: '2000-02-01',
      nacionalidade: 'Portugal',
      localizacao: 'Lisboa',
      coordenadas: ZONAS.lisboaBaixa,
      titular: 'João Ferreira',
      nif: '123456789',
      emailProfissional: 'joao.ferreira@findfix.pt',
      areaTrabalho: 'construcao',
      especialidade: 'Eletricista / Instalações elétricas',
      competencias: [
        { nome: 'Instalações elétricas' },
        { nome: 'Quadros elétricos' },
        { nome: 'Iluminação interior' },
        { nome: 'Tomadas e avarias' },
      ],
      areaServico: 'Lisboa, Oeiras, Amadora e Loures',
      morada: 'Rua Principal, 123',
      codigoPostal: '1000-001',
    },
    password,
  )

  const sofiaId = await obterOuCriarUtilizador(
    payload,
    'clientes',
    {
      nome: 'Sofia Martins',
      email: 'sofia.martins@findfix.pt',
      telemovel: '+351 919 876 543',
      dataNascimento: '1998-05-14',
      nacionalidade: 'Portugal',
      localidade: 'Lisboa',
      coordenadas: ZONAS.lisboaAvenidasNovas,
      morada: 'Avenida da Liberdade, 45',
      codigoPostal: '1250-096',
    },
    password,
  )

  // Mais dois eletricistas a distâncias diferentes da Sofia, para a lista mostrar as distâncias
  // calculadas pelo PostGIS. O Pedro tem um raio curto: fica fora da área de deslocação da Sofia.
  await obterOuCriarUtilizador(
    payload,
    'profissionais',
    {
      nome: 'Ana Martins',
      email: 'ana.martins@findfix.pt',
      localizacao: 'Amadora',
      coordenadas: ZONAS.amadora,
      areaTrabalho: 'construcao',
      especialidade: 'Eletricista / Iluminação',
      competencias: [{ nome: 'Iluminação interior' }, { nome: 'Instalações elétricas' }],
      raioDeslocacaoKm: 25,
      areaServico: 'Amadora, Sintra, Odivelas e Lisboa',
    },
    password,
  )
  await obterOuCriarUtilizador(
    payload,
    'profissionais',
    {
      nome: 'Pedro Costa',
      email: 'pedro.costa@findfix.pt',
      localizacao: 'Oeiras',
      coordenadas: ZONAS.oeiras,
      areaTrabalho: 'construcao',
      especialidade: 'Eletricista / Domótica',
      competencias: [{ nome: 'Domótica' }, { nome: 'Quadros elétricos' }],
      raioDeslocacaoKm: 10,
      areaServico: 'Oeiras e Cascais',
    },
    password,
  )

  // 2. Marcações da Sofia com o João (para o ecrã de marcações ter dados reais)
  const marcacoesSofia = await payload.count({
    collection: 'marcacoes',
    where: { cliente: { equals: sofiaId } },
  })
  if (marcacoesSofia.totalDocs === 0) {
    const pedidos = [
      { servico: 'Instalações elétricas', estado: 'pendente', data: '2026-12-10', hora: '09:00' },
      { servico: 'Quadros elétricos', estado: 'confirmada', data: '2026-12-05', hora: '14:30' },
    ] as const
    for (const p of pedidos) {
      await payload.create({
        collection: 'marcacoes',
        data: { ...p, cliente: sofiaId, profissional: joaoId, localidade: 'Lisboa' },
      })
    }
    console.log(`✅ ${pedidos.length} marcações da Sofia criadas`)
  }

  // 3. Avaliações do João. Cada avaliação exige uma marcação concluída do cliente que avalia,
  //    por isso cada autor é um cliente de demonstração com a sua marcação.
  //    As contas dos autores garantem-se sempre (palavra-passe reposta); as avaliações só uma vez.
  const avaliacoesJoao = await payload.count({
    collection: 'avaliacoes',
    where: { profissional: { equals: joaoId } },
  })
  const criarAvaliacoes = avaliacoesJoao.totalDocs === 0
  const avaliacoes = [
    {
      autor: 'Mariana S.',
      email: 'mariana.s@findfix.pt',
      classificacao: 5,
      comentario: 'Pontual, explicou a avaria e deixou tudo limpo.',
    },
    {
      autor: 'Carlos M.',
      email: 'carlos.m@findfix.pt',
      classificacao: 5,
      comentario:
        'Excelente trabalho na substituição do quadro elétrico. Muito profissional e rápido.',
    },
    {
      autor: 'Beatriz P.',
      email: 'beatriz.p@findfix.pt',
      classificacao: 5,
      comentario: 'Recomendo a 100%. Resolveu o problema das tomadas da cozinha no próprio dia.',
    },
    {
      autor: 'Tiago R.',
      email: 'tiago.r@findfix.pt',
      classificacao: 4,
      comentario: 'Muito prestável e atencioso. Serviço bem executado.',
    },
  ]
  for (const a of avaliacoes) {
    const clienteId = await obterOuCriarUtilizador(
      payload,
      'clientes',
      { nome: a.autor, email: a.email },
      password,
    )
    if (!criarAvaliacoes) continue
    const marcacao = await payload.create({
      collection: 'marcacoes',
      data: {
        servico: 'Instalações elétricas',
        estado: 'concluida',
        cliente: clienteId,
        profissional: joaoId,
        data: '2026-11-15',
        hora: '10:00',
        localidade: 'Lisboa',
      },
    })
    await payload.create({
      collection: 'avaliacoes',
      data: {
        profissional: joaoId,
        cliente: clienteId,
        marcacao: marcacao.id,
        classificacao: a.classificacao,
        comentario: a.comentario,
      },
    })
  }
  if (criarAvaliacoes) console.log(`✅ ${avaliacoes.length} avaliações do João criadas`)

  // 4. Portefólio do João
  const projetosJoao = await payload.count({
    collection: 'portfolio',
    where: { profissional: { equals: joaoId } },
  })
  if (projetosJoao.totalDocs === 0) {
    const projetos = [
      {
        titulo: 'Remodelação de Quadro Elétrico',
        servicoEspecialidade: 'Eletricista / Instalações elétricas',
        descricao:
          'Substituição completa de quadro antigo por novo sistema trifásico com disjuntores diferenciais.',
        localidade: 'Lisboa (Parque das Nações)',
        dataConclusao: '2026-09-15',
      },
      {
        titulo: 'Instalação de Iluminação LED Embutida',
        servicoEspecialidade: 'Iluminação interior',
        descricao:
          'Instalação de fitas LED em sancas e focos encastráveis em teto falso com controlo inteligente.',
        localidade: 'Oeiras',
        dataConclusao: '2026-10-02',
      },
    ]
    for (const p of projetos) {
      await payload.create({ collection: 'portfolio', data: { ...p, profissional: joaoId } })
    }
    console.log(`✅ ${projetos.length} projetos do portefólio criados`)
  }

  console.log('🎉 Base de dados local povoada.')
}

// await no topo: o "payload run" termina o processo assim que o ficheiro acaba de carregar.
try {
  await seed()
  process.exit(0)
} catch (err) {
  console.error('❌ Erro no povoamento da base de dados:', err)
  process.exit(1)
}
