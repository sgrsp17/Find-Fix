'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Container } from './Container'
import { Navegacao } from './Navegacao'
import styles from './SiteHeader.module.css'

/** Cabeçalho fixo. Ao descer a página ganha uma linha e fundo translúcido. */
export function SiteHeader() {
  const [rolado, setRolado] = useState(false)

  useEffect(() => {
    const atualizar = () => setRolado(window.scrollY > 8)
    window.addEventListener('scroll', atualizar, { passive: true })
    return () => window.removeEventListener('scroll', atualizar)
  }, [])

  return (
    <header className={rolado ? `${styles.cabecalho} ${styles.rolado}` : styles.cabecalho}>
      <Container className={styles.barra}>
        <Link href="/" className={styles.marca} aria-label="Find&Fix, página inicial">
          <Image src="/marca/emblema.png" alt="" width={37} height={32} priority />
          <Image src="/marca/nome.png" alt="" width={113} height={22} priority />
        </Link>
        <Navegacao />
      </Container>
    </header>
  )
}
