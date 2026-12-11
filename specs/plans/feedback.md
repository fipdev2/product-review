# Plano de Feedback

Spec de origem [feedback.md](../feedback.md).

## Entrega

Exibir detalhes em `/products/[id]` e listar as avaliações do produto para qualquer visitante. Depois da lista, exibir o formulário para pessoas autenticadas e o convite para entrar para visitantes. Cada avaliação contém uma nota inteira de 1 a 5 e um comentário.

## Banco e contratos

| Coluna em `public.products_feedbacks` | Tipo e regra propostos |
| --- | --- |
| `id` | `text` como chave primária, gerada com `nanoid()` pela API |
| `score` | `integer` obrigatório com `CHECK` de 1 a 5 |
| `comment` | `text` obrigatório, com 1 a 2.000 caracteres úteis após aparar espaços |
| `created_at` | `timestamptz` obrigatório, com `now()` como padrão |
| `created_by` | `text` obrigatório, chave estrangeira para `accounts.id` |
| `product_id` | `text` obrigatório, chave estrangeira para `products.id` |

- Criar a migração após `products`, com índice `(product_id, created_at DESC, id DESC)` para consulta por produto e índice em `created_by`. Habilitar RLS e conceder `SELECT` e `INSERT` somente a `service_role`. O servidor controla leitura pública e autoria com a sessão da aplicação. [Permissões da Data API do Supabase](https://supabase.com/docs/guides/api/securing-your-api).
- Propor `POST /api/v1/products/[id]/feedback`, com o ID no caminho e JSON `{ score, comment }`. Retornar `201` com `{ id, score, comment, createdAt }`, `400` para dados inválidos, `401` para sessão ausente ou inválida, `404` para produto inexistente e `500` para falha de infraestrutura.
- O servidor define `created_by` com `getCurrentAccount().id` e usa o ID validado da rota para `product_id`. O schema do corpo aceita apenas `score` e `comment`. A listagem pública seleciona somente ID, nota, comentário e data.

## Implementação

1. Criar schema Zod compartilhado por formulário e API para nota e comentário. Usar React Hook Form e os componentes visuais existentes. Enviar pela API JSON e exibir erros junto aos campos ou no alerta do formulário, de acordo com a origem.
2. Implementar a leitura e inserção no servidor com Supabase e um roteador tRPC próprio. Verificar a sessão no POST antes da escrita, validar o produto no servidor e manter as chaves estrangeiras como garantia de integridade. Tratar produto inexistente também se a referência deixar de existir antes da gravação.
3. Criar `src/app/(platform)/products/[id]/page.tsx`. Buscar o produto com `getProductById` da Home e usar `notFound()` para ID inválido ou inexistente. Mostrar nome, imagem, descrição disponível e link externo. Buscar as avaliações do produto em ordem da mais recente para a mais antiga, com desempate por ID. Ler em lotes estáveis no servidor quando necessário para exibir a lista completa mesmo acima do limite de linhas de uma consulta.
4. Renderizar a lista, ou o estado **Ainda não há avaliações**, antes da área de publicação. Visitantes veem **Entre para avaliar** com link para `/auth/sign-in`. Pessoas autenticadas veem nota e comentário. Exibir estado de envio, bloquear submissão repetida enquanto a requisição estiver pendente e preservar os dados em caso de erro. Após `201`, atualizar a lista e limpar o formulário. Em caso de sessão expirada, oferecer o caminho para entrar novamente.

## Interface

Aplicar os tokens atuais e alinhar o conteúdo à esquerda. No desktop, colocar imagem e informações lado a lado e, no celular, empilhar os blocos. Usar cinco opções de rádio com indicação textual da nota, foco visível e navegação por teclado. Exibir `n de 5` junto às estrelas de cada avaliação e preservar a leitura de comentários longos em telas estreitas.

```text
[ marca                                          sessão ]
[ imagem do produto ] [ nome / descrição / ver produto ]
[ Avaliações                                            ]
[ nota e data / comentário                              ]
[ nota e data / comentário                              ]
[ Entre para avaliar ou formulário de avaliação         ]
```

## Execução em paralelo

- Feedback fica com a migração de `products_feedbacks`, a rota `[id]` de detalhes, a API de avaliações, a consulta e o formulário. O schema de `products` e `getProductById` vêm da Home. O layout, `t` e `getCurrentAccount()` vêm do Sign-In. [Plano de Home](home.md) · [Plano de Sign-In](sign-in.md).
- Desenvolver com os contratos publicados e validar a experiência integrada com as migrações do cadastro existente, de produtos, de leitura de contas e de avaliações. A migração de avaliações depende das tabelas de contas e produtos. A nota de Feedback é inteira. O campo booleano `products.score` da Home segue seu próprio contrato.
- A menção a sign-up foi interpretada como texto reaproveitado. A rota POST proposta e o limite de 2.000 caracteres preenchem decisões em aberto. O fluxo recomendado usa o destino `/` já definido pela spec de Sign-In após a autenticação.

## Verificação

- Visitar um produto válido e um inexistente. Conferir detalhes, avaliações de cada produto, ordem, estado sem avaliações e acesso público. Com um produto que ultrapasse um lote de leitura, confirmar que a lista completa é renderizada.
- Como visitante, conferir o convite para entrar e a resposta `401` do POST. Como pessoa autenticada, testar notas 1 e 5, rejeição de valores fora da faixa, comentário em branco e tentativa de informar autoria pelo corpo.
- Publicar uma avaliação, verificar `201`, o registro com o ID da conta da sessão e a exibição imediata do comentário. Conferir operação por teclado e layout móvel.
