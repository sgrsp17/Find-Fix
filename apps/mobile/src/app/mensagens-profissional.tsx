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

interface ConversaCliente {
  id: string;
  nome: string;
  servico: string;
  ultimaMensagem: string;
  dataHora: string;
  naoLidas?: number;
  avatar: any;
}

const CONVERSAS_PROFISSIONAL: ConversaCliente[] = [
  {
    id: 'conv-1',
    nome: 'Maria Silva',
    servico: 'Fuga na cozinha',
    ultimaMensagem: 'Tu: Posso passar amanhã às 14h. Dá-te jeito?',
    dataHora: '10:42',
    naoLidas: 0,
    avatar: require('../../assets/images/avatar-maria.png'),
  },
  {
    id: 'conv-2',
    nome: 'Martim Fernandes',
    servico: 'Rotura de cano',
    ultimaMensagem: 'Martim: Obrigada, fico a aguardar orçamento!',
    dataHora: '09:15',
    naoLidas: 1,
    avatar: require('../../assets/images/avatar-martim.png'),
  },
  {
    id: 'conv-3',
    nome: 'Andreia Magalhães',
    servico: 'Radiador a pingar',
    ultimaMensagem: 'Tu: Consegue explicar melhor o problema?',
    dataHora: 'Ontem',
    naoLidas: 0,
    avatar: require('../../assets/images/avatar-andreia.png'),
  },
  {
    id: 'conv-4',
    nome: 'Rui Pascoal',
    servico: 'Instalação de torneira',
    ultimaMensagem: 'Tu: Tenho disponibilidade na sexta-feira.',
    dataHora: 'Ontem',
    naoLidas: 0,
    avatar: require('../../assets/images/avatar-rui.png'),
  },
  {
    id: 'conv-5',
    nome: 'António Brito',
    servico: 'Lava-loiça entupido',
    ultimaMensagem: 'António: Combinado, até quinta-feira!',
    dataHora: '21/10',
    naoLidas: 0,
    avatar: require('../../assets/images/avatar-antonio.png'),
  },
];

export default function PaginaMensagensProfissional() {
  const { isLoading: authLoading, isAuthenticated } = useRequireAuth();
  const [tabFiltro, setTabFiltro] = useState<'todas' | 'nao_lidas'>('todas');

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

  const conversasFiltradas = CONVERSAS_PROFISSIONAL.filter((c) => {
    if (tabFiltro === 'nao_lidas') {
      return (c.naoLidas || 0) > 0;
    }
    return true;
  });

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
            paddingTop: 16,
            paddingBottom: 95,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Linha de Navegação: < Voltar à esquerda e Título ao centro */}
          <View className="relative w-full items-center justify-center mb-5">
            <Pressable
              onPress={handleBack}
              className="absolute left-0 p-1 -ml-1 active:opacity-70"
            >
              <Ionicons name="chevron-back" size={24} color="#193553" />
            </Pressable>
            <Text className="text-center text-[22px] font-extrabold text-[#193553] tracking-tight">
              Mensagens
            </Text>
          </View>

          {/* Abas de Filtro: [Todas] [Não lidas 1] */}
          <View className="flex-row items-center mb-6">
            <Pressable
              onPress={() => setTabFiltro('todas')}
              className={`px-5 py-2 rounded-full mr-2.5 active:opacity-85 ${
                tabFiltro === 'todas'
                  ? 'bg-[#FF803E] shadow-2xs'
                  : 'bg-white border border-[#E2E8F0]'
              }`}
            >
              <Text
                className={`text-[13px] font-bold ${
                  tabFiltro === 'todas' ? 'text-white' : 'text-[#193553]'
                }`}
              >
                Todas
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setTabFiltro('nao_lidas')}
              className={`px-4 py-2 rounded-full flex-row items-center active:opacity-85 ${
                tabFiltro === 'nao_lidas'
                  ? 'bg-[#FF803E] shadow-2xs'
                  : 'bg-white border border-[#E2E8F0]'
              }`}
            >
              <Text
                className={`text-[13px] font-bold ${
                  tabFiltro === 'nao_lidas' ? 'text-white' : 'text-[#525F6E]'
                }`}
              >
                Não lidas
              </Text>
              <Text
                className={`ml-1 text-[13px] font-bold ${
                  tabFiltro === 'nao_lidas' ? 'text-white' : 'text-[#525F6E]'
                }`}
              >
                1
              </Text>
            </Pressable>
          </View>

          {/* Lista de Conversas com Clientes */}
          <View className="w-full">
            {conversasFiltradas.map((item, index) => {
              const temNaoLida = (item.naoLidas || 0) > 0;
              const isLast = index === conversasFiltradas.length - 1;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    // Abrir conversa do profissional com o cliente
                  }}
                  className={`w-full py-3.5 flex-row items-center justify-between active:opacity-70 ${
                    !isLast ? 'border-b border-[#F0F2F5]' : ''
                  }`}
                >
                  {/* Avatar Circular do Cliente */}
                  <View className="h-12 w-12 rounded-full overflow-hidden bg-[#DCE7F0] mr-3 border border-white shadow-2xs">
                    <Image
                      source={item.avatar}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  </View>

                  {/* Informações da Conversa */}
                  <View className="flex-1 mr-2">
                    <View className="flex-row items-center justify-between">
                      <Text
                        className="text-[15px] font-bold text-[#193553]"
                        numberOfLines={1}
                      >
                        {item.nome}
                      </Text>
                      <Text className="text-[11px] text-[#525F6E]">
                        {item.dataHora}
                      </Text>
                    </View>

                    <Text
                      className="text-[12px] text-[#525F6E] mt-0.5"
                      numberOfLines={1}
                    >
                      {item.servico}
                    </Text>

                    <Text
                      className="text-[12px] text-[#8A99A8] mt-0.5"
                      numberOfLines={1}
                    >
                      {item.ultimaMensagem}
                    </Text>
                  </View>

                  {/* Badge de Mensagens Não Lidas */}
                  {temNaoLida && (
                    <View className="h-[20px] w-[20px] items-center justify-center rounded-full bg-[#FF803E] ml-1">
                      <Text className="text-[11px] font-bold text-white">
                        {item.naoLidas}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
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

            {/* Tab 3: Mensagens (ATIVO COM DESTAQUE LARANJA) */}
            <Pressable
              onPress={() => {
                // Já estamos na página de mensagens do profissional
              }}
              className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
            >
              <Ionicons name="chatbubble-outline" size={22} color="#193553" />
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
