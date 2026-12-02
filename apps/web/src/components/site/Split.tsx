import React from 'react'

import styles from './Split.module.css'

/**
 * Duas colunas na grelha de 12 (texto 7, visual 5). No telemóvel empilham, com o texto primeiro.
 * `invertido` põe o visual à esquerda nos ecrãs largos.
 */
export function Split({
  texto,
  visual,
  invertido,
}: {
  texto: React.ReactNode
  visual: React.ReactNode
  invertido?: boolean
}) {
  return (
    <div className={invertido ? `${styles.split} ${styles.invertido}` : styles.split}>
      <div className={styles.texto}>{texto}</div>
      <div className={styles.visual}>{visual}</div>
    </div>
  )
}
