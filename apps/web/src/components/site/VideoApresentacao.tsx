import styles from './VideoApresentacao.module.css'

type VideoApresentacaoProps = {
  src: string
  poster: string
  /** Descrição curta para leitores de ecrã. */
  titulo: string
}

/**
 * Vídeo 16:9 com controlos nativos. Só descarrega quando a pessoa carrega no play
 * (preload="none"), para não pesar no carregamento da página. As legendas vêm no próprio vídeo.
 */
export function VideoApresentacao({ src, poster, titulo }: VideoApresentacaoProps) {
  return (
    <div className={styles.moldura}>
      <video
        className={styles.video}
        controls
        preload="none"
        playsInline
        poster={poster}
        aria-label={titulo}
      >
        <source src={src} type="video/mp4" />O seu navegador não reproduz vídeo.{' '}
        <a href={src}>Descarregue o vídeo</a>.
      </video>
    </div>
  )
}
