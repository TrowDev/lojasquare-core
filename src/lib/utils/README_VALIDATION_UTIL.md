# Validation Utils

Funções utilitárias de validação de dados.

## Quando Usar

Validações de dados independentes de framework: CPF (com algoritmos dos dígitos verificadores), username, senha, formatação de CPF/telefone. São funções puras — use em qualquer camada da aplicação.

**Arquivo:** `src/lib/utils/validation.util.ts`

---

## Funções

| Função | Assinatura | Descrição | Exemplo |
|--------|-----------|-----------|---------|
| `isValidCPF` | `(cpf: string) => boolean` | Valida CPF (dígitos verificadores) | `isValidCPF('12345678909')` → `true` |
| `isNotEmpty` | `(value: string \| null \| undefined) => boolean` | String não vazia | `isNotEmpty('')` → `false` |
| `isPositive` | `(value: number) => boolean` | Número positivo | `isPositive(-1)` → `false` |
| `isInRange` | `(value: number, min: number, max: number) => boolean` | Dentro do range | `isInRange(5, 1, 10)` → `true` |
| `isValidUsername` | `(username: string, minLength?: number, maxLength?: number) => boolean` | Username alfanumérico + _ | `isValidUsername('player_1')` → `true` |
| `isStrongPassword` | `(password: string, minLength?: number) => boolean` | Senha com comprimento mínimo | `isStrongPassword('abc123')` → `true` |
| `formatCPF` | `(cpf: string) => string` | Máscara de CPF | `formatCPF('12345678901')` → `'123.456.789-01'` |
| `formatPhone` | `(phone: string) => string` | Máscara de telefone | `formatPhone('11999999999')` → `'(11) 99999-9999'` |

---

## Validação de CPF

A função `isValidCPF` implementa o algoritmo oficial dos dígitos verificadores:
1. Remove não-dígitos
2. Verifica se tem 11 caracteres
3. Rejeita padrões como `111.111.111-11`
4. Calcula e valida o primeiro dígito verificador
5. Calcula e valida o segundo dígito verificador

## Formatação de Telefone

- 11 dígitos (celular): `(11) 99999-9999`
- 10 dígitos (fixo): `(11) 9999-9999`
