'use client'

import Image from 'next/image'
import { useState } from 'react'

import styles from './ProductMockup.module.css'

// Capturas reais do protótipo (diagnóstico real sobre uma fotografia sem pessoas).
const PASSOS = [
  {
    rotulo: 'Fotografia',
    src: '/capturas/hero-1-fotografia.webp',
    alt: 'Ecrã "O que aconteceu?" com a fotografia de um cano partido e a descrição do problema.',
  },
  {
    rotulo: 'Diagnóstico',
    src: '/capturas/hero-2-diagnostico.webp',
    alt: 'Ecrã "Vamos perceber melhor", com respostas já preenchidas pela IA a partir da fotografia.',
  },
  {
    rotulo: 'Profissional',
    src: '/capturas/hero-3-profissional.webp',
    alt: 'Ecrã do resultado: fuga de água sob o lava-loiça e um canalizador sugerido.',
  },
]

// Dimensões das capturas (proporção de um telemóvel com 390x844 pontos).
const LARGURA_CAPTURA = 640
const ALTURA_CAPTURA = 1385

/**
 * Telemóvel com ecrãs reais do protótipo, numa moldura tipo iPhone. Os passos por baixo
 * escolhem o ecrã (sem mudança automática).
 */
export function ProductMockup() {
  const [atual, setAtual] = useState(0)

  return (
    <figure className={styles.figura}>
      <div className={styles.telemovel}>
        <div className={styles.ecra}>
          <span className={styles.hora} aria-hidden="true">
            9:41
          </span>
          <span className={styles.ilha} aria-hidden="true" />
          <div className={styles.capturas}>
            {PASSOS.map(({ rotulo, src, alt }, indice) => (
              <Image
                key={rotulo}
                src={src}
                alt={indice === atual ? alt : ''}
                width={LARGURA_CAPTURA}
                height={ALTURA_CAPTURA}
                sizes="(max-width: 768px) 80vw, 300px"
                priority
                className={indice === atual ? `${styles.captura} ${styles.ativa}` : styles.captura}
              />
            ))}
          </div>
        </div>
      </div>
      <div className={styles.passos} role="group" aria-label="Passos do exemplo">
        {PASSOS.map(({ rotulo }, indice) => (
          <button
            key={rotulo}
            type="button"
            className={styles.passo}
            aria-pressed={indice === atual}
            onClick={() => setAtual(indice)}
          >
            {indice + 1}. {rotulo}
          </button>
        ))}
      </div>
      <figcaption className={styles.legenda}>Ecrãs reais do protótipo.</figcaption>
    </figure>
  )
}
