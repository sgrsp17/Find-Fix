import { Acoes, ButtonLink } from '@/components/site/Button'
import { Card, ListaCartao } from '@/components/site/Card'
import { CtaBand } from '@/components/site/CtaBand'
import { Faq, type Pergunta } from '@/components/site/Faq'
import { FeatureGrid, type Funcionalidade } from '@/components/site/FeatureGrid'
import { contactoPara, DEMO_URL } from '@/components/site/links'
import { Lupa } from '@/components/site/Lupa'
import { ProductMockup } from '@/components/site/ProductMockup'
import { Section } from '@/components/site/Section'
import { Split } from '@/components/site/Split'
import { VideoApresentacao } from '@/components/site/VideoApresentacao'

import styles from './page.module.css'

const PASSOS: Funcionalidade[] = [
  {
    etiqueta: '01',
    titulo: 'Fotografe o problema',
    texto: 'Uma fotografia e duas linhas sobre o que vê. Não precisa de saber o nome técnico.',
  },
  {
    etiqueta: '02',
    titulo: 'Perceba o que se passa',
    texto: 'A IA identifica a causa provável, faz as perguntas certas e indica a urgência.',
  },
  {
    etiqueta: '03',
    titulo: 'Escolha quem resolve',
    texto: 'O pedido segue para especialistas da área certa, perto de si, com perfil e avaliações.',
  },
  {
    etiqueta: '04',
    titulo: 'Pague só no fim',
    texto: 'O valor fica em custódia e só é libertado quando o trabalho estiver concluído.',
  },
]

const MODELO: Funcionalidade[] = [
  {
    titulo: 'Diagnóstico gratuito',
    texto: 'A porta de entrada para quem tem o problema não tem custo.',
  },
  {
    titulo: 'Comissão por serviço',
    texto: 'Cobrada só quando o trabalho termina, a partir do fim do piloto.',
  },
  {
    titulo: 'Subscrição de visibilidade',
    texto: 'Plano opcional para profissionais que querem mais destaque.',
  },
]

const EQUIPA = [
  { nome: 'Beatriz Simões', funcao: 'Business Analyst' },
  { nome: 'Carolina Avelãs', funcao: 'Technical Writer' },
  { nome: 'Filipa Delfino', funcao: 'AI Full-Stack Developer' },
  { nome: 'Leonor Correia', funcao: 'Project & Product Manager' },
  { nome: 'Raquel Almeida', funcao: 'UX/UI Designer' },
  { nome: 'Simão Pereira', funcao: 'AI Full-Stack Developer' },
]

const PERGUNTAS: Pergunta[] = [
  {
    pergunta: 'Quanto custa fazer um diagnóstico?',
    resposta: 'Nada. O diagnóstico é gratuito para quem tem o problema.',
  },
  {
    pergunta: 'A estimativa é um orçamento fechado?',
    resposta:
      'Não. É indicativa, para que saiba com o que contar. O valor final é sempre confirmado pelo profissional, depois de ver o problema.',
  },
  {
    pergunta: 'Quem guarda o dinheiro até ao fim do serviço?',
    resposta:
      'O pagamento é processado pela Stripe e fica retido até o trabalho estar concluído. A Find&Fix não detém os fundos.',
  },
  {
    pergunta: 'Preciso de instalar alguma aplicação?',
    resposta:
      'Não. A Find&Fix abre no browser do telemóvel ou do computador. Se quiser, pode adicioná-la ao ecrã principal.',
  },
]

