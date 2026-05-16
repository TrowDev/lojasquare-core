# Utils

Funções utilitárias puras (sem side effects) da `@lojasquare/core`. Funcionam sem injeção de dependência e são 100% testáveis.

## Quando Usar

Use Utils para operações genéricas e reutilizáveis: formatação de strings/datas, validações de CPF/email/username. Diferente dos Services, não dependem de configuração ou adapters — funcionam em qualquer contexto.

## Utilitários

| Utilitário | Arquivo | Funções | README |
|------------|---------|---------|--------|
| String Utils | `string.util.ts` | stripHtml, formatCurrency, isValidEmail, hasValue, truncate, capitalize, slugify | [README_STRING_UTIL.md](./README_STRING_UTIL.md) |
| Date Utils | `date.util.ts` | getTimestamp, formatDate, daysBetween, getMonthName, parseDateString | [README_DATE_UTIL.md](./README_DATE_UTIL.md) |
| Validation Utils | `validation.util.ts` | isValidCPF, isValidUsername, formatCPF, formatPhone, isStrongPassword | [README_VALIDATION_UTIL.md](./README_VALIDATION_UTIL.md) |

## Convenções

- Funções 100% puras (sem side effects)
- Funcionam sem DI
- Cobertura de testes > 90%
