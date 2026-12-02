import React from 'react'

import styles from './Faq.module.css'

export type Pergunta = { pergunta: string; resposta: React.ReactNode }

/** Perguntas frequentes com <details>: abre e fecha sem JavaScript. */
export function Faq({ perguntas }: { perguntas: Pergunta[] }) {
  return (
    <div className={styles.lista}>
      {perguntas.map(({ pergunta, resposta }) => (
        <details key={pergunta} className={styles.item}>
          <summary className={styles.pergunta}>{pergunta}</summary>
          <div className={styles.resposta}>{resposta}</div>
        </details>
      ))}
    </div>
  )
}
