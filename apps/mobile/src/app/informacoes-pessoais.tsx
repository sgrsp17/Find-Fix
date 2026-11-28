import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

export default function PaginaInformacoesPessoais() {
  const { isLoading: authLoading, isAuthenticated, user } = useRequireAuth();

  if (authLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  const nomeExibicao = user?.nome || 'Sofia Martins';

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/perfil' as any);
    }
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
          {/* Linha de Navegação: < Voltar e Título */}
          <View className="relative w-full items-center justify-center mb-6">
            <Pressable
              onPress={handleBack}
              className="absolute left-0 p-1 -ml-1 active:opacity-70"
            >
              <Text className="text-[26px] font-bold text-[#193553]">‹</Text>
            </Pressable>
            <Text className="text-center text-[22px] font-extrabold text-[#193553] tracking-tight">
              Informações pessoais
            </Text>
          </View>

          {/* Secção de Fotografia de Perfil */}
          <View className="flex-row items-center mb-7">
            <View className="relative">
              <View className="h-20 w-20 rounded-full bg-[#DCE7F0] items-center justify-center">
                <Ionicons name="person-outline" size={42} color="#193553" />
              </View>
              {/* Badge da câmara */}
              <View className="absolute bottom-0 right-0 h-6 w-6 rounded-full bg-[#2B4E73] items-center justify-center border-2 border-[#FFFCF5]">
                <Ionicons name="camera" size={12} color="#FFFFFF" />
              </View>
            </View>

            <View className="ml-4">
              <Text className="text-[18px] font-extrabold text-[#193553]">
                {nomeExibicao}
              </Text>
              <Pressable
                onPress={() => {
                  // Upload de foto de perfil
                }}
                className="mt-1 active:opacity-75"
              >
                <Text className="text-[13px] font-semibold text-[#2B4E73] underline">
                  Adicionar fotografia
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Secção: Completar perfil + Badge */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-[16px] font-bold text-[#193553]">
              Completar perfil
            </Text>
            <View className="rounded-full bg-[#FCE8DC] px-2.5 py-0.5">
              <Text className="text-[11px] font-semibold text-[#193553]">
                4 dados em falta
              </Text>
            </View>
          </View>

          {/* Lista de Campos Detalhados */}
          <View className="w-full">
            {/* Campo 1: Telemóvel */}
            <Pressable
              onPress={() => {
                // Editar telemóvel
              }}
              className="py-3.5 border-b border-[#F0F2F5] flex-row items-center justify-between active:opacity-70"
            >
              <View className="flex-row items-center">
                <Ionicons name="call-outline" size={18} color="#193553" />
                <Text className="ml-3 text-[14px] font-medium text-[#193553]">
                  Número de telemóvel
                </Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-[13px] font-semibold text-[#2B4E73] mr-1">
                  Adicionar
                </Text>
                <Ionicons name="chevron-forward" size={14} color="#2B4E73" />
              </View>
            </Pressable>

            {/* Campo 2: Data de nascimento */}
            <Pressable
              onPress={() => {
                // Editar data nascimento
              }}
              className="py-3.5 border-b border-[#F0F2F5] flex-row items-center justify-between active:opacity-70"
            >
              <View className="flex-row items-center">
                <Ionicons name="calendar-outline" size={18} color="#193553" />
                <Text className="ml-3 text-[14px] font-medium text-[#193553]">
                  Data de nascimento
                </Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-[13px] font-semibold text-[#2B4E73] mr-1">
                  Adicionar
                </Text>
                <Ionicons name="chevron-forward" size={14} color="#2B4E73" />
              </View>
            </Pressable>

            {/* Campo 3: Nacionalidade */}
            <Pressable
              onPress={() => {
                // Editar nacionalidade
              }}
              className="py-3.5 border-b border-[#F0F2F5] flex-row items-center justify-between active:opacity-70"
            >
              <View className="flex-row items-center">
                <Ionicons name="globe-outline" size={18} color="#193553" />
                <Text className="ml-3 text-[14px] font-medium text-[#193553]">
                  Nacionalidade
                </Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-[13px] font-semibold text-[#2B4E73] mr-1">
                  Adicionar
                </Text>
                <Ionicons name="chevron-forward" size={14} color="#2B4E73" />
              </View>
            </Pressable>

            {/* Campo 4: Localização */}
            <Pressable
              onPress={() => {
                // Editar localização
              }}
              className="py-3.5 border-b border-[#F0F2F5] flex-row items-center justify-between active:opacity-70"
            >
              <View className="flex-row items-center">
                <Ionicons name="location-outline" size={18} color="#193553" />
                <Text className="ml-3 text-[14px] font-medium text-[#193553]">
                  Localização
                </Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-[13px] font-semibold text-[#2B4E73] mr-1">
                  Adicionar
                </Text>
                <Ionicons name="chevron-forward" size={14} color="#2B4E73" />
              </View>
            </Pressable>
          </View>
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

            {/* Tab 5: Perfil (ATIVO) */}
            <Pressable
              onPress={() => router.push('/perfil' as any)}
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
