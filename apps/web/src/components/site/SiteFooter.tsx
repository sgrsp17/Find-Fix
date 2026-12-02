import Image from 'next/image'
import Link from 'next/link'

import { Container } from './Container'
import { DEMO_URL } from './links'
import styles from './SiteFooter.module.css'

const COLUNAS = [
  {
    titulo: 'Produto',
    links: [
      { href: '/#como-funciona', label: 'Como funciona' },
      { href: '/#funcionalidades', label: 'Funcionalidades' },
      { href: '/demo', label: 'Demo' },
      { href: '/#perguntas', label: 'Perguntas frequentes' },
    ],
  },
  {
    titulo: 'Para quem',
    links: [
      { href: '/#clientes', label: 'Clientes' },
      { href: '/profissionais', label: 'Profissionais' },
      { href: '/investidores', label: 'Investidores' },
    ],
  },
  {
    titulo: 'Empresa',
    links: [
      { href: '/sobre', label: 'Sobre nós' },
      { href: '/sobre#equipa', label: 'Equipa' },
      { href: '/contacto', label: 'Contacto' },
    ],
  },
] as const

export function SiteFooter() {
  return (
    <footer className={styles.rodape}>
      <Container>
        <div className={styles.grelha}>
          <div className={styles.marca}>
            <Image src="/marca/emblema.png" alt="Find&Fix" width={46} height={40} />
            <p>Do problema à solução, sem adivinhar.</p>
            <a href={DEMO_URL} target="_blank" rel="noopener noreferrer">
              Abrir a app
              <span className="sr-only"> (abre num separador novo)</span>
            </a>
          </div>

          {COLUNAS.map((coluna) => (
            <nav key={coluna.titulo} aria-label={coluna.titulo} className={styles.coluna}>
              <h2 className={styles.titulo}>{coluna.titulo}</h2>
              <ul>
                {coluna.links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className={styles.base}>
          <p>
            © {new Date().getFullYear()} Find&Fix. Projeto académico da licenciatura em Informática
            e Gestão de Empresas, ISCTE.
          </p>
          <p>Protótipo em validação. Não são feitos pagamentos reais.</p>
        </div>
      </Container>
    </footer>
  )
}
