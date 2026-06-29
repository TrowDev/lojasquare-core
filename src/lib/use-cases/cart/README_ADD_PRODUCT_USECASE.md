# AddProductUseCase

Adiciona produto ao carrinho com todas as validações.

**Arquivo:** `src/lib/use-cases/cart/add-product.use-case.ts`

**Services usados:** `CarrinhoService`, `SiteService`

---

## Quando Usar

Botão "Adicionar ao Carrinho".

## Fluxo

1. Obtém carrinho atual do storage
2. Verifica se produto já existe no carrinho
3. Valida estoque e quantidade máxima
4. Adiciona ou incrementa produto
5. Calcula totais (com ou sem cupom)
6. Salva carrinho no storage
7. Retorna flag indicando se precisa revalidar cupom

---

## Função Principal

### execute

```typescript
async function execute(produto: Produtos): Promise<AddProductResult>
```

### Input

```typescript
interface Produtos {
  produtoID: number;
  estoque: number;
  quantidadeMaxima: number;
  valor: number;
  // ... outros campos
}
```

### Output

```typescript
interface AddProductResult {
  success: boolean;
  cart: Carrinho;
  message?: string;
  error?: 'OUT_OF_STOCK' | 'MAX_QUANTITY_EXCEEDED' | 'PRODUCT_ALREADY_IN_CART';
  requiresCouponRevalidation: boolean;
}
```

---

## Exemplo de Uso

```typescript
import { AddProductUseCase } from '@lojasquare/core';

const result = await AddProductUseCase.execute(produto);

if (result.success) {
  toast.success(result.message);

  // Se tem cupom, precisa revalidar
  if (result.requiresCouponRevalidation) {
    // Chamar ApplyCouponUseCase novamente
  }
} else {
  if (result.error === 'OUT_OF_STOCK') {
    alert('Produto sem estoque');
  } else if (result.error === 'MAX_QUANTITY_EXCEEDED') {
    alert('Quantidade máxima excedida');
  }
}
```

---

## Cenários de Teste

| Cenário | Input | Output Esperado |
|---------|-------|-----------------|
| Adicionar produto válido | Produto em estoque | `{success: true}` |
| Produto sem estoque | `produto.estoque === 0` | `{success: false, error: 'OUT_OF_STOCK'}` |
| Quantidade máxima | Item já no limite | `{success: false, error: 'MAX_QUANTITY_EXCEEDED'}` |
| Produto novo | Produto não estava no carrinho | Item adicionado com qtd = 1 |
| Incrementar existente | Produto já no carrinho | Quantidade incrementada |
| Com cupom | Carrinho tem cupom | `requiresCouponRevalidation: true` |
