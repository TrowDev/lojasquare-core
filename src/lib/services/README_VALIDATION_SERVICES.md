# ValidationService

Validações de dados de domínio.

## Quando Usar

Validação de dados antes de chamar a API: cliente (checkout), jogador, formato de cupom. Use diretamente para validações simples ou pré-validação em formulários. Para validação + fluxo completo, prefira **CheckoutUseCase**.

**Arquivo:** `src/lib/services/validation.service.ts`

---

## Types

```typescript
interface ValidationResult {
  valid: boolean;
  error?: string;
  field?: string;
}
```

---

## Funções

| Função | Assinatura | Descrição | Observação |
|--------|-----------|-----------|------------|
| `validateCheckoutClient` | `(data: Partial<CheckoutClienteDTO>) => ValidationResult` | Valida nome, sobrenome, telefone, email, CPF | Use **CheckoutUseCase** |
| `parseClientDataFromArray` | `(values: string[], clienteID?: number) => CheckoutClienteDTO \| null` | Parse de dados de formulário wizard (array de 5 campos) | |
| `validateAndParseClientData` | `(values: string[]) => { data: CheckoutClienteDTO \| null; validation: ValidationResult }` | Valida e parse dados do wizard | Use **CheckoutUseCase** |
| `validatePlayer` | `(playerName: string) => ValidationResult` | Valida username (3-16 caracteres) | Use **CheckoutUseCase** |
| `validateCouponFormat` | `(coupon: string) => ValidationResult` | Valida formato do cupom (mínimo 3 caracteres) | |

---

## Regras de Validação

### validateCheckoutClient
- `nome`: obrigatório
- `sobrenome`: obrigatório
- `telefone`: obrigatório
- `email`: obrigatório + formato válido
- `cpf`: obrigatório, 11 dígitos numéricos

### validatePlayer
- Não vazio
- Mínimo 3 caracteres
- Máximo 16 caracteres

### validateCouponFormat
- Não vazio
- Mínimo 3 caracteres

---

## Exemplo de Uso

```typescript
import { ValidationService } from '@lojasquare/core';

// Validar formato de cupom antes de chamar API
const validation = ValidationService.validateCouponFormat(cupomInput);
if (!validation.valid) {
  alert(validation.error);
  return;
}

// Agora sim, chamar API para validar cupom
```
