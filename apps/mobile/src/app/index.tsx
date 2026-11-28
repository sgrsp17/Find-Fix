import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

export default function Home() {
  return (
    <SafeAreaView className="flex-1 bg-[#FFFCF5]" edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View className="w-full max-w-[402px] items-center py-4">
          {/* Topo: Logótipo Find&Fix */}
          <View className="items-center mt-2">
            <Image
              source={require('../../assets/images/logo-findfix.png')}
              style={{ width: 181, height: 62 }}
              resizeMode="contain"
            />
          </View>

          {/* Título & Slogan */}
          <View className="items-center mt-10">
            <Text className="text-center text-[26px] font-extrabold text-[#193553] tracking-tight">
              Don’t Know Who To Call?
            </Text>
            <Text className="text-center text-[28px] font-extrabold text-[#FF803E] tracking-tight mt-1">
              Find &amp; Fix<Text className="text-[#193553]">.</Text>
            </Text>
          </View>

          {/* Grelha de Cápsulas (sem margem horizontal para ir até às extremidades) */}
          <View className="w-full items-center mt-9">
            <Image
              source={require('../../assets/images/landing-pills.png')}
              style={{ width: '100%', maxWidth: 402, aspectRatio: 402 / 356 }}
              resizeMode="contain"
            />
          </View>

          {/* Ações Inferiores: Botão Entrar + Link de Registo */}
          <View className="items-center mt-10 w-full pb-6">
            <Pressable
              onPress={() => router.push('/login')}
              className="h-[54px] w-[270px] items-center justify-center rounded-full bg-[#2E4F73] active:opacity-85 shadow-sm"
            >
              <Text className="text-[18px] font-bold text-white tracking-wide">Entrar</Text>
            </Pressable>

            {/* Link Não tens conta? Regista-te aqui */}
            <Pressable
              onPress={() => router.push('/escolha-registo')}
              className="mt-3 flex-row items-center active:opacity-75"
            >
              <Text className="text-[14px] italic text-[#193553]">Não tens conta? </Text>
              <Text className="text-[14px] font-semibold text-[#FF803E] underline">
                Regista-te aqui
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
