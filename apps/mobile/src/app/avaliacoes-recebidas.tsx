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

interface AvaliacaoItem {
  id: string;
  autor: string;
  iniciais: string;
  data: string;
  estrelas: number;
  comentario: string;
}

const AVALIACOES_MOCK: AvaliacaoItem[] = [
  {
    id: '1',
    autor: 'Mariana S.',
    iniciais: 'MS',
    data: '12 de outubro de 2026',
    estrelas: 5,
    comentario: 'Pontual, explicou a avaria e deixou tudo limpo.',
  },
  {
    id: '2',
    autor: 'Carlos M.',
    iniciais: 'CM',
    data: '08 de outubro de 2026',
    estrelas: 5,
    comentario: 'Excelente trabalho na substituição do quadro elétrico. Muito profissional e rápido.',
  },
  {
    id: '3',
    autor: 'Beatriz P.',
    iniciais: 'BP',
    data: '29 de setembro de 2026',
    estrelas: 5,
    comentario: 'Recomendo a 100%. Resolveu o problema das tomadas da cozinha no próprio dia.',
  },
  {
    id: '4',
    autor: 'Tiago R.',
    iniciais: 'TR',
    data: '21 de setembro de 2026',
    estrelas: 4,
    comentario: 'Muito prestável e atencioso. Serviço bem executado.',
  },
];

