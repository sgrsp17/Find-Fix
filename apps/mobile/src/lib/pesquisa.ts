import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import {
  paginatedSchema,
  publicProfessionalSchema,
  type PublicProfessional,
} from '@findfix/shared';
import { API_BASE_URL } from './api';
import { PROFISSOES_CONSTRUCAO } from './profissoes';

export interface Seccao {
  titulo: string;
  icone: ComponentProps<typeof Ionicons>['name'];
  rota: Href;
  // Sinónimos para quem não sabe o nome exato da secção
  palavras: string;
}

/** Secções da app que se podem encontrar na pesquisa (para quem não encontra o caminho). */
const SECCOES: Seccao[] = [
  { titulo: 'Início', icone: 'home-outline', rota: '/home', palavras: 'home pagina principal' },
  {
    titulo: 'Construção',
    icone: 'construct-outline',
    rota: '/construcao',
    palavras: 'obras reparacoes profissoes categorias',
  },
  ...PROFISSOES_CONSTRUCAO.map((profissao): Seccao => ({
    titulo: profissao.nome,
    icone: 'people-outline',
    rota: {
      pathname: '/especialistas',
      params: { categoriaId: profissao.id, categoriaNome: profissao.nome },
    },
    palavras: `especialistas construcao ${profissao.id}`,
  })),
  {
    titulo: 'Assistente de diagnóstico',
    icone: 'sparkles-outline',
    rota: '/assistente',
    palavras: 'ia inteligencia artificial fotografia problema diagnostico ajuda',
  },
  {
    titulo: 'Marcações',
    icone: 'calendar-outline',
    rota: '/marcacoes',
    palavras: 'agenda pedidos visitas',
  },
  {
    titulo: 'Mensagens',
    icone: 'chatbubble-outline',
    rota: '/mensagens',
    palavras: 'chat conversas',
  },
  { titulo: 'Perfil', icone: 'person-outline', rota: '/perfil', palavras: 'conta definicoes' },
  {
    titulo: 'Informações pessoais',
    icone: 'id-card-outline',
    rota: '/informacoes-pessoais',
    palavras: 'nome telemovel telefone data nascimento nacionalidade localidade dados',
  },
  {
    titulo: 'Dados de acesso',
    icone: 'key-outline',
    rota: '/dados-acesso',
    palavras: 'conta login seguranca',
  },
  { titulo: 'Alterar email', icone: 'mail-outline', rota: '/alterar-email', palavras: 'conta' },
  {
    titulo: 'Alterar palavra-passe',
    icone: 'lock-closed-outline',
    rota: '/alterar-palavra-passe',
    palavras: 'password senha seguranca',
  },
];

/** Ignora maiúsculas e acentos ("informacoes" encontra "Informações"). */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/** Secções cujo título ou sinónimos contêm o termo; as que começam pelo termo primeiro. */
export function procurarSeccoes(termo: string, maximo = 5): Seccao[] {
  const procurado = normalizar(termo);
  const encontradas = SECCOES.filter((s) =>
    normalizar(`${s.titulo} ${s.palavras}`).includes(procurado),
  );
  const comecaPeloTermo = (s: Seccao) => normalizar(s.titulo).startsWith(procurado);
  return [
    ...encontradas.filter(comecaPeloTermo),
    ...encontradas.filter((s) => !comecaPeloTermo(s)),
  ].slice(0, maximo);
}

const listaProfissionaisSchema = paginatedSchema(publicProfessionalSchema);

/** Profissionais cujo nome, especialidade ou competências contêm o termo (leitura pública). */
export async function procurarProfissionais(
  termo: string,
  signal: AbortSignal,
): Promise<PublicProfessional[]> {
  const t = encodeURIComponent(termo);
  const filtro =
    `where[or][0][nome][like]=${t}` +
    `&where[or][1][especialidade][like]=${t}` +
    `&where[or][2][competencias.nome][like]=${t}`;
  const res = await fetch(`${API_BASE_URL}/api/profissionais?depth=1&limit=5&${filtro}`, {
    signal,
  });
  const resposta = listaProfissionaisSchema.safeParse(await res.json().catch(() => null));
  if (!res.ok || !resposta.success) throw new Error('A pesquisa de especialistas falhou.');
  return resposta.data.docs;
}
