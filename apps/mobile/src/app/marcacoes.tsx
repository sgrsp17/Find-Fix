import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

type EstadoMarcacao = 'aguardar' | 'confirmada' | 'em_curso' | 'concluida' | 'cancelada';

interface MarcacaoDoc {
  id: string;
  servico: string;
  estado: EstadoMarcacao | string;
  profissional?: {
    nome?: string;
    especialidade?: string;
    areaTrabalho?: string;
  };
  data: string;
  hora: string;
}

// 3 marcações fiéis ao mockup para pré-visualização quando a BD ainda não tem dados
const EXEMPLOS_MOCKUP = [
  {
    id: 'mock-1',
    nome: 'Rui Alves',
    servico: 'Pintor · Pintura da sala',
    categoria: 'Construção',
    dataHora: '28 out. · 09:00',
    estado: 'aguardar' as EstadoMarcacao,
    estadoLabel: 'A aguardar',
    iconName: 'format-paint' as const,
    stepIndex: 0,
  },
  {
    id: 'mock-2',
    nome: 'João Ferreira',
    servico: 'Canalizador · Fuga na cozinha',
    categoria: 'Construção',
    dataHora: '27 out. · 10:00',
    estado: 'confirmada' as EstadoMarcacao,
    estadoLabel: 'Confirmada',
    iconName: 'faucet' as const,
    stepIndex: 1,
  },
  {
    id: 'mock-3',
    nome: 'Ana Martins',
    servico: 'Design de interiores · Sala',
    categoria: 'Interiores',
    dataHora: '26 out. · 14:30',
    estado: 'em_curso' as EstadoMarcacao,
    estadoLabel: 'Em curso',
    iconName: 'sofa-outline' as const,
    stepIndex: 2,
  },
];

const STEPS = ['A aguardar', 'Confirmada', 'Em curso', 'Concluída'];