export default function PaginaAvaliacoesRecebidas() {
  const { isLoading: authLoading, isAuthenticated } = useRequireAuth();

  const [avaliacoes, setAvaliacoes] = useState<AvaliacaoItem[]>(AVALIACOES_MOCK);
  const [totalAvaliacoes, setTotalAvaliacoes] = useState(38);
  const [mediaNota, setMediaNota] = useState('4,9');

  const [ordenarPor, setOrdenarPor] = useState('Mais recentes');
  const [classificacaoFiltro, setClassificacaoFiltro] = useState('Todas as notas');
  const [mostrarDropdownOrdenar, setMostrarDropdownOrdenar] = useState(false);
  const [mostrarDropdownNota, setMostrarDropdownNota] = useState(false);

  const [itensVisiveis, setItensVisiveis] = useState(1);

  useEffect(() => {
    async function carregarAvaliacoes() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/avaliacoes?depth=1&limit=50`);
        if (res.ok) {
          const data = await res.json();
          if (data?.docs && data.docs.length > 0) {
            const formatadas: AvaliacaoItem[] = data.docs.map((doc: any) => {
              const autorNome = doc.cliente?.nome || 'Mariana S.';
              const partes = autorNome.split(' ');
              const iniciais = ((partes[0]?.[0] || 'M') + (partes[1]?.[0] || 'S')).toUpperCase();
              const dataFormatada = doc.createdAt
                ? new Date(doc.createdAt).toLocaleDateString('pt-PT', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : '12 de outubro de 2026';

              return {
                id: String(doc.id),
                autor: autorNome,
                iniciais,
                data: dataFormatada,
                estrelas: Number(doc.classificacao) || 5,
                comentario: doc.comentario || '',
              };
            });

            setAvaliacoes(formatadas);
            setTotalAvaliacoes(data.totalDocs || formatadas.length);
            const soma = formatadas.reduce((acc: number, item: AvaliacaoItem) => acc + item.estrelas, 0);
            const media = (soma / formatadas.length).toFixed(1).replace('.', ',');
            setMediaNota(media);
          }
        }
      } catch {
        // Mantém fallback caso a API esteja temporariamente inacessível
      }
    }

    carregarAvaliacoes();
  }, []);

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
      router.replace('/perfil-profissional' as any);
    }
  };

  const handleCarregarMais = () => {
    setItensVisiveis((prev) => Math.min(prev + 3, AVALIACOES_MOCK.length));
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* =========================================================================
          TOPO: HEADER COM FUNDO PÊSSEGO E LOGÓTIPO CENTRAL FIND&FIX
          ========================================================================= */}
      <View className="bg-[#FFC09F] items-center justify-center py-3.5 shadow-xs z-10">
        <Pressable
          onPress={() => router.push('/home-profissional' as any)}
          className="active:opacity-80"
        >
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
          {/* Navegação Superior: < O meu perfil */}
          <Pressable
            onPress={handleBack}
            className="flex-row items-center mb-1 active:opacity-75 -ml-1"
          >
            <Ionicons name="chevron-back" size={18} color="#193553" />
            <Text className="text-[14px] font-semibold text-[#193553] ml-0.5">
              O meu perfil
            </Text>
          </Pressable>

          {/* Título Principal */}
          <Text className="text-[24px] font-extrabold text-[#193553] tracking-tight mb-4">
            Avaliações recebidas
          </Text>

          {/* ===================================================================
              CARD SUPERIOR: CLASSIFICAÇÃO GERAL
              =================================================================== */}
          <View className="w-full rounded-2xl bg-[#FFEADF] border border-[#FDC2A5] p-5 mb-5 flex-row items-center shadow-2xs">
            <View className="flex-row items-baseline mr-6">
              <Text className="text-[42px] font-black text-[#193553] leading-none">
                {mediaNota}
              </Text>
              <Text className="text-[16px] font-bold text-[#193553] ml-1.5">
                / 5
              </Text>
            </View>

            <View className="flex-1">
              <Text className="text-[15px] font-extrabold text-[#193553]">
                Classificação geral
              </Text>
              <Text className="text-[13px] text-[#525F6E] mt-0.5">
                {totalAvaliacoes} avaliações
              </Text>
            </View>
          </View>

          {/* ===================================================================
              FILTROS (2 COLUNAS): ORDENAR POR & CLASSIFICAÇÃO
              =================================================================== */}
          <View className="flex-row items-center justify-between mb-4 z-20">
            {/* Coluna 1: Ordenar por */}
            <View className="w-[48%] relative">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Ordenar por
              </Text>
              <Pressable
                onPress={() => {
                  setMostrarDropdownOrdenar(!mostrarDropdownOrdenar);
                  setMostrarDropdownNota(false);
                }}
                className="h-[44px] rounded-xl bg-white border border-[#CBD5E1] px-3 flex-row items-center justify-between active:opacity-85 shadow-2xs"
              >
                <Text className="text-[13px] text-[#193553] font-medium" numberOfLines={1}>
                  {ordenarPor}
                </Text>
                <Ionicons
                  name={mostrarDropdownOrdenar ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#193553"
                />
              </Pressable>

              {mostrarDropdownOrdenar && (
                <View className="absolute top-[68px] left-0 right-0 bg-white rounded-xl border border-[#CBD5E1] shadow-lg z-30 overflow-hidden">
                  {['Mais recentes', 'Melhor nota', 'Mais antigas'].map((opcao) => (
                    <Pressable
                      key={opcao}
                      onPress={() => {
                        setOrdenarPor(opcao);
                        setMostrarDropdownOrdenar(false);
                      }}
                      className="p-3 border-b border-[#F1F5F9] active:bg-[#F8FAFC]"
                    >
                      <Text
                        className={`text-[12px] ${
                          ordenarPor === opcao ? 'font-bold text-[#FF803E]' : 'text-[#193553]'
                        }`}
                      >
                        {opcao}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Coluna 2: Classificação */}
            <View className="w-[48%] relative">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Classificação
              </Text>
              <Pressable
                onPress={() => {
                  setMostrarDropdownNota(!mostrarDropdownNota);
                  setMostrarDropdownOrdenar(false);
                }}
                className="h-[44px] rounded-xl bg-white border border-[#CBD5E1] px-3 flex-row items-center justify-between active:opacity-85 shadow-2xs"
              >
                <Text className="text-[13px] text-[#193553] font-medium" numberOfLines={1}>
                  {classificacaoFiltro}
                </Text>
                <Ionicons
                  name={mostrarDropdownNota ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#193553"
                />
              </Pressable>

              {mostrarDropdownNota && (
                <View className="absolute top-[68px] left-0 right-0 bg-white rounded-xl border border-[#CBD5E1] shadow-lg z-30 overflow-hidden">
                  {['Todas as notas', '5 estrelas', '4 estrelas', '3 estrelas ou menos'].map(
                    (opcao) => (
                      <Pressable
                        key={opcao}
                        onPress={() => {
                          setClassificacaoFiltro(opcao);
                          setMostrarDropdownNota(false);
                        }}
                        className="p-3 border-b border-[#F1F5F9] active:bg-[#F8FAFC]"
                      >
                        <Text
                          className={`text-[12px] ${
                            classificacaoFiltro === opcao
                              ? 'font-bold text-[#FF803E]'
                              : 'text-[#193553]'
                          }`}
                        >
                          {opcao}
                        </Text>
                      </Pressable>
                    )
                  )}
                </View>
              )}
            </View>
          </View>

          {/* ===================================================================
              LISTA DE AVALIAÇÕES RECEBIDAS
              =================================================================== */}
          <View className="mb-4">
            {avaliacoes.slice(0, itensVisiveis).map((item) => (
              <View
                key={item.id}
                className="w-full rounded-2xl bg-[#F4F7FA] border border-[#CBD5E1] p-4 mb-3.5 shadow-2xs"
              >
                {/* Linha com Avatar + Nome e Data */}
                <View className="flex-row items-center mb-2.5">
                  <View className="h-10 w-10 rounded-full bg-[#D6E4F0] items-center justify-center mr-3 border border-[#CBD5E1]">
                    <Text className="text-[13px] font-extrabold text-[#193553]">
                      {item.iniciais}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-[14px] font-bold text-[#193553]">
                      {item.autor}
                    </Text>
                    <Text className="text-[12px] text-[#525F6E] mt-0.5">
                      {item.data}
                    </Text>
                  </View>
                </View>

                {/* Estrelas Amarelas */}
                <View className="flex-row items-center mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Ionicons
                      key={star}
                      name={star <= item.estrelas ? 'star' : 'star-outline'}
                      size={16}
                      color="#FFB800"
                      style={{ marginRight: 3 }}
                    />
                  ))}
                </View>

                {/* Comentário */}
                <Text className="text-[13px] text-[#193553] leading-5">
                  {item.comentario}
                </Text>
              </View>
            ))}
          </View>

          {/* ===================================================================
              PAGINAÇÃO & BOTÃO CARREGAR MAIS
              =================================================================== */}
          <View className="items-center mb-6">
            <Text className="text-[12px] text-[#8C9BAE] mb-2 font-medium">
              {Math.min(itensVisiveis, avaliacoes.length)} de {totalAvaliacoes}
            </Text>

            <Pressable
              onPress={handleCarregarMais}
              className="w-full h-[46px] rounded-xl bg-white border border-[#CBD5E1] flex-row items-center justify-center active:opacity-75 shadow-2xs"
            >
              <Text className="text-[13px] font-bold text-[#193553] mr-2">
                Carregar mais avaliações
              </Text>
              <Ionicons name="chevron-down" size={16} color="#193553" />
            </Pressable>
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
              onPress={() => router.push('/perfil-profissional' as any)}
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