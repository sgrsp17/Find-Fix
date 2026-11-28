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

interface ConversaItem {
  id: string;
  nome: string;
  servico: string;
  ultimaMensagem: string;
  dataHora: string;
  naoLidas?: number;
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
}

// Exemplos fiéis ao mockup para pré-visualização quando a BD ainda não tem conversas
const EXEMPLOS_MOCKUP: ConversaItem[] = [
  {
    id: 'mock-1',
    nome: 'João Ferreira',
    servico: 'Canalizador · Fuga na cozinha',
    ultimaMensagem: 'Posso passar amanhã às 10h. Dá-te jeito?',
    dataHora: '10:42',
    naoLidas: 2,
    iconName: 'faucet',
  },
  {
    id: 'mock-2',
    nome: 'Miguel Santos',
    servico: 'Eletricista · Quadro elétrico',
    ultimaMensagem: 'Já enviei o orçamento. Fico a aguardar!',
    dataHora: '09:15',
    naoLidas: 1,
    iconName: 'power-plug',
  },
  {
    id: 'mock-3',
    nome: 'Ana Martins',
    servico: 'Design de interiores · Sala',
    ultimaMensagem: 'Tu: Obrigada, gostei muito da proposta!',
    dataHora: 'Ontem',
    naoLidas: 0,
    iconName: 'sofa-outline',
  },
  {
    id: 'mock-4',
    nome: 'Pedro Costa',
    servico: 'Carpinteiro · Armário à medida',
    ultimaMensagem: 'As portas ficam prontas na sexta-feira.',
    dataHora: 'Ontem',
    naoLidas: 0,
    iconName: 'hand-saw',
  },
  {
    id: 'mock-5',
    nome: 'Rui Almeida',
    servico: 'Técnico de AVAC · Manutenção',
    ultimaMensagem: 'Tu: Combinado, até quinta-feira!',
    dataHora: '21/10',
    naoLidas: 0,
    iconName: 'air-conditioner',
  },
];