export default function PaginaMarcacoes() {
  const { isLoading: authLoading, isAuthenticated, user, token } = useRequireAuth();
  const [tabAtiva, setTabAtiva] = useState<'ativas' | 'passadas'>('ativas');
  const [marcacoes, setMarcacoes] = useState<MarcacaoDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMockPreview, setShowMockPreview] = useState(false);

  // Se o utilizador com sessão iniciada for Profissional, redireciona para o Calendário do Profissional
  useEffect(() => {
    if (user?.tipo === 'profissional') {
      router.replace('/calendario-profissional' as any);
    }
  }, [user]);

  useEffect(() => {
    let isMounted = true;

    async function carregarMarcacoes() {
      setLoading(true);
      try {
        const headers: Record<string, string> = {};
        if (token) {
          headers['Authorization'] = `JWT ${token}`;
        }
        const res = await fetch(`${API_BASE_URL}/api/marcacoes`, { headers });
        const data = await res.json().catch(() => null);

        if (isMounted && data && Array.isArray(data.docs)) {
          setMarcacoes(data.docs);
        }
      } catch (err) {
        console.error('Erro ao procurar marcações:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (!authLoading && isAuthenticated) {
      carregarMarcacoes();
    }

    return () => {
      isMounted = false;
    };
  }, [token, authLoading, isAuthenticated]);

  const hasDbItems = marcacoes.length > 0;

  // Filtra as marcações reais conforme a aba (Ativas vs Passadas)
  const marcacoesFiltradas = marcacoes.filter((m) => {
    const est = (m.estado || '').toLowerCase();
    if (tabAtiva === 'passadas') {
      return est === 'concluida' || est === 'cancelada';
    }
    return est !== 'concluida' && est !== 'cancelada';
  });

  // Retorna o índice de progresso da marcação (0 a 3)
  const getStepIndex = (estado: string): number => {
    const est = estado.toLowerCase();
    if (est.includes('aguard') || est.includes('pendente')) return 0;
    if (est.includes('confirm')) return 1;
    if (est.includes('curso') || est.includes('andamento')) return 2;
    if (est.includes('concl')) return 3;
    return 0;
  };

  // Renderiza a barra de passos (Stepper) de cada marcação
  const renderStepper = (currentStep: number) => {
    return (
      <View className="mt-3 w-full">
        {/* Linha com círculos e barras conectoras */}
        <View className="flex-row items-center justify-between px-1">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStep;
            const isCurrent = idx === currentStep;
            const isUpcoming = idx > currentStep;

            return (
              <View key={step} className="flex-1 flex-row items-center">
                {/* O ponto do passo */}
                <View
                  className={`h-2.5 w-2.5 rounded-full ${
                    isCurrent
                      ? 'bg-[#FF803E]'
                      : isCompleted
                        ? 'bg-[#193553]'
                        : 'bg-[#C6D5E3]'
                  }`}
                />
                {/* Linha que liga ao próximo passo (se não for o último) */}
                {idx < STEPS.length - 1 && (
                  <View
                    className={`flex-1 h-[2px] mx-1 ${
                      idx < currentStep ? 'bg-[#193553]' : 'bg-[#DCE7F0]'
                    }`}
                  />
                )}
              </View>
            );
          })}
        </View>

        {/* Textos descritivos de cada passo */}
        <View className="flex-row justify-between mt-1.5">
          {STEPS.map((step, idx) => {
            const isCurrent = idx === currentStep;
            const isCompleted = idx < currentStep;

            return (
              <Text
                key={step}
                className={`text-[9px] ${
                  isCurrent
                    ? 'font-bold text-[#FF803E]'
                    : isCompleted
                      ? 'font-medium text-[#193553]'
                      : 'text-[#A0B0C0]'
                }`}
              >
                {step}
              </Text>
            );
          })}
        </View>
      </View>
    );
  };

  // Retorna o estilo da badge de estado
  const getBadgeStyle = (estado: string) => {
    const est = estado.toLowerCase();
    if (est.includes('aguard') || est.includes('pendente')) {
      return {
        bg: 'bg-[#E5EEF7]',
        text: 'text-[#2A4D73]',
        label: 'A aguardar',
      };
    }
    if (est.includes('confirm')) {
      return {
        bg: 'bg-[#FBE9DE]',
        text: 'text-[#C06020]',
        label: 'Confirmada',
      };
    }
    if (est.includes('curso')) {
      return {
        bg: 'bg-[#FF803E]',
        text: 'text-white',
        label: 'Em curso',
      };
    }
    return {
      bg: 'bg-[#E8F5E9]',
      text: 'text-[#2E7D32]',
      label: 'Concluída',
    };
  };

  if (authLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* =========================================================================
          TOPO: HEADER COM FUNDO PÊSSEGO E CANTOS ARREDONDADOS NA BASE
          ========================================================================= */}
      <View className="bg-[#FFC09F] rounded-b-[28px] px-5 pt-1 pb-4 shadow-sm z-10">
        {/* Barra Superior: Apoio + Logótipo Find&Fix + Mensagens */}
        <View className="w-full flex-row items-center justify-between mt-1 mb-3">
          {/* Apoio ao Cliente */}
          <Pressable
            onPress={() => {
              // Apoio ao cliente
            }}
            className="h-11 w-11 items-center justify-center rounded-full bg-[#FF8E4D] active:opacity-75 shadow-sm"
          >
            <Ionicons name="headset-outline" size={24} color="#193553" />
          </Pressable>

          {/* Logótipo Find&Fix Central */}
          <Pressable onPress={() => router.push('/home')} className="active:opacity-80">
            <Image
              source={require('../../assets/images/logo-findfix.png')}
              style={{ width: 140, height: 48 }}
              resizeMode="contain"
            />
          </Pressable>

          {/* Mensagens */}
          <Pressable
            onPress={() => router.push('/mensagens' as any)}
            className="h-11 w-11 items-center justify-center rounded-full bg-[#FF8E4D] active:opacity-75 shadow-sm relative"
          >
            <Ionicons name="chatbubble-outline" size={22} color="#193553" />
            <View className="absolute -top-1 -right-1 h-[20px] w-[20px] items-center justify-center rounded-full bg-[#FF3B30] border-2 border-[#FFC09F]">
              <Text className="text-[11px] font-bold text-black">2</Text>
            </View>
          </Pressable>
        </View>

        {/* Barra de Pesquisa */}
        <View className="mt-1 h-[46px] flex-row items-center rounded-full bg-[#FFFCF5] px-4 border border-[#F5CBA7] shadow-sm">
          <Ionicons name="search" size={19} color="#193553" />
          <View className="w-[1.5px] h-4 bg-[#2A75D3] ml-2.5 mr-1" />
          <TextInput
            placeholder="Search"
            placeholderTextColor="#8A99A8"
            className="flex-1 text-[15px] text-[#193553]"
          />
          <Pressable className="active:opacity-70 p-1">
            <Ionicons name="mic-outline" size={20} color="#193553" />
          </Pressable>
        </View>
      </View>

      {/* =========================================================================
          CORPO PRINCIPAL (Fundo Creme #FFFCF5)
          ========================================================================= */}
      <View className="flex-1 bg-[#FFFCF5]">
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 95,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Título: Marcações */}
          <Text className="text-center text-[26px] font-extrabold text-[#193553] tracking-tight mb-4">
            Marcações
          </Text>

          {/* Seletor de Abas: Ativas / Passadas */}
          <View className="w-full flex-row items-center justify-between mb-5">
            <View className="flex-row items-center">
              <Pressable
                onPress={() => setTabAtiva('ativas')}
                className={`px-6 py-2 rounded-full mr-2.5 active:opacity-85 ${
                  tabAtiva === 'ativas' ? 'bg-[#193553]' : 'bg-transparent border border-[#DCE3EA]'
                }`}
              >
                <Text
                  className={`text-[13px] ${
                    tabAtiva === 'ativas' ? 'font-bold text-white' : 'font-medium text-[#525F6E]'
                  }`}
                >
                  Ativas
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setTabAtiva('passadas')}
                className={`px-6 py-2 rounded-full active:opacity-85 ${
                  tabAtiva === 'passadas' ? 'bg-[#193553]' : 'bg-transparent border border-[#DCE3EA]'
                }`}
              >
                <Text
                  className={`text-[13px] ${
                    tabAtiva === 'passadas' ? 'font-bold text-white' : 'font-medium text-[#525F6E]'
                  }`}
                >
                  Passadas
                </Text>
              </Pressable>
            </View>

            {/* Alternador de pré-visualização quando a BD não tem registos */}
            {!hasDbItems && !loading && (
              <Pressable
                onPress={() => setShowMockPreview(!showMockPreview)}
                className="py-1 px-2.5 rounded-full bg-[#E8EEF5] active:opacity-75"
              >
                <Text className="text-[11px] font-semibold text-[#193553]">
                  {showMockPreview ? 'Ver real (0)' : 'Pré-visualizar'}
                </Text>
              </Pressable>
            )}
          </View>

          {/* Indicador de carregamento */}
          {loading ? (
            <View className="py-12 items-center justify-center">
              <ActivityIndicator color="#FF803E" size="large" />
              <Text className="mt-3 text-[13px] text-[#525F6E]">A carregar marcações...</Text>
            </View>
          ) : hasDbItems && marcacoesFiltradas.length > 0 ? (
            /* ===================================================================
               LISTA REAL DE MARCAÇÕES DA BASE DE DADOS
               =================================================================== */
            <View className="w-full">
              {marcacoesFiltradas.map((m) => {
                const badge = getBadgeStyle(m.estado);
                const stepIdx = getStepIndex(m.estado);
                const dataFormatada = m.data ? `${m.data} · ${m.hora || ''}` : m.hora || '';

                return (
                  <View key={m.id} className="w-full border-b border-[#F0F2F5] pb-4 mb-4">
                    <View className="flex-row items-center justify-between">
                      {/* Ícone */}
                      <View className="h-12 w-12 rounded-full bg-[#DCE7F0] items-center justify-center mr-3">
                        <MaterialCommunityIcons name="calendar-check" size={24} color="#193553" />
                      </View>

                      {/* Informações */}
                      <View className="flex-1 mr-2">
                        <Text className="text-[15px] font-bold text-[#193553]" numberOfLines={1}>
                          {m.profissional?.nome || 'Profissional'}
                        </Text>
                        <Text className="text-[12px] text-[#525F6E] mt-0.5" numberOfLines={1}>
                          {m.servico}
                        </Text>
                        <Text className="text-[12px] font-bold text-[#2A4D73] mt-0.5">
                          {m.profissional?.areaTrabalho === 'design_interiores'
                            ? 'Interiores'
                            : 'Construção'}
                        </Text>
                      </View>

                      {/* Estado e Data */}
                      <View className="items-end">
                        <View className={`rounded-md px-2.5 py-1 ${badge.bg}`}>
                          <Text className={`text-[11px] font-semibold ${badge.text}`}>
                            {badge.label}
                          </Text>
                        </View>
                        <Text className="text-[11px] text-[#525F6E] mt-2">{dataFormatada}</Text>
                      </View>
                    </View>

                    {/* Stepper de Progresso */}
                    {renderStepper(stepIdx)}
                  </View>
                );
              })}
            </View>
          ) : showMockPreview ? (
            /* ===================================================================
               PRÉ-VISUALIZAÇÃO FIEL AO MOCKUP DA IMAGEM
               =================================================================== */
            <View className="w-full">
              {EXEMPLOS_MOCKUP.map((item) => {
                const badge = getBadgeStyle(item.estado);

                return (
                  <View key={item.id} className="w-full border-b border-[#F0F2F5] pb-4 mb-4">
                    <View className="flex-row items-center justify-between">
                      {/* Ícone da Categoria em círculo azul pastel */}
                      <View className="h-12 w-12 rounded-full bg-[#DCE7F0] items-center justify-center mr-3">
                        <MaterialCommunityIcons name={item.iconName} size={24} color="#193553" />
                      </View>

                      {/* Informações do Profissional e Serviço */}
                      <View className="flex-1 mr-2">
                        <Text className="text-[15px] font-bold text-[#193553]" numberOfLines={1}>
                          {item.nome}
                        </Text>
                        <Text className="text-[12px] text-[#525F6E] mt-0.5" numberOfLines={1}>
                          {item.servico}
                        </Text>
                        <Text className="text-[12px] font-bold text-[#2A4D73] mt-0.5">
                          {item.categoria}
                        </Text>
                      </View>

                      {/* Badge de Estado e Data/Hora */}
                      <View className="items-end">
                        <View className={`rounded-md px-2.5 py-1 ${badge.bg}`}>
                          <Text className={`text-[11px] font-semibold ${badge.text}`}>
                            {item.estadoLabel}
                          </Text>
                        </View>
                        <Text className="text-[11px] text-[#525F6E] mt-2">{item.dataHora}</Text>
                      </View>
                    </View>

                    {/* Stepper de Progresso */}
                    {renderStepper(item.stepIndex)}
                  </View>
                );
              })}
            </View>
          ) : (
            /* ===================================================================
               ESTADO VAZIO (Base de dados sem registos)
               =================================================================== */
            <View className="py-14 items-center justify-center px-6">
              <View className="h-16 w-16 rounded-full bg-[#EBF0F5] items-center justify-center mb-4">
                <Ionicons name="calendar-outline" size={30} color="#7E8D9F" />
              </View>
              <Text className="text-center text-[16px] font-bold text-[#193553]">
                Ainda não tens marcações {tabAtiva}
              </Text>
              <Text className="mt-2 text-center text-[13px] text-[#525F6E] leading-5 max-w-[280px]">
                Quando agendares serviços com os especialistas, poderás acompanhar o estado de cada visita aqui.
              </Text>
              <Pressable
                onPress={() => setShowMockPreview(true)}
                className="mt-6 px-5 py-2.5 rounded-full bg-[#FF8E4D] active:opacity-85 shadow-sm"
              >
                <Text className="text-[13px] font-bold text-white">
                  Ver como fica com dados (Pré-visualização)
                </Text>
              </Pressable>
            </View>
          )}
        </ScrollView>

        {/* =====================================================================
            FAB: BOTÃO FLUTUANTE DE ASSISTENTE / IA
            ===================================================================== */}
        <View className="absolute bottom-[76px] right-5 z-20">
          <Pressable
            onPress={() => {
              // Assistente
            }}
            className="active:opacity-85 shadow-md"
          >
            <Image
              source={require('../../assets/images/fab-assistant.png')}
              style={{ width: 52, height: 52 }}
              resizeMode="contain"
            />
          </Pressable>
        </View>

        {/* =====================================================================
            BARRA DE NAVEGAÇÃO INFERIOR FLUTUANTE (BOTTOM PILL BAR)
            ===================================================================== */}
        <View className="absolute bottom-4 left-0 right-0 items-center z-10 px-4">
          <View
            className="w-full max-w-[340px] h-[54px] rounded-full flex-row items-center justify-around px-3 shadow-lg shadow-black/20"
            style={{ backgroundColor: '#FFA36B' }}
          >
            {/* Tab 1: Home */}
            <Pressable
              onPress={() => router.push('/home')}
              className="items-center justify-center p-2 active:opacity-75"
            >
              <Ionicons name="home-outline" size={23} color="#193553" />
            </Pressable>

            {/* Tab 2: Construção */}
            <Pressable
              onPress={() => router.push('/construcao')}
              className="items-center justify-center p-2 active:opacity-75"
            >
              <MaterialCommunityIcons name="hard-hat" size={24} color="#193553" />
            </Pressable>

            {/* Tab 3: Design de Interiores */}
            <Pressable
              onPress={() => {
                // Interiores
              }}
              className="items-center justify-center p-2 active:opacity-75"
            >
              <MaterialCommunityIcons name="sofa-outline" size={24} color="#193553" />
            </Pressable>

            {/* Tab 4: Agenda / Marcações (ATIVO COM DESTAQUE LARANJA) */}
            <Pressable
              onPress={() => {
                // Já estamos na página de marcações
              }}
              className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
            >
              <Ionicons name="calendar-outline" size={22} color="#193553" />
            </Pressable>

            {/* Tab 5: Perfil */}
            <Pressable
              onPress={() => router.push('/perfil' as any)}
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
