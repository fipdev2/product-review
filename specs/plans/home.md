# Plano de Home

Spec de origem [home.md](../home.md).

## Entrega

Exibir em `/` um catálogo público de produtos com imagem, nome, descrição quando disponível e rolagem infinita. O nome abre `/products/[id]`. Entregar também a API de leitura e o endpoint de inserção manual de produtos.

## Banco e contratos

| Coluna em `public.products` | Tipo e regra propostos |
| --- | --- |
| `id` | `text` como chave primária, gerada com `nanoid()` pela API |
| `name` | `text` obrigatório |
| `description` | `text` opcional |
| `image_url` | `text` obrigatório, URL da imagem |
| `external_link` | `text` obrigatório, URL externa |
| `created_at`, `updated_at` | `timestamptz` obrigatórios, com `now()` como padrão inicial |
| `score` | `boolean` obrigatório, com padrão `false`, conforme o tipo da spec |

- Criar migração com índice em `(created_at DESC, id DESC)`, RLS e permissões de `SELECT` e `INSERT` para `service_role`. O catálogo é público pela API do Next.js e as tabelas são acessadas pelo cliente Supabase do servidor. [Permissões da Data API do Supabase](https://supabase.com/docs/guides/api/securing-your-api).
- `GET /api/v1/products?limit=20&cursor=<cursor>` retorna `200` com array de `{ id, name, description, imageUrl, externalLink }`. Catálogo vazio retorna `[]`. A resposta inclui `X-Next-Cursor` somente quando houver outra página. O limite padrão é 20 e o máximo é 50. Parâmetros inválidos retornam `400` e falhas internas retornam `500`.
- `POST /products` recebe JSON `{ name, externalLink, imageUrl, description? }` e retorna `201` com o produto criado. Proposta de entrada manual por URL HTTPS, sem interface de cadastro ou upload. Exigir `Authorization: Bearer <token>` com o segredo de servidor `PRODUCTS_WRITE_TOKEN`. Retornar `401` para credencial ausente ou inválida, `400` para corpo inválido, `503` quando a inserção estiver sem configuração e `500` para falha interna.
- `src/lib/products.ts` define o tipo público `Product` acima, com `description: string | null`. `src/server/products.ts` expõe `getProductById(id): Promise<Product | null>` para Feedback e concentra as consultas ao catálogo. A coluna booleana `products.score` fica com o valor padrão. As notas de 1 a 5 pertencem às avaliações individuais.

## Implementação

1. Validar o corpo do POST com Zod, incluindo nome preenchido e URLs HTTPS válidas para imagem e link externo. Validar a credencial no servidor antes da inserção. Gerar o ID na procedure de criação, inserir com o cliente Supabase existente e devolver somente os campos públicos.
2. Implementar a listagem por cursor opaco de `(created_at, id)`, com limites validados e a precisão original do timestamp preservada. Buscar até `limit + 1` linhas, em ordem decrescente de data e ID, para identificar a próxima página. A leitura da Home no servidor e a API GET usam a mesma consulta. As rotas REST chamam procedures tRPC da feature.
3. Mover `/` de `src/app/page.tsx` para `src/app/(platform)/page.tsx`, substituindo o redirecionamento para cadastro. Renderizar a primeira página no servidor e buscar as seguintes no cliente pela API com `useInfiniteQuery`. Usar `IntersectionObserver` para carregar mais uma página de cada vez. Disponibilizar botão **Carregar mais** para acionamento por teclado e interromper as buscas no fim do catálogo. [TanStack Query](https://tanstack.com/query/v5/docs/framework/react/reference/useInfiniteQuery).
4. Criar estados de esqueleto para a primeira leitura, catálogo vazio e erro com tentativa novamente. Preservar os itens já exibidos quando houver erro em uma página subsequente. Reservar espaço para as imagens, adiar o carregamento das miniaturas fora da área visível e mostrar uma alternativa visual caso a imagem falhe. Carregar a URL da imagem pelo navegador.

## Interface

Aplicar a paleta e tipografia atuais. Abrir com o título **Produtos** e o catálogo em seguida. Usar uma coluna em telas estreitas e aumentar o número de colunas conforme houver espaço para as imagens e os nomes. Manter o nome como link identificável por teclado, com a descrição abaixo dele.

```text
[ marca                                           sessão ]
[ Produtos                                               ]
[ imagem     ] [ imagem     ] [ imagem     ]
[ nome       ] [ nome       ] [ nome       ]
[ descrição  ] [ descrição  ] [ descrição  ]
[ Carregar mais ]
```

## Execução em paralelo

- Home fica com a migração de `products`, o catálogo, `GET /api/v1/products`, `POST /products` e o contrato de produto. Propor `src/app/(platform)/products/route.ts` para o POST. Feedback fica com a página `[id]` dentro de `products`. As duas features podem editar seus arquivos em paralelo.
- Publicar cedo o esquema de `products`, o tipo `Product` e a assinatura de `getProductById`. Criar a migração de `products` antes da migração de `products_feedbacks`. Usar o layout e a inicialização de tRPC acordados com Sign-In. [Plano de Sign-In](sign-in.md) · [Plano de Feedback](feedback.md).
- A expressão “nova conta” foi interpretada como criação de um produto em `products`. `image_url`, a autenticação da inserção manual e o cursor no cabeçalho HTTP são propostas para completar pontos em aberto da spec.

## Verificação

- Em banco de teste, confirmar migração limpa, inserção autorizada, rejeição sem token e validação do corpo. Verificar o resultado vazio e a paginação com mais de uma página, incluindo produtos com o mesmo `created_at`.
- Abrir `/` como visitante, conferir as informações, acionar o carregamento por rolagem e por teclado e verificar que cada produto aparece uma vez. Conferir fim da lista, erro com nova tentativa e imagem indisponível.
- Com Feedback integrado, clicar no nome de um produto da Home e conferir que os detalhes carregam com o mesmo ID e mostram as avaliações correspondentes.
