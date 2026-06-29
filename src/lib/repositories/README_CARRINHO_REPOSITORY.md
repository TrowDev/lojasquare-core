# CarrinhoRepository

Chamadas HTTP para carrinho, cupom e checkout.

**Arquivo:** `src/lib/repositories/carrinho.repository.ts`

---

## Funções

### validarCupom

```typescript
async function validarCupom(
  cupom: string,
  carrinhoItens: Array<{ id_produto: number; quantidade: number }>
): Promise<CouponValidationResult>
```

**Endpoint:** `${API_ENDPOINTS.cupom.validar}${cupom}`

**Body:** `{ carrinho: carrinhoItens }`

**Headers:** `getAuthHeader()` da config

**Retorno:**
- Sucesso: `{ error: undefined, dadosPagamento: DadosPagamento }`
- Erro: `{ error: extractErrorMessage(error) }`

---

### gerarLinkPagamento

```typescript
async function gerarLinkPagamento(dados: CheckoutDTO): Promise<PagamentoDTO>
```

**Endpoint:** `${API_ENDPOINTS.checkout.gerarPagamento}`

**Body:** `CheckoutDTO`

**Headers:** `getAuthHeader()` da config

**Retorno:**
- Sucesso: `PagamentoDTO` com `urlPayment`, `code`
- Erro: `PagamentoDTO` com `error` preenchido

---

### findGatewaysConfigurados

```typescript
async function findGatewaysConfigurados(): Promise<string[]>
```

**Endpoint:** `${API_ENDPOINTS.gateways.listar}`

**Retorno:** Array de strings com tipos de gateway configurados (ex: `['MercadoPago', 'PicPay']`)
