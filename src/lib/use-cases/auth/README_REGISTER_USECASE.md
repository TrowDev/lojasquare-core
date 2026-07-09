# RegisterUseCase

Orquestra o fluxo completo de registro de nova conta.

**Arquivo:** `src/lib/use-cases/auth/register.use-case.ts`

**Repository usado:** `AuthRepository`

**Utils usados:** `isValidEmail` (string.util)

---

## Quando Usar

Sempre em telas de criação de conta.

## Fluxo

1. Valida campos obrigatórios (usuário, nome completo)
2. Valida formato de email
3. Valida senha (mínimo 6 caracteres) e confirmação
4. Valida CPF/CNPJ se fornecido (opcional, via parâmetro `requerCpfDataNascimento`)
5. Chama API de registro

---

## Função Principal

### execute

```typescript
async function execute(
  data: InfosRegister,
  options?: { requerCpfDataNascimento?: boolean }
): Promise<RegisterUseCaseResult>
```

### Input

```typescript
interface InfosRegister {
  usuario: string;
  nomeCompleto: string;
  email: string;
  senha: string;
  dataNascimento: string;
  repetirSenha?: string;
  cpfCnpj?: string;
  tipoDocumento?: 'CPF' | 'CNPJ' | 'EX' | string;
}
```

### Output

```typescript
interface RegisterUseCaseResult extends RegisterResult {
  validationErrors?: string[];
}

// Propriedades herdadas de RegisterResult:
// success: boolean;
// status: number;
// msg: string;
```

---

## Tratamento de Erros

Erros da API de cadastro devem ser exibidos como mensagem legível, nunca o JSON bruto.

**Exemplo de erro:**
```
HTTP 400
{"msg":"valor_numerico_invalido","ops":{"msg":"dt_nascimento_invalida","dtNascimento":"2000-08-13","timestamp":null}}
```

**Tratamento:** extraia `ops.msg` e exiba mensagem amigável (ex: `"Data de nascimento inválida"`).

## Exemplo de Uso

```typescript
import { RegisterUseCase } from '@lojasquare/core';

const result = await RegisterUseCase.execute({
  usuario: 'player1',
  nomeCompleto: 'Player One',
  email: 'player@example.com',
  senha: 'senha123',
  repetirSenha: 'senha123',
  dataNascimento: '01/01/2000',
  cpfCnpj: '12345678901',
  tipoDocumento: 'CPF'
}, { requerCpfDataNascimento: true });

if (result.success) {
  alert('Conta criada com sucesso!');
} else {
  alert(result.msg);
  console.log(result.validationErrors); // Array de erros
}
```

---

## Validações Internas

| Validação | Condição | Erro |
|-----------|----------|------|
| Usuário | vazio | 'Informe o nome de usuário' |
| Usuário | < 3 caracteres | 'Nome de usuário muito curto' |
| Nome completo | vazio | 'Informe o nome completo' |
| Email | formato inválido | 'Informe um email válido' |
| Senha | vazia | 'Informe a senha' |
| Senha | < 6 caracteres | 'Senha deve ter no mínimo 6 caracteres' |
| Repetir senha | vazia | 'Informe novamente a senha' |
| Senhas | diferentes | 'As senhas não são iguais' |
| Data nascimento | vazio (se requerido) | 'Informe a data de nascimento' |
| CPF | < 11 dígitos | 'CPF inválido' |
| CNPJ | < 14 dígitos | 'CNPJ inválido' |
| Documento EX | `tipoDocumento: 'EX'` | Validação de CPF/CNPJ é ignorada |

---

## Cenários de Teste

| Cenário | Input | Output Esperado |
|---------|-------|-----------------|
| Registro válido | Todos campos corretos | `{success: true}` |
| Username curto | `usuario: 'ab'` | `{success: false, msg: 'Nome de usuário muito curto'}` |
| Email inválido | `email: 'abc'` | `{success: false, msg: 'Email inválido'}` |
| Senhas diferentes | `senha !== repetirSenha` | `{success: false, msg: 'As senhas não são iguais'}` |
| CPF inválido | `cpfCnpj: '123'` | `{success: false, msg: 'CPF inválido'}` |
| CNPJ inválido | `cpfCnpj: '123'` e `tipoDocumento: 'CNPJ'` | `{success: false, msg: 'CNPJ inválido'}` |
