# Contas de demonstração

Contas criadas pelo seed na **base de dados local** (Docker). Não existem no Neon nem em produção.

## Criar ou repor as contas

```bash
npm run db:up                 # base de dados local
npm run seed -w apps/web      # cria as contas e os dados de demonstração
```

O seed só corre contra a base local e pode ser repetido sem duplicar dados. Em cada execução repõe a palavra-passe de todas as contas abaixo e desbloqueia-as (o Payload bloqueia uma conta durante 10 minutos após 5 tentativas falhadas).

## Palavra-passe

Todas as contas usam a mesma palavra-passe: o valor de `SEED_PASSWORD` no `apps/web/.env` (mínimo 8 caracteres). Não está escrita aqui porque este ficheiro é versionado e as palavras-passe nunca entram no repositório. Quem não tiver o `.env` pede-a ao grupo ou define uma nova e corre o seed outra vez.

## Clientes

| Nome          | Email                      | Para que serve                                                                                          |
| ------------- | -------------------------- | ------------------------------------------------------------------------------------------------------- |
| Sofia Martins | `sofia.martins@findfix.pt` | Cliente principal: perfil completo, duas marcações com o João e localização em Lisboa (Avenidas Novas). |
| Mariana S.    | `mariana.s@findfix.pt`     | Autora de uma avaliação do João (tem uma marcação concluída).                                           |
| Carlos M.     | `carlos.m@findfix.pt`      | Autor de uma avaliação do João.                                                                         |
| Beatriz P.    | `beatriz.p@findfix.pt`     | Autora de uma avaliação do João.                                                                        |
| Tiago R.      | `tiago.r@findfix.pt`       | Autor de uma avaliação do João.                                                                         |

## Profissionais (eletricistas)

| Nome          | Email                      | Zona           | Raio de deslocação | Para que serve                                                    |
| ------------- | -------------------------- | -------------- | ------------------ | ----------------------------------------------------------------- |
| João Ferreira | `joao.ferreira@findfix.pt` | Lisboa (Baixa) | 20 km              | Especialista principal: avaliações, portefólio e marcações.       |
| Ana Martins   | `ana.martins@findfix.pt`   | Amadora        | 25 km              | Segunda eletricista, dentro da área de deslocação da Sofia.       |
| Pedro Costa   | `pedro.costa@findfix.pt`   | Oeiras         | 10 km              | Fica fora da sua área de deslocação em relação à Sofia (≈ 15 km). |

## Demonstrar as distâncias (PostGIS)

1. Entrar como **Sofia Martins**.
2. Construção → **Eletricistas**: a lista aparece ordenada pela distância calculada pelo PostGIS (João ≈ 3,3 km, Ana ≈ 7,5 km, Pedro ≈ 15 km, com a indicação "Fora da área de deslocação").
3. **Ver perfil** de um eletricista: a secção Localização mostra a distância e se o profissional se desloca à zona da cliente.

As coordenadas são o centro de cada zona, nunca uma morada exata. A app só recebe a distância arredondada, calculada em `GET /api/profissionais/distancias`.

## Backoffice (`/admin`)

O seed não cria utilizadores da equipa. Com a base vazia, o primeiro admin regista-se em <http://localhost:3000/admin>.

## Acesso rápido de teste

Os botões de acesso rápido do ecrã de login entram em **modo de demonstração**: os dados são simulados e nada fica gravado. Para testar com dados reais, usar as contas acima.
