import '../global.css';

import { useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AnimacaoArranque } from '../components/AnimacaoArranque';
import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
  // A animação cobre a app enquanto carrega e só aparece no arranque.
  const [aArrancar, setAArrancar] = useState(true);

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#FFFCF5' },
        }}
      />
      {aArrancar && <AnimacaoArranque onFim={() => setAArrancar(false)} />}
    </AuthProvider>
  );
}
