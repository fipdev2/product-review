# Plano de Sign-In

Spec de origem [sign-in.md](../sign-in.md).

## Entrega

Autenticar contas existentes em `/auth/sign-in`, gravar a sessão em cookie do Next.js e levar a pessoa para `/`. O cabeçalho da plataforma oferece o link **Entrar** para visitantes e mostra avatar, nome completo e e-mail para pessoas autenticadas.

## Implementação

1. Definir um schema Zod compartilhado para `email` e `password`. Normalizar o e-mail como no cadastro (`trim` e minúsculas), exigir senha preenchida e respeitar o limite de 72 bytes do bcrypt. Preservar a senha exatamente como digitada.
2. Criar uma migração que acrescente a `service_role` o `SELECT` nas colunas `id`, `first_name`, `last_name`, `email`, `active` e `password` de `accounts`. A migração existente concede apenas `INSERT`. Manter as permissões de cadastro e o RLS. Separar a consulta de credenciais da consulta de perfil, que seleciona somente os campos necessários ao cabeçalho e à sessão. [Permissões da Data API do Supabase](https://supabase.com/docs/guides/api/securing-your-api).
3. Criar a procedure tRPC de Sign-In e o Route Handler `POST /api/v1/sign-in`. Consultar pelo e-mail normalizado e usar `bcryptjs.compare` com o hash já presente em `accounts.password`. Usar uma comparação bcrypt equivalente quando não houver conta elegível, para reduzir diferenças de tempo entre falhas. O hash bcrypt já incorpora o salt necessário à verificação.
4. Emitir no servidor um cookie de sessão assinado com `jose`, com `accountId` e validade de 7 dias como proposta inicial. Usar `SESSION_SECRET` exclusivo do servidor, `HttpOnly`, `SameSite=Lax`, `Path=/` e `Secure` em produção. Validar assinatura e expiração em cada leitura de sessão. Reconsultar a conta ativa antes de usá-la e reutilizar o resultado durante a renderização de cada requisição. [Autenticação e sessões no Next.js](https://nextjs.org/docs/app/guides/authentication).
5. Subir o layout visual atual de cadastro para `src/app/auth/layout.tsx` para servir cadastro e login. Criar o formulário com React Hook Form, Zod e os componentes existentes de input, botão e alerta. Associar alertas aos campos, indicar o envio e bloquear cliques repetidos enquanto a requisição estiver pendente. Exibir as falhas da API em um alerta vermelho acessível. Após `200`, navegar para `/` com o estado autenticado atualizado no cabeçalho.
6. Criar `src/app/(platform)/layout.tsx` com cabeçalho, área principal e estilos responsivos. A Home insere o título e o esqueleto de carregamento nesse layout. Proposta de avatar local com iniciais do nome completo.

## Contratos

| Entrada ou situação | Resposta esperada |
| --- | --- |
| JSON `{ email, password }` válido e conta ativa | `200` com `{ id }` e `Set-Cookie` |
| JSON malformado, tipo de conteúdo inválido ou dados fora do schema | `400` com mensagem para revisar os dados |
| E-mail desconhecido, senha incorreta ou conta inativa | `401` com `E-mail ou senha inválidos.` |
| Falha de infraestrutura | `500` com mensagem genérica |

- Exportar `getCurrentAccount()` de `src/server/session.ts`, restrito ao servidor. Retorno `Promise<{ id: string; firstName: string; lastName: string; email: string } | null>`. Cookie ausente, inválido ou expirado e conta inativa ou removida retornam `null`. Erros de infraestrutura seguem o tratamento de erro da página ou da API.
- Exportar `t` de `src/server/trpc.ts` com a inicialização atual do tRPC. O roteador de cadastro mantém seu `createCaller`. Cada feature cria seu próprio roteador e caller a partir do mesmo `t`.

## Interface

Reusar o painel azul `#172C73`, o fundo claro `#F9FAFC`, o texto `#142044`, o amarelo `#FFDA6A` e o vermelho `#A5243D`. Manter Georgia no texto de destaque do painel e Segoe UI nos controles. No desktop, alinhar o formulário à esquerda na coluna de conteúdo. No celular, usar a faixa de marca sobre o formulário e manter o cabeçalho da plataforma legível com nomes e e-mails longos.

```text
Desktop  [ marca e painel de avaliações ] [ Entrar / E-mail / Senha / Entrar ]
Celular  [ marca ]
         [ Entrar / E-mail / Senha / Entrar ]
```

## Execução em paralelo

- Após a aprovação dos três planos, iniciar um subagente por feature em paralelo. O orquestrador acompanha a publicação dos contratos, confere a ordem das migrações e valida o fluxo integrado.
- Sign-In fica com `src/app/auth/layout.tsx`, a rota de login, a migração de leitura de `accounts`, o módulo de sessão, a inicialização compartilhada de tRPC e o layout `(platform)`. Publicar cedo `t` e `getCurrentAccount()` para os outros agentes. Sign-In também fica com a dependência `jose` e com as alterações em `.env.example`, com placeholders para `SESSION_SECRET` e `PRODUCTS_WRITE_TOKEN`.
- Home fica com a mudança de `/` para `src/app/(platform)/page.tsx`, incluindo a remoção do redirecionamento atual para cadastro. Feedback consome o contrato de sessão para exibir e processar o formulário. [Plano de Home](home.md) · [Plano de Feedback](feedback.md).
- As menções a criação de conta e envio de e-mail na spec foram interpretadas como trechos reaproveitados. A entrega é a autenticação de contas cadastradas, com destino `/` conforme o critério de aceitação.

## Verificação

- Criar uma conta pelo fluxo existente e autenticar com ela, inclusive usando maiúsculas e espaços no e-mail. Verificar `200`, atributos do cookie, chegada em `/`, cabeçalho autenticado e persistência após recarregar.
- Verificar validação antes do envio, `400` para JSON inválido e `401` com a mesma mensagem para senha incorreta, conta ausente e conta inativa. Conferir que cookie expirado ou alterado volta ao estado visitante.
- Confirmar que o cadastro e sua página de sucesso continuam funcionando e que o formulário de login é utilizável em tela estreita e por teclado.
- Com as três entregas integradas, executar `bun run lint`, `bun run typecheck` e `bun run build`. Em banco de teste, percorrer cadastro → login → Home → produto → publicação da avaliação e conferir que uma sessão anônima navega pelo catálogo e recebe `401` ao tentar publicar pela API.
