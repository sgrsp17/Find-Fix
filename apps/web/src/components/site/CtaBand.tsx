import React from 'react'

import { Acoes } from './Button'
import { Container } from './Container'
import styles from './CtaBand.module.css'

/** Faixa final de página, em azul-petróleo, com a chamada à ação. */
export function CtaBand({
  titulo,
  texto,
  children,
}: {
  titulo: React.ReactNode
  texto?: React.ReactNode
  /** Botões (ButtonLink). */
  children: React.ReactNode
}) {
  return (
    <section className={`${styles.faixa} tema-escuro`}>
      <Container className={styles.grelha}>
        <div className={styles.texto} data-revelar="">
          <h2 className={styles.titulo}>{titulo}</h2>
          {texto && <p className={styles.descricao}>{texto}</p>}
        </div>
        <Acoes>{children}</Acoes>
      </Container>
    </section>
  )
}
