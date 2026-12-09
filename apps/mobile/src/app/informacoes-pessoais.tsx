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
import type { ComponentProps } from 'react';
import { useState } from 'react';
import type { PersonalInfoForm } from '@findfix/shared';
import { useRequireAuth } from '../hooks/useRequireAuth';
import { contarDadosEmFalta, textoEmFalta, usePerfil } from '../hooks/usePerfil';
import { SugestoesPais } from '../components/SugestoesPais';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

/** Campos editáveis, pela ordem em que aparecem no ecrã. */
const CAMPOS: {
  campo: keyof PersonalInfoForm;
  rotulo: string;
  icone: NomeIcone;
  placeholder: string;
  teclado?: ComponentProps<typeof TextInput>['keyboardType'];
}[] = [
  { campo: 'nome', rotulo: 'Nome completo', icone: 'person-outline', placeholder: 'O teu nome' },
  {
    campo: 'telemovel',
    rotulo: 'Número de telemóvel',
    icone: 'call-outline',
    placeholder: '+351 912 345 678',
    teclado: 'phone-pad',
  },
  {
    campo: 'dataNascimento',
    rotulo: 'Data de nascimento',
    icone: 'calendar-outline',
    placeholder: 'dd/mm/aaaa',
    teclado: 'numbers-and-punctuation',
  },
  {
    campo: 'nacionalidade',
    rotulo: 'Nacionalidade',
    icone: 'globe-outline',
    placeholder: 'Escreve e escolhe o país',
  },
  {
    campo: 'localidade',
    rotulo: 'Localização',
    icone: 'location-outline',
    placeholder: 'Cidade (ex: Lisboa)',
  },
];

export default function PaginaInformacoesPessoais() {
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
  const nomeExibicao = dados?.nome || user?.nome || '';

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/perfil' as any);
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
    setMensagemSucesso('Informações guardadas com sucesso!');
    setTimeout(handleBack, 1200);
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
              Informações pessoais
            </Text>
          </View>

          {/* Secção de Fotografia de Perfil */}
          <View className="flex-row items-center mb-7">
            <View className="relative">
              <View className="h-20 w-20 rounded-full bg-[#DCE7F0] items-center justify-center">
                <Ionicons name="person-outline" size={42} color="#193553" />
              </View>
              {/* Badge da câmara */}
              <View className="absolute bottom-0 right-0 h-6 w-6 rounded-full bg-[#2B4E73] items-center justify-center border-2 border-[#FFFCF5]">
                <Ionicons name="camera" size={12} color="#FFFFFF" />
              </View>
            </View>

            <View className="ml-4">
              <Text className="text-[18px] font-extrabold text-[#193553]">{nomeExibicao}</Text>
              <Pressable
                onPress={() => {
                  // Upload de foto de perfil
                }}
                className="mt-1 active:opacity-75"
              >
                <Text className="text-[13px] font-semibold text-[#2B4E73] underline">
                  Adicionar fotografia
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
              {/* Secção: Completar perfil + Badge */}
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-[16px] font-bold text-[#193553]">Completar perfil</Text>
                <View className="rounded-full bg-[#FCE8DC] px-2.5 py-0.5">
                  <Text className="text-[11px] font-semibold text-[#193553]">
                    {textoEmFalta(contarDadosEmFalta(valores))}
                  </Text>
                </View>
              </View>

              {/* Lista de Campos Editáveis */}
              <View className="w-full mb-5">
                {CAMPOS.map(({ campo, rotulo, icone, placeholder, teclado }) => (
                  <View key={campo} className="py-3 border-b border-[#F0F2F5]">
                    <View className="flex-row items-center mb-1.5">
                      <Ionicons name={icone} size={18} color="#193553" />
                      <Text className="ml-3 text-[14px] font-medium text-[#193553]">{rotulo}</Text>
                    </View>
                    <TextInput
                      value={valores[campo]}
                      onChangeText={(texto) => atualizarCampo(campo, texto)}
                      placeholder={placeholder}
                      placeholderTextColor="#A0AEC0"
                      keyboardType={teclado}
                      accessibilityLabel={rotulo}
                      editable={!aGuardar}
                      className="h-[44px] rounded-xl bg-white border border-[#DCE7F0] px-3.5 text-[14px] text-[#193553]"
                    />
                    {campo === 'nacionalidade' && (
                      <SugestoesPais
                        texto={valores.nacionalidade}
                        onEscolher={(pais) => atualizarCampo('nacionalidade', pais)}
                      />
                    )}
                  </View>
                ))}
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
                disabled={aGuardar || !formulario}
                className={`w-full h-[48px] items-center justify-center rounded-xl bg-[#2B4E73] active:opacity-85 shadow-sm ${
                  aGuardar || !formulario ? 'opacity-70' : ''
                }`}
              >
                {aGuardar ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="text-[15px] font-bold text-white">Guardar alterações</Text>
                )}
              </Pressable>
            </>
          )}
        </ScrollView>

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
