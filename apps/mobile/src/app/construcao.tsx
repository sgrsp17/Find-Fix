import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

interface ProfissaoConstrucao {
  id: string;
  nome: string;
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
}

const PROFISSOES_CONSTRUCAO: ProfissaoConstrucao[] = [
  {
    id: 'canalizador',
    nome: 'Canalizadores',
    iconName: 'faucet',
  },
  {
    id: 'eletricista',
    nome: 'Eletricistas',
    iconName: 'power-plug',
  },
  {
    id: 'empreiteiro',
    nome: 'Empreiteiros',
    iconName: 'crane',
  },
  {
    id: 'carpinteiro',
    nome: 'Carpinteiros',
    iconName: 'hand-saw',
  },
  {
    id: 'pintor',
    nome: 'Pintores',
    iconName: 'format-paint',
  },
  {
    id: 'pedreiro',
    nome: 'Pedreiros',
    iconName: 'wall',
  },
];

export default function PaginaConstrucao() {
  const { isLoading, isAuthenticated } = useRequireAuth();

  if (isLoading || !isAuthenticated) {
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
        {/* Barra Superior: Apoio (Headset) + Logótipo Find&Fix + Mensagens */}
        <View className="w-full flex-row items-center justify-between mt-1 mb-3">
          {/* Ícone de Apoio ao Cliente */}
          <Pressable
            onPress={() => {
              // Navegar para Apoio ao Cliente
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
            alignItems: 'center',
            paddingHorizontal: 20,
            paddingTop: 24,
            paddingBottom: 95,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Título: Construção */}
          <Text className="text-center text-[26px] font-extrabold text-[#193553] tracking-tight mb-8">
            Construção
          </Text>

          {/* =====================================================================
              GRELHA DE BOLINHAS DOS PROFISSIONAIS DE CONSTRUÇÃO
              ===================================================================== */}
          <View className="w-full max-w-[360px] flex-row flex-wrap justify-between">
            {PROFISSOES_CONSTRUCAO.map((item) => (
              <View key={item.id} className="w-[30%] items-center mb-8">
                <Pressable
                  onPress={() => {
                    router.push(`/especialistas?categoriaId=${item.id}&categoriaNome=${encodeURIComponent(item.nome)}`);
                  }}
                  className="h-[74px] w-[74px] rounded-full bg-[#DCE7F0] items-center justify-center active:opacity-75 shadow-sm"
                >
                  <MaterialCommunityIcons name={item.iconName} size={36} color="#193553" />
                </Pressable>
                <Text
                  numberOfLines={2}
                  className="mt-2 text-center text-[13px] font-medium text-[#193553] leading-4"
                >
                  {item.nome}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* =====================================================================
            FAB: BOTÃO FLUTUANTE DE ASSISTENTE / IA
            ===================================================================== */}
        <View className="absolute bottom-[76px] right-5 z-20">
          <Pressable
            onPress={() => router.push('/assistente-ia' as any)}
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
            {/* Tab 1: Home (Inativo) */}
            <Pressable
              onPress={() => router.push('/home')}
              className="items-center justify-center p-2 active:opacity-75"
            >
              <Ionicons name="home-outline" size={23} color="#193553" />
            </Pressable>

            {/* Tab 2: Construção (Ativo - Selecionado com fundo laranja escuro) */}
            <Pressable
              onPress={() => {
                // Já estamos na página de construção
              }}
              className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
            >
              <MaterialCommunityIcons name="hard-hat" size={24} color="#193553" />
            </Pressable>

            {/* Tab 3: Design de Interiores (Sofá com candeeiro) */}
            <Pressable
              onPress={() => {
                // Futuro: ecrã interiores
              }}
              className="items-center justify-center p-2 active:opacity-75"
            >
              <MaterialCommunityIcons name="sofa-outline" size={24} color="#193553" />
            </Pressable>

            {/* Tab 4: Agenda / Calendário */}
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
