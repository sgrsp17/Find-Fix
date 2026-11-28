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

interface MarcacaoSlot {
  id: string;
  hora: string;
  cliente: string;
  servico: string;
  tipo: 'tracejado' | 'solido';
}

interface DiaCalendario {
  dia: number;
  label?: string; // ex: '1 nov'
  mes: number; // 10 para out, 11 para nov
  marcacoes: MarcacaoSlot[];
}

const DIAS_SEMANA = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

export default function PaginaCalendarioProfissional() {
  const { isLoading: authLoading, isAuthenticated } = useRequireAuth();

  // Dados fiéis ao mockup do Figma
  const semana1: DiaCalendario[] = [
    {
      dia: 19,
      mes: 10,
      marcacoes: [
        {
          id: 'm-19-1',
          hora: '10h',
          cliente: 'Joana Santos',
          servico: 'Radiador',
          tipo: 'tracejado',
        },
      ],
    },
    { dia: 20, mes: 10, marcacoes: [] },
    { dia: 21, mes: 10, marcacoes: [] },
    {
      dia: 22,
      mes: 10,
      marcacoes: [
        {
          id: 'm-22-1',
          hora: '10h',
          cliente: 'Miguel Ferrão',
          servico: 'Torneira',
          tipo: 'tracejado',
        },
        {
          id: 'm-22-2',
          hora: '14h',
          cliente: 'Maria Silva',
          servico: 'Fuga',
          tipo: 'solido',
        },
      ],
    },
    { dia: 23, mes: 10, marcacoes: [] },
    { dia: 24, mes: 10, marcacoes: [] },
    { dia: 25, mes: 10, marcacoes: [] },
  ];

  const semana2: DiaCalendario[] = [
    { dia: 26, mes: 10, marcacoes: [] },
    { dia: 27, mes: 10, marcacoes: [] },
    { dia: 28, mes: 10, marcacoes: [] },
    {
      dia: 29,
      mes: 10,
      marcacoes: [
        {
          id: 'm-29-1',
          hora: '17h',
          cliente: 'António Brito',
          servico: 'Lava-loiça',
          tipo: 'solido',
        },
      ],
    },
    {
      dia: 30,
      mes: 10,
      marcacoes: [
        {
          id: 'm-30-1',
          hora: '11h',
          cliente: 'Rui Pascoal',
          servico: 'Torneira',
          tipo: 'solido',
        },
      ],
    },
    { dia: 31, mes: 10, marcacoes: [] },
    { dia: 1, mes: 11, label: '1 nov', marcacoes: [] },
  ];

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
      router.replace('/home-profissional' as any);
    }
  };

  const handleCardClick = (m: MarcacaoSlot, dia: number) => {
    router.push({
      pathname: '/detalhes-marcacao' as any,
      params: {
        id: m.id,
        cliente: m.cliente,
        servico: m.servico === 'Fuga' ? 'Fuga na torneira da cozinha' : m.servico,
        dia: String(dia),
        hora: m.hora,
      },
    });
  };

  const renderSemanaRow = (semana: DiaCalendario[]) => (
    <View className="flex-row w-full mb-2">
      {semana.map((item, idx) => {
        const diaText = item.label || String(item.dia);
        const isNov = item.mes === 11;

        return (
          <View
            key={`${item.mes}-${item.dia}-${idx}`}
            className="flex-1 min-h-[148px] bg-[#F4F7FA] mx-0.5 rounded-lg p-1 border border-[#E2E8F0]"
          >
            {/* Número do dia */}
            <Text
              className={`text-[12px] font-extrabold mb-1 ${
                isNov ? 'text-[#2B4E73]' : 'text-[#193553]'
              }`}
            >
              {diaText}
            </Text>

            {/* Lista de Marcações do Dia */}
            <View className="space-y-1">
              {item.marcacoes.map((m) => {
                const isTracejado = m.tipo === 'tracejado';

                return (
                  <Pressable
                    key={m.id}
                    onPress={() => handleCardClick(m, item.dia)}
                    className={`rounded-md p-1 active:opacity-75 mb-1 ${
                      isTracejado
                        ? 'bg-[#FDE8DC]/60 border border-dashed border-[#FF803E]'
                        : 'bg-[#FFC09F] border border-[#FFA36B]'
                    }`}
                  >
                    <Text className="text-[9px] font-bold text-[#193553]" numberOfLines={1}>
                      {m.hora} ›
                    </Text>
                    <Text
                      className="text-[9px] font-extrabold text-[#193553] leading-3 mt-0.5"
                      numberOfLines={2}
                    >
                      {m.cliente}
                    </Text>
                    <Text className="text-[8px] text-[#525F6E] mt-0.5" numberOfLines={1}>
                      {m.servico}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );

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
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: 95,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Linha de Navegação: < Calendário à esquerda e Botão "+ Adicionar" à direita */}
          <View className="flex-row items-center justify-between mb-4">
            <Pressable
              onPress={handleBack}
              className="flex-row items-center active:opacity-70 -ml-1"
            >
              <Ionicons name="chevron-back" size={24} color="#193553" />
              <Text className="text-[22px] font-extrabold text-[#193553] ml-0.5 tracking-tight">
                Calendário
              </Text>
            </Pressable>

            {/* Botão + Adicionar */}
            <Pressable
              onPress={() => router.push('/adicionar-marcacao' as any)}
              className="h-[36px] px-4 rounded-full bg-[#FF803E] flex-row items-center justify-center active:opacity-85 shadow-sm"
            >
              <Ionicons name="add" size={18} color="#FFFFFF" style={{ marginRight: 2 }} />
              <Text className="text-[13px] font-bold text-white">
                Adicionar
              </Text>
            </Pressable>
          </View>

          {/* Navegador de Mês: < Outubro 2026 > */}
          <View className="flex-row items-center justify-center my-2">
            <Pressable className="p-2 active:opacity-70">
              <Ionicons name="chevron-back" size={18} color="#193553" />
            </Pressable>
            <Text className="text-[18px] font-extrabold text-[#193553] mx-4">
              Outubro 2026
            </Text>
            <Pressable className="p-2 active:opacity-70">
              <Ionicons name="chevron-forward" size={18} color="#193553" />
            </Pressable>
          </View>

          {/* Cabeçalho dos Dias da Semana: SEG TER QUA QUI SEX SÁB DOM */}
          <View className="flex-row w-full justify-between px-1 mb-2 mt-1">
            {DIAS_SEMANA.map((d) => (
              <View key={d} className="flex-1 items-center justify-center">
                <Text className="text-[10px] font-extrabold text-[#525F6E] tracking-wider">
                  {d}
                </Text>
              </View>
            ))}
          </View>

          {/* Grelha de Calendário: Semana 1 e Semana 2 */}
          <View className="w-full">
            {renderSemanaRow(semana1)}
            {renderSemanaRow(semana2)}
          </View>

          {/* Resumo inferior: 19 out — 1 nov · 5 marcações */}
          <Text className="text-[13px] font-extrabold text-[#193553] mt-3 ml-1">
            19 out — 1 nov · 5 marcações
          </Text>
        </ScrollView>

        {/* =====================================================================
            BARRA DE NAVEGAÇÃO INFERIOR DO PROFISSIONAL (4 TABS)
            ===================================================================== */}
        <View className="absolute bottom-4 left-0 right-0 items-center z-10 px-4">
          <View
            className="w-full max-w-[320px] h-[54px] rounded-full flex-row items-center justify-around px-3 shadow-lg shadow-black/20"
            style={{ backgroundColor: '#FFA36B' }}
          >
            {/* Tab 1: Home Profissional */}
            <Pressable
              onPress={() => router.push('/home-profissional' as any)}
              className="items-center justify-center p-2 active:opacity-75"
            >
              <Ionicons name="home-outline" size={22} color="#193553" />
            </Pressable>

            {/* Tab 2: Agenda / Calendário (ATIVO COM DESTAQUE LARANJA) */}
            <Pressable
              onPress={() => {
                // Já estamos na página de calendário
              }}
              className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
            >
              <Ionicons name="calendar-outline" size={22} color="#193553" />
            </Pressable>

            {/* Tab 3: Mensagens */}
            <Pressable
              onPress={() => router.push('/mensagens-profissional' as any)}
              className="items-center justify-center p-2 active:opacity-75 relative"
            >
              <Ionicons name="chatbubble-outline" size={22} color="#193553" />
              <View className="absolute -top-0.5 right-0.5 h-[17px] w-[17px] items-center justify-center rounded-full bg-[#FF3B30] border border-[#FFA36B]">
                <Text className="text-[10px] font-bold text-white">1</Text>
              </View>
            </Pressable>

            {/* Tab 4: Perfil */}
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
