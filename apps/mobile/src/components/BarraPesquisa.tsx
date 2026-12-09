import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { PublicProfessional } from '@findfix/shared';
import { procurarProfissionais, procurarSeccoes, type Seccao } from '../lib/pesquisa';

const MIN_CARACTERES = 2;
// Espera que se pare de escrever antes de chamar a API (um pedido por termo, não por tecla).
const ESPERA_MS = 300;

type ResultadoProfissionais = { termo: string; lista: PublicProfessional[]; erro: boolean };

/**
 * Barra de pesquisa dos cabeçalhos: encontra secções da app (lista local) e especialistas
 * por nome, especialidade ou competência (API).
 */
export function BarraPesquisa() {
  const [texto, setTexto] = useState('');
  // Guarda o termo a que o resultado pertence: um resultado de um termo antigo nunca se mostra.
  const [resultado, setResultado] = useState<ResultadoProfissionais | null>(null);

  const termo = texto.trim();
  const pesquisaAtiva = termo.length >= MIN_CARACTERES;
  const seccoes = pesquisaAtiva ? procurarSeccoes(termo) : [];
  const resultadoAtual = resultado?.termo === termo ? resultado : null;
  const aProcurar = pesquisaAtiva && !resultadoAtual;
  const erro = resultadoAtual?.erro ?? false;
  const profissionais = resultadoAtual?.lista ?? [];

  useEffect(() => {
    if (!pesquisaAtiva) return;
    // Cancela o pedido anterior se o termo mudar entretanto.
    const controlador = new AbortController();
    const espera = setTimeout(() => {
      procurarProfissionais(termo, controlador.signal)
        .then((lista) => setResultado({ termo, lista, erro: false }))
        .catch(() => {
          if (!controlador.signal.aborted) setResultado({ termo, lista: [], erro: true });
        });
    }, ESPERA_MS);
    return () => {
      clearTimeout(espera);
      controlador.abort();
    };
  }, [termo, pesquisaAtiva]);

  const limpar = () => setTexto('');

  const abrirSeccao = (seccao: Seccao) => {
    limpar();
    router.push(seccao.rota);
  };

  const abrirProfissional = (prof: PublicProfessional) => {
    limpar();
    router.push({
      pathname: '/especialista-detalhe',
      params: {
        id: prof.id,
        nome: prof.nome,
        especialidade: prof.especialidade ?? '',
        localizacao: prof.localizacao ?? '',
        classificacao: (prof.classificacaoMedia ?? 5).toFixed(1).replace('.', ','),
        totalAvaliacoes: String(prof.totalAvaliacoes ?? 0),
      },
    });
  };

  return (
    <View className="mt-1 z-20">
      <View className="h-[46px] flex-row items-center rounded-full bg-[#FFFCF5] px-4 border border-[#F5CBA7] shadow-sm">
        <Ionicons name="search" size={19} color="#193553" />
        <View className="w-[1.5px] h-4 bg-[#2A75D3] ml-2.5 mr-1" />
        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Pesquisar secções ou especialistas"
          placeholderTextColor="#8A99A8"
          accessibilityLabel="Pesquisar secções ou especialistas"
          autoCorrect={false}
          returnKeyType="search"
          className="flex-1 text-[15px] text-[#193553]"
        />
        {texto.length > 0 && (
          <Pressable
            onPress={limpar}
            accessibilityRole="button"
            accessibilityLabel="Limpar pesquisa"
            hitSlop={8}
            className="active:opacity-70 p-1"
          >
            <Ionicons name="close-circle" size={20} color="#8A99A8" />
          </Pressable>
        )}
      </View>

      {pesquisaAtiva && (
        <View className="absolute top-[52px] left-0 right-0 rounded-2xl bg-white border border-[#F5CBA7] shadow-lg overflow-hidden">
          <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 380 }}>
            {seccoes.length > 0 && (
              <Grupo titulo="Secções">
                {seccoes.map((seccao) => (
                  <Resultado
                    key={seccao.titulo}
                    icone={<Ionicons name={seccao.icone} size={18} color="#2B4E73" />}
                    titulo={seccao.titulo}
                    onPress={() => abrirSeccao(seccao)}
                  />
                ))}
              </Grupo>
            )}

            <Grupo titulo="Especialistas">
              {aProcurar ? (
                <View className="flex-row items-center px-4 py-3">
                  <ActivityIndicator size="small" color="#FF803E" />
                  <Text className="ml-2 text-[13px] text-[#525F6E]">A procurar…</Text>
                </View>
              ) : erro ? (
                <Text className="px-4 py-3 text-[13px] text-[#B42318]">
                  Não foi possível procurar especialistas. Tenta novamente.
                </Text>
              ) : profissionais.length === 0 ? (
                <Text className="px-4 py-3 text-[13px] text-[#525F6E]">
                  Nenhum especialista encontrado.
                </Text>
              ) : (
                profissionais.map((prof) => (
                  <Resultado
                    key={prof.id}
                    icone={
                      <Text className="text-[13px] font-bold text-[#193553]">
                        {prof.nome.charAt(0)}
                      </Text>
                    }
                    titulo={prof.nome}
                    subtitulo={[prof.especialidade, prof.localizacao].filter(Boolean).join(' · ')}
                    onPress={() => abrirProfissional(prof)}
                  />
                ))
              )}
            </Grupo>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View className="py-1.5">
      <Text className="px-4 pt-1 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8A99A8]">
        {titulo}
      </Text>
      {children}
    </View>
  );
}

function Resultado({
  icone,
  titulo,
  subtitulo,
  onPress,
}: {
  icone: ReactNode;
  titulo: string;
  subtitulo?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center px-4 py-2.5 active:bg-[#F4F6F8]"
    >
      <View className="h-8 w-8 rounded-full bg-[#EDF3F8] items-center justify-center mr-3">
        {icone}
      </View>
      <View className="flex-1">
        <Text className="text-[14px] font-semibold text-[#193553]" numberOfLines={1}>
          {titulo}
        </Text>
        {subtitulo ? (
          <Text className="text-[12px] text-[#525F6E]" numberOfLines={1}>
            {subtitulo}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={16} color="#8A99A8" />
    </Pressable>
  );
}
