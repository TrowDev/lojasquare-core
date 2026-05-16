# CarrinhoService

Gerenciamento de carrinho de compras, validações de produtos e cálculos.

## Quando Usar

Manipulação do carrinho (CRUD, cálculos de total, validação de estoque, cupom, gateways). Para fluxos como adicionar ao carrinho com validações completas, prefira **AddProductUseCase** ou **ApplyCouponUseCase**.

**Arquivo:** `src/lib/services/carrinho.service.ts`

**Repository usado:** `CarrinhoRepository`

---

## Constantes

### GATEWAYS_SUPORTADOS

```typescript
export const GATEWAYS_SUPORTADOS: GatewayInfo[] = [
  { tipo: 'PagSquare', imagem: '...' },
  { tipo: 'PicPay', imagem: '...', pedirDadosComprador: true },
  { tipo: 'PayPal', imagem: '...' },
  { tipo: 'MercadoPago', imagem: '...' },
  { tipo: 'MercadoPagoPix', imagem: '...', pedirDadosComprador: true },
  { tipo: 'PagSeguro', imagem: '...' },
  { tipo: 'Juno', imagem: '...', pedirDadosComprador: true },
  { tipo: 'Stripe', imagem: '...' },
];
```

Gateways com `pedirDadosComprador: true` exigem coleta de dados do comprador no checkout.

---

## Funções

### CRUD do Carrinho

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `createEmptyCart` | `() => Carrinho` | Cria carrinho vazio |
| `getCart` | `(storage?: StorageAdapter) => Carrinho` | Recupera carrinho do storage |
| `saveCart` | `(cart: Carrinho, storage?: StorageAdapter) => void` | Salva carrinho no storage |
| `clearCart` | `(storage?: StorageAdapter) => Carrinho` | Limpa carrinho e retorna vazio |

### Manipulação de Itens

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `findProductIndex` | `(cart: Carrinho, productId: number) => number` | Encontra índice do produto no carrinho (-1 se não encontrado) |
| `addProductToCart` | `(cart: Carrinho, produto: Produtos) => Carrinho` | Adiciona ou incrementa produto | Use **AddProductUseCase** |
| `removeProductFromCart` | `(cart: Carrinho, productId: number) => Carrinho` | Remove produto do carrinho |
| `updateItemQuantity` | `(cart: Carrinho, productId: number, quantity: number) => Carrinho` | Atualiza quantidade (se <= 0, remove) |

### Validações

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `getMaxQuantity` | `(item: ItemCarrinho) => number` | Quantidade máxima permitida (considera estoque + quantidadeMaxima) |
| `validateProductRules` | `(item: ItemCarrinho) => { valid: boolean; error?: string }` | Valida estoque e quantidade máxima |

### Cálculos

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `calculateCartTotal` | `(cart: Carrinho) => number` | Calcula total (local, sem API) |
| `calculatePaymentDetails` | `(cart: Carrinho) => Carrinho` | Calcula detalhes de pagamento com ou sem cupom |
| `formatPaymentDetails` | `(cart: Carrinho) => { valorTotal: string; valorTotalOriginal: string; valorDesconto: string }` | Formata valores para exibição (R$) |
| `getTotalItemCount` | `(cart: Carrinho) => number` | Conta total de itens (considerando quantidades) |

### Cupom

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `hasCouponApplied` | `(cart: Carrinho) => boolean` | Verifica se cupom está aplicado |
| `clearCoupon` | `(cart: Carrinho) => Carrinho` | Remove cupom do carrinho |

### Checkout

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `buildCheckoutDTO` | `(cart: Carrinho, gateway: GatewayInfo, playerName: string, clienteId?: number) => CheckoutDTO` | Monta DTO para checkout | Use **CheckoutUseCase** |

### Gateway

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `filterConfiguredGateways` | `(configuredTypes: string[]) => GatewayInfo[]` | Filtra gateways configurados da lista de suportados |

### API Methods

| Função | Assinatura | Descrição | Observação |
|--------|-----------|-----------|------------|
| `validateCoupon` | `(cart: Carrinho, cupom: string) => Promise<CouponValidationResult>` | Valida cupom via API | Use **ApplyCouponUseCase** |
| `generatePaymentLink` | `(checkoutData: CheckoutDTO) => Promise<PagamentoDTO>` | Gera link de pagamento | Use **CheckoutUseCase** |
| `getConfiguredGateways` | `() => Promise<GatewayInfo[]>` | Busca gateways configurados via API | |

---

## Exemplo de Uso

```typescript
import { CarrinhoService } from '@lojasquare/core';

// Obter carrinho e exibir total
const cart = CarrinhoService.getCart();
const total = CarrinhoService.calculateCartTotal(cart);
console.log(`Total: R$ ${total.toFixed(2)}`);

// Validar se pode adicionar mais
const item = cart.itens[0];
const validation = CarrinhoService.validateProductRules(item);
if (!validation.valid) {
  alert(validation.error);
}
```

---

## Chave de Storage

| Constante | Valor |
|-----------|-------|
| `CART_STORAGE_KEY` | `'cart'` |

---

## Interfaces Relacionadas

Ver [Models - Carrinho](../models/README.md).
