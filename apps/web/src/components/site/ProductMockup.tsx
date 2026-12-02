'use client'

import React, { useEffect, useState } from 'react'

import styles from './ProductMockup.module.css'

type Urgencia = 'baixa' | 'media' | 'alta'

const ROTULO_URGENCIA: Record<Urgencia, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
}

// Tempo de cada ecrã no ciclo do hero.
const DURACAO_ECRA_MS = 4500

function Linha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className={styles.linha}>
      <p className={styles.rotulo}>{rotulo}</p>
      <div className={styles.valor}>{children}</div>
    </div>
  )
}

function IndicadorUrgencia({ nivel, nota }: { nivel: Urgencia; nota: string }) {
  return (
    <p className={styles.urgencia}>
      <span className={`${styles.nivel} ${styles[nivel]}`}>{ROTULO_URGENCIA[nivel]}</span>
      <span className={styles.nota}>{nota}</span>
    </p>
  )
}

function Topo({ titulo, passo }: { titulo: string; passo: string }) {
  return (
    <div className={styles.topo}>
      <span>{titulo}</span>
      <span className={styles.passo}>{passo}</span>
    </div>
  )
}

function Foto({ titulo, legenda }: { titulo: string; legenda: string }) {
  return (
    <div className={styles.foto}>
      <span>{titulo}</span>
      <span className={styles.fotoLegenda}>{legenda}</span>
    </div>
  )
}

function EcraFotografia() {
  return (
    <>
      <Topo titulo="Novo diagnóstico" passo="1 de 3" />
      <Foto titulo="Fotografia tirada agora" legenda="Mancha escura no teto da casa de banho" />
      <Linha rotulo="O que está a acontecer?">
        <span className={styles.campo}>Apareceu depois das chuvas e está a crescer.</span>
      </Linha>
      <Linha rotulo="Pergunta do assistente">Nota água a pingar ou só a mancha?</Linha>
      <span className={styles.botao}>Analisar fotografia</span>
    </>
  )
}

function EcraDiagnostico() {
  return (
    <>
      <Topo titulo="Diagnóstico" passo="2 de 3" />
      <Foto titulo="Fotografia enviada" legenda="Mancha escura no teto da casa de banho" />
      <Linha rotulo="Causa provável">Infiltração de água vinda do piso de cima</Linha>
      <Linha rotulo="Urgência">
        <IndicadorUrgencia nivel="media" nota="Tratar nos próximos dias" />
      </Linha>
      <Linha rotulo="Custo indicativo">
        <span className={styles.preco}>150 € a 350 €</span>
        <span className={styles.nota}>Confirmado pelo profissional no local</span>
      </Linha>
      <span className={styles.botao}>Ver profissionais</span>
    </>
  )
}

function EcraProfissional() {
  return (
    <>
      <Topo titulo="Profissionais perto de si" passo="3 de 3" />
      {[
        { area: 'Canalização', distancia: '2,4 km', sugerido: true },
        { area: 'Impermeabilização', distancia: '3,1 km', sugerido: false },
        { area: 'Construção e remodelação', distancia: '4,8 km', sugerido: false },
      ].map(({ area, distancia, sugerido }) => (
        <div
          key={area}
          className={sugerido ? `${styles.cartao} ${styles.sugerido}` : styles.cartao}
        >
          <div>
            <p className={styles.rotulo}>{sugerido ? 'Sugerido para si' : 'Especialista'}</p>
            <p className={styles.valor}>{area}</p>
          </div>
          <span className={styles.distancia}>{distancia}</span>
        </div>
      ))}
      <p className={styles.custodia}>
        O pagamento fica em custódia e só é libertado quando o trabalho estiver concluído.
      </p>
      <span className={styles.botao}>Pedir marcação</span>
    </>
  )
}

function EcraPedidoProfissional() {
  return (
    <>
      <Topo titulo="Novo pedido" passo="Há 5 min" />
      <Foto titulo="Fotografia do cliente" legenda="Bolor junto à janela da sala" />
      <Linha rotulo="Diagnóstico inicial">Humidade por condensação, sem fissuras visíveis</Linha>
      <Linha rotulo="Urgência">
        <IndicadorUrgencia nivel="baixa" nota="Sem risco imediato" />
      </Linha>
      <Linha rotulo="Zona">Lisboa, Arroios, a 3 km</Linha>
      <Linha rotulo="Disponibilidade">Dias úteis, depois das 18h</Linha>
      <div className={styles.botoes}>
        <span className={styles.botao}>Aceitar pedido</span>
        <span className={`${styles.botao} ${styles.botaoSecundario}`}>Recusar</span>
      </div>
    </>
  )
}

const PASSOS_CLIENTE = [
  { rotulo: 'Fotografia', Ecra: EcraFotografia },
  { rotulo: 'Diagnóstico', Ecra: EcraDiagnostico },
  { rotulo: 'Profissional', Ecra: EcraProfissional },
]

/** Lê a preferência de menos movimento do sistema (sem animação automática nesse caso). */
function prefereMenosMovimento() {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Percurso do cliente em três ecrãs, que avançam sozinhos e param ao passar o rato ou o foco. */
function PercursoCliente() {
  const [atual, setAtual] = useState(1)
  const [pausado, setPausado] = useState(false)

  useEffect(() => {
    if (pausado || prefereMenosMovimento()) return
    const temporizador = window.setTimeout(
      () => setAtual((indice) => (indice + 1) % PASSOS_CLIENTE.length),
      DURACAO_ECRA_MS,
    )
    return () => window.clearTimeout(temporizador)
  }, [atual, pausado])

  return (
    <div
      className={styles.percurso}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      <div className={`${styles.telemovel} tema-claro`} aria-hidden="true">
        <div className={styles.ecras}>
          {PASSOS_CLIENTE.map(({ rotulo, Ecra }, indice) => (
            <div
              key={rotulo}
              className={indice === atual ? `${styles.ecra} ${styles.ativo}` : styles.ecra}
            >
              <Ecra />
            </div>
          ))}
        </div>
      </div>
      <div className={styles.passos} role="group" aria-label="Passos do exemplo">
        {PASSOS_CLIENTE.map(({ rotulo }, indice) => (
          <button
            key={rotulo}
            type="button"
            className={styles.passoBotao}
            aria-pressed={indice === atual}
            onClick={() => setAtual(indice)}
          >
            <span className={styles.passoNumero}>{indice + 1}</span> {rotulo}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * Ecrã da app desenhado em HTML/CSS, para mostrar o produto sem capturas nem imagens de banco.
 * Os valores são de exemplo e a legenda di-lo sempre.
 */
export function ProductMockup({ vista = 'cliente' }: { vista?: 'cliente' | 'profissional' }) {
  return (
    <figure className={styles.figura}>
      {vista === 'cliente' ? (
        <PercursoCliente />
      ) : (
        <div className={`${styles.telemovel} tema-claro`} aria-hidden="true">
          <div className={styles.ecras}>
            <div className={`${styles.ecra} ${styles.ativo}`}>
              <EcraPedidoProfissional />
            </div>
          </div>
        </div>
      )}
      <figcaption className={styles.legenda}>
        {vista === 'cliente'
          ? 'Exemplo ilustrativo do percurso de um cliente na app.'
          : 'Exemplo ilustrativo de um pedido recebido por um profissional.'}
      </figcaption>
    </figure>
  )
}
