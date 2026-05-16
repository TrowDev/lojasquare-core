# SiteRepository

Chamadas HTTP para informações do site, menu e status do servidor.

**Arquivo:** `src/lib/repositories/site.repository.ts`

---

## Funções

### loadSiteInfo

```typescript
async function loadSiteInfo(
  identificacao: IdentificaSite
): Promise<Site | null>
```

**Endpoint:** `${API_ENDPOINTS.site.infos}?nomeDominio=${identificacao.nomeDominio}&tipo=${identificacao.tipo}`

**Retorno:**
- Sucesso: `Site`
- Erro: `null`

---

### loadMenu

```typescript
async function loadMenu(): Promise<Menu[]>
```

**Endpoint:** `${API_ENDPOINTS.menus.listar}`
**Retorno:** Array de `Menu` ou `[]`

---

### queryServerStatusMTA

```typescript
async function queryServerStatusMTA(): Promise<StatusServer | null>
```

**Endpoint:** `${API_ENDPOINTS.serverStatus.consultar}`
**Retorno:** `StatusServer` ou `null`

---

## Observações

- `loadMenu` e `queryServerStatusMTA` usam `safeGet` (retornam defaultValue em erro)
- `loadSiteInfo` usa `getHttpClient()` diretamente com tratamento de erro manual
