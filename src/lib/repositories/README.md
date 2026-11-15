# Repositories

Camada de chamadas HTTP da `@lojasquare/core`. Cada repository encapsula chamadas à API e usa o `HttpClient` configurado via `configureRepository()`.

## Quando Usar

Use Repositories diretamente apenas quando precisar de chamadas HTTP puras sem lógica de negócio adicional. Na maioria dos casos, prefira **Services** (que consomem os repositories) para obter tratamento de dados e formatação, ou **Use Cases** para fluxos completos.

## Repositories

| Repository | Descrição | README |
|------------|-----------|--------|
| AuthRepository | API de autenticação (login, register, validateToken) | [README_AUTH_REPOSITORY.md](./README_AUTH_REPOSITORY.md) |
| BaseRepository | HTTP client wrapper, configuração, helpers seguros | [README_BASE_REPOSITORY.md](./README_BASE_REPOSITORY.md) |
| CarrinhoRepository | API de carrinho, cupom, gateways | [README_CARRINHO_REPOSITORY.md](./README_CARRINHO_REPOSITORY.md) |
| ContentRepository | API de conteúdo estático | [README_CONTENT_REPOSITORY.md](./README_CONTENT_REPOSITORY.md) |
| ItensRepository | API de produtos, servidores, categorias | [README_ITENS_REPOSITORY.md](./README_ITENS_REPOSITORY.md) |
| SiteRepository | API de site, menu, status servidor | [README_SITE_REPOSITORY.md](./README_SITE_REPOSITORY.md) |
| TransacoesRepository | API de status da transação por `cart_id` | [README_TRANSACOES_REPOSITORY.md](./README_TRANSACOES_REPOSITORY.md) |

## Convenções

- Usam `HttpClient` (interface genérica) injetado via `configureRepository()`
- Usam `safeGet`/`safePost` para chamadas com tratamento de erro automático
- Usam `safeGetAuthenticated`/`safePostAuthenticated` para chamadas autenticadas com JWT
- Retornam `defaultValue` em caso de erro (nunca lançam exceção)
