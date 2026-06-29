/**
 * Site Service - Business logic for site configuration
 * Uses SiteRepository for API calls
 */

import { getStorageAdapter, StorageAdapter } from '../adapters/storage-adapter';
import { IdentificaSite, Menu, Site, StatusServer } from '../models/site.model';
import * as SiteRepository from '../repositories/site.repository';
import { getTimestamp } from '../utils/date.util';

const SITE_CACHE_PREFIX = 'site_';
const CACHE_TTL_KEY = 'vida_util';
const HOOKS_CACHE_KEY = 'site_hooks';

// ============================================
// Site Identification
// ============================================

/**
 * Identify site from hostname
 */
export function identifySite(hostname: string): IdentificaSite {
    const info: IdentificaSite = { nomeDominio: 'TrowCraft', tipo: 'nome' };

    if (!hostname) return info;

    const host = hostname.toLowerCase();

    if (host.includes('localhost')) {
        return info;
    } else if (host.includes('.lojasquare.')) {
        info.nomeDominio = host.split('.')[0];
        return info;
    } else {
        info.nomeDominio = host;
        info.tipo = 'dominio';
        return info;
    }
}

// ============================================
// Site Cache
// ============================================

/**
 * Get cached site info
 */
export function getCachedSite(siteKey: string, storage?: StorageAdapter): Site | null {
    const adapter = storage ?? getStorageAdapter();
    const now = getTimestamp();

    const ttlStr = adapter.getItem(CACHE_TTL_KEY);
    if (ttlStr) {
        const ttl = Number(ttlStr);
        if (now >= ttl) {
            // Cache expired
            adapter.removeItem(SITE_CACHE_PREFIX + siteKey);
            adapter.removeItem(CACHE_TTL_KEY);
            return null;
        }
    }

    const siteJson = adapter.getItem(SITE_CACHE_PREFIX + siteKey);
    if (siteJson) {
        try {
            return JSON.parse(siteJson);
        } catch {
            return null;
        }
    }

    return null;
}

/**
 * Cache site info
 */
export function cacheSite(
    siteKey: string,
    site: Site,
    ttlSeconds = 60,
    storage?: StorageAdapter
): void {
    const adapter = storage ?? getStorageAdapter();
    const expireAt = getTimestamp() + ttlSeconds;

    adapter.setItem(SITE_CACHE_PREFIX + siteKey, JSON.stringify(site));
    adapter.setItem(CACHE_TTL_KEY, expireAt.toString());
}

/**
 * Clear site cache
 */
export function clearSiteCache(siteKey: string, storage?: StorageAdapter): void {
    const adapter = storage ?? getStorageAdapter();
    adapter.removeItem(SITE_CACHE_PREFIX + siteKey);
    adapter.removeItem(CACHE_TTL_KEY);
}

// ============================================
// Site Info Helpers
// ============================================

/**
 * Get API key from site
 */
export function getApiKey(site: Site): string | undefined {
    return site.keyAPI;
}

/**
 * Check if site is blocked
 */
export function isSiteBlocked(site: Site): boolean {
    return site.bloqueado === true || site.expirou === true;
}

/**
 * Get site display name
 */
export function getSiteName(site: Site): string {
    return site.nome || '';
}

/**
 * Fix site template colors (known issue with #f5f5f5)
 * Note: corTemplate is a complex array structure, modifications should be done carefully
 */
export function fixSiteColors(site: Site): Site {
    // This function can be expanded in the frontend if needed
    // The original logic requires DOM-specific handling
    return site;
}

// ============================================
// Server Status Helpers
// ============================================

/**
 * Format player count text
 */
export function formatPlayerCount(
    template: string,
    online: number,
    max: number
): string {
    return template
        .replace('@on', String(online))
        .replace('@max', String(max));
}

/**
 * Get status message based on online state
 */
export function getStatusMessage(
    isOnline: boolean,
    messages: { online: string; offline: string }
): string {
    return isOnline ? messages.online : messages.offline;
}

// ============================================
// API Methods (using Repository)
// ============================================

/**
 * Load site info (with caching)
 */
export async function loadSiteInfo(
    hostname: string,
    storage?: StorageAdapter
): Promise<Site | null> {
    const identification = identifySite(hostname);
    const cacheKey = identification.nomeDominio;

    // Try cache first
    const cached = getCachedSite(cacheKey, storage);
    if (cached) {
        return cached;
    }

    // Load from API
    const site = await SiteRepository.loadSiteInfo(identification);

    if (site) {

        // Fix border color if needed
        const corBorda = (site?.detalhes as any)?.corTemplate?.fundo?.corBorda;
        if (corBorda === '#f5f5f5') {
            (site.detalhes as any).corTemplate.fundo.corBorda = '#000';
        }
        const fixedSite = fixSiteColors(site);
        cacheSite(cacheKey, fixedSite, 60, storage);
        return fixedSite;
    }

    return null;
}

/**
 * Load site menu
 */
export async function loadMenu(): Promise<Menu[]> {
    return SiteRepository.loadMenu();
}

/**
 * Query server status (MTA - via LojaSquare API)
 */
export async function queryServerStatusMTA(): Promise<StatusServer | null> {
    return SiteRepository.queryServerStatusMTA();
}
