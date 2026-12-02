import type { Metadata } from 'next'

import { Acoes, Button, ButtonLink } from '@/components/site/Button'
import { Card, ListaCartao } from '@/components/site/Card'
import { Comparacao } from '@/components/site/Comparacao'
import { CtaBand } from '@/components/site/CtaBand'
import { EstatisticasHabitacao } from '@/components/site/EstatisticasHabitacao'
import { Faq } from '@/components/site/Faq'
import { FeatureGrid } from '@/components/site/FeatureGrid'
import { ProductMockup } from '@/components/site/ProductMockup'
import { Section } from '@/components/site/Section'
import { Split } from '@/components/site/Split'

import formulario from '../contacto/contacto.module.css'
import styles from '../page.module.css'
import proprios from './styleguide.module.css'

// Página interna de referência do design: fora dos motores de busca.
export const metadata: Metadata = {
  title: 'Guia de estilo',
  robots: { index: false, follow: false },
}

const CORES = [
  { token: '--cor-fundo', uso: 'Fundo da página' },
  { token: '--cor-fundo-alt', uso: 'Secções alternadas e rodapé' },
  { token: '--cor-superficie', uso: 'Cartões e formulários' },
  { token: '--cor-texto', uso: 'Texto principal' },
  { token: '--cor-texto-suave', uso: 'Texto secundário' },
  { token: '--cor-marca', uso: 'Títulos e links' },
  { token: '--cor-marca-suave', uso: 'Realces discretos' },
  { token: '--cor-destaque', uso: 'Só fundo de CTAs' },
  { token: '--cor-linha', uso: 'Linhas de 1px' },
  { token: '--cor-erro', uso: 'Erros de formulário' },
]

const ESCALA = [
  { token: '--texto-56', exemplo: 'Título de página' },
  { token: '--texto-40', exemplo: 'Título de secção' },
  { token: '--texto-28', exemplo: 'Título de secção (telemóvel)' },
  { token: '--texto-20', exemplo: 'Introdução e títulos de cartão' },
  { token: '--texto-16', exemplo: 'Texto corrente' },
  { token: '--texto-14', exemplo: 'Etiquetas, notas e fontes' },
]

export default function StyleguidePage() {
  return (
    <>
      <Section
        abertura
        etiqueta="Interno"
        titulo="Guia de estilo"
        intro="Tokens e componentes do website. Todos os valores vêm de styles.css; os componentes estão em src/components/site."
      />

      <Section tom="alt" etiqueta="Cor" titulo="Paleta">
        <ul className={proprios.cores}>
          {CORES.map(({ token, uso }) => (
            <li key={token} className={proprios.cor}>
              <span className={proprios.amostra} style={{ background: `var(${token})` }} />
              <code>{token}</code>
              <span>{uso}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section etiqueta="Tipografia" titulo="Inter, pesos 400 e 600">
        <ul className={proprios.escala}>
          {ESCALA.map(({ token, exemplo }) => (
            <li key={token}>
              <code>{token}</code>
              <span style={{ fontSize: `var(${token})` }}>{exemplo}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section tom="alt" etiqueta="Ações" titulo="Botões e links">
        <Acoes>
          <ButtonLink href="#">Primário</ButtonLink>
          <ButtonLink href="#" variante="secundario">
            Secundário
          </ButtonLink>
          <ButtonLink href="#" variante="texto">
            Link de texto
          </ButtonLink>
          <Button disabled>Desativado</Button>
        </Acoes>
        <p className={styles.nota}>
          Marcador para dados em falta: <span className="marcador">[DADO A CONFIRMAR]</span>
        </p>
      </Section>

      <Section etiqueta="Formulário" titulo="Campos">
        <div className={formulario.formulario}>
          <div className={formulario.campo}>
            <label htmlFor="sg-nome">Nome</label>
            <input id="sg-nome" type="text" placeholder="Texto de exemplo" />
          </div>
          <div className={formulario.campo}>
            <label htmlFor="sg-erro">Com erro</label>
            <input id="sg-erro" type="email" aria-invalid="true" defaultValue="email@" />
            <p className={formulario.erro}>Indique um email válido.</p>
          </div>
          <div className={formulario.campo}>
            <label htmlFor="sg-mensagem">Mensagem</label>
            <textarea id="sg-mensagem" rows={3} />
          </div>
        </div>
      </Section>

      <Section tom="alt" etiqueta="Conteúdo" titulo="Cartões e grelhas">
        <div className={styles.duasColunas}>
          <Card etiqueta="Etiqueta" titulo="Cartão simples">
            <p>Texto do cartão em cor secundária.</p>
          </Card>
          <Card
            destaque
            etiqueta="Destaque"
            titulo="Cartão em destaque"
            rodape={<ButtonLink href="#">Ação</ButtonLink>}
          >
            <ListaCartao itens={['Primeiro item', 'Segundo item']} />
          </Card>
        </div>
        <div className={proprios.espaco}>
          <FeatureGrid
            numerada
            itens={[
              { etiqueta: '01', titulo: 'Passo um', texto: 'Uma frase curta.' },
              { etiqueta: '02', titulo: 'Passo dois', texto: 'Uma frase curta.' },
              { etiqueta: '03', titulo: 'Passo três', texto: 'Uma frase curta.' },
            ]}
          />
        </div>
      </Section>

      <Section etiqueta="Prova" titulo="Números com fonte">
        <EstatisticasHabitacao />
      </Section>

      <Section tom="marca" etiqueta="Secção escura" titulo="Tema escuro">
        <FeatureGrid
          itens={[
            { titulo: 'Título', texto: 'Os papéis de cor invertem-se nesta secção.' },
            { titulo: 'Título', texto: 'Links e botões secundários adaptam-se.' },
          ]}
          colunas={2}
        />
      </Section>

      <Section etiqueta="Exemplo" titulo="Secção de exemplo">
        <Split
          texto={
            <>
              <p className="texto-intro">Texto à esquerda, visual à direita (6 + 5 colunas).</p>
              <Faq
                perguntas={[
                  { pergunta: 'Pergunta de exemplo?', resposta: 'Resposta de exemplo.' },
                  { pergunta: 'Outra pergunta?', resposta: 'Outra resposta.' },
                ]}
              />
            </>
          }
          visual={<ProductMockup vista="profissional" />}
        />
        <div className={proprios.espaco}>
          <Comparacao />
        </div>
      </Section>

      <CtaBand titulo="Faixa de chamada à ação" texto="Fecha cada página.">
        <ButtonLink href="#">Primário</ButtonLink>
        <ButtonLink href="#" variante="secundario">
          Secundário
        </ButtonLink>
      </CtaBand>
    </>
  )
}
