'use client'

import { useActionState } from 'react'

import { Button } from '@/components/site/Button'
import { LIMITE_MENSAGEM, LIMITE_NOME, PERFIS_CONTACTO, type PerfilContacto } from '@/lib/contacto'

import { enviarContacto, type EstadoContacto } from './actions'
import styles from './contacto.module.css'

const ESTADO_INICIAL: EstadoContacto = { estado: 'inicial', tentativa: 0 }

function Erro({ id, texto }: { id: string; texto?: string }) {
  if (!texto) return null
  return (
    <p id={id} className={styles.erro}>
      {texto}
    </p>
  )
}

export function ContactForm({ perfilInicial }: { perfilInicial?: PerfilContacto }) {
  const [estado, enviar, aEnviar] = useActionState(enviarContacto, ESTADO_INICIAL)

  if (estado.estado === 'sucesso') {
    return (
      <div className={styles.sucesso} role="status">
        <h2 className={styles.sucessoTitulo}>Mensagem enviada.</h2>
        <p>Obrigado pelo contacto. Lemos todas as mensagens e respondemos por email.</p>
      </div>
    )
  }

  const valores = estado.valores
  const erros = estado.erros ?? {}
  const descricao = (campo: keyof typeof erros) => (erros[campo] ? `erro-${campo}` : undefined)

  return (
    // A key volta a montar o formulário a cada resposta: o React limpa os campos depois de
    // uma ação, e assim os valores devolvidos pelo servidor reaparecem quando há erros.
    <form key={estado.tentativa} action={enviar} className={styles.formulario} noValidate>
      {estado.mensagem && (
        <p className={styles.alerta} role="alert">
          {estado.mensagem}
        </p>
      )}

      <div className={styles.campo}>
        <label htmlFor="nome">Nome</label>
        <input
          id="nome"
          name="nome"
          type="text"
          autoComplete="name"
          required
          maxLength={LIMITE_NOME}
          defaultValue={valores?.nome}
          aria-invalid={Boolean(erros.nome)}
          aria-describedby={descricao('nome')}
        />
        <Erro id="erro-nome" texto={erros.nome} />
      </div>

      <div className={styles.campo}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={valores?.email}
          aria-invalid={Boolean(erros.email)}
          aria-describedby={descricao('email')}
        />
        <Erro id="erro-email" texto={erros.email} />
      </div>

      <div className={styles.campo}>
        <label htmlFor="perfil">Quem é</label>
        <select
          id="perfil"
          name="perfil"
          required
          defaultValue={valores?.perfil ?? perfilInicial ?? ''}
          aria-invalid={Boolean(erros.perfil)}
          aria-describedby={descricao('perfil')}
        >
          <option value="" disabled>
            Escolha uma opção
          </option>
          {PERFIS_CONTACTO.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Erro id="erro-perfil" texto={erros.perfil} />
      </div>

      <div className={styles.campo}>
        <label htmlFor="mensagem">Mensagem</label>
        <textarea
          id="mensagem"
          name="mensagem"
          rows={6}
          required
          maxLength={LIMITE_MENSAGEM}
          defaultValue={valores?.mensagem}
          aria-invalid={Boolean(erros.mensagem)}
          aria-describedby={descricao('mensagem')}
        />
        <Erro id="erro-mensagem" texto={erros.mensagem} />
      </div>

      {/* Honeypot: invisível para pessoas, preenchido por bots. */}
      <div className={styles.armadilha} aria-hidden="true">
        <label htmlFor="website">Não preencher</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className={styles.privacidade}>
        Usamos estes dados apenas para responder ao seu contacto.
      </p>

      <Button type="submit" disabled={aEnviar}>
        {aEnviar ? 'A enviar...' : 'Enviar mensagem'}
      </Button>
    </form>
  )
}
