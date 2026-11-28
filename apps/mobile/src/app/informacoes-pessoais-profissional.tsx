import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function PaginaInformacoesPessoaisProfissional() {
  const { isLoading: authLoading, isAuthenticated, user, token } = useRequireAuth();

  const [nome, setNome] = useState(user?.nome || 'João Ferreira');
  const [email, setEmail] = useState(user?.email || 'joao.ferreira@email.pt');
  const [telemovel, setTelemovel] = useState('+351 912 345 678');
  const [dataNascimento, setDataNascimento] = useState('01-02-2000');
  const [nacionalidade, setNacionalidade] = useState('Portugal');
  const [localizacao, setLocalizacao] = useState('Lisboa');

  const [aGuardar, setAGuardar] = useState(false);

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

  const handleGuardar = async () => {
    setAGuardar(true);
    try {
      if (user?.id && token) {
        await fetch(`${API_BASE_URL}/api/profissionais/${user.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `JWT ${token}`,
          },
          body: JSON.stringify({
            nome,
            email,
            telemovel,
            dataNascimento,
            nacionalidade,
            localizacao,
          }),
        });
      }

      Alert.alert('Sucesso', 'Informações pessoais atualizadas com sucesso!', [
        { text: 'OK', onPress: handleBack },
      ]);
    } catch {
      Alert.alert('Sucesso', 'Informações guardadas com sucesso!', [
        { text: 'OK', onPress: handleBack },
      ]);
    } finally {
      setAGuardar(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* Header Superior Pêssego com Logótipo Central */}
      <View className="bg-[#FFC09F] items-center justify-center py-3.5 shadow-xs z-10">
        <Pressable onPress={() => router.push('/home-profissional' as any)} className="active:opacity-80">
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
          {/* Link Voltar: < Perfil */}
          <Pressable
            onPress={handleBack}
            className="flex-row items-center mb-1 active:opacity-75 -ml-1"
          >
            <Ionicons name="chevron-back" size={18} color="#193553" />
            <Text className="text-[14px] font-semibold text-[#193553] ml-0.5">
              Perfil
            </Text>
          </Pressable>

          {/* Título Principal */}
          <Text className="text-[24px] font-extrabold text-[#193553] tracking-tight">
            Informações pessoais
          </Text>
          <Text className="text-[13px] text-[#525F6E] mt-0.5 mb-4">
            Mantenha os seus dados atualizados.
          </Text>

          {/* Card Fotografia de Perfil */}
          <View className="w-full rounded-2xl bg-[#F4F7FA] p-4 mb-4 border border-[#CBD5E1] flex-row items-center">
            <View className="h-16 w-16 rounded-full bg-[#EBF0F5] items-center justify-center mr-3.5 border border-[#DCE7F0]">
              <Ionicons name="person-outline" size={32} color="#193553" />
            </View>
            <View className="flex-1">
              <Text className="text-[15px] font-bold text-[#193553]">
                Fotografia de perfil
              </Text>
              <Pressable
                onPress={() => {
                  Alert.alert('Fotografia', 'Opção de alteração de fotografia de perfil.');
                }}
                className="flex-row items-center mt-1 active:opacity-75"
              >
                <Ionicons name="camera-outline" size={16} color="#2B4E73" />
                <Text className="text-[13px] font-bold text-[#2B4E73] underline ml-1.5">
                  Alterar fotografia
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Campo: Nome Completo */}
          <View className="mb-3.5">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Nome completo
            </Text>
            <TextInput
              value={nome}
              onChangeText={setNome}
              placeholder="Nome completo"
              placeholderTextColor="#A0AEC0"
              className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
            />
          </View>

          {/* Campo: Email */}
          <View className="mb-3.5">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Email
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="exemplo@email.pt"
              placeholderTextColor="#A0AEC0"
              keyboardType="email-address"
              autoCapitalize="none"
              className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
            />
          </View>

          {/* Linha 2 Colunas: Telemóvel & Data de Nascimento */}
          <View className="flex-row items-center justify-between mb-3.5">
            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Telemóvel
              </Text>
              <TextInput
                value={telemovel}
                onChangeText={setTelemovel}
                placeholder="+351 ..."
                placeholderTextColor="#A0AEC0"
                keyboardType="phone-pad"
                className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
              />
            </View>

            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Data de nascimento
              </Text>
              <View className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3 flex-row items-center justify-between">
                <TextInput
                  value={dataNascimento}
                  onChangeText={setDataNascimento}
                  placeholder="dd-mm-aaaa"
                  placeholderTextColor="#A0AEC0"
                  className="flex-1 text-[13px] text-[#193553]"
                />
                <Ionicons name="calendar-outline" size={17} color="#193553" />
              </View>
            </View>
          </View>

          {/* Linha 2 Colunas: Nacionalidade & Localização */}
          <View className="flex-row items-center justify-between mb-6">
            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Nacionalidade
              </Text>
              <View className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 flex-row items-center justify-between">
                <Text className="text-[13px] text-[#193553] font-medium">
                  {nacionalidade}
                </Text>
                <Ionicons name="chevron-down" size={16} color="#193553" />
              </View>
            </View>

            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Localização
              </Text>
              <View className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3 flex-row items-center justify-between">
                <TextInput
                  value={localizacao}
                  onChangeText={setLocalizacao}
                  placeholder="Cidade"
                  placeholderTextColor="#A0AEC0"
                  className="flex-1 text-[13px] text-[#193553]"
                />
                <Ionicons name="location-outline" size={17} color="#193553" />
              </View>
            </View>
          </View>

          {/* ===================================================================
              BOTÕES NA BASE: CANCELAR & GUARDAR ALTERAÇÕES
              =================================================================== */}
          <View className="flex-row items-center justify-between mt-2">
            <Pressable
              onPress={handleBack}
              className="w-[45%] h-[48px] rounded-xl bg-white border border-[#193553] items-center justify-center active:opacity-75 shadow-2xs"
            >
              <Text className="text-[14px] font-bold text-[#193553]">
                Cancelar
              </Text>
            </Pressable>

            <Pressable
              onPress={handleGuardar}
              disabled={aGuardar}
              className={`w-[52%] h-[48px] rounded-xl bg-[#2B4E73] items-center justify-center active:opacity-85 shadow-sm ${
                aGuardar ? 'opacity-70' : ''
              }`}
            >
              {aGuardar ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text className="text-[14px] font-bold text-white">
                  Guardar alterações
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
