import { Stat, StatRow, type Fonte } from './Stat'

// Dados aprovados pela equipa. O valor do INE só foi encontrado em notícias que o citam
// (Lusa/RTP, fev. 2023); falta ligar à publicação oficial do INE antes da versão final.
const EUROSTAT: Fonte = {
  nome: 'Eurostat, Housing in Europe 2024 (dados de 2023)',
  href: 'https://ec.europa.eu/eurostat/web/interactive-publications/housing-2024',
}

const INE: Fonte = {
  nome: 'INE, Censos 2021',
  href: 'https://www.rtp.pt/noticias/economia/mais-de-um-terco-dos-edificios-em-portugal-precisa-de-reparacoes_n1465697',
}

/** Os números do problema: estado da habitação em Portugal. */
export function EstatisticasHabitacao() {
  return (
    <StatRow>
      <Stat valor="35,8%" fonte={INE} fontePorConfirmar>
        dos edifícios em Portugal precisam de reparações, cerca de 1,28 milhões.
      </Stat>
      <Stat valor="29,0%" fonte={EUROSTAT}>
        da população vive numa casa com infiltrações, paredes húmidas ou caixilhos degradados.
      </Stat>
      <Stat valor="2.º" fonte={EUROSTAT}>
        país da União Europeia com mais casas nesta situação. A média europeia é de 15,5%.
      </Stat>
    </StatRow>
  )
}
