import { Acoes, ButtonLink } from '@/components/site/Button'
import { Card, ListaCartao } from '@/components/site/Card'
import { Comparacao } from '@/components/site/Comparacao'
import { CtaBand } from '@/components/site/CtaBand'
import { EstatisticasHabitacao } from '@/components/site/EstatisticasHabitacao'
import { Faq, type Pergunta } from '@/components/site/Faq'
import { FeatureGrid, type Funcionalidade } from '@/components/site/FeatureGrid'
import { ProductMockup } from '@/components/site/ProductMockup'
import { Etiqueta, Section } from '@/components/site/Section'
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
    texto:
      'A IA identifica a causa provável, faz-lhe as perguntas certas e indica a urgência e um intervalo de custo.',
  },
  {
    etiqueta: '03',
    titulo: 'Escolha quem resolve',
    texto:
      'Mostramos especialistas da área certa, perto de si, com perfil, portefólio e avaliações.',
  },
  {
    etiqueta: '04',
    titulo: 'Pague só no fim',
    texto: 'O pagamento fica em custódia e só é libertado quando o trabalho estiver concluído.',
  },
]

const FUNCIONALIDADES: Funcionalidade[] = [
  {
    titulo: 'Diagnóstico por fotografia',
    texto:
      'Análise de imagem focada em problemas de casa: humidade, fissuras, fugas de água e falhas elétricas.',
  },
  {
    titulo: 'Perguntas que afinam',
    texto:
      'Um questionário que se adapta ao que a fotografia mostra. Se houver sinais de risco, como cheiro a gás, avisamos de imediato.',
  },
  {
    titulo: 'Urgência e custo indicativo',
    texto:
      'Saiba se pode esperar ou se deve agir já, e quanto deverá custar, antes de chamar alguém a casa.',
  },
  {
    titulo: 'Simulação de remodelações',
    texto:
      'Quer mudar um espaço? Veja uma simulação do resultado, acompanhada da lista de trabalhos necessários.',
  },
  {
    titulo: 'Profissionais por perto',
    texto:
      'O pedido segue para especialistas da categoria certa, na sua zona, com perfil e avaliações de outros clientes.',
  },
  {
    titulo: 'Pagamento em custódia',
    texto:
      'O valor fica protegido até o serviço estar concluído. Os pagamentos são processados pela Stripe.',
  },
]

const PERGUNTAS: Pergunta[] = [
  {
    pergunta: 'A estimativa é um orçamento fechado?',
    resposta:
      'Não. É um intervalo indicativo, para que saiba com o que contar. O valor final é sempre confirmado pelo profissional, depois de ver o problema.',
  },
  {
    pergunta: 'Quanto custa fazer um diagnóstico?',
    resposta:
      'Nada. O diagnóstico é gratuito para quem tem o problema. A Find&Fix é paga através de uma comissão sobre os serviços concluídos na plataforma.',
  },
  {
    pergunta: 'Como funciona o pagamento em custódia?',
    resposta:
      'Quando marca o serviço, o valor fica retido de forma segura através da Stripe e só é libertado para o profissional quando o trabalho estiver concluído. A Find&Fix não detém os fundos.',
  },
  {
    pergunta: 'Que problemas posso fotografar?',
    resposta:
      'Avarias e sinais de desgaste em casa: manchas de humidade, infiltrações, fissuras, fugas de água ou problemas elétricos. Também pode partir de uma ideia de remodelação. Por privacidade, use fotografias sem pessoas.',
  },
  {
    pergunta: 'E se a IA se enganar?',
    resposta:
      'O diagnóstico é um ponto de partida, não um veredicto. Serve para descrever melhor o problema e chegar ao profissional certo, que confirma tudo no local.',
  },
  {
    pergunta: 'Onde está disponível?',
    resposta:
      'Estamos em fase de validação, a preparar um piloto na Grande Lisboa. Pode experimentar já o protótipo no telemóvel ou no computador.',
  },
]

