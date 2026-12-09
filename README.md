# Find&Fix

App (PWA) que torna reparações e remodelações de interiores mais acessíveis e transparentes: diagnóstico por IA e ligação a profissionais. Projeto de grupo de CVPBT (LIGE, ISCTE).

> **Estado:** protótipo (≈30% do MVP), a custo 0 €. Só serviços gratuitos, Stripe sempre em modo de teste e PWA sem publicação nas lojas. As regras de trabalho estão em [`AGENTS.md`](AGENTS.md) (raiz e em cada app); convém ler antes de começar.

## Estrutura do repositório

```
Find-Fix/
├── apps/
│   ├── mobile/              ← app Expo (React Native), exportada como PWA
│   └── web/                 ← Next.js + Payload: API REST, autenticação e /admin
├── packages/
│   └── shared/              ← tipos e esquemas Zod usados pelas duas apps
├── .github/workflows/       ← CI (GitHub Actions)
├── docker-compose.yml       ← PostgreSQL + PostGIS para desenvolvimento local
├── AGENTS.md                ← regras de trabalho (Git, segredos, fronteiras, testes)
└── (configuração na raiz: package.json, Prettier, tsconfig)
```

Cada app tem o seu `AGENTS.md` com as regras específicas.

## Porque está organizado assim

**Monorepo (npm workspaces).** A app e a API vivem no mesmo repositório para que:

- os tipos e as validações que as duas partilham fiquem sempre alinhados (`packages/shared`);
- uma alteração que mexe na app e na API seja um só PR, com um só CI;
- haja um único sítio para versões, formatação e regras.

**`apps/mobile` e `apps/web` são independentes.** A app nunca importa código da API. Só falam por HTTP (REST/JSON) e através do `packages/shared`:

```
 apps/mobile (PWA) ──HTTP REST──▶ apps/web (Next.js + Payload) ──SQL──▶ PostgreSQL + PostGIS
        │                                   │
        └──── @findfix/shared ◀─────────────┘   (tipos e esquemas Zod)
```

**`packages/shared` é pequeno de propósito.** Só entra aqui o que é usado pelos dois lados, e não pode depender de Expo, Next.js nem Payload. Os esquemas Zod validam o que vem de fora (por exemplo a resposta da IA): o TypeScript só garante tipos em tempo de compilação, e o Zod verifica os dados reais em execução.

**Payload como backend.** A API REST, a autenticação e o backoffice (`/admin`) vêm do Payload, dentro do Next.js. Evita escrever tudo de raiz e dá-nos o controlo de acesso por coleção.

## Autenticação

Há três coleções de autenticação separadas, porque têm campos e permissões muito diferentes:

| Coleção         | Quem            | Onde entra                         |
| --------------- | --------------- | ---------------------------------- |
| `equipa`        | Suporte e admin | `/admin` (backoffice web)          |
| `clientes`      | Clientes        | Só pela app, via API com token JWT |
| `profissionais` | Profissionais   | Só pela app, via API com token JWT |

O token JWT vai no cabeçalho `Authorization: JWT <token>` (não `Bearer`). As permissões são aplicadas no servidor (`access` do Payload); a app nunca é uma garantia de segurança.

## Arrancar

Requisitos: Node 24+ e Docker (para a base de dados).

```bash
npm install
cp apps/web/.env.example apps/web/.env   # e define o PAYLOAD_SECRET
npm run db:up                            # Postgres + PostGIS em localhost:5432
npm run dev -w apps/web                  # API + /admin em http://localhost:3000
npm run web                              # app no browser (PWA)
npm run mobile                           # Expo (QR code para Expo Go)
```

A app é só para telemóvel: num computador (rato ou trackpad como ponteiro principal) mostra apenas um ecrã que explica como abri-la no telemóvel e instalá-la como PWA (`apps/mobile/src/components/EcraComputador.tsx`). Para testar a app no computador, ativar a emulação de dispositivos do browser (DevTools, por exemplo `Ctrl+Shift+M` no Chrome): o ecrã muda sozinho, sem recarregar.

Em desenvolvimento o Payload cria as tabelas sozinho. Na primeira vez, cria o teu utilizador da equipa em <http://localhost:3000/admin>.

Para ter dados de demonstração na base local (clientes, três eletricistas com localização, marcações, avaliações e portefólio), define `SEED_PASSWORD` no `apps/web/.env` e corre `npm run seed -w apps/web`. Todas as contas usam essa palavra-passe. A lista das contas e o que cada uma demonstra está em [CONTAS-DEMO.md](CONTAS-DEMO.md). O seed só corre contra a base local e pode ser repetido sem duplicar dados.

## Trabalhar com o modelo de dados (Payload)

As coleções ficam em `apps/web/src/collections/` e as regras de acesso em `apps/web/src/access.ts`.

Depois de alterar coleções:

```bash
cd apps/web
npm run generate:types                   # atualiza src/payload-types.ts
npm run payload migrate:create <nome>    # gera a migração para produção
```

