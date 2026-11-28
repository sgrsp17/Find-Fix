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
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleLogin = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    // 1. Validar email
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMsg('Por favor introduz o teu email.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMsg('O email introduzido não é válido.');
      return;
    }

    // 2. Validar palavra-passe
    if (!password) {
      setErrorMsg('Por favor introduz a palavra-passe.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('A palavra-passe tem de ter pelo menos 8 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const body = JSON.stringify({ email: trimmedEmail, password });
      const headers = { 'Content-Type': 'application/json' };

      // Tenta login como Cliente (com timeout de 4 segundos)
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);

      try {
        const clienteRes = await fetch(`${API_BASE_URL}/api/clientes/login`, {
          method: 'POST',
          headers,
          body,
          signal: controller.signal,
        });
        clearTimeout(timeout);
        const clienteData = await clienteRes.json().catch(() => null);

        if (clienteRes.ok && clienteData?.token) {
          const u = clienteData.user;
          await login(clienteData.token, {
            id: u?.id || '',
            nome: u?.nome || 'Utilizador',
            email: u?.email || trimmedEmail,
            tipo: 'cliente',
          });
          setSuccessMsg(`Bem-vindo/a, ${u?.nome || 'Utilizador'}!`);
          setLoading(false);
          setTimeout(() => router.replace('/home'), 1500);
          return;
        }

        // Tenta como Profissional
        const profRes = await fetch(`${API_BASE_URL}/api/profissionais/login`, {
          method: 'POST',
          headers,
          body,
        });
        const profData = await profRes.json().catch(() => null);

        if (profRes.ok && profData?.token) {
          const u = profData.user;
          await login(profData.token, {
            id: u?.id || '',
            nome: u?.nome || 'Profissional',
            email: u?.email || trimmedEmail,
            tipo: 'profissional',
          });
          setSuccessMsg(`Bem-vindo/a, ${u?.nome || 'Profissional'}!`);
          setLoading(false);
          setTimeout(() => router.replace('/home-profissional' as any), 1500);
          return;
        }
      } catch {
        // Servidor offline — continua para o modo demo abaixo
        clearTimeout(timeout);
      }

      // ---------------------------------------------------------------
      // MODO DEMONSTRAÇÃO (servidor offline ou sem registos na BD)
      // Qualquer email válido entra como Cliente de demo
      // Email com "joao", "especialista" ou "profissional" → Profissional
      // ---------------------------------------------------------------
      const isProfissionalDemo =
        trimmedEmail.includes('joao') ||
        trimmedEmail.includes('especialista') ||
        trimmedEmail.includes('profissional');

      if (isProfissionalDemo) {
        await login('demo-jwt-especialista-token', {
          id: 'prof-demo-joao',
          nome: 'João Ferreira',
          email: trimmedEmail,
          tipo: 'profissional',
        });
        setSuccessMsg('Modo demonstração — João Ferreira (Especialista)');
        setLoading(false);
        setTimeout(() => router.replace('/home-profissional' as any), 1200);
        return;
      }

      // Qualquer outro email → entra como Cliente de demonstração
      const nomeDemo = trimmedEmail.split('@')[0]
        .replace(/[._-]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      await login('demo-jwt-cliente-token', {
        id: 'cliente-demo',
        nome: nomeDemo || 'Cliente',
        email: trimmedEmail,
        tipo: 'cliente',
      });
      setSuccessMsg(`Modo demonstração — bem-vindo/a, ${nomeDemo}!`);
      setLoading(false);
      setTimeout(() => router.replace('/home'), 1200);
    } catch {
      setErrorMsg('Ocorreu um erro inesperado. Tenta novamente.');
      setLoading(false);
    }
  };

  const handleLoginDemoEspecialista = async () => {
    setLoading(true);
    setErrorMsg('');
    await login('demo-jwt-especialista-token', {
      id: 'prof-demo-joao',
      nome: 'João Ferreira',
      email: 'joao.ferreira@findfix.pt',
      tipo: 'profissional',
    });
    setSuccessMsg('Sessão iniciada como Especialista (João Ferreira)!');
    setLoading(false);
    setTimeout(() => router.replace('/home-profissional' as any), 800);
  };

  const handleLoginDemoCliente = async () => {
    setLoading(true);
    setErrorMsg('');
    await login('demo-jwt-cliente-token', {
      id: 'cliente-demo-sofia',
      nome: 'Sofia Martins',
      email: 'sofia.martins@email.pt',
      tipo: 'cliente',
    });
    setSuccessMsg('Sessão iniciada como Cliente (Sofia Martins)!');
    setLoading(false);
    setTimeout(() => router.replace('/home'), 800);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFFCF5]" edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View className="w-full max-w-[402px] items-center px-6 pt-2 pb-8">
          {/* Barra superior de navegação com < Voltar */}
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

          {/* Título: Iniciar Sessão */}
          <View className="items-center mt-10 mb-9">
            <Text className="text-center text-[26px] font-extrabold text-[#193553] tracking-tight">
              Iniciar Sessão
            </Text>
          </View>

          {/* Formulário de Login */}
          <View className="w-[270px]">
            {/* Campo: Email */}
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor="#8A99A8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              className="h-[46px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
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

            {/* Link: Esqueceu-se da palavra-passe? */}
            <Pressable
              onPress={() => {
                // Futura recuperação de palavra-passe
              }}
              className="mt-2 self-start active:opacity-75"
            >
              <Text className="text-[11px] italic underline text-[#525F6E]">
                Esqueceu-se da palavra-passe?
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

            {/* Botão Entrar */}
            <View className="mt-9 items-center">
              <Pressable
                onPress={handleLogin}
                disabled={loading}
                className="h-[42px] px-8 items-center justify-center rounded-lg bg-[#193553] active:opacity-85 shadow-sm"
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text className="text-[16px] font-bold text-white tracking-wide">
                    Entrar
                  </Text>
                )}
              </Pressable>
            </View>

            {/* Secção de Atalho / Perfis de Teste Rápido */}
            <View className="mt-8 w-full pt-5 border-t border-[#E8EFF5]">
              <Text className="text-center text-[11px] font-bold text-[#8A99A8] uppercase tracking-wider mb-3">
                ⚡ Acesso Rápido de Teste
              </Text>

              {/* Botão Especialista João Ferreira */}
              <Pressable
                onPress={handleLoginDemoEspecialista}
                disabled={loading}
                className="w-full h-[42px] rounded-xl bg-[#FF803E] flex-row items-center justify-center active:opacity-85 shadow-xs mb-2.5"
              >
                <Ionicons
                  name="construct-outline"
                  size={17}
                  color="#FFFFFF"
                  style={{ marginRight: 6 }}
                />
                <Text className="text-[13px] font-bold text-white">
                  Entrar como Especialista (João Ferreira)
                </Text>
              </Pressable>

              {/* Botão Cliente Sofia Martins */}
              <Pressable
                onPress={handleLoginDemoCliente}
                disabled={loading}
                className="w-full h-[42px] rounded-xl bg-[#2B4E73] flex-row items-center justify-center active:opacity-85 shadow-xs"
              >
                <Ionicons
                  name="person-outline"
                  size={17}
                  color="#FFFFFF"
                  style={{ marginRight: 6 }}
                />
                <Text className="text-[13px] font-bold text-white">
                  Entrar como Cliente (Sofia Martins)
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
