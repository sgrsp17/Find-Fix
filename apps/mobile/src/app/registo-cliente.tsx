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
import { router } from 'expo-router';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function RegistoCliente() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/escolha-registo');
    }
  };

  const handleRegister = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedNome = nome.trim();
    const trimmedEmail = email.trim().toLowerCase();

    // Nome completo: obrigatório e deve ter pelo menos 2 palavras
    if (!trimmedNome) {
      setErrorMsg('Por favor indica o teu nome completo.');
      return;
    }
    if (trimmedNome.split(/\s+/).filter(Boolean).length < 2) {
      setErrorMsg('Indica o nome completo (nome próprio e apelido).');
      return;
    }

    // Email: obrigatório e com formato válido
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail) {
      setErrorMsg('Por favor introduz o teu email.');
      return;
    }
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMsg('O email introduzido não é válido.');
      return;
    }

    // Palavra-passe: obrigatória e mínimo 8 caracteres
    if (!password) {
      setErrorMsg('Por favor introduz uma palavra-passe.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('A palavra-passe deve ter pelo menos 8 caracteres.');
      return;
    }

    // Confirmação: obrigatória e deve coincidir
    if (!confirmPassword) {
      setErrorMsg('Por favor repete a palavra-passe.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('As palavras-passe não coincidem.');
      return;
    }

    // Termos: obrigatório
    if (!acceptedTerms) {
      setErrorMsg('Tens de aceitar os Termos de Utilização e Política de Privacidade.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/clientes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nome: trimmedNome,
          email: trimmedEmail,
          password: password,
          nacionalidade: 'Portugal',
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (data?.errors && data.errors.length > 0) {
          const firstErr = data.errors[0]?.message;
          if (firstErr && firstErr.toLowerCase().includes('email')) {
            setErrorMsg('Este email já se encontra registado.');
          } else {
            setErrorMsg(firstErr || 'Erro ao criar conta. Verifica os dados.');
          }
        } else {
          setErrorMsg('Ocorreu um erro ao criar a conta. Tenta novamente.');
        }
        setLoading(false);
        return;
      }

      setSuccessMsg('Conta criada com sucesso!');
      setLoading(false);

      // Redireciona após pequeno delay para feedback
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch {
      setErrorMsg('Não foi possível ligar ao servidor. Verifica a ligação.');
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFFCF5]" edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View className="w-full max-w-[402px] items-center px-6 pt-2 pb-8">
          {/* Barra de navegação superior com < Voltar */}
          <View className="w-full flex-row items-center justify-between mt-2 mb-2">
            <Pressable
              onPress={handleBack}
              className="py-1 px-2 -ml-2 flex-row items-center active:opacity-70"
            >
              <Text className="text-[15px] font-semibold text-[#193553]">‹ Voltar</Text>
            </Pressable>
            <View style={{ width: 50 }} />
          </View>

          {/* Topo: Logótipo Find&Fix */}
          <View className="items-center mt-2">
            <Image
              source={require('../../assets/images/logo-findfix.png')}
              style={{ width: 181, height: 62 }}
              resizeMode="contain"
            />
          </View>

          {/* Título: Bem-Vindo */}
          <View className="items-center mt-9 mb-8">
            <Text className="text-center text-[26px] font-extrabold text-[#193553] tracking-tight">
              Bem-Vindo
            </Text>
          </View>

          {/* Formulário de Registo */}
          <View className="w-[270px]">
            {/* Campo: Nome Completo */}
            <TextInput
              value={nome}
              onChangeText={setNome}
              placeholder="Nome Completo"
              placeholderTextColor="#8A99A8"
              autoCapitalize="words"
              className="h-[46px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
            />

            {/* Campo: Email */}
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor="#8A99A8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              className="mt-3.5 h-[46px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
            />

            {/* Campo: Palavra-passe */}
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Palavra-passe"
              placeholderTextColor="#8A99A8"
              secureTextEntry
              autoCapitalize="none"
              className="mt-3.5 h-[46px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
            />

            {/* Campo: Repita a palavra-passe */}
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Repita a palavra-passe"
              placeholderTextColor="#8A99A8"
              secureTextEntry
              autoCapitalize="none"
              className="mt-3.5 h-[46px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
            />

            {/* Checkbox: Li e aceito os Termos */}
            <Pressable
              onPress={() => setAcceptedTerms(!acceptedTerms)}
              className="mt-3 flex-row items-center active:opacity-75"
            >
              <View
                className={`h-4 w-4 items-center justify-center rounded-[3px] border ${
                  acceptedTerms ? 'border-[#193553] bg-[#193553]' : 'border-[#525F6E] bg-white/50'
                }`}
              >
                {acceptedTerms && <Text className="text-[10px] font-bold text-white">✓</Text>}
              </View>
              <Text className="ml-2 text-[11px] italic text-[#525F6E]">
                Li e aceito os Termos de Utilização e Política de Privacidade
              </Text>
            </Pressable>

            {/* Mensagem de Erro ou Sucesso */}
            {errorMsg ? (
              <View className="mt-3 rounded-md bg-red-50 p-2 border border-red-200">
                <Text className="text-center text-[12px] font-medium text-red-600">{errorMsg}</Text>
              </View>
            ) : null}

            {successMsg ? (
              <View className="mt-3 rounded-md bg-green-50 p-2 border border-green-200">
                <Text className="text-center text-[12px] font-medium text-green-700">
                  {successMsg}
                </Text>
              </View>
            ) : null}

            {/* Botão Criar Conta */}
            <View className="mt-9 items-center">
              <Pressable
                onPress={handleRegister}
                disabled={loading}
                className="h-[42px] px-8 items-center justify-center rounded-lg bg-[#193553] active:opacity-85 shadow-sm"
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text className="text-[16px] font-bold text-white tracking-wide">
                    Criar Conta
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
