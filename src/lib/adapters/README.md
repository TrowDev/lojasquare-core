# Adapters

Camada de abstração para HTTP e Storage. Permite que a `@lojasquare/core` funcione com qualquer framework frontend (Angular, React, Vue) e em diferentes ambientes (browser, SSR, testes).

## Quando Usar

Os adapters são configurados uma vez na inicialização da aplicação via `configureRepository()` e `setStorageAdapter()`. Use `HttpAdapter` para criar implementações específicas de cada framework (Angular, Axios, Fetch). Use `StorageAdapter` para ambiente de testes (MemoryStorageAdapter) ou SSR.

---

## HttpAdapter

**Arquivo:** `src/lib/adapters/http-adapter.ts`

### Interface

```typescript
interface HttpAdapter {
  get<T>(url: string, options?: HttpRequestOptions): Promise<T>;
  post<T>(url: string, body: unknown, options?: HttpRequestOptions): Promise<T>;
  put<T>(url: string, body: unknown, options?: HttpRequestOptions): Promise<T>;
  delete<T>(url: string, options?: HttpRequestOptions): Promise<T>;
}

interface HttpRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
}
```

### Funções

| Função | Descrição |
|--------|-----------|
| `buildUrl(endpoint)` | Concatena `apiBaseUrl` da config global com o endpoint |
| `createAuthHeader(token)` | Cria `{ Authorization: 'Bearer TOKEN' }` |
| `createPublicAuthHeader(apiKey)` | Cria `{ Authorization: apiKey }` |
| `extractErrorMessage(error)` | Extrai mensagem de erro de response HTTP |

> ⚠️ `buildUrl` também existe em `base.repository.ts` com comportamento similar, mas usando `baseUrl` do `RepositoryConfig` em vez da config global. Escolha de acordo com o contexto: use a do adapter para chamadas diretas com a config global, ou a do repository para chamadas dentro da camada de repositório.

### Implementações Esperadas

A interface `HttpAdapter` deve ser implementada por cada framework:
- `AngularHttpAdapter` (usa `HttpClient` do Angular)
- `AxiosAdapter` (usa axios)
- `FetchAdapter` (usa `window.fetch`)

---

## StorageAdapter

**Arquivo:** `src/lib/adapters/storage-adapter.ts`

### Interface

```typescript
interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}
```

### Implementações

#### BrowserStorageAdapter

```typescript
class BrowserStorageAdapter implements StorageAdapter {
  constructor(private storage: Storage = localStorage) { }
  // Implementa usando localStorage
}
```

#### MemoryStorageAdapter

```typescript
class MemoryStorageAdapter implements StorageAdapter {
  private store = new Map<string, string>();
  // Implementa usando Map em memória
  // Ideal para SSR e testes
}
```

### Funções Globais

| Função | Descrição |
|--------|-----------|
| `setStorageAdapter(adapter)` | Define qual adaptador usar |
| `getStorageAdapter()` | Retorna adaptador atual (auto-detecta browser vs SSR) |

### Auto-detecção

Se `setStorageAdapter()` não for chamado, o sistema tenta detectar:
- Browser com `localStorage` disponível → `BrowserStorageAdapter`
- SSR/Node → `MemoryStorageAdapter`
