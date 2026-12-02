import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

/** Escolha do percurso do Assistente IA. Por agora só a Construção está disponível. */
export default function PaginaAssistente() {
  const { isLoading, isAuthenticated } = useRequireAuth();

  if (isLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/home' as any));

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      <View className="bg-[#FFC09F] rounded-b-[28px] items-center px-5 pb-3 z-10">
        <Image
          source={require('../../assets/images/logo-findfix.png')}
          style={{ width: 140, height: 48 }}
          resizeMode="contain"
        />
      </View>

      <ScrollView
        className="flex-1 bg-[#FFFCF5]"
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 20, paddingBottom: 32 }}
      >
        <View className="flex-row items-center">
          <Pressable
            onPress={voltar}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            hitSlop={12}
            className="mr-3 active:opacity-60"
          >
            <Ionicons name="chevron-back" size={24} color="#193553" />
          </Pressable>
          <Text className="text-[26px] font-bold text-[#193553]">Assistente IA</Text>
        </View>
        <Text className="text-[12px] font-semibold text-[#193553] mt-2 mb-5">
          A tua casa, com mais soluções
        </Text>

        <Text className="text-[24px] font-bold text-[#193553]">Como te podemos ajudar?</Text>
        <Text className="text-[14px] text-[#193553] mt-1 mb-5">
          Escolhe um caminho. Nós ajudamos a encontrar o especialista indicado para ti.
        </Text>

        <Pressable
          onPress={() => router.push('/diagnostico-construcao' as any)}
          accessibilityRole="button"
          className="rounded-[20px] overflow-hidden bg-[#DFE6EE] mb-4 active:opacity-85"
        >
          <Image
            source={require('../../assets/images/card-construcao-user.jpg')}
            style={{ width: '100%', height: 90 }}
            resizeMode="cover"
          />
          <View className="flex-row items-center p-4">
            <View className="flex-1">
              <Text className="text-[18px] font-bold text-[#193553]">Construção</Text>
              <Text className="text-[13px] text-[#193553] mt-1">
                Mostra o problema, responde a algumas perguntas e encontra ajuda especializada.
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={22} color="#193553" />
          </View>
        </Pressable>

        {/* Ainda sem diagnóstico: aparece desativado para o utilizador saber que vem aí. */}
        <View
          accessibilityState={{ disabled: true }}
          className="rounded-[20px] overflow-hidden bg-[#DFE6EE] opacity-60"
        >
          <Image
            source={require('../../assets/images/card-interiores-user.png')}
            style={{ width: '100%', height: 90 }}
            resizeMode="cover"
          />
          <View className="flex-row items-center p-4">
            <View className="flex-1">
              <Text className="text-[18px] font-bold text-[#193553]">Design de Interiores</Text>
              <Text className="text-[13px] text-[#193553] mt-1">
                Partilha a tua visão, explora uma proposta visual e fala com um designer.
              </Text>
            </View>
            <View className="rounded-full bg-[#FFC09F] px-3 py-1">
              <Text className="text-[11px] font-bold text-[#193553]">Em breve</Text>
            </View>
          </View>
        </View>

        <View className="flex-row items-center mt-5">
          <Ionicons name="sparkles-outline" size={18} color="#193553" />
          <Text className="ml-2 text-[12px] text-[#193553]">
            A IA orienta. O especialista confirma os detalhes.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
