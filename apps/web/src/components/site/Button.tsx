import Link from 'next/link'
import React from 'react'

import styles from './Button.module.css'

type Variante = 'primario' | 'secundario' | 'texto'

const classe = (variante: Variante, largo?: boolean) =>
  [styles.botao, styles[variante], largo ? styles.largo : ''].filter(Boolean).join(' ')

type ButtonLinkProps = {
  href: string
  children: React.ReactNode
  variante?: Variante
  /** Abre num separador novo (ligações para fora do site, como a demo). */
  externo?: boolean
  largo?: boolean
}

/** Ligação com aspeto de botão. O laranja (primário) fica reservado às ações principais. */
export function ButtonLink({
  href,
  children,
  variante = 'primario',
  externo,
  largo,
}: ButtonLinkProps) {
  if (externo) {
    return (
      <a className={classe(variante, largo)} href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> (abre num separador novo)</span>
      </a>
    )
  }
  return (
    <Link className={classe(variante, largo)} href={href}>
      {children}
    </Link>
  )
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante
  largo?: boolean
}

export function Button({ variante = 'primario', largo, className, ...props }: ButtonProps) {
  return (
    <button
      className={className ? `${classe(variante, largo)} ${className}` : classe(variante, largo)}
      {...props}
    />
  )
}

/** Agrupa botões lado a lado, a quebrar linha em ecrãs estreitos. */
export function Acoes({ children }: { children: React.ReactNode }) {
  return <div className={styles.acoes}>{children}</div>
}
