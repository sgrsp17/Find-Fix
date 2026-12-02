import React from 'react'

import styles from './Stat.module.css'

export type Fonte = { nome: string; href: string }

type StatProps = {
  valor: string
  children: React.ReactNode
  fonte: Fonte
  /** A fonte oficial ainda não foi verificada: mostra o marcador do guião. */
  fontePorConfirmar?: boolean
}

/** Número grande com a explicação e a fonte citada (só dados aprovados e com fonte). */
export function Stat({ valor, children, fonte, fontePorConfirmar }: StatProps) {
  return (
    <figure className={styles.stat} data-escalonar="">
      <p className={styles.valor}>{valor}</p>
      <p className={styles.texto}>{children}</p>
      <figcaption className={styles.fonte}>
        Fonte:{' '}
        <a href={fonte.href} target="_blank" rel="noopener noreferrer">
          {fonte.nome}
        </a>
        {fontePorConfirmar && (
          <>
            {' '}
            <span className="marcador">[FONTE A CONFIRMAR]</span>
          </>
        )}
      </figcaption>
    </figure>
  )
}

/** Fila de números (até 3 colunas). */
export function StatRow({ children }: { children: React.ReactNode }) {
  return <div className={styles.fila}>{children}</div>
}
