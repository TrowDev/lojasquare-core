# AuthService

Gerenciamento de autenticação, tokens JWT e sessão do usuário.

## Quando Usar

Operações de autenticação como login, registro, gerenciamento de token JWT, sessão do usuário e headers de autorização. Para fluxo completo de login/registro com validações, prefira **LoginUseCase** e **RegisterUseCase**.

**Arquivo:** `src/lib/services/auth.service.ts`

**Repository usado:** `AuthRepository`

---

## Funções

### Token Management

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `getToken` | `(storage?: StorageAdapter) => string \| null` | Recupera JWT do storage |
| `setToken` | `(token: string, storage?: StorageAdapter) => void` | Salva JWT no storage |
| `removeToken` | `(storage?: StorageAdapter) => void` | Remove JWT do storage |
| `hasToken` | `(storage?: StorageAdapter) => boolean` | Verifica se existe token |
| `decodeToken` | `(token: string) => JWTDecode \| null` | Decodifica payload do JWT |
| `getDecodedToken` | `(storage?: StorageAdapter) => JWTDecode \| null` | Decodifica token do storage |

### Username Management

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `setUsername` | `(username: string, storage?: StorageAdapter) => void` | Salva username (modo guest) |
| `getUsername` | `(storage?: StorageAdapter) => string` | Recupera username |
| `removeUsername` | `(storage?: StorageAdapter) => void` | Remove username |

### Route Management

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `setRouteComeBack` | `(route: string, storage?: StorageAdapter) => void` | Salva rota para redirect pós-login |
| `getRouteComeBack` | `(storage?: StorageAdapter) => string \| null` | Recupera rota de retorno |
| `clearRouteComeBack` | `(storage?: StorageAdapter) => void` | Limpa rota de retorno |

### Auth State

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `clearAuthData` | `(storage?: StorageAdapter) => void` | Remove token e username |
| `isLoggedIn` | `(storage?: StorageAdapter) => boolean` | True se tem token ou username |
| `getPlayerDetails` | `(storage?: StorageAdapter) => { nome: string; clienteID: number; logado: boolean }` | Detalhes do jogador |

#> **Regra de Authorization:** Token JWT deve ser usado **apenas** em endpoints `v1/clientes/*`. Demais chamadas continuam usando a **API Key** do site no header `Authorization`.

## Headers

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `createBearerHeader` | `(token: string) => Record<string, string>` | Cria header `Authorization: Bearer <token>` |
| `getJwtAuthHeader` | `(storage?: StorageAdapter) => Record<string, string>` | Header Authorization a partir do token no storage |

### API Methods

| Função | Assinatura | Descrição | Observação |
|--------|-----------|-----------|------------|
| `login` | `(infos: InfosLogin, publicAuthHeader: string, storage?: StorageAdapter) => Promise<LoginResult>` | Login via API | Use **LoginUseCase** |
| `register` | `(infos: InfosRegister) => Promise<RegisterResult>` | Registro via API | Use **RegisterUseCase** |
| `isAuthenticated` | `(storage?: StorageAdapter) => Promise<AuthValidationResult>` | Valida sessão via API | |
| `logout` | `(storage?: StorageAdapter) => Promise<void>` | Logout (limpa dados) | |

---

## Exemplo de Uso

```typescript
import { AuthService } from '@lojasquare/core';

// Verificar se está logado (local, sem API)
if (AuthService.isLoggedIn()) {
  const player = AuthService.getPlayerDetails();
  console.log(`Bem-vindo, ${player.nome}`);
}

// Validar sessão (com API)
const validation = await AuthService.isAuthenticated();
if (!validation.success) {
  // Redirecionar para login
}
```

---

## Chaves de Storage

| Constante | Valor | Uso |
|-----------|-------|-----|
| `JWT_STORAGE_KEY` | `'ls_c_jwt'` | Token JWT |
| `USERNAME_STORAGE_KEY` | `'ls_c_username'` | Nome de usuário (guest) |
| `ROUTE_COMEBACK_KEY` | `'antiga_rota'` | Rota de retorno pós-login |

---

## Interfaces Relacionadas

```typescript
interface AuthValidationResult {
  success: boolean;
  info?: 'NOT_LOGIN' | string;
}

interface JWTDecode {
  siteID: number;
  clienteID: number;
  usuario: string;
  nomeCompleto: string;
  imagem: string;
  email: string;
  contaAtiva: boolean;
  codigoAtivacao: string;
}

interface LoginResult {
  success: boolean;
  token?: string;
  msg: string;
}

interface RegisterResult {
  success: boolean;
  status: number;
  msg: string;
}
```

---

## Cenários de Teste

| Cenário | Ação | Resultado Esperado |
|---------|------|-------------------|
| Token existe | `getToken()` | Retorna string |
| Token null | `getToken()` sem login | Retorna null |
| Salvar token | `setToken('abc')` + `getToken()` | Retorna 'abc' |
| Remover token | `removeToken()` + `getToken()` | Retorna null |
| Token válido | `decodeToken(token)` | Retorna JWTDecode |
| Token inválido | `decodeToken('invalido')` | Retorna null |
| Login com credenciais | `login(infos, publicAuth)` | Token salvo, LoginResult.success = true |
| Logout | `logout()` | Token e username removidos |
| Sessão válida | `isAuthenticated()` com token | `{ success: true }` |
| Sessão inválida | `isAuthenticated()` sem token | `{ success: false }` |
