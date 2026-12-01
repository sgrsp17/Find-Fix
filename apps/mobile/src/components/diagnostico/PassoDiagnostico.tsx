import type { ReactNode } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface PassoDiagnosticoProps {
  titulo: string;
  /** Linha por cima da barra, à esquerda (por exemplo, "Construção · Tomada da sala"). */
  contexto: string;
  /** Passo atual, de 1 a `total`, e o seu nome (por exemplo, "Perguntas"). */
  passo: number;
  total?: number;
  nomePasso: string;
  onVoltar: () => void;
  /** Botão principal no fundo. Sem `rotuloBotao` o passo não tem botão. */
  rotuloBotao?: string;
  onContinuar?: () => void;
  botaoDesativado?: boolean;
  aCarregar?: boolean;
  children: ReactNode;
}

/** Estrutura comum aos passos do diagnóstico: cabeçalho, título, progresso, conteúdo e botão. */
export function PassoDiagnostico({
  titulo,
  contexto,
  passo,
  total = 4,
  nomePasso,
  onVoltar,
  rotuloBotao,
  onContinuar,
  botaoDesativado = false,
  aCarregar = false,
  children,
}: PassoDiagnosticoProps) {
  const desativado = botaoDesativado || aCarregar;

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      <View className="bg-[#FFC09F] rounded-b-[28px] items-center px-5 pb-3 z-10">
        <Image
          source={require('../../../assets/images/logo-findfix.png')}
          style={{ width: 140, height: 48 }}
          resizeMode="contain"
        />
      </View>

      <View className="flex-1 bg-[#FFFCF5]">
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 20, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-row items-center mb-1">
            <Pressable
              onPress={onVoltar}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              hitSlop={12}
              className="mr-3 active:opacity-60"
            >
              <Ionicons name="chevron-back" size={24} color="#193553" />
            </Pressable>
            <Text className="flex-1 text-[26px] font-bold text-[#193553]">{titulo}</Text>
          </View>

          <View className="flex-row justify-between mt-2">
            <Text className="text-[12px] font-semibold text-[#193553]">{contexto}</Text>
            <Text className="text-[12px] text-[#193553]">
              {passo} de {total} · {nomePasso}
            </Text>
          </View>
          <View className="h-[5px] rounded-full bg-[#E5E8EC] mt-1.5 mb-5 overflow-hidden">
            <View
              className="h-full rounded-full bg-[#FF8E4D]"
              style={{ width: `${(passo / total) * 100}%` }}
            />
          </View>

          {children}
        </ScrollView>

        {rotuloBotao ? (
          <View className="px-[18px] pb-5 pt-2">
            <Pressable
              onPress={onContinuar}
              disabled={desativado}
              accessibilityRole="button"
              className={`h-[52px] rounded-[14px] flex-row items-center justify-center ${
                desativado ? 'bg-[#FFC9A8]' : 'bg-[#FF8E4D] active:opacity-85'
              }`}
            >
              {aCarregar ? (
                <ActivityIndicator color="#193553" />
              ) : (
                <>
                  <Ionicons name="arrow-forward" size={18} color="#193553" />
                  <Text className="ml-2 text-[15px] font-bold text-[#193553]">{rotuloBotao}</Text>
                </>
              )}
            </Pressable>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
