import { getCountries, parsePhoneNumberFromString } from 'libphonenumber-js';
import { z } from 'zod';

/** Perfis de utilizador da plataforma (cada um é uma coleção de autenticação própria no Payload). */
export const userRoles = ['client', 'professional', 'staff'] as const;
export type UserRole = (typeof userRoles)[number];

// ---------------------------------------------------------------------------
// Autenticação (pedidos que a app envia à API)
// ---------------------------------------------------------------------------

export const emailSchema = z.email('Email inválido');
export const passwordSchema = z
  .string()
  .min(8, 'A palavra-passe tem de ter pelo menos 8 caracteres');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Indica a palavra-passe'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  nome: z.string().trim().min(1, 'Indica o nome'),
});
export type RegisterInput = z.infer<typeof registerSchema>;

// ---------------------------------------------------------------------------
// Informações pessoais (perfil do cliente e do profissional)
// ---------------------------------------------------------------------------

// Um campo deixado em branco apaga o valor guardado (null), em vez de ficar uma string vazia.
const textoOpcional = (max: number, mensagem: string) =>
  z
    .string()
    .trim()
    .max(max, mensagem)
    .transform((texto) => texto || null);

/** Data escrita como em Portugal (dd/mm/aaaa), convertida para ISO. Em branco fica null. */
const dataNascimentoSchema = z
  .string()
  .trim()
  .transform((texto, ctx) => {
    if (!texto) return null;
    const partes = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(texto);
    const [dia, mes, ano] = partes ? partes.slice(1).map(Number) : [0, 0, 0];
    // Ao meio-dia UTC, para o fuso horário não mudar o dia ao converter.
    const data = new Date(Date.UTC(ano, mes - 1, dia, 12));
    // Recusa datas que não existem (31/02, que o Date passaria para março) e datas futuras.
    const valida =
      data.getUTCDate() === dia &&
      data.getUTCMonth() === mes - 1 &&
      ano >= 1900 &&
      data < new Date();
    if (!valida) {
      ctx.addIssue({ code: 'custom', message: 'Data de nascimento inválida (usa dd/mm/aaaa)' });
      return z.NEVER;
    }
    return data.toISOString();
  });

/**
 * Telemóvel validado pelas regras de numeração de cada país (sem indicativo, assume Portugal).
 * Em Portugal só aceita redes móveis (91, 92, 93 e 96). Confirma que o número é possível, não que existe.
 * Guarda-se no formato internacional (+351 912 345 678). Em branco fica null.
 */
const telefoneSchema = z
  .string()
  .trim()
  .transform((texto, ctx) => {
    if (!texto) return null;
    const numero = parsePhoneNumberFromString(texto, 'PT');
    const movelPortugues = numero?.country !== 'PT' || /^9[1236]/.test(numero.nationalNumber);
    if (!numero?.isValid() || !movelPortugues) {
      ctx.addIssue({ code: 'custom', message: 'Número de telemóvel inválido' });
      return z.NEVER;
    }
    return numero.formatInternational();
  });

/** Texto sem acentos nem maiúsculas, para comparar nomes de países ("portugal" = "Portugal"). */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

// Os códigos dos países vêm da libphonenumber-js e os nomes em PT-PT do próprio browser (Intl).
// Sem suporte de Intl.DisplayNames a lista fica vazia e a nacionalidade não é validada.
const nomesRegioes =
  typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['pt-PT'], { type: 'region' })
    : null;

/** Nomes dos países em PT-PT, por ordem alfabética. */
export const countryNames: string[] = nomesRegioes
  ? [...new Set(getCountries().map((codigo) => nomesRegioes.of(codigo) ?? codigo))].sort((a, b) =>
      a.localeCompare(b, 'pt'),
    )
  : [];

/** Países cujo nome começa pelo texto (ou o contém), para sugerir enquanto se escreve. */
export function searchCountries(texto: string, maximo = 5): string[] {
  const procura = normalizar(texto);
  if (!procura) return [];
  const comecam = countryNames.filter((nome) => normalizar(nome).startsWith(procura));
  const contem = countryNames.filter(
    (nome) => !comecam.includes(nome) && normalizar(nome).includes(procura),
  );
  return [...comecam, ...contem].slice(0, maximo);
}

/** Nacionalidade: tem de ser um país da lista; guarda-se com o nome oficial ("portugal" → "Portugal"). */
const nacionalidadeSchema = z
  .string()
  .trim()
  .transform((texto, ctx) => {
    if (!texto) return null;
    if (countryNames.length === 0) return texto;
    const pais = countryNames.find((nome) => normalizar(nome) === normalizar(texto));
    if (!pais) {
      ctx.addIssue({
        code: 'custom',
        message: 'Escolhe a nacionalidade a partir da lista de países',
      });
      return z.NEVER;
    }
    return pais;
  });

