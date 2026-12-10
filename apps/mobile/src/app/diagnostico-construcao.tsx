import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import {
  publicProfessionalSchema,
  type DiagnosisAnswers,
  type DiagnosisConcludeResponse,
  type DiagnosisQuestion,
  type DiagnosisRefineResponse,
  type DiagnosisStartResponse,
  type PublicProfessional,
} from '@findfix/shared';
import { PassoDiagnostico } from '../components/diagnostico/PassoDiagnostico';
import { PerguntaDiagnostico } from '../components/diagnostico/PerguntaDiagnostico';
import { useRequireAuth } from '../hooks/useRequireAuth';
import { API_BASE_URL, sessaoDemo } from '../lib/api';
import {
  concluirDiagnostico,
  enviarFotografia,
  ErroDiagnostico,
  iniciarDiagnostico,
  refinarDiagnostico,
} from '../lib/diagnostico';
import { CONCLUIR_DEMO, INICIO_DEMO, REFINAR_DEMO } from '../lib/diagnosticoDemo';

const QUANDO: DiagnosisQuestion = {
  id: 'quando',
  titulo: 'Quando gostarias de receber ajuda?',
  tipo: 'unica',
  opcoes: [
    { id: 'Próximos 2 dias', rotulo: 'Próximos 2 dias' },
    { id: 'Esta semana', rotulo: 'Esta semana' },
    { id: 'Sem urgência', rotulo: 'Sem urgência' },
  ],
  sugeridas: [],
};

const HORARIO: DiagnosisQuestion = {
  id: 'horario',
  titulo: 'Qual é a tua disponibilidade?',
  tipo: 'unica',
  opcoes: [
    { id: 'Manhã · 9h–12h', rotulo: 'Manhã · 9h–12h' },
    { id: 'Tarde · 14h–18h', rotulo: 'Tarde · 14h–18h' },
    { id: 'Fim do dia · 18h–20h', rotulo: 'Fim do dia · 18h–20h' },
    { id: 'Sábado', rotulo: 'Sábado' },
    { id: 'Sem preferência', rotulo: 'Sem preferência' },
  ],
  sugeridas: [],
};

/** Respostas iniciais: as opções que a IA já marcou com base na fotografia. */
const respostasSugeridas = (perguntas: DiagnosisQuestion[]): DiagnosisAnswers =>
  Object.fromEntries(
    perguntas.filter((p) => p.sugeridas.length > 0).map((p) => [p.id, p.sugeridas]),
  );

const todasRespondidas = (perguntas: DiagnosisQuestion[], respostas: DiagnosisAnswers) =>
  perguntas.every((p) => (respostas[p.id]?.length ?? 0) > 0);

