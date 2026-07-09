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

> **Hostname em dev:** use o link fixo do site (ex: `https://trowcraft.lojasquare.net`). **Hostname em produção:** use `location.host` ou `window.location.hostname`.

### Cache

Cache local obrigatório — viabiliza loading mais rápido e evita chamadas desnecessárias à API.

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
| `loadSiteInfo` | `(hostname: string, storage?: StorageAdapter) => Promise<Site \| null>` | Carrega info do site (com cache automático de 60s). Retorna também `detalhes.imgs` (logo, fundo, favicon), `detalhes.ips` (IP mascarado + porta), `nome` do site, `keyAPI` |
| `loadMenu` | `() => Promise<Menu[]>` | Carrega menu do site — exibir na ordem `posicao`, com imagem `opcoes.img`, redirecionar para `opcoes.url`. Se `opcoes.newPag === true`, abrir em nova guia |
| `queryServerStatusMTA` | `() => Promise<StatusServer \| null>` | Consulta status do servidor MTA |

---

## Ordem de Carregamento

1. **Carregar site primeiro** (`loadSiteInfo`) — dados do site contêm a `keyAPI`, necessária para todas as demais chamadas
2. Obter API Key (`getApiKey()` ou `site.keyAPI`)
3. Salvar cache local
4. Carregar servidores, menus, produtos

## Dados do Site (response `loadSiteInfo`)

| Campo | Descrição |
|-------|-----------|
| `nome` | Nome do site |
| `detalhes.imgs.logo` | URL do logotipo |
| `detalhes.imgs.fundo` | URL da imagem de fundo do header |
| `detalhes.imgs.favicon` | URL do favicon |
| `detalhes.ips.mascarado` | IP do servidor (mascarado) |
| `detalhes.ips.porta` | Porta do servidor |
| `keyAPI` | Chave pública da API |

Sugestão: exibir IP mascarado + porta na seção do header.

## Exemplo de Uso

```typescript
import { SiteService } from '@lojasquare/core';

// Carregar site primeiro (usa cache automaticamente)
const site = await SiteService.loadSiteInfo(location.host);
const apiKey = SiteService.getApiKey(site); // guardar para chamadas seguintes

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
