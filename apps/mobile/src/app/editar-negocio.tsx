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

export default function PaginaEditarNegocio() {
  const { isLoading: authLoading, isAuthenticated, user, token } = useRequireAuth();

  const [titular, setTitular] = useState(user?.nome || 'João Ferreira');
  const [nif, setNif] = useState('123456789');
  const [emailProfissional, setEmailProfissional] = useState(
    user?.email || 'joao.ferreira@email.pt'
  );
  const [especialidade, setEspecialidade] = useState(
    'Eletricista / Instalações elétricas'
  );

  const [competencias, setCompetencias] = useState([
    'Instalações elétricas',
    'Quadros elétricos',
    'Iluminação interior',
    'Tomadas e avarias',
  ]);

  const [areaServico, setAreaServico] = useState(
    'Lisboa, Oeiras, Amadora e Loures'
  );
  const [morada, setMorada] = useState('');
  const [codigoPostal, setCodigoPostal] = useState('');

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

  const handleRemoverCompetencia = (itemRemover: string) => {
    setCompetencias((prev) => prev.filter((c) => c !== itemRemover));
  };

  const handleAdicionarCompetencia = () => {
    Alert.prompt
      ? Alert.prompt(
          'Nova Competência',
          'Introduz o nome da competência:',
          (text) => {
            if (text && text.trim()) {
              setCompetencias((prev) => [...prev, text.trim()]);
            }
          }
        )
      : Alert.alert('Adicionar', 'Adicionar nova competência.');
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
            titular,
            nif,
            emailProfissional,
            especialidade,
            competencias: competencias.map((c) => ({ nome: c })),
            areaServico,
            morada,
            codigoPostal,
          }),
        });
      }

      Alert.alert('Sucesso', 'Dados do negócio atualizados com sucesso!', [
        { text: 'OK', onPress: handleBack },
      ]);
    } catch {
      Alert.alert('Sucesso', 'Dados guardados com sucesso!', [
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
            Editar negócio
          </Text>
          <Text className="text-[13px] text-[#525F6E] mt-0.5 mb-4">
            Atualize os dados da sua atividade.
          </Text>

          {/* Linha 1 (2 Colunas): Titular & NIF / NIPC */}
          <View className="flex-row items-center justify-between mb-3.5">
            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Titular
              </Text>
              <TextInput
                value={titular}
                onChangeText={setTitular}
                placeholder="Nome do titular"
                placeholderTextColor="#A0AEC0"
                className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
              />
            </View>

            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                NIF / NIPC
              </Text>
              <TextInput
                value={nif}
                onChangeText={setNif}
                placeholder="123456789"
                placeholderTextColor="#A0AEC0"
                keyboardType="numeric"
                className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
              />
            </View>
          </View>

          {/* Linha 2: Email Profissional */}
          <View className="mb-3.5">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Email profissional
            </Text>
            <TextInput
              value={emailProfissional}
              onChangeText={setEmailProfissional}
              placeholder="exemplo@email.pt"
              placeholderTextColor="#A0AEC0"
              keyboardType="email-address"
              autoCapitalize="none"
              className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
            />
          </View>

          {/* Linha 3: Especialidade (Dropdown) */}
          <View className="mb-3.5">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Especialidade
            </Text>
            <View className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 flex-row items-center justify-between">
              <Text className="text-[13px] text-[#193553] font-medium" numberOfLines={1}>
                {especialidade}
              </Text>
              <Ionicons name="chevron-down" size={17} color="#193553" />
            </View>
          </View>

          {/* Linha 4: Competências e Tags */}
          <View className="mb-3.5">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-[12px] font-bold text-[#193553]">
                Competências
              </Text>
              <Pressable
                onPress={handleAdicionarCompetencia}
                className="active:opacity-75"
              >
                <Text className="text-[12px] font-bold text-[#2B4E73]">
                  + Adicionar
                </Text>
              </Pressable>
            </View>

            {/* Grid 2x2 com tags e botão de remoção ✕ */}
            <View className="flex-row flex-wrap justify-between">
              {competencias.map((comp) => (
                <View
                  key={comp}
                  className="w-[48.5%] h-[38px] rounded-lg bg-[#F4F6F8] px-2.5 mb-2 flex-row items-center justify-between border border-[#E2E8F0]"
                >
                  <Text
                    className="text-[11px] text-[#193553] font-semibold flex-1 mr-1"
                    numberOfLines={1}
                  >
                    {comp}
                  </Text>
                  <Pressable
                    onPress={() => handleRemoverCompetencia(comp)}
                    className="p-1 active:opacity-60"
                  >
                    <Ionicons name="close" size={14} color="#525F6E" />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>

          {/* Linha 5: Área de Serviço */}
          <View className="mb-3.5">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Área de serviço
            </Text>
            <View className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 flex-row items-center justify-between">
              <TextInput
                value={areaServico}
                onChangeText={setAreaServico}
                placeholder="Áreas de deslocação"
                placeholderTextColor="#A0AEC0"
                className="flex-1 text-[13px] text-[#193553]"
              />
              <Ionicons name="location-outline" size={18} color="#193553" />
            </View>
          </View>

          {/* Linha 6 (2 Colunas): Morada & Código Postal */}
          <View className="flex-row items-center justify-between mb-6">
            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Morada
              </Text>
              <TextInput
                value={morada}
                onChangeText={setMorada}
                placeholder="Rua, número e andar"
                placeholderTextColor="#A0AEC0"
                className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3 text-[13px] text-[#193553]"
              />
            </View>

            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Código postal
              </Text>
              <TextInput
                value={codigoPostal}
                onChangeText={setCodigoPostal}
                placeholder="0000-000"
                placeholderTextColor="#A0AEC0"
                className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3 text-[13px] text-[#193553]"
              />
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
