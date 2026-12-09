import { useEffect } from 'react';
import type { ComponentProps } from 'react';
import type { PersonalInfoForm } from '@findfix/shared';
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
import { AssistenteFab } from '../components/AssistenteFab';
import { contarDadosEmFalta, textoEmFalta, usePerfil } from '../hooks/usePerfil';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

const LINHAS_PERFIL: { campo: keyof PersonalInfoForm; rotulo: string; icone: NomeIcone }[] = [
  { campo: 'telemovel', rotulo: 'Número de telemóvel', icone: 'call-outline' },
  { campo: 'dataNascimento', rotulo: 'Data de nascimento', icone: 'calendar-outline' },
  { campo: 'nacionalidade', rotulo: 'Nacionalidade', icone: 'globe-outline' },
  { campo: 'localidade', rotulo: 'Localização', icone: 'location-outline' },
];

export default function PaginaPerfil() {
  const { isLoading: authLoading, isAuthenticated, user, logout } = useRequireAuth();
  const {
    dados,
    aCarregar: aCarregarPerfil,
    erro: erroPerfil,
    carregar: carregarPerfil,
  } = usePerfil();

  // Se for Profissional, redireciona automaticamente para o Perfil do Profissional
  useEffect(() => {
    if (user?.tipo === 'profissional') {
      router.replace('/perfil-profissional' as any);
    }
  }, [user]);

  if (authLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  const isProfissional = user?.tipo === 'profissional';
  const nomeExibicao = user?.nome || (isProfissional ? 'João Ferreira' : 'Sofia Martins');
  const emailExibicao =
    user?.email || (isProfissional ? 'joao.ferreira@findfix.pt' : 'sofia.martins@email.pt');

  const emFalta = dados ? contarDadosEmFalta(dados) : null;
  const perfilCompleto = emFalta === 0;
  const abrirInformacoesPessoais = () => router.push('/informacoes-pessoais' as any);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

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
          <Pressable
            onPress={() => router.push(isProfissional ? ('/home-profissional' as any) : '/home')}
            className="active:opacity-80"
          >
            <Image
              source={require('../../assets/images/logo-findfix.png')}
              style={{ width: 140, height: 48 }}
              resizeMode="contain"
            />
          </Pressable>

          {/* Mensagens */}
          <Pressable
            onPress={() =>
              router.push(
                isProfissional ? ('/mensagens-profissional' as any) : ('/mensagens' as any),
              )
            }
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
            paddingTop: 24,
            paddingBottom: 95,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Cabeçalho do Utilizador: Avatar e Dados de Perfil */}
          <View className="flex-row items-center mb-6">
            <View className="h-16 w-16 rounded-full bg-[#DCE7F0] items-center justify-center mr-4">
              <Ionicons name="person-outline" size={34} color="#193553" />
            </View>
            <View className="flex-1">
              <Text className="text-[20px] font-extrabold text-[#193553]">{nomeExibicao}</Text>
              <Text className="text-[14px] text-[#525F6E] mt-0.5">{emailExibicao}</Text>
            </View>
          </View>

          {/* =====================================================================
              CARD 1: INFORMAÇÕES PESSOAIS
              ===================================================================== */}
          {/* Com dados em falta é um convite a completar; completo, mostra só os dados e um lápis. */}
          <View
            className={`w-full rounded-2xl p-4 mb-4 ${
              perfilCompleto
                ? 'bg-[#FFFCF5] border border-[#E2E8F0] shadow-xs'
                : 'bg-[#EDF3F8] shadow-sm'
            }`}
          >
            {/* Topo do Card: Título e Badge com os dados em falta (ou lápis para editar) */}
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-[16px] font-bold text-[#193553]">Informações pessoais</Text>
              {perfilCompleto ? (
                <Pressable
                  onPress={abrirInformacoesPessoais}
                  accessibilityRole="button"
                  accessibilityLabel="Editar informações pessoais"
                  hitSlop={10}
                  className="p-1 active:opacity-70"
                >
                  <Ionicons name="pencil-outline" size={18} color="#2B4E73" />
                </Pressable>
              ) : (
                emFalta !== null && (
                  <View className="rounded-full bg-white/80 px-2.5 py-0.5 shadow-xs">
                    <Text className="text-[11px] font-semibold text-[#193553]">
                      {textoEmFalta(emFalta)}
                    </Text>
                  </View>
                )
              )}
            </View>

            {/* Linhas com os dados guardados (ou "Por adicionar") */}
            {dados ? (
              <View className="space-y-3">
                {LINHAS_PERFIL.map(({ campo, rotulo, icone }) => (
                  <View key={campo} className="flex-row items-center justify-between py-1">
                    <View className="flex-row items-center">
                      <Ionicons name={icone} size={17} color="#193553" />
                      <Text className="ml-2.5 text-[14px] text-[#193553]">{rotulo}</Text>
                    </View>
                    <Text
                      className={`text-[13px] ml-3 flex-shrink text-right ${
                        dados[campo] ? 'font-semibold text-[#193553]' : 'text-[#525F6E]'
                      }`}
                      numberOfLines={1}
                    >
                      {dados[campo] || 'Por adicionar'}
                    </Text>
                  </View>
                ))}
              </View>
            ) : aCarregarPerfil ? (
              <ActivityIndicator size="small" color="#FF803E" />
            ) : (
              <Pressable onPress={carregarPerfil} className="active:opacity-75">
                <Text className="text-[13px] text-[#525F6E]">
                  {erroPerfil ?? 'Não foi possível carregar o perfil.'}{' '}
                  <Text className="font-semibold text-[#2B4E73] underline">Tentar novamente</Text>
                </Text>
              </Pressable>
            )}

            {/* Botão: Completar perfil (só enquanto faltarem dados) */}
            {!perfilCompleto && (
              <Pressable
                onPress={abrirInformacoesPessoais}
                className="mt-4 w-full h-[46px] items-center justify-center rounded-xl bg-[#2B4E73] flex-row active:opacity-85 shadow-sm"
              >
                <Text className="text-[15px] font-bold text-white mr-1">Completar perfil</Text>
                <Text className="text-[14px] font-bold text-white">›</Text>
              </Pressable>
            )}
          </View>

          {/* =====================================================================
              CARD 2: DADOS DE ACESSO
              ===================================================================== */}
          <Pressable
            onPress={() => router.push('/dados-acesso' as any)}
            className="w-full rounded-2xl bg-[#FFFCF5] border border-[#E2E8F0] p-4 mb-4 flex-row items-center justify-between active:opacity-75 shadow-xs"
          >
            <View className="flex-row items-center flex-1 mr-2">
              <View className="mr-3">
                <Ionicons name="lock-closed-outline" size={24} color="#2B4E73" />
              </View>
              <View>
                <Text className="text-[15px] font-bold text-[#193553]">Dados de acesso</Text>
                <Text className="text-[12px] text-[#525F6E] mt-0.5">
                  Alterar email e palavra-passe
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#193553" />
          </Pressable>

          {/* =====================================================================
              BOTÃO: TERMINAR SESSÃO
              ===================================================================== */}
          <Pressable
            onPress={handleLogout}
            className="w-full rounded-xl bg-[#FFEBEB] border border-[#FFCDCD] py-3.5 flex-row items-center justify-center active:opacity-75 mt-1"
          >
            <Ionicons name="log-out-outline" size={20} color="#D32F2F" style={{ marginRight: 8 }} />
            <Text className="text-[15px] font-bold text-[#D32F2F]">Terminar Sessão</Text>
          </Pressable>
        </ScrollView>

        <AssistenteFab />

        {/* =====================================================================
            BARRA DE NAVEGAÇÃO INFERIOR FLUTUANTE (BOTTOM PILL BAR)
            ===================================================================== */}
        <View className="absolute bottom-4 left-0 right-0 items-center z-10 px-4">
          {isProfissional ? (
            /* Barra do Profissional: 4 abas */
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

              {/* Tab 4: Perfil (ATIVO) */}
              <Pressable
                onPress={() => {
                  // Já estamos no perfil
                }}
                className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
              >
                <Ionicons name="person-outline" size={22} color="#193553" />
              </Pressable>
            </View>
          ) : (
            /* Barra do Cliente: 5 abas */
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

              {/* Tab 5: Perfil (ATIVO) */}
              <Pressable
                onPress={() => {
                  // Já estamos na página de perfil
                }}
                className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
              >
                <Ionicons name="person-outline" size={22} color="#193553" />
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
