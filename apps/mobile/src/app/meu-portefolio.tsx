import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRequireAuth } from '../hooks/useRequireAuth';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

interface ProjetoItem {
  id: string;
  titulo: string;
  servicoEspecialidade?: string;
  descricao?: string;
  localidade?: string;
  dataConclusao?: string;
}

export default function PaginaMeuPortefolio() {
  const { isLoading: authLoading, isAuthenticated, user, token } = useRequireAuth();
  const [projetos, setProjetos] = useState<ProjetoItem[]>([]);
  const [carregando, setCarregando] = useState(true);

  const carregarProjetos = async () => {
    try {
      if (user?.id && token) {
        const res = await fetch(
          `${API_BASE_URL}/api/portfolio?where[profissional][equals]=${user.id}&depth=1`,
          {
            headers: {
              Authorization: `JWT ${token}`,
            },
          }
        );
        if (res.ok) {
          const data = await res.json();
          if (data?.docs && Array.isArray(data.docs)) {
            setProjetos(data.docs);
          }
        }
      }
    } catch {
      // Ignora erro de rede e mantém estado local
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      carregarProjetos();
    }
  }, [isAuthenticated, user]);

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
          {/* Navegação Superior: < Perfil */}
          <Pressable
            onPress={handleBack}
            className="flex-row items-center mb-1 active:opacity-75 -ml-1"
          >
            <Ionicons name="chevron-back" size={18} color="#193553" />
            <Text className="text-[14px] font-semibold text-[#193553] ml-0.5">
              Perfil
            </Text>
          </Pressable>

          {/* Título e Subtítulo */}
          <Text className="text-[24px] font-extrabold text-[#193553] tracking-tight">
            O meu portefólio
          </Text>
          <Text className="text-[13px] text-[#525F6E] mt-0.5 mb-4">
            Mostre o que sabe fazer.
          </Text>

          {/* Status Badge: Contador de Projetos */}
          <View className="w-full rounded-2xl bg-white border border-[#E2E8F0] p-3.5 mb-4 flex-row items-center shadow-2xs">
            <Ionicons
              name="folder-outline"
              size={18}
              color="#193553"
              style={{ marginRight: 10 }}
            />
            <Text className="text-[13px] font-bold text-[#193553]">
              {projetos.length} {projetos.length === 1 ? 'projeto publicado' : 'projetos publicados'}
            </Text>
          </View>

          {carregando ? (
            <View className="py-12 items-center justify-center">
              <ActivityIndicator size="small" color="#FF803E" />
            </View>
          ) : projetos.length === 0 ? (
            /* ===================================================================
                EMPTY STATE CARD: Quando ainda não há projetos publicados
                =================================================================== */
            <View className="w-full rounded-2xl bg-[#F4F7FA] border border-[#CBD5E1] p-6 items-center shadow-2xs mb-5">
              {/* Ícone em Círculo Pêssego */}
              <View className="h-20 w-20 rounded-full bg-[#FFE5D4] items-center justify-center mb-4">
                <Ionicons name="images-outline" size={36} color="#FF803E" />
              </View>

              {/* Título do Estado Vazio */}
              <Text className="text-[16px] font-extrabold text-[#193553] text-center leading-snug mb-2">
                O seu próximo trabalho pode ser{'\n'}o primeiro aqui
              </Text>

              {/* Descrição */}
              <Text className="text-[12.5px] text-[#525F6E] text-center leading-5 mb-5 px-1">
                Adicione fotografias e uma breve descrição dos seus trabalhos. Os projetos publicados serão apresentados no seu perfil público.
              </Text>

              {/* Botão de Ação CTA */}
              <Pressable
                onPress={() => router.push('/adicionar-projeto' as any)}
                className="w-full h-[48px] rounded-xl bg-[#FF803E] flex-row items-center justify-center active:opacity-85 shadow-xs"
              >
                <Ionicons
                  name="add"
                  size={20}
                  color="#193553"
                  style={{ marginRight: 4 }}
                />
                <Text className="text-[14px] font-extrabold text-[#193553]">
                  Adicionar projeto
                </Text>
              </Pressable>
            </View>
          ) : (
            /* ===================================================================
                LISTA DE PROJETOS JÁ ADICIONADOS
                =================================================================== */
            <View className="mb-5">
              {projetos.map((proj) => (
                <View
                  key={proj.id}
                  className="w-full rounded-2xl bg-white border border-[#E2E8F0] p-4 mb-3 shadow-2xs"
                >
                  <Text className="text-[15px] font-bold text-[#193553]">
                    {proj.titulo}
                  </Text>
                  {proj.servicoEspecialidade ? (
                    <Text className="text-[12px] font-semibold text-[#FF803E] mt-0.5">
                      {proj.servicoEspecialidade}
                    </Text>
                  ) : null}
                  {proj.descricao ? (
                    <Text className="text-[12px] text-[#525F6E] mt-1.5 leading-4" numberOfLines={2}>
                      {proj.descricao}
                    </Text>
                  ) : null}
                  <View className="flex-row items-center justify-between mt-3 pt-2.5 border-t border-[#F1F5F9]">
                    <Text className="text-[11px] text-[#8C9BAE]">
                      {proj.localidade || 'Portugal'}
                    </Text>
                    {proj.dataConclusao ? (
                      <Text className="text-[11px] text-[#8C9BAE]">
                        {proj.dataConclusao}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))}

              <Pressable
                onPress={() => router.push('/adicionar-projeto' as any)}
                className="w-full h-[46px] rounded-xl bg-[#FF803E] flex-row items-center justify-center active:opacity-85 shadow-xs mt-2"
              >
                <Ionicons
                  name="add"
                  size={19}
                  color="#193553"
                  style={{ marginRight: 4 }}
                />
                <Text className="text-[14px] font-extrabold text-[#193553]">
                  Adicionar outro projeto
                </Text>
              </Pressable>
            </View>
          )}

          {/* ===================================================================
              DICA INFORMATIVA DE SUPORTE INFERIOR
              =================================================================== */}
          <View className="flex-row items-start px-2 mt-auto">
            <Ionicons
              name="bulb-outline"
              size={18}
              color="#193553"
              style={{ marginRight: 8, marginTop: 1 }}
            />
            <Text className="flex-1 text-[12px] text-[#525F6E] leading-4">
              Escolha fotografias nítidas e explique o serviço realizado para ajudar os clientes a conhecer o seu trabalho.
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}