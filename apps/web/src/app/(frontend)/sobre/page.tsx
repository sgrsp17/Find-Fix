import type { Metadata } from 'next'

import { ButtonLink } from '@/components/site/Button'
import { CtaBand } from '@/components/site/CtaBand'
import { FeatureGrid, type Funcionalidade } from '@/components/site/FeatureGrid'
import { Etiqueta, Section } from '@/components/site/Section'
import { Split } from '@/components/site/Split'

import proprios from './sobre.module.css'

export const metadata: Metadata = {
  title: 'Sobre nós',
  description:
    'A missão, os valores e a equipa da Find&Fix, estudantes de Informática e Gestão de Empresas no ISCTE.',
}

const ATRIBUTOS: Funcionalidade[] = [
  {
    etiqueta: '01',
    titulo: 'Clareza',
    texto:
      'Traduzimos sintomas e dúvidas do dia a dia numa explicação simples, sem jargão técnico.',
  },
  {
    etiqueta: '02',
    titulo: 'Fiabilidade',
    texto:
      'Estimativas indicativas, perfis com avaliações, regras transparentes e pagamentos em custódia. Prometemos só o que cumprimos.',
  },
  {
    etiqueta: '03',
    titulo: 'Integração',
    texto:
      'Diagnóstico, custos, escolha do profissional e pagamento no mesmo percurso, sem saltar entre ferramentas.',
  },
]

const EQUIPA = [
  {
    nome: 'Beatriz Simões',
    funcao: 'Business Analyst',
    texto: 'Levanta e valida os requisitos, ligando as necessidades dos utilizadores ao produto.',
  },
  {
    nome: 'Carolina Avelãs',
    funcao: 'Technical Writer',
    texto: 'Documenta a arquitetura do sistema e dá forma aos textos e relatórios do projeto.',
  },
  {
    nome: 'Filipa Delfino',
    funcao: 'AI Full-Stack Developer',
    texto: 'Desenvolve a aplicação de ponta a ponta, da interface à base de dados e à IA.',
  },
  {
    nome: 'Leonor Correia',
    funcao: 'Project & Product Manager',
    texto: 'Lidera o projeto, o planeamento e a coordenação da equipa em Kanban.',
  },
  {
    nome: 'Raquel Almeida',
    funcao: 'UX/UI Designer',
    texto: 'Desenha a experiência e a interface, e cuida da identidade visual da marca.',
  },
  {
    nome: 'Simão Pereira',
    funcao: 'AI Full-Stack Developer',
    texto: 'Desenvolve a aplicação de ponta a ponta, da interface à base de dados e à IA.',
  },
]

export default function SobrePage() {
  return (
    <>
      <Section
        abertura
        tom="alt"
        centrado
        etiqueta="Sobre nós"
        titulo="Queremos ser o primeiro passo de qualquer reparação em casa."
        intro="Quando algo avaria, ninguém sabe ao certo o que está mal, quão grave é, quanto vai custar ou em quem confiar. Existimos para acabar com essa incerteza, para quem vive na casa e para quem a repara."
      />

      <Section>
        <Split
          texto={
            <>
              <Etiqueta>O nome</Etiqueta>
              <h2 className="titulo-secao">Encontrar e resolver, ligados por um &amp;.</h2>
              <p className="texto-intro">
                Find é encontrar: o problema e o profissional certo. Fix é resolver. O &amp; é a
                ligação entre os dois, e é exatamente isso que a plataforma faz.
              </p>
            </>
          }
          visual={
            <p className={proprios.nome} aria-hidden="true">
              Find
              <span className={proprios.e}>&amp;</span>
              Fix
            </p>
          }
        />
      </Section>

      <Section
        tom="marca"
        etiqueta="Como trabalhamos"
        titulo="Três princípios em tudo o que fazemos."
      >
        <FeatureGrid itens={ATRIBUTOS} grande />
        <blockquote className={proprios.compromisso}>
          <p>
            “As nossas estimativas são sempre indicativas e a última palavra é de um profissional no
            local. Preferimos prometer menos e cumprir.”
          </p>
        </blockquote>
      </Section>

      <Section
        id="equipa"
        tom="alt"
        etiqueta="Equipa"
        titulo="Seis pessoas, uma licenciatura, um problema comum."
        intro="Somos estudantes de Informática e Gestão de Empresas no ISCTE. Juntamos tecnologia e gestão para levar a Find&Fix do protótipo ao mercado."
      >
        <ul className={proprios.equipa}>
          {EQUIPA.map(({ nome, funcao, texto }) => (
            <li key={nome} className={proprios.membro}>
              <span className={proprios.iniciais} aria-hidden="true">
                {nome
                  .split(' ')
                  .map((parte) => parte[0])
                  .join('')}
              </span>
              <h3 className={proprios.nomeMembro}>{nome}</h3>
              <p className={proprios.funcao}>{funcao}</p>
              <p className={proprios.texto}>{texto}</p>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand
        titulo="Quer fazer parte?"
        texto="Investidores, parceiros e profissionais: falamos consigo."
      >
        <ButtonLink href="/contacto">Fale connosco</ButtonLink>
      </CtaBand>
    </>
  )
}
