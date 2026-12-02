import React from 'react'

import { Container } from './Container'
import styles from './Section.module.css'

type SectionProps = {
  id?: string
  /** claro: fundo da zona; alt: fundo alternado; marca: azul-petróleo com texto claro. */
  tom?: 'claro' | 'alt' | 'marca'
  etiqueta?: string
  titulo?: React.ReactNode
  intro?: React.ReactNode
  centrado?: boolean
  /** Cabeçalho numa coluna à esquerda e conteúdo à direita (estilo relatório). */
  lateral?: boolean
  /** Secções de abertura de página usam h1 e mais espaço, e não esperam pelo scroll. */
  abertura?: boolean
  children?: React.ReactNode
}

/** Bloco de página: fundo, espaçamento vertical e cabeçalho (etiqueta, título e introdução). */
export function Section({
  id,
  tom = 'claro',
  etiqueta,
  titulo,
  intro,
  centrado,
  lateral,
  abertura,
  children,
}: SectionProps) {
  const Titulo = abertura ? 'h1' : 'h2'
  const temCabecalho = Boolean(etiqueta || titulo || intro)
  // As aberturas já estão no ecrã ao carregar: não entram com animação.
  const revelar = abertura ? undefined : ''

  return (
    <section
      id={id}
      className={[
        styles.secao,
        tom === 'marca' ? 'tema-escuro' : styles[tom],
        abertura ? styles.abertura : '',
      ].join(' ')}
    >
      <Container className={lateral ? styles.lateral : undefined}>
        {temCabecalho && (
          <header
            data-revelar={revelar}
            className={centrado ? `${styles.cabecalho} ${styles.centrado}` : styles.cabecalho}
          >
            {etiqueta && <p className="etiqueta">{etiqueta}</p>}
            {titulo && (
              <Titulo className={abertura ? 'titulo-pagina' : 'titulo-secao'}>{titulo}</Titulo>
            )}
            {intro && <p className="texto-intro">{intro}</p>}
          </header>
        )}
        {children && (
          <div data-revelar={revelar} className={styles.conteudo}>
            {children}
          </div>
        )}
      </Container>
    </section>
  )
}

/** Etiqueta pequena por cima de um título, fora de uma Section. */
export function Etiqueta({ children }: { children: React.ReactNode }) {
  return <p className="etiqueta">{children}</p>
}
