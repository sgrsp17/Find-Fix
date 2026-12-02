import type { Metadata } from 'next'

import { Acoes, ButtonLink } from '@/components/site/Button'
import { Card, ListaCartao } from '@/components/site/Card'
import { CtaBand } from '@/components/site/CtaBand'
import { FeatureGrid, type Funcionalidade } from '@/components/site/FeatureGrid'
import { Passos } from '@/components/site/Passos'
import { contactoPara } from '@/components/site/links'
import { ProductMockup } from '@/components/site/ProductMockup'
import { Etiqueta, Section } from '@/components/site/Section'
import { Split } from '@/components/site/Split'

import styles from '../page.module.css'
import proprios from './profissionais.module.css'

export const metadata: Metadata = {
  title: 'Para profissionais',
  description:
    'Receba pedidos já descritos, com fotografia e diagnóstico inicial, de clientes perto de si. Pagamento garantido em custódia.',
}

const REGISTAR_INTERESSE = contactoPara('profissional')

const BENEFICIOS: Funcionalidade[] = [
  {
    titulo: 'Pedidos com contexto',
    texto:
      'Cada pedido chega com fotografia, descrição, diagnóstico inicial e urgência. Sabe ao que vai antes de sair.',
  },
  {
    titulo: 'Menos visitas em vão',
    texto:
      'Com o problema bem descrito, muitas visitas só para ver e orçamentar deixam de ser precisas.',
  },
  {
    titulo: 'Pagamento garantido',
    texto:
      'O valor do serviço fica em custódia desde a marcação e é libertado quando o trabalho é dado como concluído.',
  },
  {
    titulo: 'Clientes na sua zona',
    texto: 'Os pedidos seguem para quem está perto e trabalha na categoria certa.',
  },
  {
    titulo: 'Um perfil que vende por si',
    texto:
      'Mostre o seu portefólio e as avaliações de clientes. Um bom trabalho passa a contar para o próximo.',
  },
  {
    titulo: 'Agenda organizada',
    texto: 'Marcações, disponibilidade e histórico de serviços no mesmo sítio, no telemóvel.',
  },
]

const PASSOS: Funcionalidade[] = [
  {
    etiqueta: '01',
    titulo: 'Crie o seu perfil',
    texto: 'Categorias, zona de trabalho e portefólio. É o que os clientes veem.',
  },
  {
    etiqueta: '02',
    titulo: 'Receba pedidos qualificados',
    texto: 'Fotografia, diagnóstico, urgência e localização, antes de decidir se aceita.',
  },
  {
    etiqueta: '03',
    titulo: 'Combine e execute',
    texto: 'Marque o serviço na app e confirme o orçamento no local.',
  },
  {
    etiqueta: '04',
    titulo: 'Receba com segurança',
    texto: 'O pagamento é libertado quando o serviço fica concluído.',
  },
]

const CATEGORIAS = [
  'Canalização',
  'Eletricidade',
  'Carpintaria',
  'Pintura',
  'Climatização (AVAC)',
  'Remodelações e design de interiores',
]

export default function ProfissionaisPage() {
  // Página toda em azul-petróleo, para se distinguir do lado do cliente.
  return (
    <div className="tema-escuro">
      <Section abertura>
        <Split
          texto={
            <>
              <Etiqueta>Para profissionais</Etiqueta>
              <h1 className="titulo-pagina">Menos deslocações em vão. Mais trabalho certo.</h1>
              <p className="texto-intro">
                Receba pedidos já descritos, com fotografia e diagnóstico inicial, de clientes perto
                de si. E saiba que o pagamento está garantido antes de pegar na ferramenta.
              </p>
              <Acoes>
                <ButtonLink href={REGISTAR_INTERESSE}>Registar interesse</ButtonLink>
                <ButtonLink href="#como-funciona" variante="secundario">
                  Ver como funciona
                </ButtonLink>
              </Acoes>
              <ul className={proprios.categorias} aria-label="Áreas abrangidas">
                {CATEGORIAS.map((categoria) => (
                  <li key={categoria}>{categoria}</li>
                ))}
              </ul>
            </>
          }
          visual={<ProductMockup vista="profissional" />}
        />
      </Section>

      <Section
        tom="alt"
        etiqueta="Porquê a Find&Fix"
        titulo="O seu tempo vale mais do que uma visita para nada."
      >
        <FeatureGrid itens={BENEFICIOS} />
      </Section>

      <Section
        id="como-funciona"
        lateral
        etiqueta="Como recebe pedidos"
        titulo="Do pedido ao pagamento, sem papelada."
        intro="Quatro passos, tudo no telemóvel. Para trabalhadores independentes e microempresas."
      >
        <Passos itens={PASSOS} />
      </Section>

      <Section
        id="planos"
        tom="alt"
        etiqueta="Planos"
        titulo="Paga quando ganha. Cresce quando quiser."
        intro="Entrar não tem mensalidade. A subscrição é só para quem quer mais visibilidade."
      >
        <div className={styles.duasColunas}>
          <Card
            etiqueta="Essencial"
            titulo="Sem mensalidade"
            rodape={
              <ButtonLink href={REGISTAR_INTERESSE} variante="secundario">
                Registar interesse
              </ButtonLink>
            }
          >
            <p>
              Comissão por serviço concluído: <span className="marcador">[DADO A CONFIRMAR]</span>
            </p>
            <ListaCartao
              itens={[
                'Perfil com portefólio e avaliações',
                'Pedidos na sua zona e categorias',
                'Pagamento em custódia',
                'Gestão de marcações na app',
              ]}
            />
          </Card>
          <Card
            claro
            destaque
            etiqueta="Visibilidade"
            titulo="Subscrição mensal"
            rodape={<ButtonLink href={REGISTAR_INTERESSE}>Registar interesse</ButtonLink>}
          >
            <p>
              Preço por mês: <span className="marcador">[DADO A CONFIRMAR]</span>
            </p>
            <ListaCartao
              itens={[
                'Tudo o que inclui o Essencial',
                'Destaque junto de clientes na sua zona',
                'Mais visibilidade para o perfil e o portefólio',
              ]}
            />
          </Card>
        </div>
      </Section>

      <CtaBand
        tom="destaque"
        titulo="Seja um dos Profissionais Fundadores."
        texto="Estamos a convidar profissionais da Grande Lisboa para a fase piloto. Entre cedo e ajude a moldar a plataforma."
      >
        <ButtonLink href={REGISTAR_INTERESSE}>Registar interesse</ButtonLink>
      </CtaBand>
    </div>
  )
}