Commitar os tipos e a migração gerada. **Em produção (Neon) nunca se usa o `push` do esquema: só migrações.**

### Aplicar migrações no Neon

A API não aplica as migrações sozinha ao arrancar. Aplicam-se à mão, uma vez por migração nova:

1. Cria o ficheiro `apps/web/.env.neon` com uma linha `DATABASE_URL=...`, com a ligação **direta** (sem pooler) copiada do painel do Neon. O ficheiro está ignorado pelo Git: nunca o commites nem partilhes a ligação.
2. Corre, a partir de `apps/web` (testado em Git Bash):

```bash
NODE_ENV=production NODE_OPTIONS=--no-deprecation node --no-warnings --env-file=.env.neon ../../node_modules/payload/bin.js migrate
```

Usa-se o `node` diretamente porque o `npx payload` não aceita o `--env-file` dentro do `NODE_OPTIONS`. O `NODE_ENV=production` desliga o `push` do esquema. Se a migração já estiver aplicada, não repete nada.

## Assistente de diagnóstico (IA)

O cliente fotografa o problema, descreve-o e responde a perguntas adaptadas; no fim recebe uma orientação e um profissional sugerido (por agora só a área Construção). Está em `apps/web/src/lib/ai/` (módulo isolado) e `apps/web/src/diagnostico/endpoints.ts` (rotas).

