# ContentRepository

Chamadas HTTP para conteúdo estático do site.

**Arquivo:** `src/lib/repositories/content.repository.ts`

---

## Funções

### Regras

| Função | Endpoint | Retorno |
|--------|----------|---------|
| `loadRegras<T>()` | `${API_ENDPOINTS.regras.listar}` | `T[]` |

### Equipe

| Função | Endpoint | Retorno |
|--------|----------|---------|
| `loadCargos<T>()` | `${API_ENDPOINTS.cargos.listar}` | `T[]` |
| `loadEquipe<T>()` | `${API_ENDPOINTS.equipe.listar}` | `T[]` |

### Notícias

| Função | Endpoint | Retorno |
|--------|----------|---------|
| `loadTotalNoticias()` | `${API_ENDPOINTS.noticias.total}` | `{ totalNoticias: number }` |
| `loadNoticias<T>(pagina: number)` | `${API_ENDPOINTS.noticias.listar}${pagina}` | `T[]` |
| `loadNoticia<T>(idNoticia: number)` | `${API_ENDPOINTS.noticias.info}${idNoticia}` | `T \| null` |
| `putComentario<T>(idNoticia, comentario, comentador)` | `${API_ENDPOINTS.noticias.info}${id}${API_ENDPOINTS.noticias.put}` | `T \| null` |

### Termos

| Função | Endpoint | Retorno |
|--------|----------|---------|
| `loadTermos<T>()` | `${API_ENDPOINTS.termos.listar}` | `T \| null` |

### Hooks

| Função | Endpoint | Retorno |
|--------|----------|---------|
| `loadHooks<T>()` | `${API_ENDPOINTS.hooks.listar}` | `T[]` |

### Transações

| Função | Endpoint | Retorno |
|--------|----------|---------|
| `loadTransacoesHooks<T>()` | `${API_ENDPOINTS.transacoes.hooks}` | `T \| null` |

### Clientes (Autenticado)

| Função | Endpoint | Retorno | Auth |
|--------|----------|---------|------|
| `loadTransacoesEntregas<T>()` | `${API_ENDPOINTS.clientes.transacoesEntregas}` | `T[]` | JWT (safeGetAuthenticated) |

---

## Observações

- As funções `loadRegras`, `loadCargos`, `loadEquipe`, `loadTotalNoticias`, `loadNoticias`, `loadNoticia`, `loadTermos`, `loadHooks`, `loadTransacoesHooks` usam `safeGet` (GET com auth header público)
- `loadTransacoesEntregas` usa `safeGetAuthenticated` (GET com JWT do usuário logado)
- `putComentario` usa PUT diretamente com tratamento de erro manual
