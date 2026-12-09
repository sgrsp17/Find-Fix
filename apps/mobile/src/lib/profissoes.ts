import type { MaterialCommunityIcons } from '@expo/vector-icons';

export interface ProfissaoConstrucao {
  id: string;
  nome: string;
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
}

/** Categorias da área de Construção (ecrã Construção e pesquisa). */
export const PROFISSOES_CONSTRUCAO: ProfissaoConstrucao[] = [
  {
    id: 'canalizador',
    nome: 'Canalizadores',
    iconName: 'faucet',
  },
  {
    id: 'eletricista',
    nome: 'Eletricistas',
    iconName: 'power-plug',
  },
  {
    id: 'empreiteiro',
    nome: 'Empreiteiros',
    iconName: 'crane',
  },
  {
    id: 'carpinteiro',
    nome: 'Carpinteiros',
    iconName: 'hand-saw',
  },
  {
    id: 'pintor',
    nome: 'Pintores',
    iconName: 'format-paint',
  },
  {
    id: 'pedreiro',
    nome: 'Pedreiros',
    iconName: 'wall',
  },
];
