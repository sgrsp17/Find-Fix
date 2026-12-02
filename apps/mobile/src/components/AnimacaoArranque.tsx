import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const COR_FUNDO = '#FFFCF5';
const COR_AZUL = '#193553';
const COR_LARANJA = '#FF803E';

/** Duração total da animação. Um toque no ecrã salta-a. */
const DURACAO_MS = 2900;
const DURACAO_REDUZIDA_MS = 700;

const BOLHAS = Array.from({ length: 8 }, (_, i) => (i * 360) / 8);

/** Quem pede menos movimento nas definições do sistema vê só o logótipo, sem a animação. */
function prefereMenosMovimento(): boolean {
  return (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Animação de arranque: uma lupa entra de um canto, faz zoom e "descobre" o problema; um martelo
 * conserta-o e aparece o logótipo. Cobre o ecrã enquanto a app carrega. Só usa a API Animated do
 * React Native (sem dependências novas).
 */
export function AnimacaoArranque({ onFim }: { onFim: () => void }) {
  const [reduzida] = useState(prefereMenosMovimento);
  // `p` vai de 0 a 1 e todas as peças são interpoladas a partir dele (uma só linha do tempo).
  const [p] = useState(() => new Animated.Value(0));
  const terminou = useRef(false);

  const terminar = () => {
    if (terminou.current) return;
    terminou.current = true;
    onFim();
  };

  useEffect(() => {
    const animacao = Animated.timing(p, {
      toValue: 1,
      duration: reduzida ? DURACAO_REDUZIDA_MS : DURACAO_MS,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web',
    });
    animacao.start(({ finished }) => {
      if (finished) terminar();
    });
    return () => animacao.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const passo = (entrada: number[], saida: number[]) =>
    p.interpolate({ inputRange: entrada, outputRange: saida, extrapolate: 'clamp' });
  const graus = (entrada: number[], saida: number[]) =>
    p.interpolate({
      inputRange: entrada,
      outputRange: saida.map((g) => `${g}deg`),
      extrapolate: 'clamp',
    });

  // Na versão reduzida o logótipo está logo visível.
  const logoEscala = reduzida ? 1 : passo([0.7, 0.8, 0.86, 0.92], [0.4, 1.1, 0.97, 1]);
  const logoOpacidade = reduzida ? 1 : passo([0.7, 0.78], [0, 1]);
  const nomeOpacidade = reduzida ? 1 : passo([0.8, 0.9], [0, 1]);
  const nomeSubida = reduzida ? 0 : passo([0.8, 0.9], [14, 0]);
  const fimOpacidade = passo(reduzida ? [0.6, 1] : [0.94, 1], [1, 0]);

  // Lupa: entra do canto superior esquerdo, faz zoom sobre o problema e sai pelo canto oposto.
  const lupaX = passo([0, 0.28, 0.46, 0.58], [-190, 0, 0, 200]);
  const lupaY = passo([0, 0.28, 0.46, 0.58], [-230, 0, 0, -260]);
  const lupaRodar = graus([0, 0.28, 0.46, 0.58], [-35, 0, 0, 30]);
  const lupaEscala = passo([0, 0.28, 0.42, 0.46], [0.8, 1, 1.5, 1.5]);
  const lupaOpacidade = passo([0, 0.06, 0.52, 0.58], [0, 1, 1, 0]);

  // Problema (um raio): fica escondido e a lupa "descobre-o"; o martelo conserta-o.
  const problemaOpacidade = passo([0.28, 0.4, 0.69, 0.71], [0, 1, 1, 0]);
  const problemaEscala = passo([0.28, 0.42, 0.46, 0.66, 0.71], [0.6, 1.6, 1.3, 1.3, 0]);
  const problemaTremer = passo([0.66, 0.68, 0.7], [0, 6, -6]);

  // Martelo: entra pela direita, levanta-se e bate no problema.
  const marteloX = passo([0.5, 0.6, 0.66, 0.7, 0.78], [220, 70, 40, 30, 220]);
  const marteloY = passo([0.5, 0.6, 0.66, 0.7, 0.78], [-100, -50, -40, 0, -120]);
  const marteloRodar = graus([0.5, 0.6, 0.66, 0.7, 0.78], [60, 20, 5, -45, 40]);
  const marteloOpacidade = passo([0.5, 0.56, 0.74, 0.8], [0, 1, 1, 0]);

  // Faíscas do impacto
  const faiscaEscala = passo([0.69, 0.82], [0, 1]);
  const faiscaOpacidade = passo([0.69, 0.72, 0.84], [0, 1, 0]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.fundo, { opacity: fimOpacidade }]}>
      <Pressable
        onPress={terminar}
        accessibilityRole="button"
        accessibilityLabel="Saltar a animação de arranque"
        style={styles.centro}
      >
        <View style={styles.palco}>
          {!reduzida && (
            <>
              <Animated.View
                style={{
                  position: 'absolute',
                  opacity: problemaOpacidade,
                  transform: [{ translateX: problemaTremer }, { scale: problemaEscala }],
                }}
              >
                <MaterialCommunityIcons name="lightning-bolt" size={64} color={COR_LARANJA} />
              </Animated.View>

              {BOLHAS.map((grau) => (
                <Animated.View
                  key={grau}
                  style={[
                    styles.faisca,
                    {
                      opacity: faiscaOpacidade,
                      transform: [
                        { rotate: `${grau}deg` },
                        { translateY: Animated.multiply(faiscaEscala, -88) },
                        { scale: faiscaEscala },
                      ],
                    },
                  ]}
                />
              ))}

              <Animated.View
                style={{
                  position: 'absolute',
                  opacity: lupaOpacidade,
                  transform: [
                    { translateX: lupaX },
                    { translateY: lupaY },
                    { rotate: lupaRodar },
                    { scale: lupaEscala },
                    // O centro da lente está um pouco acima e à esquerda do centro do ícone.
                    { translateX: 12 },
                    { translateY: 12 },
                  ],
                }}
              >
                <MaterialCommunityIcons name="magnify" size={120} color={COR_AZUL} />
              </Animated.View>

              <Animated.View
                style={{
                  position: 'absolute',
                  opacity: marteloOpacidade,
                  transform: [
                    { translateX: marteloX },
                    { translateY: marteloY },
                    { rotate: marteloRodar },
                  ],
                }}
              >
                <MaterialCommunityIcons name="hammer" size={110} color={COR_AZUL} />
              </Animated.View>
            </>
          )}

          <Animated.View
            style={{
              alignItems: 'center',
              opacity: logoOpacidade,
              transform: [{ scale: logoEscala }],
            }}
          >
            <Image
              source={require('../../assets/images/logo-marca.png')}
              style={styles.marca}
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        <Animated.View style={{ opacity: nomeOpacidade, transform: [{ translateY: nomeSubida }] }}>
          <Image
            source={require('../../assets/images/logo-nome.png')}
            style={styles.nome}
            resizeMode="contain"
          />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fundo: { backgroundColor: COR_FUNDO, zIndex: 1000 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  palco: { width: 260, height: 260, alignItems: 'center', justifyContent: 'center' },
  marca: { width: 180, height: 155 },
  faisca: {
    position: 'absolute',
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: COR_LARANJA,
  },
  nome: { marginTop: 14, width: 210, height: 41 },
});
