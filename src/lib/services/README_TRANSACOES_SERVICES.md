# TransacoesService

Consulta pública do status de uma compra pelo `cart_id` devolvido no checkout.

## Quando Usar

Polling do status do pagamento depois do checkout (`Pendente` → `Pago`), usando o `cart_id` retornado em `PagamentoDTO`. Para criar o pagamento, use `CheckoutUseCase`/`CheckoutFlowUseCase`.

**Arquivo:** `src/lib/services/transacoes.service.ts`

**Repository usado:** `TransacoesRepository`

---

## Funções

### consultarStatusTransacao

```typescript
async function consultarStatusTransacao(cartId: string): Promise<ConsultaStatusResult>
```

**Descrição:** valida o `cart_id` (trim; vazio retorna `{ error: 'cart_id_invalido' }` sem HTTP) e consulta a API.

**Retorno:**
- Sucesso: `{ dados: { cart_id, status } }`
- Não encontrado (404): `{ naoEncontrado: true }`
- Erro de rede/servidor: `{ error: '<mensagem>' }`

O `status` é o label do banco: `Pago`, `Pendente`, `Em disputa`, `Devolvido`, `Cancelado`.

---

## Exemplo

```typescript
import { consultarStatusTransacao } from '@lojasquare/core';

const resultado = await consultarStatusTransacao('6f1c2a9e-7b3d-11ef-9a1e-0242ac120002');

if (resultado.dados) {
  console.log(resultado.dados.status); // 'Pago'
} else if (resultado.naoEncontrado) {
  // transação ainda não criada pelo IPN ou cart_id inválido
} else {
  // erro transitório: tentar novamente
}
```
