import type { Metadata } from 'next'

import { Acoes, ButtonLink } from '@/components/site/Button'
import { Card, ListaCartao } from '@/components/site/Card'
import { CtaBand } from '@/components/site/CtaBand'
import { EstatisticasHabitacao } from '@/components/site/EstatisticasHabitacao'
import { FeatureGrid, type Funcionalidade } from '@/components/site/FeatureGrid'
import { contactoPara } from '@/components/site/links'
import { Ficha } from '@/components/site/Ficha'
import { Etiqueta, Section } from '@/components/site/Section'
import { Split } from '@/components/site/Split'

import styles from '../page.module.css'
import proprios from './investidores.module.css'

export const metadata: Metadata = {
  title: 'Investidores',
  description:
    'Uma plataforma de dois lados para reparações e remodelações em casa, com diagnóstico por IA e pagamento em custódia. Em fase de validação.',
}

type Avaliacao = 'Sim' | 'Parcial' | 'Não'

const CLASSE_AVALIACAO: Record<Avaliacao, string | undefined> = {
  Sim: proprios.valorSim,
  Parcial: proprios.valorParcial,
  Não: proprios.valorNao,
}

const CONCORRENTES = [
  { nome: 'Plataformas de pedidos', exemplos: 'ex.: Fixando, Zaask' },
  { nome: 'Apps de design', exemplos: 'ex.: IKEA Kreativ, Houzz' },
  { nome: 'IA genérica', exemplos: 'ex.: ChatGPT, Gemini' },
  { nome: 'Find&Fix', exemplos: '' },
]

// Fonte: análise do estado da arte da equipa (relatório do projeto, Tabela 1).
const COMPARACAO: {
  funcionalidade: string
  valores: [Avaliacao, Avaliacao, Avaliacao, Avaliacao]
  nota?: string[]
}[] = [
  {
    funcionalidade: 'Diagnóstico de avarias por fotografia',
    valores: ['Não', 'Não', 'Parcial', 'Sim'],
    nota: ['', '', 'genérico', ''],
  },
  { funcionalidade: 'Triagem com questionário dinâmico', valores: ['Não', 'Não', 'Não', 'Sim'] },
  {
    funcionalidade: 'Estimativa de custo e urgência',
    valores: ['Parcial', 'Não', 'Não', 'Sim'],
    nota: ['orçamento manual', '', '', ''],
  },
  {
    funcionalidade: 'Simulação de remodelações',
    valores: ['Não', 'Sim', 'Parcial', 'Sim'],
    nota: ['', '', 'sem profissionais', ''],
  },
  { funcionalidade: 'Profissionais por proximidade', valores: ['Sim', 'Não', 'Não', 'Sim'] },
  { funcionalidade: 'Pagamento seguro em custódia', valores: ['Não', 'Não', 'Não', 'Sim'] },
  { funcionalidade: 'Percurso integrado, do início ao fim', valores: ['Não', 'Não', 'Não', 'Sim'] },
]

const MODELO: Funcionalidade[] = [
  {
    etiqueta: 'Clientes',
    titulo: 'Diagnóstico gratuito',
    texto:
      'A porta de entrada não tem custo. Quanto mais diagnósticos, mais pedidos qualificados chegam aos profissionais.',
  },
  {
    etiqueta: 'Receita 1',
    titulo: 'Comissão por serviço concluído',
    texto: (
      <>
        Cobrada apenas quando o trabalho termina com sucesso. Percentagem:{' '}
        <span className="marcador">[DADO A CONFIRMAR]</span>
      </>
    ),
  },
  {
    etiqueta: 'Receita 2',
    titulo: 'Subscrição de visibilidade',
    texto: (
      <>
        Mensalidade opcional para profissionais que querem mais destaque. Preço:{' '}
        <span className="marcador">[DADO A CONFIRMAR]</span>
      </>
    ),
  },
]

