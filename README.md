# Product Review

## Executar o cadastro

1. Instale as dependências com `bun install`.
2. Copie `.env.example` para `.env.local`. Preencha `SUPABASE_URL` e `SUPABASE_SECRET_KEY` com a URL e a chave secreta do projeto Supabase. Para projetos que usam chaves legadas, a aplicação também aceita `SUPABASE_SERVICE_ROLE_KEY`.
3. Aplique [a migração de `accounts`](supabase/migrations/20261124000000_create_accounts.sql) no banco do projeto Supabase.
4. Execute `bun run dev` e acesse `http://localhost:3000/auth/sign-up`.

Na Vercel, configure as mesmas variáveis no ambiente do servidor e use a URL HTTPS do deploy.

O formulário envia `firstName`, `lastName`, `email`, `password` e `passwordConfirmation` como JSON para `POST /api/v1/sign-up`. A API retorna `201` com o identificador da conta, `400` para dados inválidos e `409` se o e-mail já estiver cadastrado.

## Usar o catálogo, o login e as avaliações

1. No ambiente do servidor, configure também `SESSION_SECRET` com um valor aleatório de pelo menos 32 bytes e `PRODUCTS_WRITE_TOKEN` com o token da inserção manual.
2. Aplique as migrações em ordem de versão. Em um banco com cadastro já instalado, aplique as três migrações mais recentes.
   - [Criar a tabela de contas](supabase/migrations/20261124000000_create_accounts.sql)
   - [Permitir a leitura de contas pelo servidor](supabase/migrations/20261201000000_allow_service_role_read_accounts_for_sign_in.sql)
   - [Criar a tabela de produtos](supabase/migrations/20261201000001_create_products.sql)
   - [Criar a tabela de avaliações](supabase/migrations/20261201000002_create_products_feedbacks.sql)
3. Abra `http://localhost:3000` para ver o catálogo. Use `/auth/sign-in` com uma conta cadastrada para publicar avaliações na página do produto.

Com `PRODUCTS_WRITE_TOKEN` disponível no seu terminal, substitua os dados de exemplo e envie o produto como JSON.

```bash
curl -X POST http://localhost:3000/products \
  -H "Authorization: Bearer ${PRODUCTS_WRITE_TOKEN}" \
  -H 'Content-Type: application/json' \
  --data '{"name":"Caneca de cerâmica","description":"Caneca de 300 ml.","externalLink":"https://example.com/caneca","imageUrl":"https://example.com/caneca.jpg"}'
```
