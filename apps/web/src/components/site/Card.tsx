import React from 'react'

import styles from './Card.module.css'

type CardProps = {
  etiqueta?: string
  titulo?: React.ReactNode
  children?: React.ReactNode
  /** Contorno na cor da marca, para o cartão recomendado ou principal. */
  destaque?: boolean
  rodape?: React.ReactNode
  /** Cartão claro, para se destacar dentro de uma zona escura. */
  claro?: boolean
}

/** Caixa com contorno de 1px. O conteúdo cresce e o rodapé (ações) fica alinhado em baixo. */
export function Card({ etiqueta, titulo, children, destaque, rodape, claro }: CardProps) {
  const classes = [styles.cartao, destaque ? styles.destaque : '', claro ? 'tema-claro' : '']
  return (
    <article className={classes.filter(Boolean).join(' ')} data-escalonar="">
      {etiqueta && <p className="etiqueta">{etiqueta}</p>}
      {titulo && <h3 className={styles.titulo}>{titulo}</h3>}
      {children && <div className={styles.corpo}>{children}</div>}
      {rodape && <div className={styles.rodape}>{rodape}</div>}
    </article>
  )
}

/** Lista simples dentro de um cartão, com traço de 1px entre itens. */
export function ListaCartao({ itens }: { itens: React.ReactNode[] }) {
  return (
    <ul className={styles.lista}>
      {itens.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}
