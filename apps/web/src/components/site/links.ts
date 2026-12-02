import type { PerfilContacto } from '@/lib/contacto'

/** Endereço público da PWA (o protótipo). */
export const DEMO_URL = 'https://find-fix-mobile.vercel.app'

export const NAVEGACAO = [
  { href: '/', label: 'Início' },
  { href: '/profissionais', label: 'Profissionais' },
  { href: '/investidores', label: 'Investidores' },
  { href: '/sobre', label: 'Sobre' },
  { href: '/contacto', label: 'Contacto' },
] as const

/** Abre o formulário de contacto com o perfil já escolhido. */
export const contactoPara = (perfil: PerfilContacto) => `/contacto?perfil=${perfil}`
