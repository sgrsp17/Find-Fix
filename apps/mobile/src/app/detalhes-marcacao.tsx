import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

export default function PaginaDetalhesMarcacao() {
  const { isLoading: authLoading, isAuthenticated } = useRequireAuth();
  const params = useLocalSearchParams<{
    id?: string;
    cliente?: string;
    servico?: string;
    dia?: string;
    hora?: string;
    contacto?: string;
    localidade?: string;
    morada?: string;
    notas?: string;
  }>();

  // Valores passados pela rota ou padrões fiéis ao mockup
  const nomeCliente = params.cliente || 'Maria Silva';
  const nomeServico = params.servico || 'Fuga na torneira da cozinha';
  const diaMarcacao = params.dia || '22';
  const horaMarcacao = params.hora || '14h';
  const contacto = params.contacto || '+351 123 456 789';
  const localidade = params.localidade || 'Lisboa';
  const morada = params.morada || 'Rua das Flores, 12';
  const notas = params.notas || 'Não indicado';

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
      router.replace('/calendario-profissional' as any);
    }
  };

  const handleCancelar = () => {
    Alert.alert(
      'Cancelar marcação',
      'Tens a certeza que pretendes cancelar esta marcação?',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, cancelar',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Sucesso', 'Marcação cancelada com sucesso.');
            handleBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* Header Superior Pêssego com Logótipo Central */}
      <View className="bg-[#FFC09F] items-center justify-center py-3.5 shadow-xs z-10">
        <Pressable onPress={() => router.push('/home-profissional' as any)} className="active:opacity-80">
          <Image
            source={require('../../assets/images/logo-findfix.png')}
            style={{ width: 140, height: 46 }}
            resizeMode="contain"
          />
        </Pressable>
      </View>

      {/* Corpo Principal Creme */}
      <View className="flex-1 bg-[#FFFCF5]">
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 40,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Link Voltar: < Calendário */}
          <Pressable
            onPress={handleBack}
            className="flex-row items-center mb-2 active:opacity-75 -ml-1"
          >
            <Ionicons name="chevron-back" size={18} color="#193553" />
            <Text className="text-[14px] font-semibold text-[#193553] ml-0.5">
              Calendário
            </Text>
          </Pressable>

          {/* Título Principal */}
          <Text className="text-[24px] font-extrabold text-[#193553] tracking-tight mb-4">
            Detalhes da marcação
          </Text>

          {/* ===================================================================
              CARD 1: DATA E SERVIÇO
              =================================================================== */}
          <View className="w-full rounded-2xl bg-[#F4F7FA] p-4 mb-4 border border-[#CBD5E1] shadow-2xs">
            {/* Topo do card: Bloco de Data e Horário */}
            <View className="flex-row items-center mb-3">
              <View className="h-14 w-14 rounded-xl bg-[#FDE8DC] items-center justify-center mr-3.5 border border-[#F5CBA7]">
                <Text className="text-[20px] font-extrabold text-[#193553] leading-6">
                  {diaMarcacao}
                </Text>
                <Text className="text-[10px] font-bold text-[#525F6E]">OUT</Text>
              </View>

              <View className="flex-1">
                <Text className="text-[15px] font-extrabold text-[#193553]">
                  {diaMarcacao} de outubro de 2026
                </Text>
                <View className="flex-row items-center mt-0.5">
                  <Ionicons name="time-outline" size={14} color="#525F6E" />
                  <Text className="text-[13px] text-[#525F6E] ml-1">
                    Quinta-feira · {horaMarcacao}
                  </Text>
                </View>
              </View>
            </View>

            <View className="h-[1px] bg-[#E2E8F0] my-2" />

            {/* Base do card: Serviço */}
            <View className="mt-1">
              <Text className="text-[12px] text-[#525F6E]">Serviço</Text>
              <Text className="text-[16px] font-extrabold text-[#193553] mt-0.5">
                {nomeServico}
              </Text>
            </View>
          </View>

          {/* ===================================================================
              CARD 2: CLIENTE E CONTACTO
              =================================================================== */}
          <View className="w-full rounded-2xl bg-[#F4F7FA] p-4 mb-4 border border-[#CBD5E1] shadow-2xs">
            <View className="flex-row items-center mb-3">
              <View className="h-11 w-11 rounded-full bg-[#FDE8DC] items-center justify-center mr-3.5 border border-[#F5CBA7]">
                <Text className="text-[14px] font-bold text-[#193553]">
                  {nomeCliente
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .substring(0, 2)
                    .toUpperCase()}
                </Text>
              </View>

              <View className="flex-1">
                <Text className="text-[12px] text-[#525F6E]">Cliente</Text>
                <Text className="text-[16px] font-extrabold text-[#193553] mt-0.5">
                  {nomeCliente}
                </Text>
              </View>
            </View>

            <View className="h-[1px] bg-[#E2E8F0] my-2" />

            <View className="mt-1">
              <Text className="text-[12px] text-[#525F6E]">Contacto</Text>
              <Text className="text-[14px] font-extrabold text-[#193553] mt-0.5">
                {contacto}
              </Text>
            </View>
          </View>

          {/* ===================================================================
              CARD 3: LOCALIZAÇÃO
              =================================================================== */}
          <View className="w-full rounded-2xl bg-[#F4F7FA] p-4 mb-4 border border-[#CBD5E1] shadow-2xs">
            <View className="flex-row items-center mb-3">
              <Ionicons name="location-outline" size={20} color="#193553" />
              <Text className="text-[16px] font-extrabold text-[#193553] ml-1.5">
                Localização
              </Text>
            </View>

            <View className="flex-row items-start justify-between">
              <View className="w-[45%]">
                <Text className="text-[12px] text-[#525F6E]">Localidade</Text>
                <Text className="text-[14px] font-extrabold text-[#193553] mt-0.5">
                  {localidade}
                </Text>
              </View>

              <View className="w-[52%]">
                <Text className="text-[12px] text-[#525F6E]">Morada</Text>
                <Text className="text-[14px] font-extrabold text-[#193553] mt-0.5">
                  {morada}
                </Text>
              </View>
            </View>
          </View>

          {/* ===================================================================
              SECÇÃO: NOTAS
              =================================================================== */}
          <View className="mb-6 px-1">
            <Text className="text-[14px] font-extrabold text-[#193553]">
              Notas
            </Text>
            <Text className="text-[13px] text-[#525F6E] mt-0.5">
              {notas}
            </Text>
          </View>

          {/* ===================================================================
              BOTÕES DE AÇÃO: REAGENDAR, EDITAR E CANCELAR
              =================================================================== */}
          <View className="w-full mb-3 flex-row items-center justify-between">
            {/* Botão Reagendar */}
            <Pressable
              onPress={() => {
                Alert.alert('Reagendar', 'Abertura do seletor de nova data/hora.');
              }}
              className="w-[48%] h-[48px] rounded-xl bg-[#FF803E] flex-row items-center justify-center active:opacity-85 shadow-sm"
            >
              <Ionicons
                name="calendar-outline"
                size={17}
                color="#FFFFFF"
                style={{ marginRight: 6 }}
              />
              <Text className="text-[13px] font-bold text-white">
                Reagendar marcação
              </Text>
            </Pressable>

            {/* Botão Editar */}
            <Pressable
              onPress={() => {
                Alert.alert('Editar', 'Modo de edição da marcação.');
              }}
              className="w-[48%] h-[48px] rounded-xl bg-white border border-[#193553] flex-row items-center justify-center active:opacity-75 shadow-2xs"
            >
              <Ionicons
                name="pencil-outline"
                size={16}
                color="#193553"
                style={{ marginRight: 6 }}
              />
              <Text className="text-[13px] font-bold text-[#193553]">
                Editar marcação
              </Text>
            </Pressable>
          </View>

          {/* Botão Cancelar Marcação */}
          <Pressable
            onPress={handleCancelar}
            className="w-full h-[48px] rounded-xl bg-[#F9EBE7] border border-[#D96628] items-center justify-center active:opacity-75 mt-1"
          >
            <Text className="text-[14px] font-bold text-[#8B2519]">
              Cancelar marcação
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
