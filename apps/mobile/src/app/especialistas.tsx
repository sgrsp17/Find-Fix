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
import { router, useLocalSearchParams } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';
import {
  paginatedSchema,
  publicProfessionalSchema,
  type ProfessionalDistance,
  type PublicProfessional,
} from '@findfix/shared';
import { API_BASE_URL } from '../lib/api';
import { formatarDistancia, obterDistancias } from '../lib/distancia';
import { AssistenteFab } from '../components/AssistenteFab';

const listaProfissionaisSchema = paginatedSchema(publicProfessionalSchema);

// Exemplos fiéis ao mockup para pré-visualização enquanto a base de dados não tem registos
const EXEMPLOS_MOCKUP = [
  {
    id: 'mock-1',
    nome: 'João Ferreira',
    especialidadeTag: 'Eletricista · Instalações elétricas',
    localizacao: 'Lisboa',
    classificacao: '4,9',
    avatar: require('../../assets/images/avatar-joao.png'),
  },
  {
    id: 'mock-2',
    nome: 'Ana Martins',
    especialidadeTag: 'Eletricista · Instalações elétricas',
    localizacao: 'Amadora',
    classificacao: '4,8',
    avatar: require('../../assets/images/avatar-ana.png'),
  },
  {
    id: 'mock-3',
    nome: 'Pedro Costa',
    especialidadeTag: 'Eletricista · Instalações elétricas',
    localizacao: 'Oeiras',
    classificacao: '4,9',
    avatar: require('../../assets/images/avatar-pedro.png'),
  },
  {
    id: 'mock-4',
    nome: 'Miguel Santos',
    especialidadeTag: 'Eletricista · Instalações elétricas',
    localizacao: 'Loures',
    classificacao: '4,7',
    avatar: require('../../assets/images/avatar-miguel.png'),
  },
];

