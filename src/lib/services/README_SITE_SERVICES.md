# SiteService

Gerenciamento de configuração do site, cache e status de servidor.

## Quando Usar

Identificação do site, gerenciamento de cache de informações do site (com TTL), helpers de configuração (cores, status, nome), e consulta de status de servidor MTA. Operações geralmente autônomas sem necessidade de Use Case.

**Arquivo:** `src/lib/services/site.service.ts`

**Repository usado:** `SiteRepository`

---

## Funções

### Identificação do Site

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `identifySite` | `(hostname: string) => IdentificaSite` | Identifica site a partir do hostname (localhost, *.lojasquare.*, domínio personalizado) |

### Cache

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `getCachedSite` | `(siteKey: string, storage?: StorageAdapter) => Site \| null` | Recupera site do cache (respeita TTL) |
| `cacheSite` | `(siteKey: string, site: Site, ttlSeconds?: number, storage?: StorageAdapter) => void` | Salva site no cache |
| `clearSiteCache` | `(siteKey: string, storage?: StorageAdapter) => void` | Limpa cache do site |

### Helpers do Site

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `getApiKey` | `(site: Site) => string \| undefined` | Obtém `keyAPI` do site |
| `isSiteBlocked` | `(site: Site) => boolean` | Verifica se site está bloqueado ou expirado |
| `getSiteName` | `(site: Site) => string` | Obtém nome do site |
| `fixSiteColors` | `(site: Site) => Site` | Corrige cores do template (corBorda #f5f5f5 → #000) |

### Status do Servidor

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `formatPlayerCount` | `(template: string, online: number, max: number) => string` | Formata texto de jogadores online (substitui @on e @max) |
| `getStatusMessage` | `(isOnline: boolean, messages: { online: string; offline: string }) => string` | Retorna mensagem conforme status |

### API Methods

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `loadSiteInfo` | `(hostname: string, storage?: StorageAdapter) => Promise<Site \| null>` | Carrega info do site (com cache automático de 60s) |
| `loadMenu` | `() => Promise<Menu[]>` | Carrega menu do site |
| `queryServerStatusMTA` | `() => Promise<StatusServer \| null>` | Consulta status do servidor MTA |

---

## Exemplo de Uso

```typescript
import { SiteService } from '@lojasquare/core';

// Carregar site (usa cache automaticamente)
const site = await SiteService.loadSiteInfo(location.host);
if (SiteService.isSiteBlocked(site)) {
  alert('Site bloqueado ou expirado');
}

// Status do servidor
const status = await SiteService.queryServerStatusMTA();
if (status) {
  const msg = SiteService.formatPlayerCount(
    '@on/@max online',
    status.online,
    status.max
  );
  console.log(msg); // "10/100 online"
}
```

---

## Chaves de Storage

| Constante | Formato | Uso |
|-----------|---------|-----|
| `SITE_CACHE_PREFIX` | `'site_'` | Prefixo da chave de cache do site |
| `CACHE_TTL_KEY` | `'vida_util'` | Timestamp de expiração do cache |
| `HOOKS_CACHE_KEY` | `'site_hooks'` | Cache de hooks |

---

## Interfaces Relacionadas

Ver [Models - Site](../models/README.md).
