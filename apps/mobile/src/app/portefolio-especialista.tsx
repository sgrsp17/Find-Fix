import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

export default function PaginaPortefolioEspecialista() {
  const { isLoading: authLoading, isAuthenticated } = useRequireAuth();
  const params = useLocalSearchParams<{
    id?: string;
    nome?: string;
    especialidade?: string;
    localizacao?: string;
    classificacao?: string;
    totalAvaliacoes?: string;
  }>();

  const nome = params.nome || 'João Ferreira';
  const especialidade = params.especialidade || 'Eletricista · Instalações elétricas';
  const localizacao = params.localizacao || 'Lisboa';
  const classificacao = params.classificacao || '4,9';
  const totalAvaliacoes = params.totalAvaliacoes || '38';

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
      router.replace('/especialistas');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* Header Superior Pêssego com Logótipo Central */}
      <View className="bg-[#FFC09F] items-center justify-center py-3 shadow-xs z-10">
        <Pressable onPress={() => router.push('/home')} className="active:opacity-80">
          <Image
            source={require('../../assets/images/logo-findfix.png')}
            style={{ width: 140, height: 46 }}
            resizeMode="contain"
          />
        </Pressable>
      </View>

      {/* Corpo Principal Creme */}
      <View className="flex-1 bg-[#FFFCF5]">
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 40,
          }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Link Voltar: < Perfil do especialista */}
          <Pressable
            onPress={handleBack}
            className="flex-row items-center mb-3 active:opacity-75 -ml-1"
          >
            <Ionicons name="chevron-back" size={17} color="#2B4E73" />
            <Text className="text-[14px] font-semibold text-[#2B4E73] ml-0.5">
              Perfil do especialista
            </Text>
          </Pressable>

          {/* Título Principal */}
          <Text className="text-[24px] font-extrabold text-[#193553] tracking-tight mb-5">
            Portefólio do especialista
          </Text>

          {/* Card Resumo do Especialista */}
          <View className="w-full rounded-2xl bg-[#F4F6F8] p-3.5 mb-6 flex-row items-center border border-[#E9EFF5]">
            <View className="h-13 w-13 rounded-full overflow-hidden bg-[#DCE7F0] mr-3 shadow-xs border border-white">
              <Image
                source={require('../../assets/images/avatar-joao.png')}
                style={{ width: 52, height: 52 }}
                resizeMode="cover"
              />
            </View>

            <View className="flex-1">
              <Text className="text-[16px] font-extrabold text-[#193553]">
                {nome}
              </Text>
              <Text className="text-[12px] text-[#525F6E] mt-0.5" numberOfLines={1}>
                {especialidade}
              </Text>
              <View className="flex-row items-center mt-1">
                <Ionicons name="location-sharp" size={12} color="#525F6E" />
                <Text className="text-[12px] text-[#525F6E] ml-1">
                  {localizacao} ·{' '}
                  <Text className="font-bold text-[#193553]">
                    {classificacao} ({totalAvaliacoes} avaliações)
                  </Text>
                </Text>
              </View>
            </View>
          </View>

          {/* Secção: Projetos publicados e Contador 0 */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-[16px] font-extrabold text-[#193553]">
              Projetos publicados
            </Text>
            <View className="rounded-md bg-[#EDF2F7] px-2.5 py-0.5">
              <Text className="text-[12px] font-bold text-[#525F6E]">0</Text>
            </View>
          </View>

          {/* Card Empty State: Ainda sem trabalhos publicados */}
          <View className="w-full rounded-2xl bg-[#FFFCF5] border border-[#CBD5E1] p-6 items-center justify-center my-2 min-h-[220px]">
            {/* Ícone Redondo Pêssego */}
            <View className="h-18 w-18 rounded-full bg-[#FDE8DC] items-center justify-center mb-4">
              <Ionicons name="images-outline" size={32} color="#FF803E" />
            </View>

            {/* Título do Empty State */}
            <Text className="text-[17px] font-extrabold text-[#193553] text-center mb-2">
              Ainda sem trabalhos publicados
            </Text>

            {/* Descrição */}
            <Text className="text-[13px] text-[#525F6E] text-center leading-relaxed px-3">
              O {nome} ainda não publicou trabalhos no seu portefólio. Quando o fizer, poderá consultá-los aqui.
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
