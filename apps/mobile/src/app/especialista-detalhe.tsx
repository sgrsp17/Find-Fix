import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

export default function PaginaEspecialistaDetalhe() {
  const { isLoading: authLoading, isAuthenticated } = useRequireAuth();
  const params = useLocalSearchParams<{
    id?: string;
    nome?: string;
    especialidade?: string;
    localizacao?: string;
    classificacao?: string;
    totalAvaliacoes?: string;
    avatarUri?: string;
  }>();

  // Dados do especialista passados via rota ou valores fiéis ao mockup
  const nome = params.nome || 'João Ferreira';
  const especialidade = params.especialidade || 'Eletricista · Instalações elétricas';
  const localizacao = params.localizacao || 'Lisboa';
  const classificacao = params.classificacao || '4,9';
  const totalAvaliacoes = params.totalAvaliacoes || '38';

  const [fotoIndex, setFotoIndex] = useState(0);

  if (authLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/especialistas');
    }
  };

  const competencias = [
    { id: '1', nome: 'Instalações elétricas', icon: 'flash-outline' as const },
    { id: '2', nome: 'Quadros elétricos', icon: 'grid-outline' as const },
    { id: '3', nome: 'Iluminação interior', icon: 'bulb-outline' as const },
    { id: '4', nome: 'Tomadas e avarias', icon: 'hardware-chip-outline' as const },
  ];

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      <View className="flex-1 bg-[#FFFCF5]">
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 40,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* ===================================================================
              1. CARROSSEL DE FOTOGRAFIAS DO TOPO
              =================================================================== */}
          <View className="relative w-full h-[140px] bg-[#2E3842] overflow-hidden">
            <Image
              source={require('../../assets/images/obras-carousel.png')}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
            {/* Paginação do Carrossel (Dois pontos) */}
            <View className="absolute bottom-2.5 left-0 right-0 flex-row items-center justify-center">
              <View
                className={`h-1.5 w-1.5 rounded-full mx-1 ${
                  fotoIndex === 0 ? 'bg-white' : 'bg-white/50'
                }`}
              />
              <View
                className={`h-1.5 w-1.5 rounded-full mx-1 ${
                  fotoIndex === 1 ? 'bg-white' : 'bg-white/50'
                }`}
              />
            </View>
          </View>

          {/* ===================================================================
              2. CABEÇALHO DO ESPECIALISTA (Avatar, Voltar e Dados)
              =================================================================== */}
          <View className="px-5 pt-4 pb-2">
            <View className="flex-row items-center">
              {/* Avatar circular */}
              <View className="h-16 w-16 rounded-full overflow-hidden bg-[#DCE7F0] mr-2.5 shadow-sm border border-white">
                <Image
                  source={require('../../assets/images/avatar-joao.png')}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
              </View>

              {/* Botão Voltar `<` */}
              <Pressable
                onPress={handleBack}
                className="p-1 -ml-1 mr-1 active:opacity-70"
              >
                <Text className="text-[26px] font-bold text-[#193553]">‹</Text>
              </Pressable>

              {/* Nome e Especialidade */}
              <View className="flex-1">
                <Text className="text-[21px] font-extrabold text-[#193553] tracking-tight">
                  {nome}
                </Text>
                <Text className="text-[13px] text-[#2B4E73] font-medium mt-0.5">
                  {especialidade}
                </Text>
                <View className="flex-row items-center mt-1">
                  <Ionicons name="location-sharp" size={13} color="#525F6E" />
                  <Text className="text-[12px] text-[#525F6E] ml-1">
                    {localizacao} ·{' '}
                    <Text className="font-bold text-[#193553]">
                      {classificacao} ({totalAvaliacoes})
                    </Text>
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* ===================================================================
              3. SECÇÃO: COMPETÊNCIAS
              =================================================================== */}
          <View className="px-5 mt-4">
            <Text className="text-[17px] font-extrabold text-[#193553] mb-3">
              Competências
            </Text>

            <View className="flex-row flex-wrap justify-between">
              {competencias.map((comp) => (
                <View
                  key={comp.id}
                  className="w-[48.5%] rounded-xl bg-[#F4F6F8] p-3 mb-2.5 flex-row items-center border border-[#E9EFF5]"
                >
                  <Ionicons name={comp.icon} size={18} color="#193553" />
                  <Text
                    className="ml-2 text-[12px] font-semibold text-[#193553] flex-1"
                    numberOfLines={1}
                  >
                    {comp.nome}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* ===================================================================
              4. SECÇÃO: AVALIAÇÕES
              =================================================================== */}
          <View className="px-5 mt-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-[17px] font-extrabold text-[#193553]">
                Avaliações
              </Text>
              <Pressable className="active:opacity-75">
                <Text className="text-[12px] font-semibold text-[#2B4E73] underline">
                  Ver todas
                </Text>
              </Pressable>
            </View>

            {/* Classificação Grande e Estrelas */}
            <View className="flex-row items-center mb-3">
              <Text className="text-[32px] font-extrabold text-[#193553] mr-3">
                {classificacao}
              </Text>
              <View>
                <View className="flex-row">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Text key={i} className="text-[15px] text-[#FF803E] mr-0.5">
                      ★
                    </Text>
                  ))}
                </View>
                <Text className="text-[11px] text-[#525F6E] mt-0.5">
                  {totalAvaliacoes} avaliações
                </Text>
              </View>
            </View>

            {/* Card de Avaliação Recente (Mariana S.) */}
            <View className="w-full rounded-2xl bg-[#F4F6F8] p-3.5 border border-[#E9EFF5] flex-row items-start">
              {/* Avatar com iniciais MS */}
              <View className="h-9 w-9 rounded-full bg-[#DCE7F0] items-center justify-center mr-3 mt-0.5">
                <Text className="text-[12px] font-bold text-[#193553]">MS</Text>
              </View>

              <View className="flex-1">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[13px] font-bold text-[#193553]">
                    Mariana S.
                  </Text>
                </View>
                <Text className="text-[11px] text-[#8A99A8] mb-1.5">
                  12 de outubro de 2026
                </Text>
                <Text className="text-[12px] text-[#193553] leading-relaxed">
                  Pontual, explicou a avaria e deixou tudo limpo.
                </Text>
              </View>
            </View>
          </View>

          {/* ===================================================================
              5. SECÇÃO: LOCALIZAÇÃO
              =================================================================== */}
          <View className="px-5 mt-5">
            <Text className="text-[17px] font-extrabold text-[#193553] mb-3">
              Localização
            </Text>

            <View className="w-full rounded-2xl bg-[#F4F6F8] p-3.5 border border-[#E9EFF5] flex-row items-center">
              <View className="h-10 w-10 rounded-full bg-[#DCE7F0] items-center justify-center mr-3">
                <Ionicons name="location-outline" size={20} color="#193553" />
              </View>
              <View className="flex-1">
                <Text className="text-[14px] font-bold text-[#193553]">
                  {localizacao}
                </Text>
                <Text className="text-[12px] text-[#525F6E] mt-0.5">
                  Lisboa, Oeiras, Amadora e Loures
                </Text>
              </View>
            </View>
          </View>

          {/* ===================================================================
              6. BOTÕES DE AÇÃO: VER PORTEFÓLIO E PEDIR MARCAÇÃO
              =================================================================== */}
          <View className="px-5 mt-6 space-y-3">
            {/* Botão 1: Ver Portefólio */}
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/portefolio-especialista' as any,
                  params: {
                    id: params.id || 'mock-1',
                    nome,
                    especialidade,
                    localizacao,
                    classificacao,
                    totalAvaliacoes,
                  },
                })
              }
              className="w-full h-[48px] rounded-xl bg-white border border-[#CBD5E1] flex-row items-center justify-center active:opacity-75 shadow-xs mb-3"
            >
              <Ionicons
                name="folder-outline"
                size={18}
                color="#193553"
                style={{ marginRight: 8 }}
              />
              <Text className="text-[14px] font-bold text-[#193553]">
                Ver portefólio
              </Text>
            </Pressable>

            {/* Botão 2: Pedir Marcação */}
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/pedir-marcacao' as any,
                  params: {
                    id: params.id || 'mock-1',
                    nome,
                    especialidade,
                    localizacao,
                    classificacao,
                    totalAvaliacoes,
                  },
                })
              }
              className="w-full h-[48px] rounded-xl bg-[#FF803E] flex-row items-center justify-center active:opacity-85 shadow-sm"
            >
              <Ionicons
                name="calendar-outline"
                size={18}
                color="#FFFFFF"
                style={{ marginRight: 8 }}
              />
              <Text className="text-[15px] font-bold text-white">
                Pedir marcação
              </Text>
            </Pressable>
          </View>
        </ScrollView>

        {/* ===================================================================
            7. FAB: BOTÃO FLUTUANTE DE ASSISTENTE / IA
            =================================================================== */}
        <View className="absolute bottom-5 right-5 z-20">
          <Pressable
            onPress={() => {
              // Assistente
            }}
            className="active:opacity-85 shadow-md"
          >
            <Image
              source={require('../../assets/images/fab-assistant.png')}
              style={{ width: 50, height: 50 }}
              resizeMode="contain"
            />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
