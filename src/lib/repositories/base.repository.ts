/**
 * Base Repository - Abstract HTTP client wrapper
 * Frontends inject their own HTTP implementation
 */

import { extractErrorMessage } from '../adapters/http-adapter';
import * as AuthService from '../services/auth.service';

export interface HttpClient {
    get<T>(url: string, options?: { headers?: Record<string, string> }): Promise<T>;
    post<T>(url: string, body: unknown, options?: { headers?: Record<string, string> }): Promise<T>;
    put<T>(url: string, body: unknown, options?: { headers?: Record<string, string> }): Promise<T>;
    delete<T>(url: string, options?: { headers?: Record<string, string> }): Promise<T>;
}

export interface RepositoryConfig {
    baseUrl: string;
    getAuthHeader: () => Promise<Record<string, string>>;
}

let repositoryConfig: RepositoryConfig | null = null;
let httpClient: HttpClient | null = null;

/**
 * Configure repository layer
 */
export function configureRepository(config: RepositoryConfig, client: HttpClient): void {
    repositoryConfig = config;
    httpClient = client;
}

/**
 * Get repository config
 */
export function getRepositoryConfig(): RepositoryConfig {
    if (!repositoryConfig) {
        throw new Error('[@lojasquare/core] Repository not configured. Call configureRepository() first.');
    }
    return repositoryConfig;
}

/**
 * Get HTTP client
 */
export function getHttpClient(): HttpClient {
    if (!httpClient) {
        throw new Error('[@lojasquare/core] HTTP client not configured. Call configureRepository() first.');
    }
    return httpClient;
}

/**
 * Build full URL from endpoint
 */
export function buildUrl(endpoint: string): string {
    const config = getRepositoryConfig();
    const base = config.baseUrl.replace(/\/$/, '');
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${base}${path}`;
}

/**
 * Safe HTTP GET with error handling
 */
export async function safeGet<T>(url: string, defaultValue: T): Promise<T> {
    try {
        const config = getRepositoryConfig();
        const client = getHttpClient();
        const headers = await config.getAuthHeader();
        return await client.get<T>(url, { headers });
    } catch (error) {
        console.error('[Repository] GET error:', extractErrorMessage(error));
        return defaultValue;
    }
}

/**
 * Safe HTTP POST with error handling
 */
export async function safePost<T>(url: string, body: unknown, defaultValue: T): Promise<T> {
    try {
        const config = getRepositoryConfig();
        const client = getHttpClient();
        const headers = await config.getAuthHeader();
        return await client.post<T>(url, body, { headers });
    } catch (error) {
        console.error('[Repository] POST error:', extractErrorMessage(error));
        return defaultValue;
    }
}

/**
 * Safe HTTP GET with client JWT authentication
 * Uses the JWT token from storage instead of the public auth header
 */
export async function safeGetAuthenticated<T>(url: string, defaultValue: T): Promise<T> {
    try {
        const client = getHttpClient();
        const jwtHeader = AuthService.getJwtAuthHeader();

        if (!jwtHeader.Authorization) {
            console.warn('[Repository] No JWT token found for authenticated request');
            return defaultValue;
        }

        return await client.get<T>(url, { headers: jwtHeader });
    } catch (error) {
        console.error('[Repository] Authenticated GET error:', extractErrorMessage(error));
        return defaultValue;
    }
}

/**
 * Safe HTTP POST with client JWT authentication
 */
export async function safePostAuthenticated<T>(url: string, body: unknown, defaultValue: T): Promise<T> {
    try {
        const client = getHttpClient();
        const jwtHeader = AuthService.getJwtAuthHeader();

        if (!jwtHeader.Authorization) {
            console.warn('[Repository] No JWT token found for authenticated request');
            return defaultValue;
        }

        return await client.post<T>(url, body, { headers: jwtHeader });
    } catch (error) {
        console.error('[Repository] Authenticated POST error:', extractErrorMessage(error));
        return defaultValue;
    }
}
