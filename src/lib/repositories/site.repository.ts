/**
 * Site Repository - API calls for site info, menu, hooks
 */

import { API_ENDPOINTS } from '../../config/api-endpoints';
import { IdentificaSite, Menu, Site, StatusServer } from '../models/site.model';
import { buildUrl, getHttpClient, safeGet } from './base.repository';

/**
 * Load site info by domain or name
 */
export async function loadSiteInfo(identificacao: IdentificaSite): Promise<Site | null> {
    const url = buildUrl(
        `${API_ENDPOINTS.site.infos}?nomeDominio=${identificacao.nomeDominio}&tipo=${identificacao.tipo}`
    );

    try {
        const client = getHttpClient();
        return await client.get<Site>(url, {});
    } catch (error) {
        console.error('[SiteRepository] Error loading site info:', error);
        return null;
    }
}

/**
 * Load site menu
 */
export async function loadMenu(): Promise<Menu[]> {
    const url = buildUrl(API_ENDPOINTS.menus.listar);
    return safeGet<Menu[]>(url, []);
}

/**
 * Query server status via LojaSquare API (for MTA)
 */
export async function queryServerStatusMTA(): Promise<StatusServer | null> {
    const url = buildUrl(API_ENDPOINTS.serverStatus.consultar);
    return safeGet<StatusServer | null>(url, null);
}
