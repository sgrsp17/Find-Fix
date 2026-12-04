import React from 'react'

import { Container } from './Container'
import styles from './Section.module.css'

type SectionProps = {
  id?: string
  /** claro: fundo creme; alt: creme mais escuro; marca: azul-petróleo com texto claro. */
  tom?: 'claro' | 'alt' | 'marca'
  titulo?: React.ReactNode
  intro?: React.ReactNode
  centrado?: boolean
  /** Secções de abertura de página usam h1 e mais espaço, e não esperam pelo scroll. */
  abertura?: boolean
  /** Elemento decorativo atrás do conteúdo (por exemplo, a lupa do hero). */
  fundo?: React.ReactNode
  children?: React.ReactNode
}

/** Bloco de página: fundo, espaçamento vertical e cabeçalho (título e introdução). */
export function Section({
  id,
  tom = 'claro',
  titulo,
  intro,
  centrado,
  abertura,
  fundo,
  children,
}: SectionProps) {
  const Titulo = abertura ? 'h1' : 'h2'
  const temCabecalho = Boolean(titulo || intro)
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
      {fundo && (
        <div className={styles.fundo} aria-hidden="true">
          {fundo}
        </div>
      )}
      <Container className={styles.acima}>
        {temCabecalho && (
          <header
            data-revelar={revelar}
            className={centrado ? `${styles.cabecalho} ${styles.centrado}` : styles.cabecalho}
          >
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
