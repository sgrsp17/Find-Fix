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
// Diagnóstico por IA (valida a resposta do modelo antes de a usar)
// ---------------------------------------------------------------------------

export const urgencySchema = z.enum(['low', 'medium', 'high']);
export type Urgency = z.infer<typeof urgencySchema>;

export const repairDiagnosisSchema = z.object({
  probableCauses: z.array(z.string().min(1)).min(1),
  urgency: urgencySchema,
  priceRange: z
    .object({
      min: z.number().nonnegative(),
      max: z.number().nonnegative(),
      currency: z.literal('EUR'),
    })
    .refine((p) => p.max >= p.min, 'O máximo tem de ser >= ao mínimo'),
});
export type RepairDiagnosis = z.infer<typeof repairDiagnosisSchema>;

// ---------------------------------------------------------------------------
// Respostas da API (a app valida o que recebe antes de o usar)
// ---------------------------------------------------------------------------

// Os ids do Payload em Postgres são números; a app guarda-os como texto.
const idSchema = z.union([z.number(), z.string()]).transform(String);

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
