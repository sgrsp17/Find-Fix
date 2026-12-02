import React from 'react'

import styles from './Ficha.module.css'

/** Ficha-resumo em pares termo/valor, ao estilo de um relatório. */
export function Ficha({
  titulo,
  itens,
}: {
  titulo: string
  itens: { termo: string; valor: React.ReactNode }[]
}) {
  return (
    <aside className={styles.ficha} aria-label={titulo}>
      <p className={styles.titulo}>{titulo}</p>
      <dl className={styles.lista}>
        {itens.map(({ termo, valor }) => (
          <div key={termo} className={styles.linha}>
            <dt className={styles.termo}>{termo}</dt>
            <dd className={styles.valor}>{valor}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}
