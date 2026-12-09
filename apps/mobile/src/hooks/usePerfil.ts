import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  personalInfoFormSchema,
  personalInfoSchema,
  type PersonalInfo,
  type PersonalInfoForm,
} from '@findfix/shared';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, cabecalhosApi, mensagemErroApi, sessaoDemo } from '../lib/api';

/** Campos que contam para o "dados em falta" do perfil (o nome é obrigatório no registo). */
const CAMPOS_OPCIONAIS = ['telemovel', 'dataNascimento', 'nacionalidade', 'localidade'] as const;

/** Data ISO da API no formato que o utilizador escreve (dd/mm/aaaa). */
function formatarData(iso: string | null | undefined): string {
  if (!iso) return '';
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  return `${doisDigitos(data.getUTCDate())}/${doisDigitos(data.getUTCMonth() + 1)}/${data.getUTCFullYear()}`;
}

function paraFormulario(doc: PersonalInfo): PersonalInfoForm {
  return {
    nome: doc.nome,
    telemovel: doc.telemovel ?? '',
    dataNascimento: formatarData(doc.dataNascimento),
    nacionalidade: doc.nacionalidade ?? '',
    localidade: doc.localidade ?? doc.localizacao ?? '',
  };
}

export function contarDadosEmFalta(dados: PersonalInfoForm): number {
  return CAMPOS_OPCIONAIS.filter((campo) => !dados[campo].trim()).length;
}

export function textoEmFalta(total: number): string {
  if (total === 0) return 'Perfil completo';
  return total === 1 ? '1 dado em falta' : `${total} dados em falta`;
}

/**
 * Informações pessoais do utilizador com sessão iniciada (cliente ou profissional).
 * Volta a carregar sempre que o ecrã ganha o foco, para o perfil mostrar o que acabou de ser editado.
 */
export function usePerfil() {
  const { user, token, login } = useAuth();
  const [dados, setDados] = useState<PersonalInfoForm | null>(null);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const colecao = user?.tipo === 'profissional' ? 'profissionais' : 'clientes';

  const carregar = useCallback(async () => {
    if (!user || !token) return;
    setErro(null);

    // Modo de demonstração: a API recusa o token falso, por isso só se conhece o nome.
    if (sessaoDemo(token)) {
      setDados(
        (atuais) =>
          atuais ?? {
            nome: user.nome,
            telemovel: '',
            dataNascimento: '',
            nacionalidade: '',
            localidade: '',
          },
      );
      setACarregar(false);
      return;
    }

    setACarregar(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/${colecao}/${user.id}?depth=0`, {
        headers: cabecalhosApi(token),
      });
      if (!res.ok) {
        setErro(mensagemErroApi(res.status, 'Não foi possível carregar o teu perfil.'));
        return;
      }
      const doc = personalInfoSchema.safeParse(await res.json());
      if (!doc.success) {
        setErro('A resposta do servidor não é válida. Tenta novamente.');
        return;
      }
      setDados(paraFormulario(doc.data));
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifica a ligação à internet.');
    } finally {
      setACarregar(false);
    }
  }, [user, token, colecao]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  /** Valida e guarda o formulário. Devolve a mensagem de erro, ou null se correu bem. */
  const guardar = async (formulario: PersonalInfoForm): Promise<string | null> => {
    if (!user || !token) return 'A tua sessão expirou. Inicia sessão novamente.';

    const validacao = personalInfoFormSchema.safeParse(formulario);
    if (!validacao.success) {
      return validacao.error.issues[0]?.message ?? 'Verifica os dados introduzidos.';
    }
    const { localidade, ...resto } = validacao.data;
    // A localidade chama-se "localizacao" na coleção dos profissionais.
    const corpo =
      colecao === 'profissionais' ? { ...resto, localizacao: localidade } : validacao.data;

    if (!sessaoDemo(token)) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/${colecao}/${user.id}`, {
          method: 'PATCH',
          headers: cabecalhosApi(token),
          body: JSON.stringify(corpo),
        });
        if (!res.ok) {
          return mensagemErroApi(res.status, 'Não foi possível guardar as alterações.');
        }
      } catch {
        return 'Não foi possível ligar ao servidor. Verifica a ligação à internet.';
      }
    }

    // Mostra os valores como ficaram guardados (ex.: o telemóvel no formato internacional).
    setDados({
      ...formulario,
      nome: validacao.data.nome,
      telemovel: validacao.data.telemovel ?? '',
      nacionalidade: validacao.data.nacionalidade ?? '',
    });
    // A sessão guardada também tem o nome, que aparece nos cabeçalhos da app.
    if (validacao.data.nome !== user.nome) {
      await login(token, { ...user, nome: validacao.data.nome });
    }
    return null;
  };

  return { dados, aCarregar, erro, carregar, guardar };
}
