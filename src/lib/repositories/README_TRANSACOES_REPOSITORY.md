# TransacoesRepository

Chamadas HTTP para consulta pública do status de uma transação por `cart_id`.

**Arquivo:** `src/lib/repositories/transacoes.repository.ts`

---

## Funções

### consultarStatusPorCartId

```typescript
async function consultarStatusPorCartId(cartId: string): Promise<ConsultaStatusResult>
```

**Endpoint:** `GET ${API_ENDPOINTS.transacoes.statusCart}${cartId}/cart`

**Headers:** `getAuthHeader()` da config (Key API da loja)

**Retorno:**
- Sucesso: `{ dados: { cart_id, status } }`
- HTTP 404: `{ naoEncontrado: true }`
- Outro erro/rede: `{ error: extractErrorMessage(error) }`

O 404 é separado do erro genérico para o polling distinguir "ainda não existe" de falha transitória.