const RESUMO = [
  { termo: 'Fase', valor: 'Validação' },
  { termo: 'Produto', valor: 'Protótipo funcional (PWA)' },
  { termo: 'Custo do protótipo', valor: '0 €' },
  { termo: 'Próximo passo', valor: 'Piloto de 3 meses na Grande Lisboa' },
  { termo: 'Receitas', valor: 'Comissão por serviço e subscrição' },
  { termo: 'Procuramos', valor: 'Investimento e parceiros tecnológicos' },
]

const METAS = [
  { area: 'Aquisição', metrica: 'Utilizadores registados', meta: '300', prazo: '3 meses' },
  {
    area: 'Ativação',
    metrica: 'Registados que fazem um diagnóstico nos primeiros 7 dias',
    meta: '≥ 60%',
    prazo: '3 meses',
  },
  {
    area: 'Oferta',
    metrica: 'Profissionais verificados, em pelo menos 4 categorias',
    meta: '30',
    prazo: '3 meses',
  },
  {
    area: 'Conversão',
    metrica: 'Diagnósticos que geram um pedido de contacto',
    meta: '≥ 15%',
    prazo: '3 meses',
  },
  {
    area: 'Comunicação',
    metrica: 'Seguidores nas redes sociais e taxa de clique para a app',
    meta: '300 e ≥ 3%',
    prazo: '60 dias',
  },
  {
    area: 'Satisfação',
    metrica: 'Clareza do diagnóstico (1 a 5) e NPS, num inquérito a 30 utilizadores',
    meta: '≥ 4 e NPS ≥ 40',
    prazo: '3 meses',
  },
]

