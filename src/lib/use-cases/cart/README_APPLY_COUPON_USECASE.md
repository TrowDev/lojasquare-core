# ApplyCouponUseCase

Aplica ou remove cupom de desconto no carrinho.

**Arquivo:** `src/lib/use-cases/cart/apply-coupon.use-case.ts`

**Services usados:** `CarrinhoService`

---

## Quando Usar

Formulário de cupom na página do carrinho.

## Fluxo (execute)

1. Obtém carrinho atual do storage
2. Valida que carrinho não está vazio
3. Chama API para validar cupom via `CarrinhoService.validateCoupon()`
4. Atualiza carrinho com dados de desconto retornados pela API
5. Salva carrinho no storage

---

## Funções

### execute

```typescript
async function execute(cupom: string): Promise<ApplyCouponResult>
```

### removeCoupon

```typescript
async function removeCoupon(): Promise<ApplyCouponResult>
```

### Output

```typescript
interface ApplyCouponResult {
  success: boolean;
  cart: Carrinho;
  message?: string;
  error?: string;
  discountApplied: number;
}
```

---

## Exemplo de Uso

```typescript
import { ApplyCouponUseCase } from '@lojasquare/core';

// Aplicar cupom
const result = await ApplyCouponUseCase.execute('CUPOM10');

if (result.success) {
  toast.success(`Desconto de R$ ${result.discountApplied.toFixed(2)} aplicado!`);
} else {
  alert(result.error);
}

// Remover cupom
const removeResult = await ApplyCouponUseCase.removeCoupon();
```

---

## Cenários de Teste

| Cenário | Input | Output Esperado |
|---------|-------|-----------------|
| Cupom válido | Cupom existente e ativo | `{success: true, discountApplied > 0}` |
| Cupom inválido | Cupom não existe | `{success: false, error: 'Cupom inválido'}` |
| Carrinho vazio | Sem itens | `{success: false, error: 'Carrinho vazio'}` |
| Cupom expirado | Cupom vencido | `{success: false, error: 'Cupom expirado'}` |
| Remover cupom | `removeCoupon()` | Carrinho sem cupom |
