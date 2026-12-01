import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';
import { useAuth } from '../context/AuthContext';
import {
  API_BASE_URL,
  cabecalhosApi,
  confirmarPalavraPasse,
  mensagemErroApi,
  sessaoDemo,
} from '../lib/api';

export default function PaginaAlterarEmail() {
  const { isLoading: authLoading, isAuthenticated, user, token } = useRequireAuth();
  const { login } = useAuth();

  const [novoEmail, setNovoEmail] = useState('');
  const [passwordAtual, setPasswordAtual] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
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

  const emailAtual = user?.email ?? '';

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/dados-acesso' as any);
    }
  };

  const handleGuardar = async () => {
    setMensagemErro(null);
    setMensagemSucesso(null);

    const emailLimpo = novoEmail.trim();
    if (!emailLimpo) {
      setMensagemErro('Por favor introduz o novo endereço de email.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailLimpo)) {
      setMensagemErro('O endereço de email introduzido não é válido.');
      return;
    }

    if (emailLimpo.toLowerCase() === emailAtual.toLowerCase()) {
      setMensagemErro('O novo email deve ser diferente do email atual.');
      return;
    }

    if (!passwordAtual) {
      setMensagemErro('Por favor introduz a palavra-passe atual para confirmar.');
      return;
    }

    // Modo de demonstração: o token é falso, por isso simula-se o resultado sem chamar a API.
    if (sessaoDemo(token)) {
      setMensagemSucesso('Email atualizado com sucesso (modo de demonstração).');
      setTimeout(() => {
        handleBack();
      }, 1500);
      return;
    }
    if (!user || !token) return;

    setAGuardar(true);
    try {
      const colecao = user.tipo === 'profissional' ? 'profissionais' : 'clientes';
      if (!(await confirmarPalavraPasse(colecao, user.email, passwordAtual))) {
        setMensagemErro('A palavra-passe atual está incorreta.');
        return;
      }
      const endpoint = `${API_BASE_URL}/api/${colecao}/${user.id}`;

      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: cabecalhosApi(token),
        body: JSON.stringify({ email: emailLimpo }),
      });

      if (res.ok) {
        // Atualiza a sessão guardada, senão a app continua a mostrar (e a usar) o email antigo.
        await login(token, { ...user, email: emailLimpo.toLowerCase() });
        setMensagemSucesso('Email alterado com sucesso!');
        setTimeout(() => {
          handleBack();
        }, 1500);
      } else {
        // 400: o caso mais comum é o email já estar registado (é único).
        setMensagemErro(
          mensagemErroApi(
            res.status,
            'Não foi possível atualizar o email. Confirma que não está já registado.',
          ),
        );
      }
    } catch {
      setMensagemErro('Não foi possível ligar ao servidor. Verifica a ligação à internet.');
    } finally {
      setAGuardar(false);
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
            <Pressable onPress={handleBack} className="absolute left-0 p-1 -ml-1 active:opacity-70">
              <Text className="text-[26px] font-bold text-[#193553]">‹</Text>
            </Pressable>
            <Text className="text-center text-[22px] font-extrabold text-[#193553] tracking-tight">
              Alterar email
            </Text>
          </View>

          {/* Subtítulo informativo */}
          <Text className="text-[13px] text-[#525F6E] mb-5 leading-relaxed">
            Introduz o novo endereço de email associado à tua conta e confirma a tua palavra-passe
            para validar a alteração.
          </Text>

          {/* Card com Email Atual */}
          <View className="w-full rounded-2xl bg-[#EDF3F8] p-4 mb-5 border border-[#DCE7F0]">
            <Text className="text-[12px] font-semibold text-[#525F6E] uppercase tracking-wider mb-1">
              Email atual
            </Text>
            <View className="flex-row items-center">
              <Ionicons name="mail-outline" size={18} color="#193553" />
              <Text className="ml-2 text-[15px] font-bold text-[#193553]">{emailAtual}</Text>
            </View>
          </View>

          {/* Campo: Novo Email */}
          <View className="mb-4">
            <Text className="text-[13px] font-bold text-[#193553] mb-1.5">Novo email</Text>
            <View className="h-[48px] rounded-xl bg-white border border-[#DCE7F0] px-3.5 flex-row items-center">
              <Ionicons name="mail" size={18} color="#8A99A8" />
              <TextInput
                value={novoEmail}
                onChangeText={setNovoEmail}
                placeholder="exemplo@email.pt"
                placeholderTextColor="#A0AEC0"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                className="flex-1 ml-2.5 text-[14px] text-[#193553]"
              />
            </View>
          </View>

          {/* Campo: Palavra-passe Atual */}
          <View className="mb-6">
            <Text className="text-[13px] font-bold text-[#193553] mb-1.5">Palavra-passe atual</Text>
            <View className="h-[48px] rounded-xl bg-white border border-[#DCE7F0] px-3.5 flex-row items-center">
              <Ionicons name="lock-closed" size={18} color="#8A99A8" />
              <TextInput
                value={passwordAtual}
                onChangeText={setPasswordAtual}
                placeholder="A tua palavra-passe"
                placeholderTextColor="#A0AEC0"
                secureTextEntry={!mostrarPassword}
                autoCapitalize="none"
                className="flex-1 ml-2.5 text-[14px] text-[#193553]"
              />
              <Pressable
                onPress={() => setMostrarPassword((prev) => !prev)}
                className="p-1 active:opacity-70"
              >
                <Ionicons
                  name={mostrarPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={19}
                  color="#8A99A8"
                />
              </Pressable>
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

          {/* Botão Guardar */}
          <Pressable
            onPress={handleGuardar}
            disabled={aGuardar}
            className={`w-full h-[48px] items-center justify-center rounded-xl bg-[#2B4E73] active:opacity-85 shadow-sm ${
              aGuardar ? 'opacity-70' : ''
            }`}
          >
            {aGuardar ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text className="text-[15px] font-bold text-white">Guardar novo email</Text>
            )}
          </Pressable>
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
