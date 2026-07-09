# BaseRepository

HTTP client wrapper, configuração e helpers seguros.

**Arquivo:** `src/lib/repositories/base.repository.ts`

---

## Interfaces

### HttpClient

```typescript
interface HttpClient {
  get<T>(url: string, options?: { headers?: Record<string, string> }): Promise<T>;
  post<T>(url: string, body: unknown, options?: { headers?: Record<string, string> }): Promise<T>;
  put<T>(url: string, body: unknown, options?: { headers?: Record<string, string> }): Promise<T>;
  delete<T>(url: string, options?: { headers?: Record<string, string> }): Promise<T>;
}
```

### RepositoryConfig

```typescript
interface RepositoryConfig {
  baseUrl: string;
  getAuthHeader: () => Promise<Record<string, string>>;
}
```

---

## Configuração

### configureRepository

```typescript
function configureRepository(config: RepositoryConfig, client: HttpClient): void
```

Deve ser chamada na inicialização da aplicação.

**URL Base:** `https://api.lojasquare.net` (sem sufixo `/v1`)

**Sobre `getAuthHeader`:**
- Antes do login do usuário: retorne a **API Key** do site (obtida via `SiteService.getApiKey()` após `loadSite`)
- Após login do usuário: para endpoints `v1/clientes/*` use token **JWT** (`Authorization: Bearer <token>`); para demais endpoints continue usando a **API Key**

### getRepositoryConfig

```typescript
function getRepositoryConfig(): RepositoryConfig
```

Lança erro se não configurado.

### getHttpClient

```typescript
function getHttpClient(): HttpClient
```

Lança erro se não configurado.

### buildUrl

```typescript
function buildUrl(endpoint: string): string
```

Concatena `baseUrl` + `endpoint` garantindo ausência de barras duplicadas.

---

## Helpers Seguros

### safeGet

```typescript
async function safeGet<T>(url: string, defaultValue: T): Promise<T>
```

GET com `getAuthHeader()` automático. Retorna `defaultValue` em caso de erro.

### safePost

```typescript
async function safePost<T>(url: string, body: unknown, defaultValue: T): Promise<T>
```

POST com `getAuthHeader()` automático. Retorna `defaultValue` em caso de erro.

### safeGetAuthenticated

```typescript
async function safeGetAuthenticated<T>(url: string, defaultValue: T): Promise<T>
```

GET com JWT do usuário logado (via `AuthService.getJwtAuthHeader()`). Retorna `defaultValue` se não houver token ou em erro.

### safePostAuthenticated

```typescript
async function safePostAuthenticated<T>(url: string, body: unknown, defaultValue: T): Promise<T>
```

POST com JWT do usuário logado. Retorna `defaultValue` se não houver token ou em erro.
