# String Utils

Funções utilitárias para manipulação de strings.

## Quando Usar

Operações comuns de string: remover HTML, formatar moeda, validar email, truncar texto, capitalizar, gerar slug. São funções puras sem dependências — use em qualquer lugar.

**Arquivo:** `src/lib/utils/string.util.ts`

---

## Funções

| Função | Assinatura | Descrição | Exemplo |
|--------|-----------|-----------|---------|
| `stripHtml` | `(input?: string) => string` | Remove tags HTML | `stripHtml('<b>Test</b>')` → `'Test'` |
| `formatCurrency` | `(valor: number, locale?: string, currency?: string) => string` | Formata como moeda (pt-BR, BRL) | `formatCurrency(99.90)` → `'R$ 99,90'` |
| `isValidEmail` | `(email: string) => boolean` | Valida formato de email | `isValidEmail('a@b.com')` → `true` |
| `hasValue` | `(obj: unknown) => boolean` | Verifica se valor existe e não é vazio | `hasValue('')` → `false` |
| `truncate` | `(str: string, maxLength: number) => string` | Trunca com "..." | `truncate('abcde', 4)` → `'a...'` |
| `capitalize` | `(str: string) => string` | Primeira letra maiúscula | `capitalize('abc')` → `'Abc'` |
| `sanitizeCpf` | `(cpf: string) => string` | Remove não-dígitos do CPF | `sanitizeCpf('123.456.789-01')` → `'12345678901'` |
| `slugify` | `(str: string) => string` | Gera slug para URL | `slugify('Açúcar Café')` → `'acucar-cafe'` |

---

## Observações

- `formatCurrency` retorna string vazia se `valor` for falsy (0, null, undefined)
- O comportamento com `formatCurrency(0)` retorna string vazia (não 'R$ 0,00')
- `hasValue` funciona para string, objeto, boolean
