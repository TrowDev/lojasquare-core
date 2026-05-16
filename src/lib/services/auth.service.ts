/**
 * Auth Service - Business logic for authentication
 * Uses AuthRepository for API calls
 */

import { jwtDecode } from 'jwt-decode';
import { getStorageAdapter, StorageAdapter } from '../adapters/storage-adapter';
import { AuthValidationResult, InfosLogin, InfosRegister, JWTDecode, LoginResult, RegisterResult } from '../models/auth.model';
import * as AuthRepository from '../repositories/auth.repository';

const JWT_STORAGE_KEY = 'ls_c_jwt';
const USERNAME_STORAGE_KEY = 'ls_c_username';
const ROUTE_COMEBACK_KEY = 'antiga_rota';

// ============================================
// Token Management
// ============================================

/**
 * Get JWT token from storage
 */
export function getToken(storage?: StorageAdapter): string | null {
    const adapter = storage ?? getStorageAdapter();
    return adapter.getItem(JWT_STORAGE_KEY);
}

/**
 * Save JWT token to storage
 */
export function setToken(token: string, storage?: StorageAdapter): void {
    const adapter = storage ?? getStorageAdapter();
    adapter.setItem(JWT_STORAGE_KEY, token);
}

/**
 * Remove JWT token from storage
 */
export function removeToken(storage?: StorageAdapter): void {
    const adapter = storage ?? getStorageAdapter();
    adapter.removeItem(JWT_STORAGE_KEY);
}

/**
 * Check if user has token
 */
export function hasToken(storage?: StorageAdapter): boolean {
    return getToken(storage) !== null;
}

/**
 * Decode JWT payload
 */
export function decodeToken(token: string): JWTDecode | null {
    try {
        return jwtDecode(token);
    } catch {
        return null;
    }
}

/**
 * Get decoded token from storage
 */
export function getDecodedToken(storage?: StorageAdapter): JWTDecode | null {
    const token = getToken(storage);
    if (!token) return null;
    return decodeToken(token);
}

// ============================================
// Username Management
// ============================================

/**
 * Save username to storage
 */
export function setUsername(username: string, storage?: StorageAdapter): void {
    const adapter = storage ?? getStorageAdapter();
    adapter.setItem(USERNAME_STORAGE_KEY, JSON.stringify(username));
}

/**
 * Get username from storage
 */
export function getUsername(storage?: StorageAdapter): string {
    const adapter = storage ?? getStorageAdapter();
    const storedName = adapter.getItem(USERNAME_STORAGE_KEY);
    if (storedName) {
        try {
            return JSON.parse(storedName);
        } catch {
            return '';
        }
    }
    return '';
}

/**
 * Remove username from storage
 */
export function removeUsername(storage?: StorageAdapter): void {
    const adapter = storage ?? getStorageAdapter();
    adapter.removeItem(USERNAME_STORAGE_KEY);
}

// ============================================
// Route Management
// ============================================

/**
 * Save route to return after login
 */
export function setRouteComeBack(route: string, storage?: StorageAdapter): void {
    const adapter = storage ?? getStorageAdapter();
    adapter.setItem(ROUTE_COMEBACK_KEY, route);
}

/**
 * Get route to return after login
 */
export function getRouteComeBack(storage?: StorageAdapter): string | null {
    const adapter = storage ?? getStorageAdapter();
    return adapter.getItem(ROUTE_COMEBACK_KEY);
}

/**
 * Clear route comeback
 */
export function clearRouteComeBack(storage?: StorageAdapter): void {
    const adapter = storage ?? getStorageAdapter();
    adapter.removeItem(ROUTE_COMEBACK_KEY);
}

// ============================================
// Auth State
// ============================================

/**
 * Clear all auth data
 */
export function clearAuthData(storage?: StorageAdapter): void {
    removeToken(storage);
    removeUsername(storage);
}

/**
 * Check if user is logged in (has valid token or username)
 */
export function isLoggedIn(storage?: StorageAdapter): boolean {
    return hasToken(storage) || getUsername(storage) !== '';
}

/**
 * Get player details from auth state
 */
export function getPlayerDetails(storage?: StorageAdapter): {
    nome: string;
    clienteID: number;
    logado: boolean;
} {
    const decoded = getDecodedToken(storage);

    if (decoded) {
        return {
            nome: decoded.usuario,
            clienteID: decoded.clienteID,
            logado: decoded.clienteID > 0
        };
    }

    const username = getUsername(storage);
    if (username) {
        return {
            nome: username,
            clienteID: 0,
            logado: false
        };
    }

    return {
        nome: '',
        clienteID: 0,
        logado: false
    };
}

/**
 * Create Authorization Bearer header
 */
export function createBearerHeader(token: string): Record<string, string> {
    return {
        'Authorization': `Bearer ${token}`
    };
}

/**
 * Get JWT auth header from storage
 */
export function getJwtAuthHeader(storage?: StorageAdapter): Record<string, string> {
    const token = getToken(storage);
    if (!token) return {};
    return createBearerHeader(token);
}

// ============================================
// API Methods (using Repository)
// ============================================

/**
 * Login user via API
 */
export async function login(
    infos: InfosLogin,
    publicAuthHeader: string,
    storage?: StorageAdapter
): Promise<LoginResult> {
    clearAuthData(storage);

    const result = await AuthRepository.login(infos, publicAuthHeader);

    if (result.success && result.token) {
        setToken(result.token, storage);
    }

    return result;
}

/**
 * Register new user via API
 */
export async function register(infos: InfosRegister): Promise<RegisterResult> {
    return AuthRepository.register(infos);
}

/**
 * Validate current session
 */
export async function isAuthenticated(storage?: StorageAdapter): Promise<AuthValidationResult> {
    const token = getToken(storage);

    if (token) {
        const header = createBearerHeader(token);
        const isValid = await AuthRepository.validateToken(header);

        if (isValid) {
            return { success: true };
        }

        // Token invalid, remove it
        removeToken(storage);
        return { success: false };
    }

    // No token, check username
    const username = getUsername(storage);
    if (username) {
        return { success: true, info: 'NOT_LOGIN' };
    }

    return { success: false };
}

/**
 * Logout user
 */
export async function logout(storage?: StorageAdapter): Promise<void> {
    clearAuthData(storage);
}
