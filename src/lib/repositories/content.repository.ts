/**
 * Content Repository - API calls for static content
 * (equipe, regras, noticias, termos, hooks)
 */

import { API_ENDPOINTS } from '../../config/api-endpoints';
import { buildUrl, getHttpClient, getRepositoryConfig, safeGet, safeGetAuthenticated } from './base.repository';

// ===== REGRAS =====
export async function loadRegras<T>(): Promise<T[]> {
    const url = buildUrl(API_ENDPOINTS.regras.listar);
    return safeGet<T[]>(url, []);
}

// ===== EQUIPE =====
export async function loadCargos<T>(): Promise<T[]> {
    const url = buildUrl(API_ENDPOINTS.cargos.listar);
    return safeGet<T[]>(url, []);
}

export async function loadEquipe<T>(): Promise<T[]> {
    const url = buildUrl(API_ENDPOINTS.equipe.listar);
    return safeGet<T[]>(url, []);
}

// ===== NOTICIAS =====
export async function loadTotalNoticias(): Promise<{ totalNoticias: number }> {
    const url = buildUrl(API_ENDPOINTS.noticias.total);
    return safeGet(url, { totalNoticias: 0 });
}

export async function loadNoticias<T>(pagina: number): Promise<T[]> {
    const url = buildUrl(`${API_ENDPOINTS.noticias.listar}${pagina}`);
    return safeGet<T[]>(url, []);
}

export async function loadNoticia<T>(idNoticia: number): Promise<T | null> {
    const url = buildUrl(`${API_ENDPOINTS.noticias.info}${idNoticia}`);
    return safeGet<T | null>(url, null);
}

export async function putComentario<T>(
    idNoticia: number,
    comentario: string,
    comentador: string
): Promise<T | null> {
    try {
        const client = getHttpClient();
        const config = getRepositoryConfig();
        const headers = await config.getAuthHeader();
        const url = buildUrl(`${API_ENDPOINTS.noticias.info}${idNoticia}${API_ENDPOINTS.noticias.put}`);

        return await client.put<T>(
            url,
            { comentario, comentador },
            { headers }
        );
    } catch (error) {
        console.error('[ContentRepository] PUT error:', error);
        return null;
    }
}

// ===== TERMOS =====
export async function loadTermos<T>(): Promise<T | null> {
    const url = buildUrl(API_ENDPOINTS.termos.listar);
    return safeGet<T | null>(url, null);
}

// ===== HOOKS =====
export async function loadHooks<T>(): Promise<T[]> {
    const url = buildUrl(API_ENDPOINTS.hooks.listar);
    return safeGet<T[]>(url, []);
}

// ===== TRANSACOES =====
export async function loadTransacoesHooks<T>(): Promise<T | null> {
    const url = buildUrl(API_ENDPOINTS.transacoes.hooks);
    return safeGet<T | null>(url, null);
}

// ===== CLIENTES (Authenticated) =====
export async function loadTransacoesEntregas<T>(): Promise<T[]> {
    const url = buildUrl(API_ENDPOINTS.clientes.transacoesEntregas);
    return safeGetAuthenticated<T[]>(url, []);
}
