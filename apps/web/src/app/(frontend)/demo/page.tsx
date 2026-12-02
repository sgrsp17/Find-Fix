import type { Metadata } from 'next'

import { Acoes, ButtonLink } from '@/components/site/Button'
import { Card, ListaCartao } from '@/components/site/Card'
import { CtaBand } from '@/components/site/CtaBand'
import { FeatureGrid, type Funcionalidade } from '@/components/site/FeatureGrid'
import { DEMO_URL } from '@/components/site/links'
import { ProductMockup } from '@/components/site/ProductMockup'
import { Etiqueta, Section } from '@/components/site/Section'
import { Split } from '@/components/site/Split'

import styles from '../page.module.css'

export const metadata: Metadata = {
  title: 'Demo',
  description:
    'Experimente o protótipo da Find&Fix no telemóvel ou no computador, sem instalar nada.',
}

const PRIMEIROS_PASSOS: Funcionalidade[] = [
  {
    etiqueta: '01',
    titulo: 'Abra a app',
    texto: 'Funciona no browser do telemóvel ou do computador. Não precisa de lojas de aplicações.',
  },
  {
    etiqueta: '02',
    titulo: 'Crie uma conta',
    texto: 'Escolha se é cliente ou profissional. Cada perfil tem a sua área.',
  },
  {
    etiqueta: '03',
    titulo: 'Faça um diagnóstico',
    texto: 'Fotografe um problema de construção, descreva-o e responda às perguntas do assistente.',
  },
]

export default function DemoPage() {
  return (
    <>
      <Section abertura>
        <Split
          texto={
            <>
              <Etiqueta>Demo</Etiqueta>
              <h1 className="titulo-pagina">Experimente a Find&Fix.</h1>
              <p className="texto-intro">
                O protótipo já faz o essencial: diagnóstico com fotografia, profissionais sugeridos
                e marcações. Abra no telemóvel ou no computador, sem instalar nada.
              </p>
              <Acoes>
                <ButtonLink href={DEMO_URL} externo>
                  Abrir a demo
                </ButtonLink>
                <ButtonLink href="/contacto" variante="secundario">
                  Dar feedback
                </ButtonLink>
              </Acoes>
            </>
          }
          visual={<ProductMockup />}
        />
      </Section>

      <Section tom="alt" etiqueta="Primeiros passos" titulo="Em três minutos está a testar.">
        <FeatureGrid itens={PRIMEIROS_PASSOS} numerada />
        <p className={styles.nota}>
          Para testar o diagnóstico, use fotografias de espaços sem pessoas nem dados pessoais.
        </p>
      </Section>

      <Section
        etiqueta="O que pode experimentar"
        titulo="Um protótipo honesto sobre o que já faz."
        intro="Estamos em fase de validação. Esta é a parte do produto que já funciona e a que está a caminho."
      >
        <div className={styles.duasColunas}>
          <Card destaque etiqueta="Já disponível" titulo="No protótipo">
            <ListaCartao
              itens={[
                'Registo e entrada de clientes e de profissionais.',
                'Assistente de diagnóstico com fotografia e perguntas adaptadas, para problemas de construção.',
                'Indicação de urgência e profissional sugerido.',
                'Especialistas com perfil e portefólio.',
                'Pedido e gestão de marcações, com calendário para o profissional.',
              ]}
            />
          </Card>
          <Card etiqueta="Em desenvolvimento" titulo="A seguir">
            <ListaCartao
              itens={[
                'Simulação visual de remodelações.',
                'Pagamento em custódia, através da Stripe.',
                'Avaliações mútuas entre clientes e profissionais.',
                'Mensagens em tempo real.',
                'Mais áreas de diagnóstico, para lá da construção.',
              ]}
            />
          </Card>
        </div>
      </Section>

      <Section
        tom="alt"
        etiqueta="No telemóvel"
        titulo="Adicione ao ecrã principal."
        intro="A demo é uma aplicação web (PWA). Se a adicionar ao ecrã principal, abre como uma app normal."
      >
        <div className={styles.duasColunas}>
          <Card titulo="iPhone (Safari)">
            <p>Toque em Partilhar e depois em Adicionar ao ecrã principal.</p>
          </Card>
          <Card titulo="Android (Chrome)">
            <p>Abra o menu do browser e toque em Instalar aplicação.</p>
          </Card>
        </div>
      </Section>

      <CtaBand
        titulo="Experimentou? Conte-nos o que achou."
        texto="Cada comentário ajuda a validar o produto nesta fase."
      >
        <ButtonLink href={DEMO_URL} externo>
          Abrir a demo
        </ButtonLink>
        <ButtonLink href="/contacto" variante="secundario">
          Dar feedback
        </ButtonLink>
      </CtaBand>
    </>
  )
}
