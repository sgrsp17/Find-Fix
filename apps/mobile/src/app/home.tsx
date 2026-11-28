import { useEffect } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

export default function HomeDashboard() {
  const { isLoading, isAuthenticated, user } = useRequireAuth();

  useEffect(() => {
    if (user?.tipo === 'profissional') {
      router.replace('/home-profissional' as any);
    }
  }, [user]);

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
          {/* Ícone de Apoio ao Cliente (Headset no círculo laranja) */}
          <Pressable
            onPress={() => {
              // Navegar para Apoio ao Cliente
            }}
            className="h-11 w-11 items-center justify-center rounded-full bg-[#FF8E4D] active:opacity-75 shadow-sm"
          >
            <Ionicons name="headset-outline" size={24} color="#193553" />
          </Pressable>

          {/* Logótipo Find&Fix Central */}
          <Image
            source={require('../../assets/images/logo-findfix.png')}
            style={{ width: 140, height: 48 }}
            resizeMode="contain"
          />

          {/* Ícone de Mensagens (Círculo laranja com badge "2") */}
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
          CORPO PRINCIPAL COM SCROLLVIEW (Fundo Creme #FFFCF5)
          ========================================================================= */}
      <View className="flex-1 bg-[#FFFCF5]">
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: 'center',
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 95,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Título Principal */}
          <Text className="text-center text-[21px] font-extrabold text-[#193553] leading-7 mb-5 max-w-[320px]">
            Procura o especialista mais indicado para ti!
          </Text>

          {/* =====================================================================
              CARD 1: CONSTRUÇÃO
              ===================================================================== */}
          <Pressable
            onPress={() => router.push('/construcao')}
            className="w-full max-w-[360px] rounded-2xl overflow-hidden mb-5 shadow-sm active:opacity-95"
            style={{ backgroundColor: '#FFF0E6' }}
          >
            {/* Imagem do Card Construção */}
            <View className="relative w-full h-[135px]">
              <Image
                source={require('../../assets/images/card-construcao-user.jpg')}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
              {/* Badge: CONSTRUÇÃO */}
              <View className="absolute top-3 left-3 rounded-md bg-[#FFA46B] px-3 py-1 shadow-sm">
                <Text className="text-[11px] font-bold text-[#193553] tracking-wider">
                  CONSTRUÇÃO
                </Text>
              </View>
            </View>

            {/* Conteúdo textual */}
            <View className="p-4">
              <View className="flex-row items-center mb-1">
                <Text className="text-[19px] font-extrabold text-[#193553]">
                  Construção
                </Text>
                <Text className="text-[19px] font-bold text-[#193553] ml-2">›</Text>
              </View>
              <Text className="text-[13px] text-[#525F6E] leading-[18px]">
                Arquitetos, engenheiros, carpinteiros e especialistas para reformas, obras e acabamentos.
              </Text>
              <Pressable
                onPress={() => router.push('/construcao')}
                className="mt-2.5 self-start active:opacity-75"
              >
                <Text className="text-[13px] font-semibold text-[#193553] underline">
                  Ver especialistas
                </Text>
              </Pressable>
            </View>
          </Pressable>

          {/* =====================================================================
              CARD 2: DESIGN DE INTERIORES
              ===================================================================== */}
          <Pressable
            onPress={() => {
              // Navegar para especialistas de interiores
            }}
            className="w-full max-w-[360px] rounded-2xl overflow-hidden mb-5 shadow-sm active:opacity-95"
            style={{ backgroundColor: '#EEF3F8' }}
          >
            {/* Imagem do Card Interiores */}
            <View className="relative w-full h-[135px]">
              <Image
                source={require('../../assets/images/card-interiores-user.png')}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
              {/* Badge: INTERIORES */}
              <View className="absolute top-3 left-3 rounded-md bg-[#193553] px-3 py-1 shadow-sm">
                <Text className="text-[11px] font-bold text-white tracking-wider">
                  INTERIORES
                </Text>
              </View>
            </View>

            {/* Conteúdo textual */}
            <View className="p-4">
              <View className="flex-row items-center mb-1">
                <Text className="text-[19px] font-extrabold text-[#193553]">
                  Design de interiores
                </Text>
                <Text className="text-[19px] font-bold text-[#193553] ml-2">›</Text>
              </View>
              <Text className="text-[13px] text-[#525F6E] leading-[18px]">
                Decoração, mobiliário, iluminação e layout para espaços mais funcionais e bonitos.
              </Text>
              <Pressable className="mt-2.5 self-start active:opacity-75">
                <Text className="text-[13px] font-semibold text-[#193553] underline">
                  Ver especialistas
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </ScrollView>

        {/* =====================================================================
            FAB: BOTÃO FLUTUANTE DE ASSISTENTE / IA (Canto inferior direito)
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
            {/* Tab 1: Home (Ativo - selecionado com fundo laranja escuro) */}
            <Pressable
              onPress={() => router.push('/home')}
              className="h-[38px] w-[50px] items-center justify-center rounded-full bg-[#FF7E36] active:opacity-85"
            >
              <Ionicons name="home-outline" size={23} color="#193553" />
            </Pressable>

            {/* Tab 2: Construção (Capacete / Hard-hat) */}
            <Pressable
              onPress={() => router.push('/construcao')}
              className="items-center justify-center p-2 active:opacity-75"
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
