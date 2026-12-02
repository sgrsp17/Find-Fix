import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';
import { API_BASE_URL, cabecalhosApi, mensagemErroApi, sessaoDemo } from '../lib/api';

export default function PaginaPedirMarcacao() {
  const { isLoading: authLoading, isAuthenticated, token } = useRequireAuth();
  const params = useLocalSearchParams<{
    id?: string;
    nome?: string;
    especialidade?: string;
    localizacao?: string;
    classificacao?: string;
    totalAvaliacoes?: string;
    /** Vem do assistente de diagnóstico: pré-preenche "O que precisas de fazer?". */
    descricao?: string;
  }>();

  const nome = params.nome || 'João Ferreira';
  const especialidade = params.especialidade || 'Eletricista · Instalações elétricas';
  const localizacao = params.localizacao || 'Lisboa';
  const classificacao = params.classificacao || '4,9';
  const totalAvaliacoes = params.totalAvaliacoes || '38';

  // O serviço pedido é o do especialista escolhido (ex: "Eletricista · Instalações elétricas").
  const servicoSelecionado = especialidade.split('·').pop()?.trim() || especialidade;
  const [diaSelecionado, setDiaSelecionado] = useState('Qua 28');
  const [horaSelecionada, setHoraSelecionada] = useState('09:00');
  const [descricao, setDescricao] = useState(params.descricao ?? '');
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const dias = [
    { label: 'Qua', dia: '28' },
    { label: 'Qui', dia: '29' },
    { label: 'Sex', dia: '30' },
    { label: 'Sáb', dia: '31' },
  ];

  const horarios = ['09:00', '11:00', '14:30'];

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

  const handleEnviarPedido = async () => {
    setErro(null);
    // Modo de demonstração, ou especialista de exemplo (sem registo na API): simula o pedido.
    if (sessaoDemo(token) || !params.id) {
      setSucesso(true);
      setTimeout(() => {
        router.replace('/marcacoes' as any);
      }, 1500);
      return;
    }
    setEnviando(true);
    try {
      // O cliente e o estado (pendente) são definidos pelo servidor.
      const payloadBody = {
        servico: servicoSelecionado,
        profissional: params.id,
        data: '2026-10-28',
        hora: horaSelecionada,
        localidade: localizacao,
        morada: 'A combinar com o cliente',
        descricao: descricao || 'Trabalho a combinar',
      };

      const res = await fetch(`${API_BASE_URL}/api/marcacoes`, {
        method: 'POST',
        headers: cabecalhosApi(token),
        body: JSON.stringify(payloadBody),
      });

      if (!res.ok) {
        setErro(mensagemErroApi(res.status, 'Não foi possível enviar o pedido. Tenta novamente.'));
        return;
      }
      setSucesso(true);
      setTimeout(() => {
        router.replace('/marcacoes' as any);
      }, 1500);
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifica a ligação à internet.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* Header Superior Pêssego com Logótipo Central */}
      <View className="bg-[#FFC09F] items-center justify-center py-3 shadow-xs z-10">
        <Pressable onPress={() => router.push('/home')} className="active:opacity-80">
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
          {/* Link Voltar: < Pedir marcação */}
          <Pressable
            onPress={handleBack}
            className="flex-row items-center mb-4 active:opacity-75 -ml-1"
          >
            <Ionicons name="chevron-back" size={20} color="#193553" />
            <Text className="text-[20px] font-extrabold text-[#193553] ml-1 tracking-tight">
              Pedir marcação
            </Text>
          </Pressable>

          {/* Card Resumo do Especialista */}
          <View className="w-full rounded-2xl bg-[#F4F6F8] p-3.5 mb-5 flex-row items-center border border-[#E9EFF5]">
            <View className="h-12 w-12 rounded-full overflow-hidden bg-[#DCE7F0] mr-3 shadow-xs border border-white">
              <Image
                source={require('../../assets/images/avatar-joao.png')}
                style={{ width: 48, height: 48 }}
                resizeMode="cover"
              />
            </View>

            <View className="flex-1">
              <Text className="text-[15px] font-extrabold text-[#193553]">{nome}</Text>
              <Text className="text-[12px] text-[#525F6E] mt-0.5" numberOfLines={1}>
                {especialidade}
              </Text>
              <View className="flex-row items-center mt-0.5">
                <Text className="text-[12px] text-[#525F6E]">
                  {localizacao} · <Text className="text-[#FF803E]">★</Text>{' '}
                  <Text className="font-bold text-[#193553]">
                    {classificacao} ({totalAvaliacoes} avaliações)
                  </Text>
                </Text>
              </View>
            </View>
          </View>

          {/* 1. Secção: Serviço */}
          <View className="mb-5">
            <Text className="text-[14px] font-bold text-[#193553] mb-2">Serviço</Text>
            <View className="h-[48px] rounded-xl bg-[#F4F6F8] px-3.5 flex-row items-center justify-between border border-[#E9EFF5]">
              <View className="flex-row items-center">
                <Ionicons name="flash-outline" size={17} color="#193553" />
                <Text className="ml-2 text-[14px] font-semibold text-[#193553]">
                  {servicoSelecionado}
                </Text>
              </View>
              <Ionicons name="chevron-down" size={18} color="#525F6E" />
            </View>
          </View>

          {/* 2. Secção: Datas Disponíveis */}
          <View className="mb-5">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[14px] font-bold text-[#193553]">Datas Disponíveis</Text>
              <View className="flex-row items-center">
                <Ionicons name="chevron-back" size={14} color="#525F6E" />
                <Text className="text-[12px] font-semibold text-[#525F6E] mx-1">Outubro 2026</Text>
                <Ionicons name="chevron-forward" size={14} color="#525F6E" />
              </View>
            </View>

            <View className="flex-row items-center justify-between">
              {dias.map((d) => {
                const itemKey = `${d.label} ${d.dia}`;
                const isSelected = diaSelecionado === itemKey;
                return (
                  <Pressable
                    key={itemKey}
                    onPress={() => setDiaSelecionado(itemKey)}
                    className={`w-[23%] py-3 rounded-xl items-center justify-center active:opacity-85 ${
                      isSelected ? 'bg-[#FF803E] shadow-sm' : 'bg-[#F4F6F8] border border-[#E9EFF5]'
                    }`}
                  >
                    <Text
                      className={`text-[11px] font-semibold ${
                        isSelected ? 'text-white' : 'text-[#525F6E]'
                      }`}
                    >
                      {d.label}
                    </Text>
                    <Text
                      className={`text-[17px] font-extrabold mt-0.5 ${
                        isSelected ? 'text-white' : 'text-[#193553]'
                      }`}
                    >
                      {d.dia}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 3. Secção: Horários Disponíveis */}
          <View className="mb-5">
            <Text className="text-[14px] font-bold text-[#193553] mb-2.5">
              Horários Disponíveis
            </Text>
            <View className="flex-row items-center">
              {horarios.map((h) => {
                const isSelected = horaSelecionada === h;
                return (
                  <Pressable
                    key={h}
                    onPress={() => setHoraSelecionada(h)}
                    className={`px-6 py-2.5 rounded-xl mr-2.5 items-center justify-center active:opacity-85 ${
                      isSelected ? 'bg-[#FF803E] shadow-sm' : 'bg-[#F4F6F8] border border-[#E9EFF5]'
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-bold ${
                        isSelected ? 'text-white' : 'text-[#193553]'
                      }`}
                    >
                      {h}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 4. Secção: O que precisas de fazer? */}
          <View className="mb-4">
            <Text className="text-[14px] font-bold text-[#193553] mb-2">
              O que precisas de fazer?
            </Text>
            <View className="rounded-xl bg-[#F4F6F8] p-3 border border-[#E9EFF5] min-h-[90px]">
              <TextInput
                value={descricao}
                onChangeText={setDescricao}
                placeholder=""
                placeholderTextColor="#A0AEC0"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                className="text-[14px] text-[#193553] flex-1"
              />
            </View>
          </View>

          {/* 5. Ação: Adicionar fotografias (opcional) */}
          <Pressable
            onPress={() => {
              Alert.alert('Fotografias', 'Funcionalidade de upload de fotografias.');
            }}
            className="flex-row items-center mb-4 active:opacity-75"
          >
            <Ionicons name="camera-outline" size={18} color="#2B4E73" />
            <Text className="ml-2 text-[13px] font-semibold text-[#2B4E73] underline">
              Adicionar fotografias
            </Text>
            <Text className="ml-1 text-[12px] text-[#525F6E]">(opcional)</Text>
          </Pressable>

          {/* 6. Nota Informativa */}
          <View className="flex-row items-start mb-6">
            <Ionicons
              name="information-circle-outline"
              size={18}
              color="#525F6E"
              style={{ marginTop: 1, marginRight: 6 }}
            />
            <Text className="flex-1 text-[12px] text-[#525F6E] leading-relaxed">
              O {nome.split(' ')[0]} confirma a disponibilidade e o orçamento. A marcação só fica
              confirmada depois.
            </Text>
          </View>

          {erro && (
            <View className="mb-4 rounded-md bg-red-50 p-2 border border-red-200">
              <Text className="text-center text-[12px] font-medium text-red-600">{erro}</Text>
            </View>
          )}

          {/* Feedback de Sucesso */}
          {sucesso && (
            <View className="mb-4 rounded-xl bg-[#DEF7EC] border border-[#BCF0DA] p-3 flex-row items-center">
              <Ionicons name="checkmark-circle" size={18} color="#0E9F6E" />
              <Text className="ml-2 text-[13px] text-[#0E9F6E] flex-1">
                Pedido de marcação enviado com sucesso! A redirecionar...
              </Text>
            </View>
          )}

          {/* 7. Botão de Submissão */}
          <Pressable
            onPress={handleEnviarPedido}
            disabled={enviando || sucesso}
            className={`w-full h-[50px] rounded-xl bg-[#FF803E] flex-row items-center justify-center active:opacity-85 shadow-sm ${
              enviando ? 'opacity-70' : ''
            }`}
          >
            {enviando ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color="#FFFFFF"
                  style={{ marginRight: 8 }}
                />
                <Text className="text-[15px] font-bold text-white">Enviar pedido de marcação</Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
