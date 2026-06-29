/**
 * Auth Repository - API calls for authentication
 */

import { API_ENDPOINTS } from '../../config/api-endpoints';
import { extractErrorMessage } from '../adapters/http-adapter';
import { InfosLogin, InfosRegister, LoginResult, RegisterResult } from '../models/auth.model';
import { buildUrl, getHttpClient, getRepositoryConfig } from './base.repository';

/**
 * Login user
 */
export async function login(infos: InfosLogin, publicAuthHeader: string): Promise<LoginResult> {
    try {
        const client = getHttpClient();
        const url = buildUrl(`${API_ENDPOINTS.auth.baseURL}${API_ENDPOINTS.auth.login}`);

        const result = await client.post<{ jwt: string }>(url, infos, {
            headers: {
                'authorization': publicAuthHeader,
                'clienteSite': 'sim'
            }
        });

        return { success: true, token: result.jwt, msg: 'login_realizado' };
    } catch (error) {
        return { success: false, msg: extractErrorMessage(error) };
    }
}

/**
 * Register new user
 */
export async function register(infos: InfosRegister, options?: any): Promise<RegisterResult> {
    try {
        const config = getRepositoryConfig();
        const client = getHttpClient();
        const headers = await config.getAuthHeader();
        const url = buildUrl(`${API_ENDPOINTS.auth.baseURL}${API_ENDPOINTS.auth.register}`);

        await client.post(url, infos, { headers });

        return { success: true, status: 201, msg: 'registrado' };
    } catch (error) {
        return { success: false, status: 400, msg: extractErrorMessage(error) };
    }
}

/**
 * Validate JWT token
 */
export async function validateToken(jwtHeader: Record<string, string>): Promise<boolean> {
    try {
        const url = buildUrl(`${API_ENDPOINTS.auth.baseURL}${API_ENDPOINTS.auth.validaToken}`);
        const client = getHttpClient();

        await client.get(url, { headers: jwtHeader });
        return true;
    } catch (error) {
        console.error('[AuthRepository] validateToken error:', error);
        return false;
    }
}
