import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

/**
 * A app só se usa no telemóvel. Conta como computador quem tem um rato ou trackpad como ponteiro
 * principal (telemóveis e tablets são táteis). Não se usa o user agent porque o iPad se apresenta
 * como um Mac. Com a emulação de dispositivos do browser (DevTools) o ponteiro passa a ser tátil,
 * o que permite continuar a testar a app no computador.
 */
const CONSULTA_COMPUTADOR = '(hover: hover) and (pointer: fine)';

function consultaComputador(): MediaQueryList | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  if (typeof window.matchMedia !== 'function') return null;
  return window.matchMedia(CONSULTA_COMPUTADOR);
}

function subscrever(aoMudar: () => void) {
  const consulta = consultaComputador();
  consulta?.addEventListener('change', aoMudar);
  return () => consulta?.removeEventListener('change', aoMudar);
}

function estaNoComputador(): boolean {
  return consultaComputador()?.matches ?? false;
}

/** Indica se a app está aberta num computador e acompanha as mudanças (por exemplo, nas DevTools). */
export function useEstaNoComputador(): boolean {
  return useSyncExternalStore(subscrever, estaNoComputador, () => false);
}
