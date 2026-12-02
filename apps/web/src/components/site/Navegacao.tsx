'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { ButtonLink } from './Button'
import { NAVEGACAO } from './links'
import styles from './Navegacao.module.css'

/**
 * Navegação principal. Em ecrãs largos é uma linha de links; em ecrãs estreitos fica num
 * <details> (abre sem animação). É um componente cliente só para marcar a página atual e
 * fechar o menu depois de mudar de página.
 */
export function Navegacao() {
  const pathname = usePathname()
  const menu = useRef<HTMLDetailsElement>(null)

  // Ao mudar de página, o menu móvel fecha (o <details> não fecha sozinho na navegação do Next).
  useEffect(() => {
    if (menu.current) menu.current.open = false
  }, [pathname])

  const links = (
    <ul className={styles.lista}>
      {NAVEGACAO.map(({ href, label }) => (
        <li key={href}>
          <Link
            href={href}
            className={styles.link}
            aria-current={pathname === href ? 'page' : undefined}
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <nav className={styles.largo} aria-label="Principal">
        {links}
        <ButtonLink href="/demo">Experimentar a demo</ButtonLink>
      </nav>

      <details ref={menu} className={styles.estreito}>
        <summary className={styles.botaoMenu}>Menu</summary>
        <nav className={styles.painel} aria-label="Principal">
          {links}
          <ButtonLink href="/demo" largo>
            Experimentar a demo
          </ButtonLink>
        </nav>
      </details>
    </>
  )
}
