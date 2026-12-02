import styles from './Passos.module.css'
import type { Funcionalidade } from './FeatureGrid'

/** Passos numa linha vertical, ligados por um traço de 1px (alternativa à grelha). */
export function Passos({ itens }: { itens: Funcionalidade[] }) {
  return (
    <ol className={styles.lista}>
      {itens.map((item, indice) => (
        <li key={item.titulo} className={styles.passo} data-escalonar="">
          <span className={styles.numero} aria-hidden="true">
            {String(indice + 1).padStart(2, '0')}
          </span>
          <div className={styles.texto}>
            <h3 className={styles.titulo}>{item.titulo}</h3>
            <p>{item.texto}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
