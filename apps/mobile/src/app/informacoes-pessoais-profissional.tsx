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
import type { PersonalInfoForm } from '@findfix/shared';
import { useRequireAuth } from '../hooks/useRequireAuth';
import { usePerfil } from '../hooks/usePerfil';
import { SugestoesPais } from '../components/SugestoesPais';

export default function PaginaInformacoesPessoaisProfissional() {
  const { isLoading: authLoading, isAuthenticated, user } = useRequireAuth();
  const { dados, aCarregar, erro, carregar, guardar } = usePerfil();

  // Só passa a existir quando o utilizador edita, para o recarregamento não apagar o que escreveu.
  const [formulario, setFormulario] = useState<PersonalInfoForm | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  if (authLoading || !isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  const valores = formulario ?? dados;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/perfil-profissional' as any);
    }
  };

  const atualizarCampo = (campo: keyof PersonalInfoForm, texto: string) => {
    if (!valores) return;
    setMensagemSucesso(null);
    setFormulario({ ...valores, [campo]: texto });
  };

  const handleGuardar = async () => {
    if (!valores || aGuardar) return;
    setMensagemErro(null);
    setMensagemSucesso(null);
    setAGuardar(true);
    const falha = await guardar(valores);
    setAGuardar(false);
    if (falha) {
      setMensagemErro(falha);
      return;
    }
    setFormulario(null);
    setMensagemSucesso('Informações pessoais atualizadas com sucesso!');
    setTimeout(handleBack, 1200);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* Header Superior Pêssego com Logótipo Central */}
      <View className="bg-[#FFC09F] items-center justify-center py-3.5 shadow-xs z-10">
        <Pressable
          onPress={() => router.push('/home-profissional' as any)}
          className="active:opacity-80"
        >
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
            <Text className="text-[14px] font-semibold text-[#193553] ml-0.5">Perfil</Text>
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
              <Text className="text-[15px] font-bold text-[#193553]">Fotografia de perfil</Text>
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

          {!valores ? (
            /* Ainda sem dados: a carregar ou com erro */
            <View className="items-center mt-6">
              {aCarregar ? (
                <ActivityIndicator size="large" color="#FF803E" />
              ) : (
                <>
                  <Text className="text-[14px] text-[#525F6E] text-center mb-4">
                    {erro ?? 'Não foi possível carregar o teu perfil.'}
                  </Text>
                  <Pressable
                    onPress={carregar}
                    className="h-[44px] px-6 items-center justify-center rounded-xl bg-[#2B4E73] active:opacity-85"
                  >
                    <Text className="text-[14px] font-bold text-white">Tentar novamente</Text>
                  </Pressable>
                </>
              )}
            </View>
          ) : (
            <>
              {/* Campo: Nome Completo */}
              <View className="mb-3.5">
                <Text className="text-[12px] font-bold text-[#193553] mb-1.5">Nome completo</Text>
                <TextInput
                  value={valores.nome}
                  onChangeText={(texto) => atualizarCampo('nome', texto)}
                  placeholder="Nome completo"
                  placeholderTextColor="#A0AEC0"
                  accessibilityLabel="Nome completo"
                  className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
                />
              </View>

              {/* Email: só se altera em "Dados de acesso", onde é pedida a palavra-passe */}
              <View className="mb-3.5">
                <Text className="text-[12px] font-bold text-[#193553] mb-1.5">Email</Text>
                <Pressable
                  onPress={() => router.push('/dados-acesso' as any)}
                  className="h-[46px] rounded-xl bg-[#F4F7FA] border border-[#CBD5E1] px-3.5 flex-row items-center justify-between active:opacity-75"
                >
                  <Text className="text-[13px] text-[#525F6E] flex-1" numberOfLines={1}>
                    {user?.email}
                  </Text>
                  <Text className="text-[12px] font-bold text-[#2B4E73] ml-2">Alterar</Text>
                </Pressable>
              </View>

              {/* Linha 2 Colunas: Telemóvel & Data de Nascimento */}
              <View className="flex-row items-center justify-between mb-3.5">
                <View className="w-[48%]">
                  <Text className="text-[12px] font-bold text-[#193553] mb-1.5">Telemóvel</Text>
                  <TextInput
                    value={valores.telemovel}
                    onChangeText={(texto) => atualizarCampo('telemovel', texto)}
                    placeholder="+351 ..."
                    placeholderTextColor="#A0AEC0"
                    keyboardType="phone-pad"
                    accessibilityLabel="Telemóvel"
                    className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
                  />
                </View>

                <View className="w-[48%]">
                  <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                    Data de nascimento
                  </Text>
                  <View className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3 flex-row items-center justify-between">
                    <TextInput
                      value={valores.dataNascimento}
                      onChangeText={(texto) => atualizarCampo('dataNascimento', texto)}
                      placeholder="dd/mm/aaaa"
                      placeholderTextColor="#A0AEC0"
                      keyboardType="numbers-and-punctuation"
                      accessibilityLabel="Data de nascimento"
                      className="flex-1 text-[13px] text-[#193553]"
                    />
                    <Ionicons name="calendar-outline" size={17} color="#193553" />
                  </View>
                </View>
              </View>

              {/* Linha 2 Colunas: Nacionalidade & Localização */}
              <View className="flex-row items-start justify-between mb-6">
                <View className="w-[48%]">
                  <Text className="text-[12px] font-bold text-[#193553] mb-1.5">Nacionalidade</Text>
                  <TextInput
                    value={valores.nacionalidade}
                    onChangeText={(texto) => atualizarCampo('nacionalidade', texto)}
                    placeholder="País"
                    placeholderTextColor="#A0AEC0"
                    accessibilityLabel="Nacionalidade"
                    className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
                  />
                  <SugestoesPais
                    texto={valores.nacionalidade}
                    onEscolher={(pais) => atualizarCampo('nacionalidade', pais)}
                  />
                </View>

                <View className="w-[48%]">
                  <Text className="text-[12px] font-bold text-[#193553] mb-1.5">Localização</Text>
                  <View className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3 flex-row items-center justify-between">
                    <TextInput
                      value={valores.localidade}
                      onChangeText={(texto) => atualizarCampo('localidade', texto)}
                      placeholder="Cidade"
                      placeholderTextColor="#A0AEC0"
                      accessibilityLabel="Localização"
                      className="flex-1 text-[13px] text-[#193553]"
                    />
                    <Ionicons name="location-outline" size={17} color="#193553" />
                  </View>
                </View>
              </View>

              {/* Mensagens de Erro ou Sucesso */}
              {mensagemErro && (
                <View className="mb-4 rounded-xl bg-[#FDE8E8] border border-[#F8B4B4] p-3 flex-row items-center">
                  <Ionicons name="alert-circle" size={18} color="#E02424" />
                  <Text className="ml-2 text-[13px] text-[#E02424] flex-1">{mensagemErro}</Text>
                </View>
              )}

              {mensagemSucesso && (
                <View className="mb-4 rounded-xl bg-[#DEF7EC] border border-[#BCF0DA] p-3 flex-row items-center">
                  <Ionicons name="checkmark-circle" size={18} color="#0E9F6E" />
                  <Text className="ml-2 text-[13px] text-[#0E9F6E] flex-1">{mensagemSucesso}</Text>
                </View>
              )}
            </>
          )}

          {/* ===================================================================
              BOTÕES NA BASE: CANCELAR & GUARDAR ALTERAÇÕES
              =================================================================== */}
          <View className="flex-row items-center justify-between mt-2">
            <Pressable
              onPress={handleBack}
              className="w-[45%] h-[48px] rounded-xl bg-white border border-[#193553] items-center justify-center active:opacity-75 shadow-2xs"
            >
              <Text className="text-[14px] font-bold text-[#193553]">Cancelar</Text>
            </Pressable>

            <Pressable
              onPress={handleGuardar}
              disabled={aGuardar || !formulario}
              className={`w-[52%] h-[48px] rounded-xl bg-[#2B4E73] items-center justify-center active:opacity-85 shadow-sm ${
                aGuardar || !formulario ? 'opacity-70' : ''
              }`}
            >
              {aGuardar ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text className="text-[14px] font-bold text-white">Guardar alterações</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
