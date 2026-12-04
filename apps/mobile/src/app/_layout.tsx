import '../global.css';

import { useState } from 'react';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AnimacaoArranque } from '../components/AnimacaoArranque';
import { EcraComputador } from '../components/EcraComputador';
import { AuthProvider } from '../context/AuthContext';
import { useCorDoTopo } from '../hooks/useCorDoTopo';
import { useEstaNoComputador } from '../hooks/useEstaNoComputador';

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
  // No computador a app não abre: mostra-se só como instalá-la no telemóvel.
  const noComputador = useEstaNoComputador();
  const caminho = usePathname();
  useCorDoTopo(
    noComputador || aArrancar || ROTAS_TOPO_CREME.includes(caminho) ? COR_CREME : COR_PESSEGO,
  );

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      {noComputador ? (
        <EcraComputador />
      ) : (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COR_CREME },
          }}
        />
      )}
      {aArrancar && <AnimacaoArranque onFim={() => setAArrancar(false)} />}
    </AuthProvider>
  );
}
