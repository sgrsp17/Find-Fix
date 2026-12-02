import { Platform } from 'react-native';
import * as ImageManipulator from 'expo-image-manipulator';
import {
  diagnosisConcludeResponseSchema,
  diagnosisRefineResponseSchema,
  diagnosisStartResponseSchema,
  uploadResponseSchema,
  type DiagnosisAnswers,
  type DiagnosisConcludeResponse,
  type DiagnosisRefineResponse,
  type DiagnosisStartResponse,
} from '@findfix/shared';
import { API_BASE_URL, cabecalhosApi, mensagemErroApi } from './api';

/** Erro com mensagem já em PT-PT, pronta a mostrar ao utilizador. */
export class ErroDiagnostico extends Error {
  constructor(
    mensagem: string,
    readonly codigo: 'limite' | 'foto_inadequada' | 'outro' = 'outro',
  ) {
    super(mensagem);
    this.name = 'ErroDiagnostico';
  }
}

type Validador<T> = {
  safeParse(dados: unknown): { success: true; data: T } | { success: false };
};

const SEM_LIGACAO = 'Sem ligação ao servidor. Verifica a internet e tenta novamente.';

/** Lê a resposta da API: nos erros usa a mensagem do servidor (só as nossas rotas a enviam, em PT-PT). */
async function lerResposta<T>(res: Response, validador: Validador<T>): Promise<T> {
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const corpo = (json ?? {}) as { erro?: unknown; codigo?: unknown };
    const mensagemServidor = typeof corpo.erro === 'string' ? corpo.erro : null;
    const codigo =
      res.status === 429
        ? 'limite'
        : corpo.codigo === 'foto_inadequada'
          ? 'foto_inadequada'
          : 'outro';
    // Os erros do Payload (403, por exemplo) vêm em inglês: usa-se a mensagem local.
    const mensagem =
      mensagemServidor && res.status !== 403
        ? mensagemServidor
        : mensagemErroApi(res.status, 'Não foi possível concluir o pedido. Tenta novamente.');
    throw new ErroDiagnostico(mensagem, codigo);
  }
  const validado = validador.safeParse(json);
  if (!validado.success) {
    throw new ErroDiagnostico('Resposta inesperada do servidor. Tenta novamente.');
  }
  return validado.data;
}

async function pedir<T>(
  caminho: string,
  token: string,
  corpo: unknown,
  validador: Validador<T>,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/diagnosticos${caminho}`, {
      method: 'POST',
      headers: cabecalhosApi(token),
      body: JSON.stringify(corpo),
    });
  } catch {
    throw new ErroDiagnostico(SEM_LIGACAO);
  }
  return lerResposta(res, validador);
}

/** Reduz a fotografia (o servidor aceita até 4 MB) e carrega-a para a API. Devolve o id do ficheiro. */
export async function enviarFotografia(token: string, uri: string): Promise<string> {
  const reduzida = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 1280 } }], {
    compress: 0.7,
    format: ImageManipulator.SaveFormat.JPEG,
  });

  const formulario = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(reduzida.uri)).blob();
    formulario.append('file', blob, 'fotografia.jpg');
  } else {
    // No React Native o ficheiro é descrito por uri, nome e tipo.
    formulario.append('file', {
      uri: reduzida.uri,
      name: 'fotografia.jpg',
      type: 'image/jpeg',
    } as unknown as Blob);
  }
  formulario.append('_payload', JSON.stringify({ alt: 'Fotografia do problema' }));

  let res: Response;
  try {
    // Sem Content-Type: o fetch define-o com o separador do multipart.
    res = await fetch(`${API_BASE_URL}/api/media`, {
      method: 'POST',
      headers: { Authorization: `JWT ${token}` },
      body: formulario,
    });
  } catch {
    throw new ErroDiagnostico(SEM_LIGACAO);
  }
  return (await lerResposta(res, uploadResponseSchema)).doc.id;
}

export const iniciarDiagnostico = (
  token: string,
  dados: { mediaId: string; descricao: string; local: string },
): Promise<DiagnosisStartResponse> => pedir('/iniciar', token, dados, diagnosisStartResponseSchema);

export const refinarDiagnostico = (
  token: string,
  id: string,
  respostas: DiagnosisAnswers,
): Promise<DiagnosisRefineResponse> =>
  pedir(`/${id}/refinar`, token, { respostas }, diagnosisRefineResponseSchema);

export const concluirDiagnostico = (
  token: string,
  id: string,
  dados: { respostas: DiagnosisAnswers; disponibilidade: { quando: string; horario: string } },
): Promise<DiagnosisConcludeResponse> =>
  pedir(`/${id}/concluir`, token, dados, diagnosisConcludeResponseSchema);
