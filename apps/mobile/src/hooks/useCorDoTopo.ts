import { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Pinta o fundo da página (html e body) com a cor do topo do ecrã atual.
 *
 * No iOS 26 a barra de estado e o esbatimento por baixo dela (Safari e PWA instalada) ignoram o
 * `theme-color` e usam a cor de fundo da página. Sem isto, por cima do cabeçalho pêssego aparecia
 * um esbatimento branco/creme. O `theme-color` também é atualizado para os browsers que o usam (Android).
 */
export function useCorDoTopo(cor: string) {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.style.backgroundColor = cor;
    document.body.style.backgroundColor = cor;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', cor);
  }, [cor]);
}