export default function PaginaEspecialistas() {
  const { isLoading: authLoading, isAuthenticated, token } = useRequireAuth();
  const params = useLocalSearchParams<{ categoriaId?: string; categoriaNome?: string }>();
  const categoriaId = params.categoriaId || 'eletricista';
  const categoriaNome = params.categoriaNome || 'Eletricistas';

  const [profissionais, setProfissionais] = useState<PublicProfessional[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMockPreview, setShowMockPreview] = useState(false);
  const [distancias, setDistancias] = useState<Record<string, ProfessionalDistance>>({});

  useEffect(() => {
    let isMounted = true;
    obterDistancias(token).then((resultado) => {
      if (isMounted) setDistancias(resultado);
    });
    return () => {
      isMounted = false;
    };
  }, [token]);

  useEffect(() => {
    let isMounted = true;

    async function carregarProfissionais() {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/profissionais`);
        const resposta = listaProfissionaisSchema.safeParse(await res.json().catch(() => null));

        if (isMounted && res.ok && resposta.success) {
          // Filtra pela especialidade se houver correspondência
          const catLower = categoriaId.toLowerCase();
          const filtrados = resposta.data.docs.filter((d) => {
            const esp = (d.especialidade || '').toLowerCase();
            const area = (d.areaTrabalho || '').toLowerCase();
            const comp = (d.competencias || []).map((c) => c.nome.toLowerCase()).join(' ');
            return esp.includes(catLower) || comp.includes(catLower) || area.includes(catLower);
          });
          setProfissionais(filtrados);
        }
      } catch (err) {
        console.error('Erro ao procurar profissionais:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    carregarProfissionais();

    return () => {
      isMounted = false;
    };
  }, [categoriaId]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/construcao');
    }
  };

  // Decide quais itens exibir: os da base de dados ou os de pré-visualização do mockup
  const hasDbItems = profissionais.length > 0;
  // Os mais próximos primeiro; quem não tem distância calculada fica no fim.
  const profissionaisOrdenados = [...profissionais].sort(
    (a, b) =>
      (distancias[a.id]?.distanciaKm ?? Infinity) - (distancias[b.id]?.distanciaKm ?? Infinity),
  );
  const totalEncontrados = hasDbItems
    ? profissionais.length
    : showMockPreview
      ? EXEMPLOS_MOCKUP.length
      : 0;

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
          {/* Linha de Navegação: < Voltar à esquerda e Título ao Centro */}
          <View className="relative w-full items-center justify-center mb-1">
            <Pressable onPress={handleBack} className="absolute left-0 p-1 -ml-1 active:opacity-70">
              <Text className="text-[26px] font-bold text-[#193553]">‹</Text>
            </Pressable>
            <Text className="text-center text-[24px] font-extrabold text-[#193553] tracking-tight">
              {categoriaNome}
            </Text>
          </View>

          {/* Subtítulo */}
          <Text className="text-center text-[13px] text-[#525F6E] mb-5">
            Encontra o especialista para o teu projeto
          </Text>

          {/* Contador de resultados */}
          <View className="w-full flex-row items-center justify-between mb-3">
            <Text className="text-[13px] font-bold text-[#193553]">
              {totalEncontrados} {categoriaNome.toLowerCase()} encontrados
            </Text>

            {/* Alternador de pré-visualização quando a BD não tem registos */}
            {!hasDbItems && !loading && (
              <Pressable
                onPress={() => setShowMockPreview(!showMockPreview)}
                className="py-1 px-2.5 rounded-full bg-[#E8EEF5] active:opacity-75"
              >
                <Text className="text-[11px] font-semibold text-[#193553]">
                  {showMockPreview ? 'Ver estado real (0)' : 'Pré-visualizar desenho'}
                </Text>
              </Pressable>
            )}
          </View>

          {/* Indicador de carregamento */}
          {loading ? (
            <View className="py-12 items-center justify-center">
              <ActivityIndicator color="#FF803E" size="large" />
              <Text className="mt-3 text-[13px] text-[#525F6E]">A carregar especialistas...</Text>
            </View>
          ) : hasDbItems ? (
            /* ===================================================================
               LISTA REAL DE ESPECIALISTAS DA BASE DE DADOS
               =================================================================== */
            <View className="w-full">
              {profissionaisOrdenados.map((prof) => {
                const distancia = distancias[prof.id];
                const especialidadeLinha = `${prof.especialidade || categoriaNome} · ${
                  prof.competencias?.[0]?.nome || 'Serviços'
                }`;
                const classificacaoFormatada = (prof.classificacaoMedia ?? 5.0)
                  .toFixed(1)
                  .replace('.', ',');

                return (
                  <View
                    key={prof.id}
                    className="w-full rounded-2xl bg-[#F4F6F8] p-3.5 mb-3 flex-row items-center justify-between shadow-sm"
                  >
                    {/* Lado Esquerdo: Avatar */}
                    <View className="h-12 w-12 rounded-full overflow-hidden bg-[#DCE7F0] items-center justify-center mr-3">
                      {prof.fotoPerfil?.url ? (
                        <Image
                          source={{
                            uri: prof.fotoPerfil.url.startsWith('http')
                              ? prof.fotoPerfil.url
                              : `${API_BASE_URL}${prof.fotoPerfil.url}`,
                          }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                      ) : (
                        <Text className="text-[16px] font-bold text-[#193553]">
                          {prof.nome.charAt(0)}
                        </Text>
                      )}
                    </View>

                    {/* Meio: Informações do Profissional */}
                    <View className="flex-1 mr-2">
                      <Text className="text-[15px] font-bold text-[#193553]" numberOfLines={1}>
                        {prof.nome}
                      </Text>
                      <Text className="text-[12px] text-[#525F6E] mt-0.5" numberOfLines={1}>
                        {especialidadeLinha}
                      </Text>
                      <View className="flex-row items-center mt-1">
                        <Text className="text-[11px] mr-1">📍</Text>
                        <Text className="text-[12px] text-[#525F6E]" numberOfLines={1}>
                          {prof.localizacao || 'Portugal'}
                          {distancia && (
                            <Text className="font-bold text-[#193553]">
                              {` · ${formatarDistancia(distancia.distanciaKm)}`}
                            </Text>
                          )}
                        </Text>
                      </View>
                      {distancia && !distancia.dentroDoRaio && (
                        <Text className="text-[11px] text-[#8A99A8] mt-0.5">
                          Fora da área de deslocação
                        </Text>
                      )}
                    </View>

                    {/* Lado Direito: Avaliação e Ação Ver Perfil */}
                    <View className="items-end justify-between self-stretch py-0.5">
                      <View className="flex-row items-center">
                        <Text className="text-[13px] text-[#FF803E] mr-1">★</Text>
                        <Text className="text-[13px] font-bold text-[#193553]">
                          {classificacaoFormatada}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() =>
                          router.push({
                            pathname: '/especialista-detalhe' as any,
                            params: {
                              id: prof.id,
                              nome: prof.nome,
                              especialidade: especialidadeLinha,
                              localizacao: prof.localizacao || 'Lisboa',
                              classificacao: classificacaoFormatada,
                              totalAvaliacoes: String(prof.totalAvaliacoes || 38),
                              ...(distancia && {
                                distanciaKm: String(distancia.distanciaKm),
                                dentroDoRaio: String(distancia.dentroDoRaio),
                              }),
                            },
                          })
                        }
                        className="flex-row items-center mt-3 active:opacity-75"
                      >
                        <Text className="text-[12px] font-semibold text-[#193553] underline mr-1">
                          Ver perfil
                        </Text>
                        <Text className="text-[11px] font-bold text-[#193553]">›</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : showMockPreview ? (
            /* ===================================================================
               PRÉ-VISUALIZAÇÃO COM OS DADOS FIÉIS À IMAGEM
               =================================================================== */
            <View className="w-full">
              {EXEMPLOS_MOCKUP.map((item) => (
                <View
                  key={item.id}
                  className="w-full rounded-2xl bg-[#F4F6F8] p-3.5 mb-3 flex-row items-center justify-between shadow-sm"
                >
                  {/* Avatar do Mockup */}
                  <Image
                    source={item.avatar}
                    style={{ width: 48, height: 48, borderRadius: 24, marginRight: 12 }}
                    resizeMode="cover"
                  />

                  {/* Informações */}
                  <View className="flex-1 mr-2">
                    <Text className="text-[15px] font-bold text-[#193553]" numberOfLines={1}>
                      {item.nome}
                    </Text>
                    <Text className="text-[12px] text-[#525F6E] mt-0.5" numberOfLines={1}>
                      {item.especialidadeTag}
                    </Text>
                    <View className="flex-row items-center mt-1">
                      <Text className="text-[11px] mr-1">📍</Text>
                      <Text className="text-[12px] text-[#525F6E]">{item.localizacao}</Text>
                    </View>
                  </View>

                  {/* Classificação e Ver Perfil */}
                  <View className="items-end justify-between self-stretch py-0.5">
                    <View className="flex-row items-center">
                      <Text className="text-[13px] text-[#FF803E] mr-1">★</Text>
                      <Text className="text-[13px] font-bold text-[#193553]">
                        {item.classificacao}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() =>
                        router.push({
                          pathname: '/especialista-detalhe' as any,
                          params: {
                            id: item.id,
                            nome: item.nome,
                            especialidade: item.especialidadeTag,
                            localizacao: item.localizacao,
                            classificacao: item.classificacao,
                            totalAvaliacoes: '38',
                          },
                        })
                      }
                      className="flex-row items-center mt-3 active:opacity-75"
                    >
                      <Text className="text-[12px] font-semibold text-[#193553] underline mr-1">
                        Ver perfil
                      </Text>
                      <Text className="text-[11px] font-bold text-[#193553]">›</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            /* ===================================================================
               ESTADO VAZIO (Base de dados sem registos)
               =================================================================== */
            <View className="py-14 items-center justify-center px-6">
              <View className="h-16 w-16 rounded-full bg-[#EBF0F5] items-center justify-center mb-4">
                <Ionicons name="search-outline" size={30} color="#7E8D9F" />
              </View>
              <Text className="text-center text-[16px] font-bold text-[#193553]">
                Ainda não existem especialistas registados
              </Text>
              <Text className="mt-2 text-center text-[13px] text-[#525F6E] leading-5 max-w-[280px]">
                Quando os profissionais se registarem na aplicação ou forem adicionados, serão
                listados aqui neste formato.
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

        <AssistenteFab />

        {/* =====================================================================
            BARRA DE NAVEGAÇÃO INFERIOR FLUTUANTE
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

            {/* Tab 2: Construção (Ativo) */}
            <Pressable
              onPress={() => router.push('/construcao')}
              className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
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