/** Texto do pedido de marcação com o que o cliente já contou no assistente (o cliente pode editá-lo). */
function descricaoDoPedido(
  conclusao: DiagnosisConcludeResponse,
  perguntas: DiagnosisQuestion[],
  respostas: DiagnosisAnswers,
): string {
  const linhas = perguntas
    .filter((p) => p.id !== QUANDO.id && p.id !== HORARIO.id)
    .map((p) => {
      const escolhidas = (respostas[p.id] ?? [])
        .map((id) => p.opcoes.find((o) => o.id === id)?.rotulo)
        .filter(Boolean);
      return escolhidas.length > 0 ? `- ${p.titulo} ${escolhidas.join(', ')}` : null;
    })
    .filter(Boolean);
  const disponibilidade = [respostas[QUANDO.id]?.[0], respostas[HORARIO.id]?.[0]]
    .filter(Boolean)
    .join(', ');
  return [
    `${conclusao.resultado.titulo}. ${conclusao.resultado.resumo}`,
    ...linhas,
    disponibilidade ? `Disponibilidade: ${disponibilidade}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

const pausa = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function CaixaInfo({
  icone,
  children,
}: {
  icone: 'sparkles-outline' | 'warning-outline';
  children: string;
}) {
  const aviso = icone === 'warning-outline';
  return (
    <View
      className={`flex-row rounded-[14px] p-3.5 mb-5 ${aviso ? 'bg-[#FFEFE3]' : 'bg-[#E4E9EE]'}`}
    >
      <Ionicons name={icone} size={20} color="#193553" />
      <Text className="flex-1 ml-2.5 text-[13px] leading-[19px] text-[#193553]">{children}</Text>
    </View>
  );
}

/** Diagnóstico da Construção em 4 passos: problema, perguntas, detalhes e especialista. */
export default function PaginaDiagnosticoConstrucao() {
  const { isLoading, isAuthenticated, token } = useRequireAuth();
  const demo = sessaoDemo(token);

  const [passo, setPasso] = useState<1 | 2 | 3 | 4>(1);
  const [aCarregar, setACarregar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Passo 1
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [descricao, setDescricao] = useState('');
  const [local, setLocal] = useState('');

  // Passos 2 a 4
  const [inicio, setInicio] = useState<DiagnosisStartResponse | null>(null);
  const [respostas1, setRespostas1] = useState<DiagnosisAnswers>({});
  const [refinado, setRefinado] = useState<DiagnosisRefineResponse | null>(null);
  const [respostas2, setRespostas2] = useState<DiagnosisAnswers>({});
  const [conclusao, setConclusao] = useState<DiagnosisConcludeResponse | null>(null);

  if (isLoading || !isAuthenticated || !token) {
    return (
      <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center">
        <ActivityIndicator size="large" color="#FF803E" />
      </SafeAreaView>
    );
  }

  const sair = () => (router.canGoBack() ? router.back() : router.replace('/assistente' as any));

  // Voltar atrás só muda de passo: as respostas ficam guardadas e, ao avançar de novo, reaproveita-se
  // o que o servidor já devolveu (não se gastam pedidos à IA nem se cria outro diagnóstico).
  const voltar = () => {
    setErro(null);
    if (passo === 1) sair();
    else setPasso((passo - 1) as 1 | 2 | 3);
  };

  const escolherFoto = async (origem: 'camara' | 'galeria') => {
    setErro(null);
    try {
      if (origem === 'camara') {
        const permissao = await ImagePicker.requestCameraPermissionsAsync();
        if (!permissao.granted) {
          setErro('Precisamos de acesso à câmara para tirar a fotografia.');
          return;
        }
      }
      const opcoes = { mediaTypes: ['images' as const], quality: 0.8 };
      const resultado =
        origem === 'camara'
          ? await ImagePicker.launchCameraAsync(opcoes)
          : await ImagePicker.launchImageLibraryAsync(opcoes);
      if (!resultado.canceled && resultado.assets[0]) setFotoUri(resultado.assets[0].uri);
    } catch {
      setErro('Não foi possível obter a fotografia. Tenta novamente.');
    }
  };

  /** Corre um passo que chama a API, tratando o carregamento e as mensagens de erro. */
  const executar = async (acao: () => Promise<void>) => {
    if (aCarregar) return;
    setErro(null);
    setACarregar(true);
    try {
      await acao();
    } catch (e) {
      if (e instanceof ErroDiagnostico) {
        setErro(e.message);
        // Fotografia recusada: o ficheiro foi apagado no servidor, por isso tem de se escolher outra.
        if (e.codigo === 'foto_inadequada') setFotoUri(null);
      } else {
        setErro('Ocorreu um erro inesperado. Tenta novamente.');
      }
    } finally {
      setACarregar(false);
    }
  };

  const entenderProblema = () =>
    executar(async () => {
      if (inicio) {
        setPasso(2);
        return;
      }
      let resposta: DiagnosisStartResponse;
      if (demo) {
        await pausa(600);
        resposta = INICIO_DEMO;
      } else if (fotoUri) {
        const mediaId = await enviarFotografia(token, fotoUri);
        resposta = await iniciarDiagnostico(token, {
          mediaId,
          descricao: descricao.trim(),
          local: local.trim(),
        });
      } else {
        return;
      }
      setInicio(resposta);
      setRespostas1(respostasSugeridas(resposta.perguntas));
      setPasso(2);
    });

  const continuarPerguntas = () =>
    executar(async () => {
      if (!inicio) return;
      // Ao voltar atrás as respostas já enviadas não mudam: reaproveita-se a resposta do servidor.
      if (!refinado) {
        if (demo) {
          await pausa(600);
          setRefinado(REFINAR_DEMO);
        } else {
          setRefinado(await refinarDiagnostico(token, inicio.id, respostas1));
        }
      }
      setPasso(3);
    });

  const encontrarEspecialista = () =>
    executar(async () => {
      if (!inicio) return;
      if (conclusao) {
        setPasso(4);
        return;
      }
      if (demo) {
        await pausa(600);
        setConclusao(CONCLUIR_DEMO);
      } else {
        const { quando, horario, ...perguntas } = respostas2;
        setConclusao(
          await concluirDiagnostico(token, inicio.id, {
            respostas: perguntas,
            disponibilidade: { quando: quando?.[0] ?? '', horario: horario?.[0] ?? '' },
          }),
        );
      }
      setPasso(4);
    });

  const tituloContexto = (titulo?: string) => (titulo ? `Construção · ${titulo}` : 'Construção');

  // -------------------------------------------------------------------------
  // Passo 1: O que aconteceu?
  // -------------------------------------------------------------------------
  if (passo === 1) {
    // Depois de enviado, o problema já não se altera (o diagnóstico foi criado com estes dados).
    const enviado = inicio !== null;
    const bloqueado = aCarregar || enviado;
    const valido =
      enviado ||
      ((demo || fotoUri !== null) && descricao.trim().length >= 10 && local.trim().length >= 2);
    return (
      <PassoDiagnostico
        titulo="O que aconteceu?"
        contexto="Construção"
        passo={1}
        nomePasso="O problema"
        onVoltar={voltar}
        rotuloBotao="Entender o problema"
        onContinuar={entenderProblema}
        botaoDesativado={!valido}
        aCarregar={aCarregar}
      >
        {enviado ? (
          <CaixaInfo icone="sparkles-outline">
            O problema já foi enviado. Para o mudares, começa um novo diagnóstico.
          </CaixaInfo>
        ) : (
          <Text className="text-[14px] text-[#193553] mb-4">
            Mostra-nos o problema para adaptarmos as próximas perguntas ao teu caso.
          </Text>
        )}

        <Text className="text-[14px] font-bold text-[#193553] mb-2">Fotografia do problema *</Text>
        <View className="h-[160px] rounded-[18px] bg-[#E4E9EE] overflow-hidden items-center justify-center">
          {fotoUri ? (
            <Image
              source={{ uri: fotoUri }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          ) : (
            <View className="items-center px-6">
              <Ionicons name="image-outline" size={34} color="#4A6280" />
              <Text className="text-[12px] text-[#4A6280] text-center mt-1">
                {demo ? 'Na demonstração não precisas de fotografia.' : 'Obrigatória · 1 foto'}
              </Text>
            </View>
          )}
        </View>
        <View className="flex-row gap-3 mt-3 mb-5">
          <Pressable
            onPress={() => escolherFoto('camara')}
            disabled={bloqueado}
            className="flex-1 flex-row items-center justify-center rounded-[10px] bg-[#E4E9EE] py-3 active:opacity-75"
          >
            <Ionicons name="camera-outline" size={18} color="#193553" />
            <Text className="ml-2 text-[13px] font-semibold text-[#193553]">Tirar fotografia</Text>
          </Pressable>
          <Pressable
            onPress={() => escolherFoto('galeria')}
            disabled={bloqueado}
            className="flex-1 flex-row items-center justify-center rounded-[10px] bg-[#E4E9EE] py-3 active:opacity-75"
          >
            <Ionicons name="images-outline" size={18} color="#193553" />
            <Text className="ml-2 text-[13px] font-semibold text-[#193553]">Carregar foto</Text>
          </Pressable>
        </View>

        <Text className="text-[14px] font-bold text-[#193553] mb-2">Descrição *</Text>
        <TextInput
          value={descricao}
          onChangeText={setDescricao}
          editable={!bloqueado}
          multiline
          maxLength={1000}
          placeholder="Ex.: A tomada da sala deixou de funcionar ontem."
          placeholderTextColor="#8A97A8"
          style={{ minHeight: 84, textAlignVertical: 'top' }}
          className="rounded-[10px] bg-[#EEF1F3] px-3.5 py-3 text-[14px] text-[#193553] mb-5"
        />

        <Text className="text-[14px] font-bold text-[#193553] mb-2">Onde precisas de ajuda? *</Text>
        <TextInput
          value={local}
          onChangeText={setLocal}
          editable={!bloqueado}
          maxLength={100}
          placeholder="Ex.: Lisboa"
          placeholderTextColor="#8A97A8"
          className="rounded-[10px] bg-[#EEF1F3] px-3.5 py-3 text-[14px] text-[#193553] mb-3"
        />
        <Text className="text-[11px] text-[#4A6280]">
          Evita incluir pessoas ou dados pessoais na fotografia.
        </Text>

        {erro ? <Text className="text-[13px] text-[#B3261E] mt-4">{erro}</Text> : null}
      </PassoDiagnostico>
    );
  }

  // -------------------------------------------------------------------------
  // Passo 2: Vamos perceber melhor
  // -------------------------------------------------------------------------
  if (passo === 2 && inicio) {
    return (
      <PassoDiagnostico
        titulo="Vamos perceber melhor"
        contexto={tituloContexto()}
        passo={2}
        nomePasso="Perguntas"
        onVoltar={voltar}
        rotuloBotao="Continuar"
        onContinuar={continuarPerguntas}
        botaoDesativado={!todasRespondidas(inicio.perguntas, respostas1)}
        aCarregar={aCarregar}
      >
        <CaixaInfo icone="sparkles-outline">
          {refinado
            ? 'Estas respostas já foram enviadas. Para as mudares, começa um novo diagnóstico.'
            : 'Preenchemos o que vimos na fotografia. Confirma ou corrige as respostas.'}
        </CaixaInfo>
        {inicio.perguntas.map((pergunta) => (
          <PerguntaDiagnostico
            key={pergunta.id}
            pergunta={pergunta}
            valor={respostas1[pergunta.id] ?? []}
            desativada={refinado !== null || aCarregar}
            onChange={(valor) => setRespostas1((atual) => ({ ...atual, [pergunta.id]: valor }))}
          />
        ))}
        {erro ? <Text className="text-[13px] text-[#B3261E]">{erro}</Text> : null}
      </PassoDiagnostico>
    );
  }

  // -------------------------------------------------------------------------
  // Passo 3: Só mais alguns detalhes
  // -------------------------------------------------------------------------
  if (passo === 3 && refinado) {
    const perguntas = [...refinado.perguntas, QUANDO, HORARIO];
    return (
      <PassoDiagnostico
        titulo="Só mais alguns detalhes"
        contexto={tituloContexto()}
        passo={3}
        nomePasso="Ajustar pedido"
        onVoltar={voltar}
        rotuloBotao="Encontrar especialista"
        onContinuar={encontrarEspecialista}
        botaoDesativado={!todasRespondidas(perguntas, respostas2)}
        aCarregar={aCarregar}
      >
        <CaixaInfo icone="sparkles-outline">{refinado.resumo}</CaixaInfo>
        {conclusao ? (
          <CaixaInfo icone="sparkles-outline">
            Estas respostas já foram enviadas. Para as mudares, começa um novo diagnóstico.
          </CaixaInfo>
        ) : null}
        {perguntas.map((pergunta) => (
          <PerguntaDiagnostico
            key={pergunta.id}
            pergunta={pergunta}
            valor={respostas2[pergunta.id] ?? []}
            desativada={conclusao !== null || aCarregar}
            onChange={(valor) => setRespostas2((atual) => ({ ...atual, [pergunta.id]: valor }))}
          />
        ))}
        {refinado.aviso ? <CaixaInfo icone="warning-outline">{refinado.aviso}</CaixaInfo> : null}
        {erro ? <Text className="text-[13px] text-[#B3261E]">{erro}</Text> : null}
      </PassoDiagnostico>
    );
  }

  // -------------------------------------------------------------------------
  // Passo 4: Especialista sugerido
  // -------------------------------------------------------------------------
  if (passo === 4 && conclusao) {
    const todasPerguntas = [
      ...(inicio?.perguntas ?? []),
      ...(refinado?.perguntas ?? []),
      QUANDO,
      HORARIO,
    ];
    return (
      <ResultadoDiagnostico
        conclusao={conclusao}
        demo={demo}
        descricaoPedido={descricaoDoPedido(conclusao, todasPerguntas, {
          ...respostas1,
          ...respostas2,
        })}
        onVoltar={voltar}
      />
    );
  }

  // Estado inconsistente (não deve acontecer): recomeça no primeiro passo.
  return (
    <SafeAreaView className="flex-1 bg-[#FFFCF5] items-center justify-center px-8">
      <Text className="text-[14px] text-[#193553] text-center mb-4">
        Não foi possível continuar o diagnóstico.
      </Text>
      <Pressable
        onPress={() => setPasso(1)}
        className="rounded-[14px] bg-[#FF8E4D] px-6 py-3 active:opacity-85"
      >
        <Text className="text-[14px] font-bold text-[#193553]">Recomeçar</Text>
      </Pressable>
    </SafeAreaView>
  );
}

/** Passo 4: resumo do diagnóstico e o profissional sugerido. */
function ResultadoDiagnostico({
  conclusao,
  demo,
  descricaoPedido,
  onVoltar,
}: {
  conclusao: DiagnosisConcludeResponse;
  demo: boolean;
  /** Texto que vai preencher "O que precisas de fazer?" no pedido de marcação. */
  descricaoPedido: string;
  onVoltar: () => void;
}) {
  const { resultado, profissionalSugeridoId } = conclusao;
  const [profissional, setProfissional] = useState<PublicProfessional | null>(null);
  const [aProcurar, setAProcurar] = useState(Boolean(profissionalSugeridoId) && !demo);

  useEffect(() => {
    if (!profissionalSugeridoId || demo) return;
    let ativo = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/profissionais/${profissionalSugeridoId}`);
        const lido = publicProfessionalSchema.safeParse(await res.json().catch(() => null));
        if (ativo && res.ok && lido.success) setProfissional(lido.data);
      } catch {
        // Sem ligação: mostra-se o resultado sem o cartão do profissional.
      } finally {
        if (ativo) setAProcurar(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [profissionalSugeridoId, demo]);

  // Na demonstração mostra-se o João Ferreira do mockup.
  const exemplo = demo
    ? { nome: 'João Ferreira', classificacao: '4,9', total: 38, localizacao: 'Lisboa' }
    : null;
  const nome = profissional?.nome ?? exemplo?.nome;
  const classificacao =
    profissional?.classificacaoMedia != null
      ? profissional.classificacaoMedia.toFixed(1).replace('.', ',')
      : (exemplo?.classificacao ?? null);
  const total = profissional?.totalAvaliacoes ?? exemplo?.total ?? 0;
  const localizacao = profissional?.localizacao ?? exemplo?.localizacao ?? '';
  const especialidade = profissional?.especialidade ?? resultado.profissao;
  const fotoUrl = profissional?.fotoPerfil?.url;

  const abrirPerfil = (destino: '/especialista-detalhe' | '/pedir-marcacao') =>
    router.push({
      pathname: destino as any,
      params: {
        id: profissional?.id ?? 'mock-1',
        nome: nome ?? '',
        especialidade,
        localizacao,
        classificacao: classificacao ?? '',
        totalAvaliacoes: String(total),
        ...(destino === '/pedir-marcacao' ? { descricao: descricaoPedido } : {}),
      },
    });

  return (
    <PassoDiagnostico
      titulo="Ajuda para o teu pedido"
      contexto="Construção"
      passo={4}
      nomePasso="Especialista"
      onVoltar={onVoltar}
      rotuloBotao={nome ? 'Pedir marcação' : 'Ver especialistas'}
      onContinuar={() =>
        nome
          ? abrirPerfil('/pedir-marcacao')
          : router.push({
              pathname: '/especialistas' as any,
              params: {
                categoriaId: resultado.profissao.toLowerCase(),
                categoriaNome: resultado.profissao,
              },
            })
      }
    >
      <View className="rounded-[14px] bg-[#E4E9EE] p-3.5 mb-3">
        <Text className="text-[16px] font-bold text-[#193553]">{resultado.titulo}</Text>
        <Text className="text-[13px] text-[#193553] mt-1">{resultado.resumo}</Text>
      </View>

      {resultado.aviso ? <CaixaInfo icone="warning-outline">{resultado.aviso}</CaixaInfo> : null}
      <CaixaInfo icone="sparkles-outline">{resultado.nota}</CaixaInfo>

      {aProcurar ? (
        <ActivityIndicator color="#FF803E" className="my-6" />
      ) : nome ? (
        <View className="rounded-[18px] border border-[#D9DEE5] p-4 mb-3">
          <Text className="text-[12px] font-semibold text-[#193553] mb-3">
            Sugerido para o teu pedido
          </Text>
          <View className="flex-row items-center">
            <Image
              source={
                fotoUrl
                  ? { uri: fotoUrl.startsWith('http') ? fotoUrl : `${API_BASE_URL}${fotoUrl}` }
                  : require('../../assets/images/avatar-joao.png')
              }
              style={{ width: 64, height: 64, borderRadius: 32 }}
            />
            <View className="flex-1 ml-3">
              <Text className="text-[18px] font-bold text-[#193553]">{nome}</Text>
              <Text className="text-[12px] text-[#4A6280]">{especialidade}</Text>
              <Text className="text-[12px] text-[#4A6280]">
                {[localizacao, classificacao ? `★ ${classificacao} (${total} avaliações)` : null]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => abrirPerfil('/especialista-detalhe')}
            className="mt-4 flex-row items-center justify-center rounded-[10px] bg-[#EEF1F3] py-3 active:opacity-75"
          >
            <Ionicons name="person-outline" size={18} color="#193553" />
            <Text className="ml-2 text-[14px] font-semibold text-[#193553]">Ver perfil</Text>
          </Pressable>
        </View>
      ) : (
        <View className="rounded-[14px] bg-[#EEF1F3] p-3.5 mb-3">
          <Text className="text-[13px] text-[#193553]">
            Ainda não temos um profissional de {resultado.profissao.toLowerCase()} disponível. Vê os
            especialistas da app.
          </Text>
        </View>
      )}

      <Text className="text-[11px] text-[#4A6280] text-center mt-1">
        As tuas respostas ajudam a preparar a visita. A sugestão não substitui uma avaliação no
        local.
      </Text>
      <Pressable
        onPress={() =>
          router.push({
            pathname: '/especialistas' as any,
            params: {
              categoriaId: resultado.profissao.toLowerCase(),
              categoriaNome: resultado.profissao,
            },
          })
        }
        className="items-center mt-3 active:opacity-75"
      >
        <Text className="text-[13px] font-semibold text-[#193553] underline">
          Ver outros especialistas
        </Text>
      </Pressable>
    </PassoDiagnostico>
  );
}
