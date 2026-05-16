# Use Cases

Camada de orquestração de fluxos complexos da `@lojasquare/core`. Cada Use Case orquestra múltiplos services, valida inputs antes de chamar API e retorna resultados padronizados.

## Use Cases

| Use Case | Pasta | Descrição | README |
|----------|-------|-----------|--------|
| LoginUseCase | `auth/` | Fluxo completo de login | [README_LOGIN_USECASE.md](./auth/README_LOGIN_USECASE.md) |
| RegisterUseCase | `auth/` | Fluxo completo de registro | [README_REGISTER_USECASE.md](./auth/README_REGISTER_USECASE.md) |
| AddProductUseCase | `cart/` | Adicionar produto ao carrinho | [README_ADD_PRODUCT_USECASE.md](./cart/README_ADD_PRODUCT_USECASE.md) |
| ApplyCouponUseCase | `cart/` | Aplicar cupom de desconto | [README_APPLY_COUPON_USECASE.md](./cart/README_APPLY_COUPON_USECASE.md) |
| CheckoutUseCase | `cart/` | Finalizar compra | [README_CHECKOUT_USECASE.md](./cart/README_CHECKOUT_USECASE.md) |
| CheckoutFlowUseCase | `cart/` | Orquestrador completo de checkout com UI | [README_CHECKOUT_FLOW_USECASE.md](./cart/README_CHECKOUT_FLOW_USECASE.md) |
| LoadProductsUseCase | `products/` | Carregar e filtrar produtos | [README_LOAD_PRODUCTS_USECASE.md](./products/README_LOAD_PRODUCTS_USECASE.md) |

## Convenções

- Todos os Use Cases exportam uma função `execute()` como ponto de entrada
- Resultados sempre incluem `success: boolean`
- Em caso de falha, incluem `error` ou `validationErrors`
- São stateless (sem side effects ocultos)
- Validam inputs antes de chamar qualquer API
