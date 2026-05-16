# Date Utils

Funções utilitárias para manipulação de datas.

## Quando Usar

Operações com datas: obter timestamp (UTC-3), formatar data, calcular diferença entre datas, obter nome do mês/dia da semana em português. Funções puras — use em qualquer contexto.

**Arquivo:** `src/lib/utils/date.util.ts`

---

## Funções

| Função | Assinatura | Descrição | Exemplo |
|--------|-----------|-----------|---------|
| `getTimestamp` | `(date?: Date) => number` | Timestamp em segundos (UTC-3) | `getTimestamp()` → `1234567890` |
| `getDateFromTimestamp` | `(ts: number) => Date` | Timestamp para Date | `getDateFromTimestamp(ts)` → `Date` |
| `formatTimestamp` | `(ts: number, format?: string) => string` | Formata timestamp | `formatTimestamp(ts, 'dd/MM/yyyy')` → `'16/05/2026'` |
| `formatDate` | `(date: Date, format?: string) => string` | Formata Date | `formatDate(date, 'dd/MM/yyyy HH:mm')` → `'16/05/2026 14:30'` |
| `isAfter` | `(dateRef: Date, otherDate?: Date, ignoreToday?: boolean) => boolean` | Verifica se é depois | `isAfter(yesterday)` → `true` |
| `parseDateString` | `(dateStr: string, hours?: number, minutes?: number) => Date` | Parse DD/MM/YYYY | `parseDateString('16/05/2026')` → `Date` |
| `daysBetween` | `(date: Date, otherDate: Date) => number` | Dias entre duas datas | `daysBetween(date1, date2)` → `7` |
| `getMonthName` | `(date?: Date) => string` | Nome do mês em português | `getMonthName()` → `'Maio'` |
| `getDayOfWeekName` | `(date?: Date) => string` | Dia da semana em português | `getDayOfWeekName()` → `'Sábado'` |

---

## Formatos Suportados

| Placeholder | Substituição |
|-------------|-------------|
| `dd` | Dia (2 dígitos) |
| `MM` | Mês (2 dígitos) |
| `yyyy` | Ano (4 dígitos) |
| `yy` | Ano (2 dígitos) |
| `HH` | Hora (2 dígitos) |
| `mm` | Minuto (2 dígitos) |
| `ss` | Segundo (2 dígitos) |

## Observações

- `getTimestamp` aplica offset de -3h (UTC-3, horário de Brasília)
- `isAfter` com `ignoreToday: true` retorna false se for o mesmo dia
- Meses e dias da semana em português (Janeiro, Fevereiro, Segunda-feira, etc.)
