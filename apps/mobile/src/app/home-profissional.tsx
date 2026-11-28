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
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

export default function HomeProfissional() {
  const { isLoading: authLoading, isAuthenticated, user } = useRequireAuth();

  if (authLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  // Se o utilizador tem nome, usa o primeiro nome; senão, usa João do mockup
  const primeiroNome = user?.nome ? user.nome.split(' ')[0] : 'João';

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* =========================================================================
          TOPO: HEADER COM FUNDO PÊSSEGO E LOGÓTIPO CENTRAL FIND&FIX
          ========================================================================= */}
      <View className="bg-[#FFC09F] items-center justify-center py-3.5 shadow-xs z-10">
        <Pressable onPress={() => router.push('/home-profissional' as any)} className="active:opacity-80">
          <Image
            source={require('../../assets/images/logo-findfix.png')}
            style={{ width: 140, height: 46 }}
            resizeMode="contain"
          />
        </Pressable>
      </View>

      {/* =========================================================================
          CORPO PRINCIPAL (Fundo Creme #FFFCF5)
          ========================================================================= */}
      <View className="flex-1 bg-[#FFFCF5]">
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: 18,
            paddingBottom: 95,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Saudação do Especialista */}
          <Text className="text-[24px] font-extrabold text-[#193553] tracking-tight">
            Bom dia, {primeiroNome}!
          </Text>
          <Text className="text-[13px] text-[#525F6E] mt-0.5 mb-5">
            Hoje tem 3 atendimentos agendados.
          </Text>

          {/* =====================================================================
              CARD 1: PRÓXIMO ATENDIMENTO
              ===================================================================== */}
          <Pressable
            onPress={() => router.push('/detalhes-marcacao' as any)}
            className="w-full rounded-2xl bg-[#EDF3F8] p-4 mb-4 border border-[#DCE7F0] shadow-2xs active:opacity-85"
          >
            {/* Topo do card: Título e Badge Hoje */}
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-[16px] font-extrabold text-[#193553]">
                Próximo atendimento
              </Text>
              <View className="rounded-full bg-[#FDE8DC] px-2.5 py-0.5">
                <Text className="text-[11px] font-bold text-[#D96628]">Hoje</Text>
              </View>
            </View>

            {/* Linha central: Foto da avaria e dados do cliente */}
            <View className="flex-row items-start mb-3.5">
              <View className="h-19 w-17 rounded-xl overflow-hidden bg-[#DCE7F0] mr-3 border border-white">
                <Image
                  source={require('../../assets/images/atendimento-cano.png')}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
              </View>

              <View className="flex-1">
                <Text className="text-[16px] font-extrabold text-[#193553]">
                  Maria Silva
                </Text>
                <Text className="text-[13px] font-semibold text-[#2B4E73] mt-0.5">
                  Fuga de água
                </Text>
                <Text className="text-[11px] italic text-[#525F6E] mt-1 leading-4">
                  "De repente, o cano por baixo do lavatório começou a verter muita água pelas juntas e uniões."
                </Text>
              </View>
            </View>

            {/* Linha inferior: Horário e Local */}
            <View className="flex-row items-center justify-between pt-2.5 border-t border-[#DCE7F0]/60">
              <View>
                <Text className="text-[11px] text-[#525F6E]">Horário</Text>
                <Text className="text-[14px] font-extrabold text-[#193553] mt-0.5">
                  14h00
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-[11px] text-[#525F6E]">Local</Text>
                <Text className="text-[14px] font-extrabold text-[#193553] mt-0.5">
                  Rua das Flores, 12
                </Text>
              </View>
            </View>
          </Pressable>

          {/* =====================================================================
              CARD 2: INFORMAÇÕES ÚTEIS
              ===================================================================== */}
          <View className="w-full rounded-2xl bg-[#EDF3F8] p-4 mb-4 border border-[#DCE7F0] shadow-2xs">
            <Text className="text-[16px] font-extrabold text-[#193553] mb-3">
              Informações úteis
            </Text>

            {/* Item 1: Preparação da visita */}
            <Pressable
              onPress={() => {
                // Preparação da visita
              }}
              className="py-2.5 flex-row items-center justify-between border-b border-[#DCE7F0]/60 active:opacity-70"
            >
              <Text className="text-[14px] font-bold text-[#193553]">
                Preparação da visita
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#193553" />
            </Pressable>

            {/* Item 2: Orçamentos pendentes */}
            <Pressable
              onPress={() => {
                // Orçamentos pendentes
              }}
              className="pt-2.5 flex-row items-center justify-between active:opacity-70"
            >
              <View>
                <Text className="text-[14px] font-bold text-[#193553]">
                  Orçamentos pendentes
                </Text>
                <Text className="text-[12px] text-[#525F6E] mt-0.5">
                  2 pedidos aguardam a sua resposta.
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#193553" />
            </Pressable>
          </View>

          {/* =====================================================================
              CARD 3: ESTATÍSTICAS FINANCEIRAS
              ===================================================================== */}
          <View className="w-full rounded-2xl bg-[#EDF3F8] p-4 mb-4 border border-[#DCE7F0] shadow-2xs">
            <Text className="text-[16px] font-extrabold text-[#193553] mb-3">
              Estatísticas financeiras
            </Text>

            <View className="flex-row items-center justify-between">
              {/* Caixa 1: Receita prevista */}
              <View className="w-[31.5%] rounded-xl bg-[#FDE8DC] p-2.5 items-center justify-center">
                <Text className="text-[10px] text-[#525F6E] text-center" numberOfLines={1}>
                  Receita prevista
                </Text>
                <Text className="text-[14px] font-extrabold text-[#193553] mt-1 text-center">
                  € 1.250
                </Text>
              </View>

              {/* Caixa 2: Atendimentos */}
              <View className="w-[31.5%] rounded-xl bg-[#FDE8DC] p-2.5 items-center justify-center">
                <Text className="text-[10px] text-[#525F6E] text-center" numberOfLines={1}>
                  Atendimentos
                </Text>
                <Text className="text-[15px] font-extrabold text-[#193553] mt-1 text-center">
                  3
                </Text>
              </View>

              {/* Caixa 3: Taxa de conclusão */}
              <View className="w-[31.5%] rounded-xl bg-[#FDE8DC] p-2.5 items-center justify-center">
                <Text className="text-[10px] text-[#525F6E] text-center" numberOfLines={1}>
                  Taxa de conclusão
                </Text>
                <Text className="text-[14px] font-extrabold text-[#193553] mt-1 text-center">
                  98%
                </Text>
              </View>
            </View>
          </View>

          {/* =====================================================================
              CARD 4: CLASSIFICAÇÃO
              ===================================================================== */}
          <View className="w-full rounded-2xl bg-[#FFF5ED] p-4 border border-[#FFA36B] shadow-2xs">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-[16px] font-extrabold text-[#193553]">
                Classificação
              </Text>
              <Pressable
                onPress={() => {
                  // Ver avaliações
                }}
                className="rounded-full bg-white border border-[#CBD5E1] px-3 py-1 active:opacity-75"
              >
                <Text className="text-[11px] font-bold text-[#193553]">
                  Ver avaliações
                </Text>
              </Pressable>
            </View>

            <View className="flex-row items-center mt-1">
              <Text className="text-[38px] font-extrabold text-[#193553]">
                4,9
              </Text>
              <Text className="text-[14px] text-[#525F6E] font-medium self-end mb-2 ml-1">
                / 5
              </Text>

              <View className="ml-4 justify-center">
                <Text className="text-[13px] font-bold text-[#193553]">
                  Classificação geral
                </Text>
                <Text className="text-[12px] text-[#525F6E] mt-0.5">
                  38 avaliações
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* =====================================================================
            BARRA DE NAVEGAÇÃO INFERIOR DO PROFISSIONAL (BOTTOM PILL BAR - 4 TABS)
            ===================================================================== */}
        <View className="absolute bottom-4 left-0 right-0 items-center z-10 px-4">
          <View
            className="w-full max-w-[320px] h-[54px] rounded-full flex-row items-center justify-around px-3 shadow-lg shadow-black/20"
            style={{ backgroundColor: '#FFA36B' }}
          >
            {/* Tab 1: Home Profissional (ATIVO) */}
            <Pressable
              onPress={() => router.push('/home-profissional' as any)}
              className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
            >
              <Ionicons name="home-outline" size={22} color="#193553" />
            </Pressable>

            {/* Tab 2: Agenda do Profissional */}
            <Pressable
              onPress={() => router.push('/calendario-profissional' as any)}
              className="items-center justify-center p-2 active:opacity-75"
            >
              <Ionicons name="calendar-outline" size={22} color="#193553" />
            </Pressable>

            {/* Tab 3: Mensagens com Badge "1" */}
            <Pressable
              onPress={() => router.push('/mensagens-profissional' as any)}
              className="items-center justify-center p-2 active:opacity-75 relative"
            >
              <Ionicons name="chatbubble-outline" size={22} color="#193553" />
              <View className="absolute -top-0.5 right-0.5 h-[17px] w-[17px] items-center justify-center rounded-full bg-[#FF3B30] border border-[#FFA36B]">
                <Text className="text-[10px] font-bold text-white">1</Text>
              </View>
            </Pressable>

            {/* Tab 4: Perfil do Profissional */}
            <Pressable
              onPress={() => router.push('/perfil-profissional' as any)}
              className="items-center justify-center p-2 active:opacity-75"
            >
              <Ionicons name="person-outline" size={22} color="#193553" />
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
