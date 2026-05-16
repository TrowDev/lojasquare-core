# CheckoutUseCase

Finaliza compra gerando link de pagamento.

**Arquivo:** `src/lib/use-cases/cart/checkout.use-case.ts`

**Services usados:** `CarrinhoService`, `ValidationService`

---

## Quando Usar

Botão "Finalizar Compra".

## Fluxo

1. Valida nome do jogador
2. Valida aceitação de termos
3. Valida dados do cliente (se gateway requer)
4. Obtém carrinho do storage
5. Valida que carrinho não está vazio
6. Monta DTO de checkout via `CarrinhoService.buildCheckoutDTO()`
7. Chama API para gerar link de pagamento
8. Limpa carrinho em caso de sucesso

---

## Funções

### execute

```typescript
async function execute(input: CheckoutInput): Promise<CheckoutResult>
```

### validate (pré-validação sem API)

```typescript
function validate(input: CheckoutInput): ValidationResult[]
```

### Input

```typescript
interface CheckoutInput {
  playerName: string;
  clienteId?: number;
  gateway: GatewayInfo;
  clientData?: CheckoutClienteDTO;
  termsAccepted: boolean;
}
```

### Output

```typescript
interface CheckoutResult {
  success: boolean;
  paymentData?: PagamentoDTO;
  error?: string;
  validationErrors?: ValidationResult[];
}
```

---

## Exemplo de Uso

```typescript
import { CheckoutUseCase } from '@lojasquare/core';

// Pré-validação (sem API)
const validationErrors = CheckoutUseCase.validate({
  playerName: 'player1',
  gateway: selectedGateway,
  clientData: clienteData,
  termsAccepted: true
});

if (validationErrors.length > 0) {
  alert(validationErrors[0].error);
  return;
}

// Executar checkout
const result = await CheckoutUseCase.execute({
  playerName: 'player1',
  clienteId: 123,
  gateway: selectedGateway,
  clientData: clienteData,
  termsAccepted: true
});

if (result.success) {
  window.location.href = result.paymentData.urlPayment;
} else {
  alert(result.error);
}
```

---

## Cenários de Teste

| Cenário | Input | Output Esperado |
|---------|-------|-----------------|
| Checkout válido | Todos dados corretos | `{success: true, paymentData}` |
| PlayerName vazio | `playerName: ''` | Erro de validação |
| Termos não aceitos | `termsAccepted: false` | `{success: false, error: 'Aceite os termos'}` |
| Carrinho vazio | Sem itens | `{success: false, error: 'Carrinho vazio'}` |
| Gateway requer dados | Juno sem clientData | Erro de validação |
| Dados cliente inválidos | Email inválido | validationErrors com campo |
| Pré-validação | `validate()` | Array de erros |
