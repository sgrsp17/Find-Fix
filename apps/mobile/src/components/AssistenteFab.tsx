import { Image, Pressable, View } from 'react-native';
import { router } from 'expo-router';

/**
 * Botão flutuante que abre o Assistente IA. Só se usa nos ecrãs principais da área do cliente
 * (home, construção, especialistas, marcações, mensagens e perfil), por cima da barra inferior.
 */
export function AssistenteFab() {
  return (
    <View className="absolute bottom-[76px] right-5 z-20">
      <Pressable
        onPress={() => router.push('/assistente' as any)}
        accessibilityRole="button"
        accessibilityLabel="Abrir o Assistente IA"
        className="rounded-full active:opacity-85 shadow-md"
        style={{ borderRadius: 26 }}
      >
        <Image
          source={require('../../assets/images/fab-assistant.png')}
          style={{ width: 52, height: 52 }}
          resizeMode="contain"
        />
      </Pressable>
    </View>
  );
}