/** Formulário de informações pessoais, tal como o utilizador o preenche na app. */
export const personalInfoFormSchema = z.object({
  nome: z.string().trim().min(1, 'Indica o nome').max(100, 'O nome é demasiado longo'),
  telemovel: telefoneSchema,
  dataNascimento: dataNascimentoSchema,
  nacionalidade: nacionalidadeSchema,
  localidade: textoOpcional(100, 'A localidade é demasiado longa'),
});
export type PersonalInfoForm = z.input<typeof personalInfoFormSchema>;
export type PersonalInfoUpdate = z.output<typeof personalInfoFormSchema>;

/**
 * Informações pessoais como vêm da API (`GET /api/clientes/:id` ou `/api/profissionais/:id`).
 * A localidade tem nomes diferentes nas duas coleções.
 */
export const personalInfoSchema = z.object({
  nome: z.string(),
  telemovel: z.string().nullish(),
  dataNascimento: z.string().nullish(),
  nacionalidade: z.string().nullish(),
  localidade: z.string().nullish(), // clientes
  localizacao: z.string().nullish(), // profissionais
});
export type PersonalInfo = z.infer<typeof personalInfoSchema>;

// ---------------------------------------------------------------------------
// Diagnóstico por IA (valida a resposta do modelo antes de a usar)
// ---------------------------------------------------------------------------

// Os ids do Payload em Postgres são números; a app guarda-os como texto.
const idSchema = z.union([z.number(), z.string()]).transform(String);

export const urgencySchema = z.enum(['low', 'medium', 'high']);
export type Urgency = z.infer<typeof urgencySchema>;

/** O que um profissional experiente procura numa fotografia. Lista fechada: o modelo só preenche estes sinais. */
export const diagnosisSignals = [
  'canos_visiveis',
  'esquentador_caldeira',
  'humidade_bolor',
  'infiltracao_teto',
  'fissuras',
  'tomada_quadro_eletrico',
  'fios_expostos',
  'marcas_queimado',
  'vidros_partidos',
] as const;
export const diagnosisSignalSchema = z.enum(diagnosisSignals);
export type DiagnosisSignal = z.infer<typeof diagnosisSignalSchema>;

/** Se a fotografia serve para o diagnóstico. Qualquer valor diferente de `ok` cancela o processo. */
export const imageAdequacySchema = z.enum([
  'ok',
  'fora_do_tema',
  'conteudo_improprio',
  'pessoas_visiveis',
  'ilegivel',
]);
export type ImageAdequacy = z.infer<typeof imageAdequacySchema>;

export const diagnosisQuestionSchema = z.object({
  id: z.string().min(1),
  titulo: z.string().min(1),
  tipo: z.enum(['unica', 'multipla']),
  opcoes: z.array(z.object({ id: z.string().min(1), rotulo: z.string().min(1) })).min(2),
  /** Opções que a IA já marcou com base na fotografia; o utilizador confirma ou corrige. */
  sugeridas: z.array(z.string()).default([]),
});
export type DiagnosisQuestion = z.infer<typeof diagnosisQuestionSchema>;

export const photoAnalysisSchema = z.object({
  adequacao: imageAdequacySchema,
  sinais: z.array(
    z.object({
      sinal: diagnosisSignalSchema,
      estado: z.enum(['sim', 'nao', 'incerto']),
      confianca: z.number().min(0).max(1),
    }),
  ),
});

export type PhotoAnalysis = z.infer<typeof photoAnalysisSchema>;

/** Respostas do utilizador: id da pergunta -> ids das opções escolhidas. */
export const diagnosisAnswersSchema = z.record(z.string(), z.array(z.string()));
export type DiagnosisAnswers = z.infer<typeof diagnosisAnswersSchema>;

export const diagnosisStartRequestSchema = z.object({
  mediaId: z.union([z.number(), z.string()]).transform(String),
  descricao: z.string().trim().min(10, 'Descreve o problema com mais detalhe').max(1000),
  local: z.string().trim().min(2).max(100),
});
export type DiagnosisStartRequest = z.infer<typeof diagnosisStartRequestSchema>;

export const diagnosisStartResponseSchema = z.object({
  id: idSchema,
  perguntas: z.array(diagnosisQuestionSchema),
  /** Diagnósticos que ainda pode iniciar na janela atual. */
  restantes: z.number().int().nonnegative(),
});
export type DiagnosisStartResponse = z.infer<typeof diagnosisStartResponseSchema>;

export const diagnosisRefineRequestSchema = z.object({ respostas: diagnosisAnswersSchema });
export type DiagnosisRefineRequest = z.infer<typeof diagnosisRefineRequestSchema>;

export const diagnosisRefineResponseSchema = z.object({
  resumo: z.string().min(1),
  perguntas: z.array(diagnosisQuestionSchema),
  /** Aviso de segurança (ex.: faíscas ou cheiro a gás), quando aplicável. */
  aviso: z.string().nullable(),
});
export type DiagnosisRefineResponse = z.infer<typeof diagnosisRefineResponseSchema>;

export const diagnosisConcludeRequestSchema = z.object({
  respostas: diagnosisAnswersSchema,
  disponibilidade: z.object({
    quando: z.string().min(1).max(50),
    horario: z.string().min(1).max(50),
  }),
});
export type DiagnosisConcludeRequest = z.infer<typeof diagnosisConcludeRequestSchema>;

