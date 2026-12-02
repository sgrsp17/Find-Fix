import type { Metadata } from 'next'

import { ListaCartao } from '@/components/site/Card'
import { Etiqueta, Section } from '@/components/site/Section'
import { Split } from '@/components/site/Split'
import { isPerfilContacto } from '@/lib/contacto'

import { ContactForm } from './ContactForm'
import styles from './contacto.module.css'

export const metadata: Metadata = {
  title: 'Contacto',
  description:
    'Investidor, parceiro tecnológico ou profissional de reparações? Fale com a equipa da Find&Fix.',
}

export default async function ContactoPage({
  searchParams,
}: {
  searchParams: Promise<{ perfil?: string | string[] }>
}) {
  const { perfil } = await searchParams
  const perfilInicial = isPerfilContacto(perfil) ? perfil : undefined

  return (
    <Section abertura>
      <Split
        texto={
          <>
            <Etiqueta>Contacto</Etiqueta>
            <h1 className="titulo-pagina">Fale connosco.</h1>
            <p className="texto-intro">
              Estamos em fase de validação e queremos ouvir quem pode ajudar a Find&Fix a crescer.
              Conte-nos quem é e o que procura.
            </p>
            <div className={styles.paraQuem}>
              <h2 className={styles.paraQuemTitulo}>Procuramos</h2>
              <ListaCartao
                itens={[
                  'Investidores para levar o piloto ao terreno.',
                  'Parceiros tecnológicos em IA, pagamentos e infraestrutura.',
                  'Profissionais de reparação e remodelação da Grande Lisboa.',
                ]}
              />
            </div>
          </>
        }
        visual={<ContactForm perfilInicial={perfilInicial} />}
      />
    </Section>
  )
}
