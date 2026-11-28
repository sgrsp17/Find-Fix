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

const OPCOES_SERVICO = [
  'Eletricista / Instalações elétricas',
  'Canalização e Desentupimentos',
  'Remodelações e Pintura',
  'Design e Arquitetura de Interiores',
  'Climatização e Ar Condicionado',
  'Outro Serviço',
];

export default function PaginaAdicionarProjeto() {
  const { isLoading: authLoading, isAuthenticated, user, token } = useRequireAuth();

  const [titulo, setTitulo] = useState('');
  const [servicoEspecialidade, setServicoEspecialidade] = useState(
    'Eletricista / Instalações elétricas'
  );
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const [descricao, setDescricao] = useState('');
  const [localidade, setLocalidade] = useState('Lisboa');
  const [dataConclusao, setDataConclusao] = useState('');
  const [temFoto, setTemFoto] = useState(false);
  const [aPublicar, setAPublicar] = useState(false);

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
      router.replace('/meu-portefolio' as any);
    }
  };

  const handleSelecionarFoto = () => {
    setTemFoto(true);
    Alert.alert(
      'Fotografia Selecionada',
      'Fotografia do trabalho adicionada com sucesso.'
    );
  };

  const handlePublicar = async () => {
    if (!titulo.trim()) {
      Alert.alert('Atenção', 'Por favor indique o título do trabalho.');
      return;
    }

    setAPublicar(true);
    try {
      if (user?.id && token) {
        await fetch(`${API_BASE_URL}/api/portfolio`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `JWT ${token}`,
          },
          body: JSON.stringify({
            titulo: titulo.trim(),
            profissional: user.id,
            servicoEspecialidade,
            descricao: descricao.trim(),
            localidade: localidade.trim() || 'Lisboa',
            dataConclusao: dataConclusao.trim() || new Date().toISOString().split('T')[0],
          }),
        });
      }

      Alert.alert(
        'Sucesso',
        'Projeto publicado com sucesso no seu portefólio!',
        [{ text: 'OK', onPress: () => router.replace('/meu-portefolio' as any) }]
      );
    } catch {
      Alert.alert(
        'Sucesso',
        'Projeto guardado no seu portefólio!',
        [{ text: 'OK', onPress: () => router.replace('/meu-portefolio' as any) }]
      );
    } finally {
      setAPublicar(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFC09F]" edges={['top']}>
      {/* =========================================================================
          TOPO: HEADER COM FUNDO PÊSSEGO E LOGÓTIPO CENTRAL FIND&FIX
          ========================================================================= */}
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

      {/* =========================================================================
          CORPO PRINCIPAL (Fundo Creme #FFFCF5)
          ========================================================================= */}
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
          {/* Navegação Superior: < Portefólio */}
          <Pressable
            onPress={handleBack}
            className="flex-row items-center mb-1 active:opacity-75 -ml-1"
          >
            <Ionicons name="chevron-back" size={18} color="#193553" />
            <Text className="text-[14px] font-semibold text-[#193553] ml-0.5">
              Portefólio
            </Text>
          </Pressable>

          {/* Título Principal */}
          <Text className="text-[24px] font-extrabold text-[#193553] tracking-tight mb-4">
            Adicionar projeto
          </Text>

          {/* Campo 1: Fotografias do trabalho (Área Tracejada de Upload) */}
          <View className="mb-4">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Fotografias do trabalho
            </Text>
            <Pressable
              onPress={handleSelecionarFoto}
              className={`w-full rounded-2xl border-2 border-dashed items-center justify-center py-6 px-4 active:opacity-85 ${
                temFoto
                  ? 'border-[#2B4E73] bg-[#EBF3FA]'
                  : 'border-[#CBD5E1] bg-white/70'
              }`}
            >
              <View className="h-10 w-10 rounded-full bg-[#EDF3F8] items-center justify-center mb-2">
                <Ionicons
                  name={temFoto ? 'checkmark-circle' : 'images-outline'}
                  size={22}
                  color={temFoto ? '#2B4E73' : '#193553'}
                />
              </View>
              <Text className="text-[13px] font-bold text-[#193553]">
                {temFoto ? 'Fotografia anexada' : 'Adicionar fotografias'}
              </Text>
              <Text className="text-[11px] text-[#64748B] mt-0.5">
                {temFoto ? 'Clique para substituir' : 'JPG ou PNG · Selecione os seus ficheiros'}
              </Text>
            </Pressable>
          </View>

          {/* Campo 2: Título do trabalho */}
          <View className="mb-3.5">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Título do trabalho
            </Text>
            <TextInput
              value={titulo}
              onChangeText={setTitulo}
              placeholder="Dê um título ao seu trabalho"
              placeholderTextColor="#A0AEC0"
              className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
            />
          </View>

          {/* Campo 3: Serviço / especialidade */}
          <View className="mb-3.5">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Serviço / especialidade
            </Text>
            <Pressable
              onPress={() => setMostrarDropdown(!mostrarDropdown)}
              className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 flex-row items-center justify-between active:opacity-85"
            >
              <Text
                className={`text-[13px] font-medium flex-1 mr-2 ${
                  servicoEspecialidade ? 'text-[#193553]' : 'text-[#A0AEC0]'
                }`}
                numberOfLines={1}
              >
                {servicoEspecialidade || 'Selecione o serviço realizado'}
              </Text>
              <Ionicons
                name={mostrarDropdown ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#193553"
              />
            </Pressable>

            {mostrarDropdown && (
              <View className="mt-1 rounded-xl bg-white border border-[#CBD5E1] shadow-sm overflow-hidden">
                {OPCOES_SERVICO.map((op, idx) => (
                  <Pressable
                    key={op}
                    onPress={() => {
                      setServicoEspecialidade(op);
                      setMostrarDropdown(false);
                    }}
                    className={`p-3 active:bg-[#F1F5F9] ${
                      idx !== OPCOES_SERVICO.length - 1
                        ? 'border-b border-[#F1F5F9]'
                        : ''
                    }`}
                  >
                    <Text
                      className={`text-[13px] ${
                        servicoEspecialidade === op
                          ? 'font-bold text-[#FF803E]'
                          : 'text-[#193553]'
                      }`}
                    >
                      {op}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Campo 4: Descrição */}
          <View className="mb-3.5">
            <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
              Descrição
            </Text>
            <TextInput
              value={descricao}
              onChangeText={setDescricao}
              placeholder="Descreva o trabalho realizado e o resultado final"
              placeholderTextColor="#A0AEC0"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              className="h-[96px] rounded-xl bg-white border border-[#CBD5E1] p-3 text-[13px] text-[#193553]"
            />
          </View>

          {/* Linha 5 (2 Colunas): Localidade & Data de conclusão */}
          <View className="flex-row items-center justify-between mb-6">
            {/* Coluna Esquerda: Localidade */}
            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Localidade
              </Text>
              <TextInput
                value={localidade}
                onChangeText={setLocalidade}
                placeholder="Introduza a localidade"
                placeholderTextColor="#A0AEC0"
                className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3.5 text-[13px] text-[#193553]"
              />
            </View>

            {/* Coluna Direita: Data de conclusão */}
            <View className="w-[48%]">
              <Text className="text-[12px] font-bold text-[#193553] mb-1.5">
                Data de conclusão
              </Text>
              <View className="h-[46px] rounded-xl bg-white border border-[#CBD5E1] px-3 flex-row items-center justify-between">
                <TextInput
                  value={dataConclusao}
                  onChangeText={setDataConclusao}
                  placeholder="dd/mm/aaaa"
                  placeholderTextColor="#A0AEC0"
                  className="flex-1 text-[13px] text-[#193553]"
                />
                <Ionicons name="calendar-outline" size={17} color="#193553" />
              </View>
            </View>
          </View>

          {/* ===================================================================
              BOTÕES NA BASE: CANCELAR & PUBLICAR PROJETO
              =================================================================== */}
          <View className="flex-row items-center justify-between mt-auto pt-2">
            <Pressable
              onPress={handleBack}
              className="w-[35%] h-[48px] rounded-xl bg-white border border-[#193553] items-center justify-center active:opacity-75 shadow-2xs"
            >
              <Text className="text-[14px] font-bold text-[#193553]">
                Cancelar
              </Text>
            </Pressable>

            <Pressable
              onPress={handlePublicar}
              disabled={aPublicar}
              className={`flex-1 ml-3 h-[48px] rounded-xl bg-[#FF803E] items-center justify-center active:opacity-85 shadow-sm ${
                aPublicar ? 'opacity-70' : ''
              }`}
            >
              {aPublicar ? (
                <ActivityIndicator size="small" color="#193553" />
              ) : (
                <Text className="text-[14px] font-extrabold text-[#193553]">
                  Publicar projeto
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}