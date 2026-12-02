import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

export default function EscolhaRegisto() {
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFFCF5]" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View className="w-full max-w-[402px] flex-1 items-center pt-2">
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

          {/* Grelha de Cápsulas */}
          <View className="w-full items-center mt-9">
            <Image
              source={require('../../assets/images/landing-pills.png')}
              style={{ width: '100%', maxWidth: 402, aspectRatio: 402 / 356 }}
              resizeMode="contain"
            />
          </View>

          {/* Gaveta Inferior (Bottom Sheet #193553) a sobrepor a base das cápsulas */}
          {/* flex-1: a gaveta azul cresce até ao fim do ecrã, sem deixar uma faixa creme em baixo */}
          <View className="w-full flex-1 bg-[#193553] rounded-t-[28px] -mt-10 pt-4 px-6 pb-10 items-center">
            {/* Botão < Voltar */}
            <View className="w-full max-w-[270px] mb-3">
              <Pressable
                onPress={handleBack}
                className="flex-row items-center py-1 active:opacity-75 self-start"
              >
                <Text className="text-[15px] font-medium text-[#8EA2B6]">{'< Voltar'}</Text>
              </Pressable>
            </View>

            {/* Botão 1: Registar */}
            <Pressable
              onPress={() => router.push('/registo-cliente')}
              className="h-[54px] w-[270px] items-center justify-center rounded-full bg-[#2E4E71] active:opacity-85 shadow-sm"
            >
              <Text className="text-[18px] font-bold text-white tracking-wide">Registar</Text>
            </Pressable>

            {/* Botão 2: Registar como especialista */}
            <Pressable
              onPress={() => router.push('/registo-empresa')}
              className="h-[54px] w-[270px] items-center justify-center rounded-full bg-[#AEBECF] active:opacity-85 shadow-sm mt-3.5"
            >
              <Text className="text-[17px] font-bold text-white tracking-wide">
                Registar como especialista
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
