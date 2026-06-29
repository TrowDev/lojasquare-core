/**
 * HTTP Adapter - Abstraction for HTTP calls
 * Works with Angular HttpClient or any other HTTP library
 */

import { getConfig } from '../../config/lojasquare-config';

export interface HttpRequestOptions {
    headers?: Record<string, string>;
    params?: Record<string, string>;
}

export interface HttpAdapter {
    get<T>(url: string, options?: HttpRequestOptions): Promise<T>;
    post<T>(url: string, body: unknown, options?: HttpRequestOptions): Promise<T>;
    put<T>(url: string, body: unknown, options?: HttpRequestOptions): Promise<T>;
    delete<T>(url: string, options?: HttpRequestOptions): Promise<T>;
}

/**
 * Create full URL from endpoint
 */
export function buildUrl(endpoint: string): string {
    const config = getConfig();
    const base = config.apiBaseUrl.replace(/\/$/, '');
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${base}${path}`;
}

/**
 * Create authorization header from token
 */
export function createAuthHeader(token: string): Record<string, string> {
    return {
        'Authorization': `Bearer ${token}`
    };
}

/**
 * Create public authorization header from API key
 */
export function createPublicAuthHeader(apiKey: string): Record<string, string> {
    return {
        'Authorization': apiKey
    };
}

/**
 * Extract error message from HTTP error response
 */
export function extractErrorMessage(error: unknown): string {
    if (!error) return 'Erro desconhecido';

    const err = error as Record<string, unknown>;

    if (err.error) {
        const errorObj = err.error as Record<string, unknown>;
        if (errorObj.info) return String(errorObj.info);
        if (errorObj.msg) return String(errorObj.msg);
        if (errorObj.message) return String(errorObj.message);
    }

    if (err.message) return String(err.message);
    console.log(`Erro não identificado: `, error);

    return 'Erro não identificado';
}
