# Services

Camada de lógica de negócio da `@lojasquare/core`. Cada service contém funções de manipulação de domínio e chamadas à API via repositories.

## Quando Usar

Use Services quando precisar de **operações de domínio atômicas**: formatação, cálculo, validação, manipulação de storage ou chamadas de API simples. Para fluxos que envolvem múltiplas etapas com validação + API, prefira **Use Cases**.

## Services

| Service | Descrição | Funções | README |
|---------|-----------|---------|--------|
| AuthService | Autenticação, tokens JWT, sessão do usuário | 21 | [README_AUTH_SERVICES.md](./README_AUTH_SERVICES.md) |
| CarrinhoService | Carrinho de compras, validações de produto, cálculos | 21 | [README_CARRINHO_SERVICES.md](./README_CARRINHO_SERVICES.md) |
| ItensService | Catálogo de produtos, filtros, ordenação | 26 | [README_ITENS_SERVICES.md](./README_ITENS_SERVICES.md) |
| SiteService | Configuração do site, cache, status do servidor | 13 | [README_SITE_SERVICES.md](./README_SITE_SERVICES.md) |
| TransacoesService | Status público da compra por `cart_id` | 1 | [README_TRANSACOES_SERVICES.md](./README_TRANSACOES_SERVICES.md) |
| ValidationService | Validações de dados de domínio | 5 | [README_VALIDATION_SERVICES.md](./README_VALIDATION_SERVICES.md) |

## Convenções

- Funções **sem chamada de API** são puras e síncronas
- Funções **com chamada de API** são assíncronas e usam repositories
- Servem de base para os Use Cases, mas podem ser usadas diretamente em operações simples
- Aceitam `StorageAdapter` opcional como último parâmetro para facilitar testes