- **Rotas** (só clientes com sessão): `POST /api/diagnosticos/iniciar` (foto + descrição + local), `POST /api/diagnosticos/:id/refinar` e `POST /api/diagnosticos/:id/concluir`. Os esquemas de pedido e resposta estão em `@findfix/shared`. Só estas rotas criam diagnósticos: o `POST /api/diagnosticos` direto é só da equipa.
- **Fotografia**: o modelo avalia se serve (`ok`, `fora_do_tema`, `conteudo_improprio`, `pessoas_visiveis` ou `ilegivel`). Se não servir, o diagnóstico é cancelado e a fotografia apagada. As perguntas vêm de regras fixas ligadas aos sinais vistos (`lib/ai/regras.ts`, por exemplo, esquentador visível → "Sente cheiro a gás?") mais até 2 perguntas do modelo. Os avisos de segurança (gás, faíscas) não dependem da IA.
- **Limite**: por omissão 3 diagnósticos por cliente e 100 no total, por dia (`AI_LIMITE_DIAGNOSTICOS_DIA` e `AI_LIMITE_GLOBAL_DIA`), para não esgotar a quota gratuita (o modelo por omissão, `gemini-3.5-flash-lite`, dá 500 pedidos por dia e cada diagnóstico usa 3). Contam os diagnósticos iniciados nas últimas 24 horas, incluindo os cancelados.
- **Gemini**: a chave (`GEMINI_API_KEY`) cria-se no [Google AI Studio](https://aistudio.google.com/apikey) e só existe no servidor (na Vercel, em `apps/web`, seguida de Redeploy). Sem chave, em desenvolvimento usa-se o modo simulado; em produção o assistente responde que não está disponível. Com `AI_MODE=mock` usa-se sempre o modo simulado (demonstrações e testes sem gastar quota). No modo simulado, uma descrição com "fora do tema" simula uma fotografia inadequada.
- No `/admin`, a lista "Diagnósticos IA" mostra todos os diagnósticos; a coluna "Estado" distingue os finalizados dos em curso e dos cancelados (filtrar por estado dá só os finalizados).

## Website corporativo

O site público vive no mesmo projeto Next.js que a API, no grupo de rotas `apps/web/src/app/(frontend)/`. É servido na raiz de <https://find-fix-website.vercel.app>.

- **Páginas:** só duas.
  - `/`: uma página com secções (vídeo, problema, como funciona, profissionais, investidores, sobre nós e perguntas frequentes).
  - `/contacto`: o formulário.
  - As antigas `/profissionais`, `/investidores`, `/sobre`, `/demo` e `/styleguide` redirecionam para a secção correspondente (`next.config.ts`).
  - O botão "Experimentar a demo" abre a PWA diretamente.
- **Design:** os tokens (cor, tipografia, espaçamento, raios) estão em `(frontend)/styles.css` e os componentes reutilizáveis (Section, Button, Card, FeatureGrid, CtaBand, ProductMockup...) em `apps/web/src/components/site/`. Os componentes só usam tokens.
- **Contacto:** o formulário guarda as mensagens na coleção `contactos`, visível só à equipa no `/admin` ("Contactos do site"). Não envia emails. A API REST da coleção está fechada ao público: só a Server Action do formulário (`(frontend)/contacto/actions.ts`) cria contactos, com validação e um campo-armadilha contra bots.
- **Conteúdo:** simples e sem repetir informação. Valores que a equipa ainda não decidiu (por exemplo, o preço da subscrição) não entram no site.
- **Efeitos:**
  - Só a entrada suave dos blocos ao fazer scroll (`EfeitosScroll`) e mudanças de cor no hover.
  - A entrada desliga-se para quem tem "reduzir movimento" ativo.
  - O único elemento gráfico é a lupa do "Find", parada, no fundo do hero.
- **Capturas da app:** o telemóvel do hero mostra capturas reais do protótipo (`apps/web/public/capturas/`), dentro de uma moldura tipo iPhone feita em CSS. Os passos por baixo escolhem o ecrã.
- **Vídeo de apresentação:** `apps/web/public/video/apresentacao.mp4` (16:9, H.264, cerca de 2 min) e o poster `apresentacao-poster.jpg`. Só é descarregado quando se carrega no play. Para trocar o vídeo, substituir estes dois ficheiros (mesmo nome). Converter primeiro para H.264 (os `.mov` em HEVC não abrem em todos os navegadores): `ffmpeg -i origem.mov -c:v libx264 -crf 23 -maxrate 2500k -bufsize 5000k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart apresentacao.mp4`.

## Qualidade

```bash
npm run lint
npm run typecheck
npm run format:check     # (npm run format para corrigir)
```

O CI (GitHub Actions) corre formatação, lint, typecheck e as builds da app e da API a cada PR e push para `main`.

## Deploy

Tudo em planos gratuitos:

- **Neon:** PostgreSQL + PostGIS, região UE. Adormece sem pedidos e demora a acordar.
- **Vercel Blob:** ficheiros da coleção `media` (fotografias e documentos). Na Vercel o disco das funções é só de leitura, por isso os uploads não podem ficar em disco. Em local, sem token, ficam em `apps/web/media/`.
- **Dois projetos Vercel (plano Hobby) a partir deste repositório**, cada um com a sua pasta raiz:
  - `apps/mobile` → a PWA (build estática): <https://find-fix-mobile.vercel.app>
  - `apps/web` → a API e o `/admin` (funções serverless): <https://find-fix-website.vercel.app> (backoffice em <https://find-fix-website.vercel.app/admin>)
- **Porquê dois projetos e não um:** cada app tem o seu deploy e as suas pré-visualizações por PR, e uma não parte a outra. O preço é que a PWA e a API ficam em domínios diferentes, por isso a API só aceita chamadas das origens listadas na variável `CORS_ORIGINS`.
- Cada merge na `main` publica em produção. Cada app tem o seu `vercel.json` (instalação a partir da raiz do monorepo e comandos de build).

Variáveis de ambiente do servidor (`apps/web`): `DATABASE_URL`, `PAYLOAD_SECRET`, `CORS_ORIGINS` e, só em produção, `BLOB_READ_WRITE_TOKEN` e `GEMINI_API_KEY` (ver o assistente de diagnóstico). Nunca vão para o repositório (só o `.env.example`). Na Vercel as variáveis só se aplicam a deploys novos: depois de as alterar, fazer Redeploy.

Variável da PWA (`apps/mobile`): `EXPO_PUBLIC_API_URL`, o URL da API (em produção `https://find-fix-website.vercel.app`). Sem ela, a app usa `http://localhost:3000`. É pública, porque entra no bundle e é lida na build: nunca pôr segredos em variáveis `EXPO_PUBLIC_*`. O endereço e os cabeçalhos dos pedidos estão em `apps/mobile/src/lib/api.ts`.

O `BLOB_READ_WRITE_TOKEN` é criado pela Vercel ao ligar um Blob store ao projeto `apps/web` (Storage → Create → Blob). Sem ele, os uploads em produção falham. O Blob só tem acesso público: os ficheiros ficam com nome aleatório e a app deve usar sempre o `url` devolvido pela API, que aplica as permissões da `media`. Os uploads pela API estão limitados a 4,5 MB pela Vercel, por isso a app deve reduzir as fotografias antes de as enviar.

O `CORS_ORIGINS` também alimenta a proteção CSRF do Payload, que só aceita o cookie de sessão se a origem do pedido estiver na lista. Por isso tem de incluir **o URL da própria API** (para o `/admin` poder guardar e apagar), o da PWA e, se for preciso, o de desenvolvimento, sem espaços nem barra final:

```
CORS_ORIGINS=https://find-fix-website.vercel.app,https://find-fix-mobile.vercel.app,http://localhost:8081
```

## Design

O design de referência são os mockups do Figma. **Os ecrãs atuais ainda não são coerentes com os mockups: são apenas páginas demonstrativas**, até à transposição dos mockups. Os tokens de estilo estão em `apps/mobile/src/global.css`.

## Fluxo de trabalho

1. Cria um ramo a partir da `main` (`feat/...`, `fix/...`).
2. Commits pequenos, no formato Conventional Commits (tipo em inglês, descrição em português): `feat(web): adicionar coleção de pedidos`.
3. Abre um PR com o CI verde e os testes manuais feitos.
4. O merge na `main` publica em produção.

Não se mexe diretamente na `main`.

