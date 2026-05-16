# ItensRepository

Chamadas HTTP para produtos, servidores e categorias.

**Arquivo:** `src/lib/repositories/itens.repository.ts`

---

## Funções

### loadProdutosByServer

```typescript
async function loadProdutosByServer(serverID: number): Promise<Produtos[]>
```

**Endpoint:** `${API_ENDPOINTS.produtos.listar}?servidor=${serverID}`
**Retorno:** Array de `Produtos` ou `[]`

---

### loadProdutoInfo

```typescript
async function loadProdutoInfo(idProduto: number): Promise<Produtos | null>
```

**Endpoint:** `${API_ENDPOINTS.produtos.info}${idProduto}`
**Retorno:** `Produtos` ou `null`

---

### loadServidores

```typescript
async function loadServidores(): Promise<Servidores[]>
```

**Endpoint:** `${API_ENDPOINTS.servidores.listar}`
**Retorno:** Array de `Servidores` ou `[]`

---

### loadAllCategorias

```typescript
async function loadAllCategorias(): Promise<Categorias[]>
```

**Endpoint:** `${API_ENDPOINTS.categorias.listar}`
**Retorno:** Array de `Categorias` ou `[]`

---

### loadCategoriasServidor

```typescript
async function loadCategoriasServidor(serverID: number): Promise<Categorias[]>
```

**Endpoint:** `${API_ENDPOINTS.categorias.listar}/${serverID}`
**Retorno:** Array de `Categorias` ou `[]`

---

## Observações

- Todas as funções usam `safeGet` (GET com `getAuthHeader()` automático, retorna `defaultValue` em erro)
- Nenhuma função lança exceção
