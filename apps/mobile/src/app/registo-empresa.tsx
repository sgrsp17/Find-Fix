import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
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

const SERVICOS_CONSTRUCAO = [
  'Canalizador',
  'Eletricista',
  'Empreiteiro',
  'Carpinteiro',
  'Pintor',
  'Pedreiro',
];

const SERVICOS_INTERIORES = [
  'Designer de Interiores',
  'Decorador',
  'Modelador 3D',
  'Arquiteto de Interiores',
  'Estofador',
];

export default function RegistoEmpresa() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // --- Step 1: Área, Serviços e Localização ---
  const [areaTrabalho, setAreaTrabalho] = useState<'construcao' | 'design_interiores'>('construcao');
  const [isAreaDropdownOpen, setIsAreaDropdownOpen] = useState(false);
  const [selectedServicos, setSelectedServicos] = useState<string[]>(['Canalizador']);
  const [codigoPostal, setCodigoPostal] = useState('');
  const [raioDeslocacao, setRaioDeslocacao] = useState<number>(20);
  const [isDistanciaDropdownOpen, setIsDistanciaDropdownOpen] = useState(false);

  // --- Step 2: Informações Pessoais ---
  const [nome, setNome] = useState('');
  const [emailProfissional, setEmailProfissional] = useState('');
  const [telemovel, setTelemovel] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // --- Step 3: Informações do Negócio ---
  const [titular, setTitular] = useState('');
  const [nif, setNif] = useState('');
  const [pais, setPais] = useState('Portugal');
  const [isPaisDropdownOpen, setIsPaisDropdownOpen] = useState(false);
  const [cidade, setCidade] = useState('');
  const [rua, setRua] = useState('');
  const [numeroAndar, setNumeroAndar] = useState('');
  const [numeroPorta, setNumeroPorta] = useState('');

  // --- Step 4: Documentação ---
  const [documentoMock, setDocumentoMock] = useState<string | null>(null);

  // --- Estados de Submissão e Erro ---
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleServico = (servico: string) => {
    setSelectedServicos((prev) =>
      prev.includes(servico) ? prev.filter((s) => s !== servico) : [...prev, servico]
    );
  };

  const currentServicosList =
    areaTrabalho === 'construcao' ? SERVICOS_CONSTRUCAO : SERVICOS_INTERIORES;

  const handleCodigoPostalChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 7);
    if (digits.length > 4) {
      setCodigoPostal(`${digits.slice(0, 4)}-${digits.slice(4)}`);
    } else {
      setCodigoPostal(digits);
    }
  };

  const handleTelemovelChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 9);
    setTelemovel(digits);
  };

  // Validação do Step 1
  const handleNextStep1 = () => {
    setErrorMsg('');
    if (selectedServicos.length === 0) {
      setErrorMsg('Seleciona pelo menos um tipo de serviço.');
      return;
    }
    const codigoPostalRegex = /^\d{4}-\d{3}$/;
    if (!codigoPostal.trim()) {
      setErrorMsg('Indica o código postal.');
      return;
    }
    if (!codigoPostalRegex.test(codigoPostal.trim())) {
      setErrorMsg('O código postal tem de ter obrigatoriamente 4 números, hífen e 3 números (ex: 1000-001).');
      return;
    }
    setStep(2);
  };

  // Validação do Step 2
  const handleNextStep2 = () => {
    setErrorMsg('');

    // Nome completo: obrigatório e deve ter pelo menos 2 palavras
    if (!nome.trim()) {
      setErrorMsg('Indica o teu nome completo.');
      return;
    }
    if (nome.trim().split(/\s+/).filter(Boolean).length < 2) {
      setErrorMsg('Indica o nome completo (nome próprio e apelido).');
      return;
    }

    // Email profissional: obrigatório e formato válido
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailProfissional.trim()) {
      setErrorMsg('Indica o email profissional.');
      return;
    }
    if (!emailRegex.test(emailProfissional.trim())) {
      setErrorMsg('Indica um email profissional válido.');
      return;
    }

    // Telemóvel: obrigatório e 9 dígitos
    const telemovelDigits = telemovel.replace(/\D/g, '');
    if (!telemovelDigits) {
      setErrorMsg('Indica o número de telemóvel.');
      return;
    }
    if (telemovelDigits.length !== 9) {
      setErrorMsg('O número de telemóvel tem de ter obrigatoriamente 9 dígitos.');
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
    setStep(3);
  };

  // Validação do Step 3
  const handleNextStep3 = () => {
    setErrorMsg('');

    // Titular: obrigatório e pelo menos 2 palavras (nome fiscal)
    if (!titular.trim()) {
      setErrorMsg('Indica o titular do negócio.');
      return;
    }
    if (titular.trim().split(/\s+/).filter(Boolean).length < 2) {
      setErrorMsg('Indica o nome completo do titular do negócio.');
      return;
    }

    // NIF/NIPC: obrigatório e 9 dígitos
    const nifDigits = nif.replace(/\D/g, '');
    if (!nifDigits) {
      setErrorMsg('Indica o NIF/NIPC.');
      return;
    }
    if (nifDigits.length !== 9) {
      setErrorMsg('O NIF/NIPC tem de ter 9 dígitos.');
      return;
    }

    // Cidade: obrigatória
    if (!cidade.trim()) {
      setErrorMsg('Indica a cidade.');
      return;
    }

    // Rua/Morada: obrigatória
    if (!rua.trim()) {
      setErrorMsg('Indica a morada / rua.');
      return;
    }

    setStep(4);
  };

  // Submissão Final (Step 4) para POST /api/profissionais
  const handleFinalSubmit = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/profissionais`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nome: nome.trim(),
          email: emailProfissional.trim().toLowerCase(),
          emailProfissional: emailProfissional.trim().toLowerCase(),
          password: password,
          telemovel: telemovel.trim(),
          nacionalidade: pais,
          localizacao: cidade.trim(),
          titular: titular.trim(),
          nif: nif.replace(/\D/g, ''),
          areaTrabalho: areaTrabalho,
          especialidade: selectedServicos[0] || 'Construção',
          competencias: selectedServicos.map((s) => ({ nome: s })),
          codigoPostal: codigoPostal.trim(),
          raioDeslocacaoKm: raioDeslocacao,
          morada: rua.trim(),
          numeroAndar: numeroAndar.trim() || undefined,
          numeroPorta: numeroPorta.trim() || undefined,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (data?.errors && data.errors.length > 0) {
          const firstErr = data.errors[0]?.message;
          if (firstErr && firstErr.toLowerCase().includes('email')) {
            setErrorMsg('Este email já se encontra registado.');
          } else {
            setErrorMsg(firstErr || 'Erro ao registar empresa. Verifica os dados.');
          }
        } else {
          setErrorMsg('Ocorreu um erro ao criar a conta de especialista.');
        }
        setLoading(false);
        return;
      }

      setSuccessMsg('Conta de especialista criada com sucesso!');
      setLoading(false);

      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch {
      setErrorMsg('Não foi possível ligar ao servidor. Verifica a ligação.');
      setLoading(false);
    }
  };

  useEffect(() => {
    const onBackPress = () => {
      if (step > 1) {
        setErrorMsg('');
        setStep((prev) => ((prev - 1) as 1 | 2 | 3 | 4));
        return true;
      }
      return false;
    };
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [step]);

  const handleBack = () => {
    setErrorMsg('');
    if (step === 1) {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/escolha-registo');
      }
    } else {
      setStep((prev) => ((prev - 1) as 1 | 2 | 3 | 4));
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
          {/* Barra de navegação com < Voltar */}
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

          {/* =========================================================================
              PASSO 1: Bem-Vindo (Área de Trabalho, Tipos de Serviço, Código Postal, Deslocação)
              ========================================================================= */}
          {step === 1 && (
            <View className="w-full items-center">
              <View className="items-center mt-8 mb-6">
                <Text className="text-center text-[26px] font-extrabold text-[#193553] tracking-tight">
                  Bem-Vindo
                </Text>
              </View>

              <View className="w-[270px]">
                {/* Dropdown: Selecione em que área trabalha */}
                <View className="relative z-20">
                  <Pressable
                    onPress={() => setIsAreaDropdownOpen(!isAreaDropdownOpen)}
                    className="h-[44px] w-full flex-row items-center justify-between rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3 active:opacity-80"
                  >
                    <Text className="text-[14px] text-[#525F6E]">
                      {areaTrabalho === 'construcao' ? 'Construção' : 'Design de Interiores'}
                    </Text>
                    <Text className="text-[12px] text-[#525F6E]">
                      {isAreaDropdownOpen ? '▲' : '▼'}
                    </Text>
                  </Pressable>

                  {isAreaDropdownOpen && (
                    <View className="absolute top-[46px] left-0 right-0 z-30 rounded-md border border-[#525F6E] bg-[#FFA971] p-1.5 shadow-md">
                      <Pressable
                        onPress={() => {
                          setAreaTrabalho('construcao');
                          setSelectedServicos(['Canalizador']);
                          setIsAreaDropdownOpen(false);
                        }}
                        className="py-1.5 px-2 active:opacity-70"
                      >
                        <Text
                          className={`text-[13px] ${
                            areaTrabalho === 'construcao'
                              ? 'font-bold text-[#193553] underline'
                              : 'text-[#193553]'
                          }`}
                        >
                          Construção
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          setAreaTrabalho('design_interiores');
                          setSelectedServicos(['Designer de Interiores']);
                          setIsAreaDropdownOpen(false);
                        }}
                        className="py-1.5 px-2 active:opacity-70"
                      >
                        <Text
                          className={`text-[13px] ${
                            areaTrabalho === 'design_interiores'
                              ? 'font-bold text-[#193553] underline'
                              : 'text-[#193553]'
                          }`}
                        >
                          Design de Interiores
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </View>

                {/* Pergunta: É especialista em que tipos de serviço? */}
                <View className="mt-5">
                  <Text className="text-[13px] font-medium text-[#7E8D9F] mb-1.5">
                    É especialista em que tipos de serviço?
                  </Text>
                  <View className="w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] p-3 shadow-inner">
                    {currentServicosList.map((servico) => {
                      const isSelected = selectedServicos.includes(servico);
                      return (
                        <Pressable
                          key={servico}
                          onPress={() => toggleServico(servico)}
                          className="flex-row items-center py-1.5 active:opacity-75"
                        >
                          <View
                            className={`h-4 w-4 items-center justify-center rounded-[3px] border ${
                              isSelected
                                ? 'border-[#193553] bg-[#193553]'
                                : 'border-[#525F6E] bg-white/40'
                            }`}
                          >
                            {isSelected && (
                              <Text className="text-[10px] font-bold text-white">✓</Text>
                            )}
                          </View>
                          <Text className="ml-2.5 text-[14px] text-[#525F6E]">{servico}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Campo: Código Postal */}
                <View className="mt-5">
                  <Text className="text-[13px] font-semibold text-[#193553] mb-1.5">
                    Código Postal
                  </Text>
                  <TextInput
                    value={codigoPostal}
                    onChangeText={handleCodigoPostalChange}
                    placeholder="1000-001"
                    placeholderTextColor="#8A99A8"
                    keyboardType="numeric"
                    maxLength={8}
                    className="h-[44px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                  />
                </View>

                {/* Campo: Até onde se pode deslocar? */}
                <View className="mt-5 relative z-10">
                  <Text className="text-[13px] font-semibold text-[#193553] mb-1.5">
                    Até onde se pode deslocar?
                  </Text>
                  <Pressable
                    onPress={() => setIsDistanciaDropdownOpen(!isDistanciaDropdownOpen)}
                    className="h-[44px] w-full flex-row items-center justify-between rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3 active:opacity-80"
                  >
                    <Text className="text-[14px] text-[#525F6E]">{raioDeslocacao} km</Text>
                    <Text className="text-[12px] text-[#525F6E]">
                      {isDistanciaDropdownOpen ? '▲' : '▼'}
                    </Text>
                  </Pressable>

                  {isDistanciaDropdownOpen && (
                    <View className="absolute top-[68px] left-0 right-0 z-30 rounded-md border border-[#525F6E] bg-[#FFA971] p-1.5 shadow-md">
                      {[10, 15, 20, 30, 50].map((dist) => (
                        <Pressable
                          key={dist}
                          onPress={() => {
                            setRaioDeslocacao(dist);
                            setIsDistanciaDropdownOpen(false);
                          }}
                          className="py-1 px-2 active:opacity-70"
                        >
                          <Text
                            className={`text-[13px] ${
                              raioDeslocacao === dist
                                ? 'font-bold text-[#193553] underline'
                                : 'text-[#193553]'
                            }`}
                          >
                            {dist} km
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>

                {/* Erro */}
                {errorMsg ? (
                  <View className="mt-3 rounded-md bg-red-50 p-2 border border-red-200">
                    <Text className="text-center text-[12px] font-medium text-red-600">
                      {errorMsg}
                    </Text>
                  </View>
                ) : null}

                {/* Botão Continuar */}
                <View className="mt-8 items-center">
                  <Pressable
                    onPress={handleNextStep1}
                    className="h-[42px] px-9 items-center justify-center rounded-lg bg-[#193553] active:opacity-85 shadow-sm"
                  >
                    <Text className="text-[16px] font-bold text-white tracking-wide">
                      Continuar
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}

          {/* =========================================================================
              PASSO 2: Informações Pessoais (Nome, Email Profissional, Telemóvel, Password, Termos)
              ========================================================================= */}
          {step === 2 && (
            <View className="w-full items-center">
              <View className="items-center mt-8 mb-6">
                <Text className="text-center text-[24px] font-extrabold text-[#193553] tracking-tight">
                  Informações Pessoais
                </Text>
              </View>

              <View className="w-[270px]">
                {/* Nome Completo */}
                <TextInput
                  value={nome}
                  onChangeText={setNome}
                  placeholder="Nome Completo"
                  placeholderTextColor="#8A99A8"
                  autoCapitalize="words"
                  className="h-[46px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* Email Profissional */}
                <TextInput
                  value={emailProfissional}
                  onChangeText={setEmailProfissional}
                  placeholder="Email Profissional"
                  placeholderTextColor="#8A99A8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="mt-3.5 h-[46px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* Telemóvel com bandeira */}
                <View className="mt-3.5 h-[46px] w-full flex-row items-center rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3">
                  <Text className="text-[16px]">🇵🇹</Text>
                  <Text className="text-[11px] text-[#525F6E] ml-1 mr-2">▼</Text>
                  <TextInput
                    value={telemovel}
                    onChangeText={handleTelemovelChange}
                    placeholder="Telemóvel"
                    placeholderTextColor="#8A99A8"
                    keyboardType="phone-pad"
                    maxLength={9}
                    className="flex-1 text-[15px] text-[#193553]"
                  />
                </View>

                {/* Palavra-passe */}
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Palavra-passe"
                  placeholderTextColor="#8A99A8"
                  secureTextEntry
                  autoCapitalize="none"
                  className="mt-3.5 h-[46px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* Repita a palavra-passe */}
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
                      acceptedTerms
                        ? 'border-[#193553] bg-[#193553]'
                        : 'border-[#525F6E] bg-white/50'
                    }`}
                  >
                    {acceptedTerms && <Text className="text-[10px] font-bold text-white">✓</Text>}
                  </View>
                  <Text className="ml-2 text-[11px] italic text-[#525F6E]">
                    Li e aceito os Termos de Utilização e Política de Privacidade
                  </Text>
                </Pressable>

                {/* Erro */}
                {errorMsg ? (
                  <View className="mt-3 rounded-md bg-red-50 p-2 border border-red-200">
                    <Text className="text-center text-[12px] font-medium text-red-600">
                      {errorMsg}
                    </Text>
                  </View>
                ) : null}

                {/* Botão Seguinte */}
                <View className="mt-8 items-center">
                  <Pressable
                    onPress={handleNextStep2}
                    className="h-[42px] px-9 items-center justify-center rounded-lg bg-[#193553] active:opacity-85 shadow-sm"
                  >
                    <Text className="text-[16px] font-bold text-white tracking-wide">
                      Seguinte
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}

          {/* =========================================================================
              PASSO 3: Informações Do Negócio (Titular, NIF, País, Cidade, Rua, Andar, Porta)
              ========================================================================= */}
          {step === 3 && (
            <View className="w-full items-center">
              <View className="items-center mt-7 mb-5">
                <Text className="text-center text-[24px] font-extrabold text-[#193553] tracking-tight">
                  Informações Do Negócio
                </Text>
              </View>

              <View className="w-[270px]">
                {/* Titular do Negócio */}
                <TextInput
                  value={titular}
                  onChangeText={setTitular}
                  placeholder="Titular do Negócio"
                  placeholderTextColor="#8A99A8"
                  autoCapitalize="words"
                  className="h-[44px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* NIF/NIPC */}
                <TextInput
                  value={nif}
                  onChangeText={setNif}
                  placeholder="NIF/NIPC"
                  placeholderTextColor="#8A99A8"
                  keyboardType="numeric"
                  className="mt-3 h-[44px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* País Dropdown */}
                <View className="mt-3 relative z-20">
                  <Pressable
                    onPress={() => setIsPaisDropdownOpen(!isPaisDropdownOpen)}
                    className="h-[44px] w-full flex-row items-center justify-between rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3 active:opacity-80"
                  >
                    <Text className="text-[14px] text-[#525F6E]">{pais}</Text>
                    <Text className="text-[12px] text-[#525F6E]">
                      {isPaisDropdownOpen ? '▲' : '▼'}
                    </Text>
                  </Pressable>

                  {isPaisDropdownOpen && (
                    <View className="absolute top-[46px] left-0 right-0 z-30 rounded-md border border-[#525F6E] bg-[#FFA971] p-1.5 shadow-md">
                      {['Portugal', 'Espanha', 'França', 'Brasil'].map((p) => (
                        <Pressable
                          key={p}
                          onPress={() => {
                            setPais(p);
                            setIsPaisDropdownOpen(false);
                          }}
                          className="py-1 px-2 active:opacity-70"
                        >
                          <Text
                            className={`text-[13px] ${
                              pais === p ? 'font-bold text-[#193553] underline' : 'text-[#193553]'
                            }`}
                          >
                            {p}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>

                {/* Cidade */}
                <TextInput
                  value={cidade}
                  onChangeText={setCidade}
                  placeholder="Cidade"
                  placeholderTextColor="#8A99A8"
                  autoCapitalize="words"
                  className="mt-3 h-[44px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* Rua */}
                <TextInput
                  value={rua}
                  onChangeText={setRua}
                  placeholder="Rua"
                  placeholderTextColor="#8A99A8"
                  autoCapitalize="words"
                  className="mt-3 h-[44px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* Número do Andar (opcional) */}
                <TextInput
                  value={numeroAndar}
                  onChangeText={setNumeroAndar}
                  placeholder="Número do Andar (opcional)"
                  placeholderTextColor="#8A99A8"
                  className="mt-3 h-[44px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* Número da Porta (opcional) */}
                <TextInput
                  value={numeroPorta}
                  onChangeText={setNumeroPorta}
                  placeholder="Número da Porta (opcional)"
                  placeholderTextColor="#8A99A8"
                  className="mt-3 h-[44px] w-full rounded-md border border-[#525F6E] bg-[#FFDDC2] px-3.5 text-[15px] text-[#193553]"
                />

                {/* Erro */}
                {errorMsg ? (
                  <View className="mt-3 rounded-md bg-red-50 p-2 border border-red-200">
                    <Text className="text-center text-[12px] font-medium text-red-600">
                      {errorMsg}
                    </Text>
                  </View>
                ) : null}

                {/* Botão Seguinte */}
                <View className="mt-7 items-center">
                  <Pressable
                    onPress={handleNextStep3}
                    className="h-[42px] px-9 items-center justify-center rounded-lg bg-[#193553] active:opacity-85 shadow-sm"
                  >
                    <Text className="text-[16px] font-bold text-white tracking-wide">
                      Seguinte
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}

          {/* =========================================================================
              PASSO 4: Documentação Necessária (Visão Geral, Upload, Criar Conta)
              ========================================================================= */}
          {step === 4 && (
            <View className="w-full items-center">
              <View className="items-center mt-9 mb-7">
                <Text className="text-center text-[24px] font-extrabold text-[#193553] tracking-tight">
                  Documentação Necessária
                </Text>
              </View>

              <View className="w-[270px] items-center">
                {/* Link: Visão Geral dos documentos e da empresa 🔗 */}
                <Pressable
                  onPress={() => {
                    // Abrir detalhes de documentos requeridos
                  }}
                  className="mb-6 flex-row items-center active:opacity-75"
                >
                  <Text className="text-[13px] font-medium text-[#2A75D3] underline">
                    Visão Geral dos documentos e da empresa 🔗
                  </Text>
                </Pressable>

                {/* Caixa tracejada para upload de documentos */}
                <Pressable
                  onPress={() => {
                    setDocumentoMock('certidao_comercial_findfix.pdf');
                  }}
                  className="h-[180px] w-[240px] items-center justify-center rounded-lg border border-dashed border-[#525F6E] bg-[#EBECF0] p-4 active:opacity-80"
                >
                  <Image
                    source={require('../../assets/images/icon-docs.png')}
                    style={{ width: 70, height: 70 }}
                    resizeMode="contain"
                  />
                  <Text className="mt-3 text-[14px] font-medium text-[#2A75D3] underline">
                    {documentoMock ? documentoMock : 'Selecione Ficheiros'}
                  </Text>
                </Pressable>

                {/* Erro ou Sucesso */}
                {errorMsg ? (
                  <View className="mt-4 w-full rounded-md bg-red-50 p-2 border border-red-200">
                    <Text className="text-center text-[12px] font-medium text-red-600">
                      {errorMsg}
                    </Text>
                  </View>
                ) : null}

                {successMsg ? (
                  <View className="mt-4 w-full rounded-md bg-green-50 p-2 border border-green-200">
                    <Text className="text-center text-[12px] font-medium text-green-700">
                      {successMsg}
                    </Text>
                  </View>
                ) : null}

                {/* Botão Criar Conta */}
                <View className="mt-10 items-center">
                  <Pressable
                    onPress={handleFinalSubmit}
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
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
