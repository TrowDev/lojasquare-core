# LoginUseCase

Orquestra o fluxo completo de login.

**Arquivo:** `src/lib/use-cases/auth/login.use-case.ts`

**Services usados:** `AuthService`

---

## Quando Usar

Sempre em telas de login.

## Fluxo

1. Valida formato das credenciais (username + password não vazios)
2. Chama API de login via `AuthService.login()`
3. Salva token JWT no storage (feito pelo AuthService)
4. Retorna detalhes do jogador

---

## Função Principal

### execute

```typescript
async function execute(
  credentials: InfosLogin,
  publicAuthHeader: string
): Promise<LoginUseCaseResult>
```

### Input

```typescript
interface InfosLogin {
  username: string;
  password: string;
}
```

### Output

```typescript
interface LoginUseCaseResult extends LoginResult {
  playerDetails?: {
    nome: string;
    clienteID: number;
    logado: boolean;
  };
}

// Propriedades herdadas de LoginResult:
// success: boolean;
// token?: string;
// msg: string;
```

---

## Tratamento de Erros

Erros da API de login devem ser exibidos como mensagem legível, nunca o JSON bruto.

**Exemplo de erro:**
```
HTTP 400
{"msg":"cliente_usuario_senha_invalidos","message":"Usuário ou Senha não encontrados."}
```

**Tratamento:** exiba `"Usuário ou Senha não encontrados."`

O `result.msg` já contém a mensagem tratada — use-a diretamente na UI.

## Exemplo de Uso

```typescript
import { LoginUseCase } from '@lojasquare/core';

const result = await LoginUseCase.execute(
  { username: 'player1', password: 'senha123' },
  'public-auth-token'
);

if (result.success) {
  console.log(`Bem-vindo, ${result.playerDetails.nome}`);
  // Redirecionar para dashboard
} else {
  alert(result.msg);
}
```

---

## Cenários de Teste

| Cenário | Input | Output Esperado |
|---------|-------|-----------------|
| Login válido | username + password corretos | `{success: true, playerDetails}` |
| Username vazio | `username: ''` | `{success: false, msg: 'Informe o nome de usuário'}` |
| Senha vazia | `password: ''` | `{success: false, msg: 'Informe a senha'}` |
| Credenciais inválidas | username/password errados | `{success: false, msg: 'Erro da API'}` |
| Token salvo | Login bem-sucedido | `AuthService.hasToken()` retorna true |