/**
 * Profissões que o diagnóstico pode sugerir: as categorias de Construção da app, para o resultado
 * abrir sempre uma lista de especialistas que existe.
 */
export const diagnosisProfessions = [
  'Canalizador',
  'Eletricista',
  'Pedreiro',
  'Pintor',
  'Carpinteiro',
  'Empreiteiro',
] as const;

export const diagnosisResultSchema = z.object({
  titulo: z.string().min(1),
  resumo: z.string().min(1),
  nota: z.string().min(1),
  /** Profissão sugerida (ex.: Eletricista), usada para procurar profissionais. */
  profissao: z.string().min(1),
  urgencia: urgencySchema,
  aviso: z.string().nullable(),
  causasProvaveis: z.array(z.string().min(1)).min(1),
  precoMinimo: z.number().nonnegative().nullable(),
  precoMaximo: z.number().nonnegative().nullable(),
});
export type DiagnosisResult = z.infer<typeof diagnosisResultSchema>;

export const diagnosisConcludeResponseSchema = z.object({
  resultado: diagnosisResultSchema,
  /** Profissional da especialidade sugerida (o melhor classificado, de preferência na mesma zona). */
  profissionalSugeridoId: idSchema.nullable(),
});
export type DiagnosisConcludeResponse = z.infer<typeof diagnosisConcludeResponseSchema>;

/** Resposta do Payload ao carregar um ficheiro (`POST /api/media`): só interessa o id. */
export const uploadResponseSchema = z.object({ doc: z.object({ id: idSchema }) });

/** Estado do questionário guardado no diagnóstico, para o servidor validar a ordem dos passos. */
export const diagnosisQuestionnaireSchema = z.object({
  etapa: z.enum(['perguntas', 'refinado']),
  /** Chamadas feitas ao modelo (limita o custo de um mesmo diagnóstico). */
  chamadas: z.number().int().nonnegative(),
  ronda1: z.array(diagnosisQuestionSchema),
  respostas1: diagnosisAnswersSchema.nullable(),
  ronda2: z.array(diagnosisQuestionSchema),
  respostas2: diagnosisAnswersSchema.nullable().default(null),
});
export type DiagnosisQuestionnaire = z.infer<typeof diagnosisQuestionnaireSchema>;

// ---------------------------------------------------------------------------
// Respostas da API (a app valida o que recebe antes de o usar)
// ---------------------------------------------------------------------------

/** Listas do Payload (`GET /api/<coleção>`): só se usam os documentos. */
export const paginatedSchema = <T extends z.ZodType>(item: T) => z.object({ docs: z.array(item) });

export const sessionUserSchema = z.object({
  id: idSchema,
  email: emailSchema,
  nome: z.string(),
});

/** `POST /api/clientes/login` e `POST /api/profissionais/login`. */
export const loginResponseSchema = z.object({
  token: z.string().min(1),
  user: sessionUserSchema,
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

// Uma relação vem como id (depth 0) ou como documento; a app só usa o documento.
const relacao = <T extends z.ZodType>(doc: T) =>
  z
    .union([doc, z.number(), z.null()])
    .optional()
    .transform((v) => (v && typeof v === 'object' ? v : undefined));

/** Perfil público de um profissional (os dados pessoais não vêm na resposta). */
export const publicProfessionalSchema = z.object({
  id: idSchema,
  nome: z.string(),
  especialidade: z.string().nullish(),
  areaTrabalho: z.string().nullish(),
  localizacao: z.string().nullish(),
  competencias: z.array(z.object({ nome: z.string() })).nullish(),
  // null enquanto não houver avaliações
  classificacaoMedia: z.number().nullish(),
  totalAvaliacoes: z.number().nullish(),
  fotoPerfil: relacao(z.object({ url: z.string().nullish() })),
});
export type PublicProfessional = z.infer<typeof publicProfessionalSchema>;

/** Ponto de origem para calcular distâncias (GPS do dispositivo), em graus decimais. */
export const coordinatesSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});
export type Coordinates = z.infer<typeof coordinatesSchema>;

/** Distância de um profissional a quem pede, calculada no servidor com o PostGIS. */
export const professionalDistanceSchema = z.object({
  id: idSchema,
  distanciaKm: z.number().nonnegative(),
  // true quando a distância cabe no raio de deslocação definido pelo profissional
  dentroDoRaio: z.boolean(),
});
export type ProfessionalDistance = z.infer<typeof professionalDistanceSchema>;

export const professionalDistancesSchema = z.object({
  docs: z.array(professionalDistanceSchema),
});

export const bookingStatusSchema = z.enum(['pendente', 'confirmada', 'concluida', 'cancelada']);
export type BookingStatus = z.infer<typeof bookingStatusSchema>;

export const bookingSchema = z.object({
  id: idSchema,
  servico: z.string(),
  estado: bookingStatusSchema,
  data: z.string(),
  hora: z.string(),
  profissional: relacao(
    z.object({
      nome: z.string(),
      especialidade: z.string().nullish(),
      areaTrabalho: z.string().nullish(),
    }),
  ),
});
export type Booking = z.infer<typeof bookingSchema>;
