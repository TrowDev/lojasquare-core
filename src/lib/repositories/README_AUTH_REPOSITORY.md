# AuthRepository

Chamadas HTTP para autenticação.

**Arquivo:** `src/lib/repositories/auth.repository.ts`

---

## Funções

### login

```typescript
async function login(
  infos: InfosLogin,
  publicAuthHeader: string
): Promise<LoginResult>
```

**Endpoint:** `${API_ENDPOINTS.auth.baseURL}${API_ENDPOINTS.auth.login}`

**Headers:**
- `authorization`: publicAuthHeader
- `clienteSite`: 'sim'

**Resposta esperada da API:** `{ jwt: string }`

**Retorno:**
- Sucesso: `{ success: true, token: result.jwt, msg: 'login_realizado' }`
- Erro: `{ success: false, msg: extractErrorMessage(error) }`

---

### register

```typescript
async function register(
  infos: InfosRegister,
  options?: any
): Promise<RegisterResult>
```

**Endpoint:** `${API_ENDPOINTS.auth.baseURL}${API_ENDPOINTS.auth.register}`

**Headers:** `getAuthHeader()` da config do repositório

**Retorno:**
- Sucesso: `{ success: true, status: 201, msg: 'registrado' }`
- Erro: `{ success: false, status: 400, msg: extractErrorMessage(error) }`

---

### validateToken

```typescript
async function validateToken(
  jwtHeader: Record<string, string>
): Promise<boolean>
```

**Endpoint:** `${API_ENDPOINTS.auth.baseURL}${API_ENDPOINTS.auth.validaToken}`

**Headers:** jwtHeader (Authorization: Bearer)

**Retorno:**
- Sucesso: `true`
- Erro: `false`