export default function PaginaMensagens() {
  const { isLoading: authLoading, isAuthenticated, user, token } = useRequireAuth();
  const [tabFiltro, setTabFiltro] = useState<'todas' | 'nao_lidas'>('todas');
  const [conversas, setConversas] = useState<ConversaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMockPreview, setShowMockPreview] = useState(false);

  useEffect(() => {
    if (user?.tipo === 'profissional') {
      router.replace('/mensagens-profissional' as any);
    }
  }, [user]);

  useEffect(() => {
    let isMounted = true;

    async function carregarConversas() {
      setLoading(true);
      try {
        const headers: Record<string, string> = {};
        if (token) {
          headers['Authorization'] = `JWT ${token}`;
        }
        const res = await fetch(`${API_BASE_URL}/api/mensagens`, { headers });
        const data = await res.json().catch(() => null);

        if (isMounted && data && Array.isArray(data.docs)) {
          setConversas(data.docs);
        }
      } catch (err) {
        // Se a coleção ainda não existir no backend, mantém a lista vazia
        console.log('Sem coleção de mensagens no momento');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (!authLoading && isAuthenticated) {
      carregarConversas();
    }

    return () => {
      isMounted = false;
    };
  }, [token, authLoading, isAuthenticated]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  const hasDbItems = conversas.length > 0;
  const listaFonte = hasDbItems ? conversas : showMockPreview ? EXEMPLOS_MOCKUP : [];
  const conversasFiltradas =
    tabFiltro === 'nao_lidas'
      ? listaFonte.filter((c) => (c.naoLidas ?? 0) > 0)
      : listaFonte;

  const totalNaoLidas = listaFonte.reduce((acc, c) => acc + (c.naoLidas ?? 0), 0);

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

          {/* Ícone de Mensagens */}
          <View className="h-11 w-11 items-center justify-center rounded-full bg-[#FF8E4D] relative">
            <Ionicons name="chatbubble-outline" size={22} color="#193553" />
            <View className="absolute -top-1 -right-1 h-[20px] w-[20px] items-center justify-center rounded-full bg-[#FF3B30] border-2 border-[#FFC09F]">
              <Text className="text-[11px] font-bold text-black">2</Text>
            </View>
          </View>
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
          {/* Linha de Navegação: < Voltar e Título Central */}
          <View className="relative w-full items-center justify-center mb-4">
            <Pressable
              onPress={handleBack}
              className="absolute left-0 p-1 -ml-1 active:opacity-70"
            >
              <Text className="text-[26px] font-bold text-[#193553]">‹</Text>
            </Pressable>
            <Text className="text-center text-[24px] font-extrabold text-[#193553] tracking-tight">
              Mensagens
            </Text>
          </View>

          {/* Seletor de Abas: Todas / Não lidas */}
          <View className="w-full flex-row items-center justify-between mb-5">
            <View className="flex-row items-center">
              {/* Aba: Todas */}
              <Pressable
                onPress={() => setTabFiltro('todas')}
                className={`px-5 py-1.5 rounded-full mr-2.5 active:opacity-85 ${
                  tabFiltro === 'todas'
                    ? 'bg-[#FF803E]'
                    : 'bg-transparent border border-[#DCE3EA]'
                }`}
              >
                <Text
                  className={`text-[13px] ${
                    tabFiltro === 'todas'
                      ? 'font-bold text-white'
                      : 'font-medium text-[#525F6E]'
                  }`}
                >
                  Todas
                </Text>
              </Pressable>

              {/* Aba: Não lidas */}
              <Pressable
                onPress={() => setTabFiltro('nao_lidas')}
                className={`flex-row items-center px-4 py-1.5 rounded-full active:opacity-85 ${
                  tabFiltro === 'nao_lidas'
                    ? 'bg-[#FF803E]'
                    : 'bg-transparent border border-[#DCE3EA]'
                }`}
              >
                <Text
                  className={`text-[13px] ${
                    tabFiltro === 'nao_lidas'
                      ? 'font-bold text-white'
                      : 'font-medium text-[#525F6E]'
                  }`}
                >
                  Não lidas
                </Text>
                {totalNaoLidas > 0 && (
                  <View
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full ${
                      tabFiltro === 'nao_lidas' ? 'bg-white/20' : 'bg-[#EBF0F5]'
                    }`}
                  >
                    <Text
                      className={`text-[11px] font-bold ${
                        tabFiltro === 'nao_lidas' ? 'text-white' : 'text-[#193553]'
                      }`}
                    >
                      {totalNaoLidas}
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>

            {/* Alternador de pré-visualização quando a BD não tem dados */}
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
              <Text className="mt-3 text-[13px] text-[#525F6E]">A carregar mensagens...</Text>
            </View>
          ) : conversasFiltradas.length > 0 ? (
            /* ===================================================================
               LISTA DE CONVERSAS (REAL OU PRÉ-VISUALIZAÇÃO)
               =================================================================== */
            <View className="w-full">
              {conversasFiltradas.map((item) => {
                const temNaoLidas = (item.naoLidas ?? 0) > 0;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      // Futuro: abrir chat individual com o profissional
                    }}
                    className="w-full border-b border-[#F0F2F5] pb-3.5 mb-3.5 flex-row items-center justify-between active:opacity-75"
                  >
                    {/* Círculo com o Ícone da Especialidade */}
                    <View className="h-12 w-12 rounded-full bg-[#DCE7F0] items-center justify-center mr-3">
                      <MaterialCommunityIcons name={item.iconName} size={24} color="#193553" />
                    </View>

                    {/* Detalhes da Conversa: Nome, Serviço e Última Mensagem */}
                    <View className="flex-1 mr-2">
                      <Text className="text-[15px] font-bold text-[#193553]" numberOfLines={1}>
                        {item.nome}
                      </Text>
                      <Text className="text-[12px] text-[#7E8D9F] mt-0.5" numberOfLines={1}>
                        {item.servico}
                      </Text>
                      <Text
                        className={`text-[13px] mt-0.5 ${
                          temNaoLidas
                            ? 'font-semibold text-[#193553]'
                            : 'font-normal text-[#525F6E]'
                        }`}
                        numberOfLines={1}
                      >
                        {item.ultimaMensagem}
                      </Text>
                    </View>

                    {/* Lado Direito: Hora/Data e Badge de Mensagens Não Lidas */}
                    <View className="items-end justify-between self-stretch py-0.5">
                      <Text
                        className={`text-[11px] ${
                          temNaoLidas
                            ? 'font-semibold text-[#193553]'
                            : 'text-[#7E8D9F]'
                        }`}
                      >
                        {item.dataHora}
                      </Text>

                      {temNaoLidas ? (
                        <View className="h-5 w-5 rounded-full bg-[#FF803E] items-center justify-center mt-1.5 shadow-sm">
                          <Text className="text-[10px] font-bold text-white">
                            {item.naoLidas}
                          </Text>
                        </View>
                      ) : (
                        <View style={{ height: 20 }} />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            /* ===================================================================
               ESTADO VAZIO (Base de dados sem mensagens)
               =================================================================== */
            <View className="py-14 items-center justify-center px-6">
              <View className="h-16 w-16 rounded-full bg-[#EBF0F5] items-center justify-center mb-4">
                <Ionicons name="chatbubbles-outline" size={30} color="#7E8D9F" />
              </View>
              <Text className="text-center text-[16px] font-bold text-[#193553]">
                Ainda não tens mensagens {tabFiltro === 'nao_lidas' ? 'por ler' : ''}
              </Text>
              <Text className="mt-2 text-center text-[13px] text-[#525F6E] leading-5 max-w-[280px]">
                Quando contactares especialistas ou receberes orçamentos e respostas, as conversas surgirão aqui.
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

            {/* Tab 4: Agenda */}
            <Pressable
              onPress={() => router.push('/marcacoes' as any)}
              className="items-center justify-center p-2 active:opacity-75"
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