export default function InvestidoresPage() {
  return (
    <>
      <Section abertura>
        <Split
          texto={
            <>
              <Etiqueta>Investidores e parceiros</Etiqueta>
              <h1 className="titulo-pagina">
                Uma plataforma de dois lados para um problema que todos conhecem.
              </h1>
              <p className="texto-intro">
                A Find&Fix junta diagnóstico por IA, estimativa de custos, profissionais e pagamento
                seguro num só percurso. Estamos em fase de validação e à procura de quem queira
                crescer connosco.
              </p>
              <Acoes>
                <ButtonLink href={contactoPara('investidor')}>Falar com a equipa</ButtonLink>
                <ButtonLink href="/demo" variante="secundario">
                  Ver a demo
                </ButtonLink>
              </Acoes>
            </>
          }
          visual={<Ficha titulo="Em resumo" itens={RESUMO} />}
        />
      </Section>

      <Section
        tom="alt"
        lateral
        etiqueta="01 · Oportunidade"
        titulo="Um mercado grande, com o primeiro passo por resolver."
        intro="Serviços domésticos e construção residencial: as plataformas existentes ligam pessoas, mas ninguém resolve o primeiro passo, que é perceber o problema."
      >
        <EstatisticasHabitacao />
        <div className={proprios.mercado}>
          {['Mercado total (TAM)', 'Mercado endereçável (SAM)', 'Mercado alcançável (SOM)'].map(
            (nome) => (
              <div key={nome} className={proprios.celulaMercado}>
                <p className="etiqueta">{nome}</p>
                <p>
                  <span className="marcador">[DADO A CONFIRMAR]</span>
                </p>
              </div>
            ),
          )}
        </div>
      </Section>

      <Section
        lateral
        etiqueta="02 · Clientes"
        titulo="Dois segmentos que precisam um do outro."
        intro="Começamos pelo lado da procura, onde a incerteza é sentida primeiro."
      >
        <div className={styles.duasColunas}>
          <Card
            destaque
            etiqueta="Procura · segmento prioritário"
            titulo="Inquilinos e proprietários urbanos"
          >
            <ListaCartao
              itens={[
                'Entre os 25 e os 40 anos, na Grande Lisboa.',
                'Usam o telemóvel para tudo, mas não dominam construção nem manutenção.',
                'Querem rapidez, preços claros e alguém de confiança.',
              ]}
            />
          </Card>
          <Card etiqueta="Oferta" titulo="Profissionais de reparação e remodelação">
            <ListaCartao
              itens={[
                'Canalizadores, eletricistas, carpinteiros, pintores, técnicos de AVAC e remodelações.',
                'Trabalhadores independentes e microempresas.',
                'Querem pedidos qualificados, menos deslocações em vão e visibilidade.',
              ]}
            />
          </Card>
        </div>
      </Section>

      <Section
        tom="marca"
        lateral
        etiqueta="03 · Modelo de negócio"
        titulo="Gratuito para quem pede. Rentável quando o serviço acontece."
      >
        <FeatureGrid itens={MODELO} />
      </Section>

      <Section
        id="concorrencia"
        etiqueta="04 · Diferenciação"
        titulo="O mercado está fragmentado. Nós ligamos os pontos."
        intro="Cada alternativa resolve uma parte do problema. Nenhuma junta diagnóstico, estimativa, profissional e pagamento."
      >
        <div className={proprios.tabelaContentor}>
          <table className={proprios.tabela}>
            <caption className="sr-only">Comparação da Find&Fix com as alternativas</caption>
            <thead>
              <tr>
                <th scope="col">Funcionalidade</th>
                {CONCORRENTES.map(({ nome, exemplos }) => (
                  <th
                    key={nome}
                    scope="col"
                    className={nome === 'Find&Fix' ? proprios.nossa : undefined}
                  >
                    {nome}
                    {exemplos && <span className={proprios.exemplos}>{exemplos}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARACAO.map(({ funcionalidade, valores, nota }) => (
                <tr key={funcionalidade}>
                  <th scope="row">{funcionalidade}</th>
                  {valores.map((valor, i) => (
                    <td
                      key={CONCORRENTES[i].nome}
                      className={[CLASSE_AVALIACAO[valor], i === 3 ? proprios.nossa : ''].join(' ')}
                    >
                      {valor}
                      {nota?.[i] && <span className={proprios.exemplos}>{nota[i]}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        tom="alt"
        etiqueta="05 · Onde estamos"
        titulo="Protótipo funcional, custo zero, piloto em preparação."
        intro="Construímos o protótipo apenas com ferramentas gratuitas e open source. O próximo passo é um piloto de três meses na Grande Lisboa, com estas metas."
      >
        <div className={proprios.tabelaContentor}>
          <table className={proprios.tabela}>
            <caption className="sr-only">Metas da fase piloto</caption>
            <thead>
              <tr>
                <th scope="col">Área</th>
                <th scope="col">Indicador</th>
                <th scope="col">Meta</th>
                <th scope="col">Prazo</th>
              </tr>
            </thead>
            <tbody>
              {METAS.map(({ area, metrica, meta, prazo }) => (
                <tr key={area}>
                  <th scope="row">{area}</th>
                  <td>{metrica}</td>
                  <td className={proprios.meta}>{meta}</td>
                  <td>{prazo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.nota}>São metas para o piloto, não resultados já alcançados.</p>
      </Section>

      <Section etiqueta="06 · O que procuramos" titulo="Três formas de entrar agora.">
        <div className={proprios.tresColunas}>
          <Card
            titulo="Investidores"
            rodape={<ButtonLink href={contactoPara('investidor')}>Falar com a equipa</ButtonLink>}
          >
            <p>Para levar o piloto ao terreno e preparar o crescimento para lá da Grande Lisboa.</p>
          </Card>
          <Card
            titulo="Parceiros tecnológicos"
            rodape={
              <ButtonLink href={contactoPara('parceiro')} variante="secundario">
                Propor parceria
              </ButtonLink>
            }
          >
            <p>
              IA, pagamentos, mapas ou infraestrutura: tudo o que torne o diagnóstico mais fiável.
            </p>
          </Card>
          <Card
            titulo="Profissionais"
            rodape={
              <ButtonLink href="/profissionais" variante="secundario">
                Saber mais
              </ButtonLink>
            }
          >
            <p>Para testar a plataforma com pedidos reais desde o primeiro dia.</p>
          </Card>
        </div>
      </Section>

      <CtaBand
        titulo="Vamos conversar."
        texto="Conte-nos o que procura. Mostramos o protótipo e os próximos passos."
      >
        <ButtonLink href={contactoPara('investidor')}>Falar com a equipa</ButtonLink>
      </CtaBand>
    </>
  )
}
