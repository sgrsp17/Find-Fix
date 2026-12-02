'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Revela os elementos com `data-revelar` quando entram no ecrã (ver styles.css). Corre de novo a
 * cada mudança de página, porque a navegação do Next não recarrega o documento.
 */
export function EfeitosScroll() {
  const pathname = usePathname()

  useEffect(() => {
    const elementos = document.querySelectorAll<HTMLElement>('[data-revelar]:not(.revelado)')
    if (!('IntersectionObserver' in window)) {
      elementos.forEach((elemento) => elemento.classList.add('revelado'))
      return
    }

    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue
          entrada.target.classList.add('revelado')
          observador.unobserve(entrada.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    elementos.forEach((elemento) => observador.observe(elemento))
    document.documentElement.classList.add('revelar-ativo')

    return () => observador.disconnect()
  }, [pathname])

  return null
}
