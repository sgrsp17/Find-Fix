import React from 'react'

import styles from './Container.module.css'

/** Limita a largura do conteúdo (1200px) e aplica as margens laterais. */
export function Container({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className ? `${styles.container} ${className}` : styles.container}>
      {children}
    </div>
  )
}