export default function HomePage() {
  return (
    <>
      <Section abertura fundo={<Lupa className={styles.lupa} />}>
        <Split
          texto={
            <>
              <h1 className="titulo-pagina">
                Transformamos problemas do dia a dia em problemas só do dia.
              </h1>
              <p className="texto-intro">
                Fotografe a avaria, perceba o que se passa e chegue ao profissional certo, perto de
                si.
              </p>
              <Acoes>
                <ButtonLink href={DEMO_URL} externo>
                  Experimentar a demo
                </ButtonLink>
                <ButtonLink href="#video" variante="secundario">
                  Ver o vídeo
                </ButtonLink>
              </Acoes>
            </>
          }
          visual={<ProductMockup />}
        />
      </Section>

      <Section id="video" tom="marca" centrado titulo="Veja como funciona em 90 segundos.">
        <VideoApresentacao
          src="/video/apresentacao.mp4"
          poster="/video/apresentacao-poster.jpg"
          titulo="Vídeo de apresentação da Find&Fix"
        />
      </Section>

      <Section titulo="Pedir uma reparação ainda é um jogo de adivinhas.">
        <div className={styles.duasColunas}>
          <Card etiqueta="Quem vive na casa" titulo="Perde tempo e paga às cegas">
            <ListaCartao
              itens={[
                'Não consegue explicar a avaria.',
                'Recebe visitas só para dar orçamento.',
                'Não sabe se o preço é justo.',
              ]}
            />
          </Card>
          <Card etiqueta="Quem repara" titulo="Desloca-se sem saber ao que vai">
            <ListaCartao
              itens={[
                'Pedidos vagos, sem fotografia.',
                'Deslocações sem trabalho garantido.',
                'Tempo perdido com contactos que não avançam.',
              ]}
            />
          </Card>
        </div>
      </Section>

      <Section id="como-funciona" tom="marca" titulo="Uma fotografia é o ponto de partida.">
        <FeatureGrid itens={PASSOS} colunas={4} numerada />
      </Section>

      <Section id="profissionais" tom="alt">
        <Split
          texto={
            <>
              <h2 className="titulo-secao">Para profissionais: menos deslocações em vão.</h2>
              <ListaCartao
                itens={[
                  'Pedidos com fotografia e diagnóstico inicial, de clientes na sua zona.',
                  'Um perfil com portefólio e avaliações que trabalha por si.',
                  'Marcações organizadas na app.',
                ]}
              />
              <Acoes>
                <ButtonLink href={contactoPara('profissional')}>Registar interesse</ButtonLink>
              </Acoes>
            </>
          }
          visual={
            <Card destaque etiqueta="Fase piloto · Grande Lisboa" titulo="0 € de comissão">
              <p>
                Durante o piloto, os profissionais não pagam comissão sobre os serviços. A
                subscrição de visibilidade chega depois.
              </p>
            </Card>
          }
        />
      </Section>

      <Section
        id="investidores"
        titulo="Para investidores: um modelo simples, dos dois lados."
        intro="Temos um protótipo funcional, em validação. O próximo passo é um piloto de três meses na Grande Lisboa."
      >
        <FeatureGrid itens={MODELO} />
        <div className={styles.espacoAcima}>
          <ButtonLink href={contactoPara('investidor')}>Falar com a equipa</ButtonLink>
        </div>
      </Section>

      <Section
        id="sobre"
        tom="alt"
        titulo="Um projeto nascido no ISCTE."
        intro="Somos estudantes de Informática e Gestão de Empresas e queremos acabar com a incerteza de quem precisa de reparar a casa, com clareza, fiabilidade e integração."
      >
        <ul className={styles.equipa}>
          {EQUIPA.map(({ nome, funcao }) => (
            <li key={nome}>
              <strong>{nome}</strong>
              <span>{funcao}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="perguntas" titulo="Perguntas frequentes">
        <Faq perguntas={PERGUNTAS} />
      </Section>

      <CtaBand
        titulo="Tire uma fotografia. Perceba o problema. Resolva-o com confiança."
        texto="Experimente o protótipo ou fale connosco."
      >
        <ButtonLink href={DEMO_URL} externo>
          Experimentar a demo
        </ButtonLink>
        <ButtonLink href="/contacto" variante="secundario">
          Fale connosco
        </ButtonLink>
      </CtaBand>
    </>
  )
}
