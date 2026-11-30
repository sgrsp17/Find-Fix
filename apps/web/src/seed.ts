import 'dotenv/config'
import { getPayload } from 'payload'
import config from './payload.config'

async function seed() {
  console.log('🌱 A iniciar o povoamento da base de dados...')

  const payload = await getPayload({ config })

  // 1. Criar ou Obter Especialista (João Ferreira)
  const profExistente = await payload.find({
    collection: 'profissionais',
    where: {
      email: {
        equals: 'joao.ferreira@findfix.pt',
      },
    },
  })

  let joaoId: string | number

  if (profExistente.docs.length > 0) {
    joaoId = profExistente.docs[0].id
    console.log(`✅ Especialista João Ferreira já existe (ID: ${joaoId})`)
  } else {
    const novoJoao = await payload.create({
      collection: 'profissionais',
      data: {
        nome: 'João Ferreira',
        email: 'joao.ferreira@findfix.pt',
        password: 'password123',
        telemovel: '+351 912 345 678',
        dataNascimento: '2000-02-01',
        nacionalidade: 'Portugal',
        localizacao: 'Lisboa',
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
    })
    joaoId = novoJoao.id
    console.log(`✅ Especialista João Ferreira criado com sucesso (ID: ${joaoId})`)
  }

  // 2. Criar ou Obter Cliente (Sofia Martins)
  const clienteExistente = await payload.find({
    collection: 'clientes',
    where: {
      email: {
        equals: 'sofia.martins@email.pt',
      },
    },
  })

  let sofiaId: string | number

  if (clienteExistente.docs.length > 0) {
    sofiaId = clienteExistente.docs[0].id
    console.log(`✅ Cliente Sofia Martins já existe (ID: ${sofiaId})`)
  } else {
    const novaSofia = await payload.create({
      collection: 'clientes',
      data: {
        nome: 'Sofia Martins',
        email: 'sofia.martins@email.pt',
        password: 'password123',
        telemovel: '+351 919 876 543',
        dataNascimento: '1998-05-14',
        nacionalidade: 'Portugal',
        localidade: 'Lisboa',
        morada: 'Avenida da Liberdade, 45',
        codigoPostal: '1250-096',
      },
    })
    sofiaId = novaSofia.id
    console.log(`✅ Cliente Sofia Martins criada com sucesso (ID: ${sofiaId})`)
  }

  // 3. Criar Avaliações para o João Ferreira
  const avaliacoesExistentes = await payload.find({
    collection: 'avaliacoes',
    where: {
      profissional: {
        equals: joaoId,
      },
    },
  })

  if (avaliacoesExistentes.docs.length === 0) {
    const avaliacoesData = [
      {
        autor: 'Mariana S.',
        classificacao: 5,
        comentario: 'Pontual, explicou a avaria e deixou tudo limpo.',
      },
      {
        autor: 'Carlos M.',
        classificacao: 5,
        comentario:
          'Excelente trabalho na substituição do quadro elétrico. Muito profissional e rápido.',
      },
      {
        autor: 'Beatriz P.',
        classificacao: 5,
        comentario: 'Recomendo a 100%. Resolveu o problema das tomadas da cozinha no próprio dia.',
      },
      {
        autor: 'Tiago R.',
        classificacao: 4,
        comentario: 'Muito prestável e atencioso. Serviço bem executado.',
      },
    ]

    for (const a of avaliacoesData) {
      await payload.create({
        collection: 'avaliacoes',
        data: {
          profissional: joaoId,
          cliente: sofiaId,
          classificacao: a.classificacao,
          comentario: a.comentario,
        },
      })
    }
    console.log(`✅ ${avaliacoesData.length} avaliações criadas para o João Ferreira.`)
  } else {
    console.log(
      `✅ Avaliações já existem na base de dados (${avaliacoesExistentes.docs.length} encontradas).`,
    )
  }

  // 4. Criar Projetos de Portefólio para o João Ferreira
  const portfolioExistente = await payload.find({
    collection: 'portfolio',
    where: {
      profissional: {
        equals: joaoId,
      },
    },
  })

  if (portfolioExistente.docs.length === 0) {
    const projetosData = [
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

    for (const p of projetosData) {
      await payload.create({
        collection: 'portfolio',
        data: {
          profissional: joaoId,
          titulo: p.titulo,
          servicoEspecialidade: p.servicoEspecialidade,
          descricao: p.descricao,
          localidade: p.localidade,
          dataConclusao: p.dataConclusao,
        },
      })
    }
    console.log(`✅ ${projetosData.length} projetos de portfólio criados.`)
  } else {
    console.log(
      `✅ Projetos de portfólio já existem (${portfolioExistente.docs.length} encontrados).`,
    )
  }

  console.log('🎉 Povoamento da base de dados concluído com sucesso!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌ Erro no povoamento da base de dados:', err)
  process.exit(1)
})
