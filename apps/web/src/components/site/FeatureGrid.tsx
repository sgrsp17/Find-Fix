import React from 'react'

import styles from './FeatureGrid.module.css'

export type Funcionalidade = {
  /** Texto curto por cima do título, por exemplo o número do passo. */
  etiqueta?: string
  titulo: string
  texto: React.ReactNode
}

/** Grelha de funcionalidades: cada item separado por uma linha de 1px em cima, sem caixas. */
export function FeatureGrid({
  itens,
  colunas = 3,
  numerada,
  grande,
}: {
  itens: Funcionalidade[]
  colunas?: 2 | 3 | 4
  /** Lista ordenada (passos), anunciada como tal aos leitores de ecrã. */
  numerada?: boolean
  /** Etiquetas (números) em tamanho grande, para páginas editoriais. */
  grande?: boolean
}) {
  const Lista = numerada ? 'ol' : 'ul'
  return (
    <Lista
      className={[styles.grelha, styles[`colunas${colunas}`], grande ? styles.grande : ''].join(
        ' ',
      )}
    >
      {itens.map((item) => (
        <li key={item.titulo} className={styles.item} data-escalonar="">
          {item.etiqueta && <span className={styles.etiqueta}>{item.etiqueta}</span>}
          <h3 className={styles.titulo}>{item.titulo}</h3>
          <p className={styles.texto}>{item.texto}</p>
        </li>
      ))}
    </Lista>
  )
}
