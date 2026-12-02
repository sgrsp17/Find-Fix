import '../global.css';

import { useState } from 'react';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AnimacaoArranque } from '../components/AnimacaoArranque';
import { AuthProvider } from '../context/AuthContext';
import { useCorDoTopo } from '../hooks/useCorDoTopo';

const COR_CREME = '#FFFCF5';
const COR_PESSEGO = '#FFC09F';

/** Ecrãs de entrada e registo: o topo é creme. Os restantes têm o cabeçalho pêssego. */
const ROTAS_TOPO_CREME = [
  '/',
  '/login',
  '/escolha-registo',
  '/registo-cliente',
  '/registo-empresa',
];

export default function RootLayout() {
  // A animação cobre a app enquanto carrega e só aparece no arranque.
  const [aArrancar, setAArrancar] = useState(true);
  const caminho = usePathname();
  useCorDoTopo(aArrancar || ROTAS_TOPO_CREME.includes(caminho) ? COR_CREME : COR_PESSEGO);

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COR_CREME },
        }}
      />
      {aArrancar && <AnimacaoArranque onFim={() => setAArrancar(false)} />}
    </AuthProvider>
  );
}