export default function HomePage() {
  return (
    <>
      <Section abertura>
        <Split
          texto={
            <>
              <Etiqueta>Reparações e remodelações em casa</Etiqueta>
              <h1 className="titulo-pagina">
                Transformamos problemas do dia a dia em problemas só do dia.
              </h1>
              <p className="texto-intro">
                Fotografe a avaria. Em minutos fica a saber o que é provável, quão urgente é e
                quanto deverá custar, e chega aos profissionais certos perto de si.
              </p>
              <Acoes>
                <ButtonLink href="/demo">Experimentar a demo</ButtonLink>
                <ButtonLink href="#video" variante="secundario">
                  Ver o vídeo
                </ButtonLink>
              </Acoes>
              <ul className={styles.garantias}>
                <li>Diagnóstico gratuito</li>
                <li>Pagamento libertado só no fim</li>
                <li>Profissionais perto de si</li>
              </ul>
            </>
          }
          visual={<ProductMockup />}
        />
      </Section>

      <Section
        id="video"
        tom="marca"
        centrado
        etiqueta="Em 90 segundos"
        titulo="Veja como a Find&Fix funciona."
        intro="Do problema à solução, com ecrãs reais do protótipo."
      >
        <VideoApresentacao
          src="/video/apresentacao.mp4"
          poster="/video/apresentacao-poster.jpg"
          titulo="Vídeo de apresentação da Find&Fix"
        />
      </Section>

      <Section
        tom="alt"
        etiqueta="O problema é comum"
        titulo="Avarias em casa não são exceção."
        intro="Mais de um terço dos edifícios precisa de reparações e quase três em cada dez pessoas vivem com humidade ou infiltrações."
      >
        <EstatisticasHabitacao />
      </Section>

      <Section
        etiqueta="Hoje"
        titulo="Pedir uma reparação ainda é um jogo de adivinhas."
        intro="Quem tem a avaria não a sabe descrever. Quem a repara não sabe o que vai encontrar. Perdem os dois."
      >
        <div className={styles.duasColunas}>
          <Card etiqueta="Quem vive na casa" titulo="Perde tempo e paga às cegas">
            <ListaCartao
              itens={[
                'Horas a pesquisar sem conseguir explicar o que se passa.',
                'Visitas que servem apenas para dar um orçamento.',
                'Preços difíceis de comparar e de perceber.',
              ]}
            />
          </Card>
          <Card etiqueta="Quem repara" titulo="Desloca-se sem saber ao que vai">
            <ListaCartao
              itens={[
                'Deslocações sem trabalho garantido.',
                'Pedidos vagos, sem fotografia nem contexto.',
                'Tempo perdido com contactos que não avançam.',
              ]}
            />
          </Card>
        </div>
      </Section>

      <Section
        id="como-funciona"
        tom="marca"
        etiqueta="Como funciona"
        titulo="Uma fotografia é o ponto de partida."
        intro="Do primeiro sinal de avaria ao serviço pago, em quatro passos."
      >
        <FeatureGrid itens={PASSOS} colunas={4} numerada />
        <p className={styles.nota}>
          As estimativas são indicativas e não substituem a avaliação de um profissional no local.
        </p>
      </Section>

      <Section>
        <Split
          invertido
          texto={
            <>
              <Etiqueta>Tudo num só sítio</Etiqueta>
              <h2 className="titulo-secao">
                Do diagnóstico ao pagamento, sem saltar entre aplicações.
              </h2>
              <p className="texto-intro">
                Hoje, cada ferramenta resolve uma parte: uma encontra profissionais, outra mostra
                ideias de decoração, outra reconhece imagens. A Find&Fix junta o percurso inteiro.
              </p>
              <p>
                <ButtonLink href="/investidores#concorrencia" variante="texto">
                  Ver a comparação completa
                </ButtonLink>
              </p>
            </>
          }
          visual={<Comparacao />}
        />
      </Section>

      <Section
        id="funcionalidades"
        tom="alt"
        etiqueta="O que a Find&Fix faz"
        titulo="Pensada para quem não é técnico."
      >
        <FeatureGrid itens={FUNCIONALIDADES} />
      </Section>

      <Section
        id="clientes"
        etiqueta="Para quem é"
        titulo="Dois lados, o mesmo objetivo: resolver bem à primeira."
      >
        <div className={styles.duasColunas}>
          <Card
            destaque
            etiqueta="Para clientes"
            titulo="Inquilinos e proprietários"
            rodape={<ButtonLink href="/demo">Experimentar a demo</ButtonLink>}
          >
            <ListaCartao
              itens={[
                'Diagnóstico inicial gratuito, em minutos.',
                'Urgência e custo indicativo antes de decidir.',
                'Profissionais avaliados, perto de si.',
                'Pagamento protegido até ao fim do serviço.',
              ]}
            />
          </Card>
          <Card
            destaque
            etiqueta="Para profissionais"
            titulo="Quem repara e remodela"
            rodape={
              <ButtonLink href="/profissionais" variante="secundario">
                Saber mais
              </ButtonLink>
            }
          >
            <ListaCartao
              itens={[
                'Pedidos com fotografia e diagnóstico inicial.',
                'Menos deslocações só para dar orçamento.',
                'Clientes na sua zona de trabalho.',
                'Pagamento garantido em custódia.',
              ]}
            />
          </Card>
        </div>
      </Section>

      <Section id="perguntas" tom="alt" etiqueta="Dúvidas" titulo="Perguntas frequentes">
        <Faq perguntas={PERGUNTAS} />
      </Section>

      <CtaBand
        titulo="Tire uma fotografia. Perceba o problema. Resolva-o com confiança."
        texto="Experimente o protótipo ou fale connosco se quer fazer parte desta fase."
      >
        <ButtonLink href="/demo">Experimentar a demo</ButtonLink>
        <ButtonLink href="/contacto" variante="secundario">
          Fale connosco
        </ButtonLink>
      </CtaBand>
    </>
  )
}
