import { useEffect, useState } from 'react';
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

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function PaginaPerfilProfissional() {
  const { isLoading: authLoading, isAuthenticated, user, logout } = useRequireAuth();

  const [telemovel, setTelemovel] = useState('+351 912 345 678');
  const [dataNascimento, setDataNascimento] = useState('01-02-2000');
  const [nacionalidade, setNacionalidade] = useState('Portugal');
  const [localizacao, setLocalizacao] = useState('Lisboa');
  const [mediaAvaliacao, setMediaAvaliacao] = useState('4,9');
  const [totalAvaliacoes, setTotalAvaliacoes] = useState(38);

  useEffect(() => {
    async function carregarDados() {
      try {
        if (user?.id) {
          const profRes = await fetch(`${API_BASE_URL}/api/profissionais/${user.id}`);
          if (profRes.ok) {
            const data = await profRes.json();
            if (data.telemovel) setTelemovel(data.telemovel);
            if (data.dataNascimento) setDataNascimento(data.dataNascimento);
            if (data.nacionalidade) setNacionalidade(data.nacionalidade);
            if (data.localizacao) setLocalizacao(data.localizacao);
          }
        }
        const avRes = await fetch(`${API_BASE_URL}/api/avaliacoes?depth=0&limit=50`);
        if (avRes.ok) {
          const avData = await avRes.json();
          if (avData?.docs && avData.docs.length > 0) {
            setTotalAvaliacoes(avData.totalDocs || avData.docs.length);
            const soma = avData.docs.reduce(
              (acc: number, d: any) => acc + (Number(d.classificacao) || 5),
              0
            );
            setMediaAvaliacao((soma / avData.docs.length).toFixed(1).replace('.', ','));
          }
        }
      } catch {
        // Fallback para os valores mock
      }
    }
    carregarDados();
  }, [user]);

  if (authLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  const nomeExibicao = user?.nome || 'João Ferreira';
  const emailExibicao = user?.email || 'joao.ferreira@email.pt';

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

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
          {/* Identificação do Especialista */}
          <View className="flex-row items-center mb-5">
            <View className="h-16 w-16 rounded-full bg-[#EBF0F5] items-center justify-center mr-3.5 border border-[#DCE7F0]">
              <Ionicons name="person-outline" size={32} color="#193553" />
            </View>
            <View className="flex-1">
              <Text className="text-[20px] font-extrabold text-[#193553]">
                {nomeExibicao}
              </Text>
              <Text className="text-[13px] text-[#525F6E] mt-0.5">
                {emailExibicao}
              </Text>
            </View>
          </View>

          {/* =====================================================================
              CARD 1: INFORMAÇÕES PESSOAIS
              ===================================================================== */}
          <View className="w-full rounded-2xl bg-[#EDF3F8] p-4 mb-3.5 border border-[#DCE7F0] shadow-2xs">
            <Text className="text-[15px] font-extrabold text-[#193553] mb-3">
              Informações pessoais
            </Text>

            <View className="space-y-2 mb-4">
              <View className="flex-row items-center mb-2">
                <Ionicons name="call-outline" size={17} color="#193553" />
                <Text className="ml-2.5 text-[13px] text-[#193553] font-medium">
                  {telemovel}
                </Text>
              </View>

              <View className="flex-row items-center mb-2">
                <Ionicons name="calendar-outline" size={17} color="#193553" />
                <Text className="ml-2.5 text-[13px] text-[#193553] font-medium">
                  {dataNascimento}
                </Text>
              </View>

              <View className="flex-row items-center mb-2">
                <Ionicons name="globe-outline" size={17} color="#193553" />
                <Text className="ml-2.5 text-[13px] text-[#193553] font-medium">
                  {nacionalidade}
                </Text>
              </View>

              <View className="flex-row items-center">
                <Ionicons name="location-outline" size={17} color="#193553" />
                <Text className="ml-2.5 text-[13px] text-[#193553] font-medium">
                  {localizacao}
                </Text>
              </View>
            </View>

            {/* Botão Alterar Dados */}
            <Pressable
              onPress={() => router.push('/informacoes-pessoais-profissional' as any)}
              className="w-full h-[44px] rounded-xl bg-[#2B4E73] flex-row items-center justify-center active:opacity-85 shadow-xs"
            >
              <Text className="text-[14px] font-bold text-white mr-1">
                Alterar Dados
              </Text>
              <Ionicons name="chevron-forward" size={15} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* =====================================================================
              CARD 2: INFORMAÇÃO DO NEGÓCIO
              ===================================================================== */}
          <Pressable
            onPress={() => router.push('/editar-negocio' as any)}
            className="w-full rounded-2xl bg-white border border-[#E2E8F0] p-4 mb-3.5 flex-row items-center justify-between active:opacity-75 shadow-2xs"
          >
            <View>
              <Text className="text-[15px] font-bold text-[#193553]">
                Informação do Negócio
              </Text>
              <Text className="text-[12px] text-[#525F6E] mt-0.5">
                Editar dados do negócio
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#193553" />
          </Pressable>

          {/* =====================================================================
              CARD 3: PORTEFÓLIO
              ===================================================================== */}
          <Pressable
            onPress={() => router.push('/meu-portefolio' as any)}
            className="w-full rounded-2xl bg-white border border-[#E2E8F0] p-4 mb-3.5 flex-row items-center justify-between active:opacity-75 shadow-2xs"
          >
            <View>
              <Text className="text-[15px] font-bold text-[#193553]">
                Portefólio
              </Text>
              <Text className="text-[12px] text-[#525F6E] mt-0.5">
                Adicionar e gerir os seus projetos
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#193553" />
          </Pressable>

          {/* =====================================================================
              CARD 4: DADOS DE ACESSO
              ===================================================================== */}
          <Pressable
            onPress={() => router.push('/dados-acesso' as any)}
            className="w-full rounded-2xl bg-white border border-[#E2E8F0] p-4 mb-3.5 flex-row items-center justify-between active:opacity-75 shadow-2xs"
          >
            <View className="flex-row items-center flex-1 mr-2">
              <View className="mr-3">
                <Ionicons name="lock-closed-outline" size={22} color="#193553" />
              </View>
              <View>
                <Text className="text-[15px] font-bold text-[#193553]">
                  Dados de acesso
                </Text>
                <Text className="text-[12px] text-[#525F6E] mt-0.5">
                  Alterar email e palavra-passe
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#193553" />
          </Pressable>

          {/* =====================================================================
              CARD 5: AVALIAÇÕES RECEBIDAS
              ===================================================================== */}
          <View className="w-full rounded-2xl bg-[#EDF3F8] p-4 mb-4 border border-[#DCE7F0] flex-row items-center justify-between shadow-2xs">
            <View>
              <Text className="text-[15px] font-bold text-[#193553]">
                Avaliações recebidas
              </Text>
              <Text className="text-[12px] text-[#525F6E] mt-0.5">
                {mediaAvaliacao} · {totalAvaliacoes} avaliações
              </Text>
            </View>

            <Pressable
              onPress={() => router.push('/avaliacoes-recebidas' as any)}
              className="rounded-full bg-white border border-[#CBD5E1] px-3.5 py-1.5 flex-row items-center active:opacity-75"
            >
              <Text className="text-[12px] font-bold text-[#193553] mr-0.5">
                Ver todas
              </Text>
              <Ionicons name="chevron-forward" size={14} color="#193553" />
            </Pressable>
          </View>

          {/* =====================================================================
              BOTÃO: TERMINAR SESSÃO
              ===================================================================== */}
          <Pressable
            onPress={handleLogout}
            className="w-full rounded-xl bg-[#F9EBE7] border border-[#A85A4E] py-3.5 flex-row items-center justify-center active:opacity-75 mt-1"
          >
            <Ionicons name="log-out-outline" size={18} color="#8B2519" style={{ marginRight: 8 }} />
            <Text className="text-[14px] font-bold text-[#8B2519]">
              Terminar Sessão
            </Text>
          </Pressable>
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

            {/* Tab 2: Agenda */}
            <Pressable
              onPress={() => router.push('/calendario-profissional' as any)}
              className="items-center justify-center p-2 active:opacity-75"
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

            {/* Tab 4: Perfil (ATIVO COM DESTAQUE LARANJA) */}
            <Pressable
              onPress={() => {
                // Já estamos na página de perfil do profissional
              }}
              className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
            >
              <Ionicons name="person-outline" size={22} color="#193553" />
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
