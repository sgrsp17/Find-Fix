import styles from './Comparacao.module.css'

const ALTERNATIVAS = [
  {
    nome: 'Plataformas de pedidos',
    texto: 'Encontram profissionais, mas partem do princípio de que sabe descrever a avaria.',
  },
  {
    nome: 'Apps de decoração',
    texto: 'Mostram como o espaço pode ficar, mas não o que é preciso fazer nem quanto custa.',
  },
  {
    nome: 'IA genérica',
    texto: 'Reconhece a imagem, mas não conhece a construção nem chama um técnico.',
  },
]

/** Resumo da concorrência em quatro linhas, com a Find&Fix em destaque no fim. */
export function Comparacao() {
  return (
    <dl className={styles.lista}>
      {ALTERNATIVAS.map(({ nome, texto }) => (
        <div key={nome} className={styles.linha}>
          <dt className={styles.nome}>{nome}</dt>
          <dd className={styles.texto}>{texto}</dd>
        </div>
      ))}
      <div className={`${styles.linha} ${styles.nossa} tema-escuro`}>
        <dt className={styles.nome}>Find&Fix</dt>
        <dd className={styles.texto}>
          Diagnóstico, urgência, custo, profissional e pagamento seguro, no mesmo fluxo.
        </dd>
      </div>
    </dl>
  )
}
