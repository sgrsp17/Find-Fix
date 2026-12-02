import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import React from 'react'

import { EfeitosScroll } from '@/components/site/EfeitosScroll'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import './styles.css'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--fonte-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Find&Fix | Do problema à solução, sem adivinhar',
    template: '%s | Find&Fix',
  },
  description:
    'Fotografe a avaria em casa e receba um diagnóstico com urgência e custo indicativo. A Find&Fix liga-o aos profissionais certos, perto de si, com pagamento seguro.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={inter.variable}>
      <body>
        <a className="saltar-conteudo" href="#conteudo">
          Saltar para o conteúdo
        </a>
        <SiteHeader />
        <main id="conteudo">{children}</main>
        <SiteFooter />
        <EfeitosScroll />
      </body>
    </html>
  )
}
