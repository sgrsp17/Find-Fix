import type { PerfilContacto } from '@/lib/contacto'

/** Endereço público da PWA (o protótipo). */
export const DEMO_URL = 'https://find-fix-mobile.vercel.app'

// O site é uma página principal com secções; só o Contacto tem página própria.
export const NAVEGACAO = [
  { href: '/#como-funciona', label: 'Como funciona' },
  { href: '/#profissionais', label: 'Profissionais' },
  { href: '/#investidores', label: 'Investidores' },
  { href: '/#sobre', label: 'Sobre' },
  { href: '/contacto', label: 'Contacto' },
] as const

/** Abre o formulário de contacto com o perfil já escolhido. */
export const contactoPara = (perfil: PerfilContacto) => `/contacto?perfil=${perfil}`
