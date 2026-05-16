/**
 * Auth Service Tests
 */

import { createMockStorage, MOCK_JWT_TOKEN } from '../../test-setup';
import {
    clearAuthData,
    clearRouteComeBack,
    createBearerHeader,
    decodeToken,
    getDecodedToken,
    getJwtAuthHeader,
    getPlayerDetails,
    getRouteComeBack,
    getToken,
    getUsername,
    hasToken,
    isLoggedIn,
    removeToken,
    removeUsername,
    setRouteComeBack,
    setToken,
    setUsername,
} from './auth.service';

describe('AuthService', () => {
    let storage: ReturnType<typeof createMockStorage>;

    beforeEach(() => {
        storage = createMockStorage();
    });

    describe('Token Management', () => {
        describe('getToken', () => {
            it('should return token from storage', () => {
                storage.setItem('ls_c_jwt', 'test-token');
                expect(getToken(storage)).toBe('test-token');
            });

            it('should return null when no token exists', () => {
                expect(getToken(storage)).toBeNull();
            });
        });

        describe('setToken', () => {
            it('should save token to storage', () => {
                setToken('test-token', storage);
                expect(storage.getItem('ls_c_jwt')).toBe('test-token');
            });

            it('should be retrievable via getToken', () => {
                setToken('test-token', storage);
                expect(getToken(storage)).toBe('test-token');
            });
        });

        describe('removeToken', () => {
            it('should remove token from storage', () => {
                setToken('test-token', storage);
                removeToken(storage);
                expect(getToken(storage)).toBeNull();
            });

            it('should not throw when token does not exist', () => {
                expect(() => removeToken(storage)).not.toThrow();
            });
        });

        describe('hasToken', () => {
            it('should return true when token exists', () => {
                setToken('test-token', storage);
                expect(hasToken(storage)).toBe(true);
            });

            it('should return false when token does not exist', () => {
                expect(hasToken(storage)).toBe(false);
            });
        });

        describe('decodeToken', () => {
            it('should decode valid JWT token', () => {
                const decoded = decodeToken(MOCK_JWT_TOKEN);
                expect(decoded).toBeTruthy();
                expect(decoded?.usuario).toBe('player1');
                expect(decoded?.clienteID).toBe(123);
            });

            it('should return null for invalid token', () => {
                expect(decodeToken('invalid-token')).toBeNull();
            });
        });

        describe('getDecodedToken', () => {
            it('should decode token from storage', () => {
                setToken(MOCK_JWT_TOKEN, storage);
                const decoded = getDecodedToken(storage);
                expect(decoded).toBeTruthy();
                expect(decoded?.usuario).toBe('player1');
            });

            it('should return null when no token exists', () => {
                expect(getDecodedToken(storage)).toBeNull();
            });

            it('should return null for invalid token in storage', () => {
                setToken('invalid', storage);
                expect(getDecodedToken(storage)).toBeNull();
            });
        });
    });

    describe('Username Management', () => {
        describe('setUsername', () => {
            it('should save username to storage', () => {
                setUsername('player1', storage);
                expect(storage.getItem('ls_c_username')).toBeTruthy();
            });

            it('should be retrievable via getUsername', () => {
                setUsername('player1', storage);
                expect(getUsername(storage)).toBe('player1');
            });
        });

        describe('getUsername', () => {
            it('should return username from storage', () => {
                setUsername('player1', storage);
                expect(getUsername(storage)).toBe('player1');
            });

            it('should return empty string when no username exists', () => {
                expect(getUsername(storage)).toBe('');
            });

            it('should handle invalid JSON gracefully', () => {
                storage.setItem('ls_c_username', 'invalid-json');
                expect(getUsername(storage)).toBe('');
            });
        });

        describe('removeUsername', () => {
            it('should remove username from storage', () => {
                setUsername('player1', storage);
                removeUsername(storage);
                expect(getUsername(storage)).toBe('');
            });
        });
    });

    describe('Route Management', () => {
        describe('setRouteComeBack', () => {
            it('should save route to storage', () => {
                setRouteComeBack('/dashboard', storage);
                expect(storage.getItem('antiga_rota')).toBe('/dashboard');
            });
        });

        describe('getRouteComeBack', () => {
            it('should return route from storage', () => {
                setRouteComeBack('/dashboard', storage);
                expect(getRouteComeBack(storage)).toBe('/dashboard');
            });

            it('should return null when no route exists', () => {
                expect(getRouteComeBack(storage)).toBeNull();
            });
        });

        describe('clearRouteComeBack', () => {
            it('should remove route from storage', () => {
                setRouteComeBack('/dashboard', storage);
                clearRouteComeBack(storage);
                expect(getRouteComeBack(storage)).toBeNull();
            });
        });
    });

    describe('Auth State', () => {
        describe('clearAuthData', () => {
            it('should remove token and username', () => {
                setToken('test-token', storage);
                setUsername('player1', storage);
                clearAuthData(storage);
                expect(getToken(storage)).toBeNull();
                expect(getUsername(storage)).toBe('');
            });
        });

        describe('isLoggedIn', () => {
            it('should return true when token exists', () => {
                setToken('test-token', storage);
                expect(isLoggedIn(storage)).toBe(true);
            });

            it('should return true when username exists', () => {
                setUsername('player1', storage);
                expect(isLoggedIn(storage)).toBe(true);
            });

            it('should return false when neither token nor username exists', () => {
                expect(isLoggedIn(storage)).toBe(false);
            });
        });

        describe('getPlayerDetails', () => {
            it('should return details from decoded token', () => {
                setToken(MOCK_JWT_TOKEN, storage);
                const details = getPlayerDetails(storage);
                expect(details.nome).toBe('player1');
                expect(details.clienteID).toBe(123);
                expect(details.logado).toBe(true);
            });

            it('should return details from username when no token', () => {
                setUsername('player1', storage);
                const details = getPlayerDetails(storage);
                expect(details.nome).toBe('player1');
                expect(details.clienteID).toBe(0);
                expect(details.logado).toBe(false);
            });

            it('should return empty details when no auth data', () => {
                const details = getPlayerDetails(storage);
                expect(details.nome).toBe('');
                expect(details.clienteID).toBe(0);
                expect(details.logado).toBe(false);
            });
        });

        describe('createBearerHeader', () => {
            it('should create Authorization header', () => {
                const header = createBearerHeader('test-token');
                expect(header).toEqual({ Authorization: 'Bearer test-token' });
            });
        });

        describe('getJwtAuthHeader', () => {
            it('should return header with token from storage', () => {
                setToken('test-token', storage);
                const header = getJwtAuthHeader(storage);
                expect(header).toEqual({ Authorization: 'Bearer test-token' });
            });

            it('should return empty object when no token', () => {
                const header = getJwtAuthHeader(storage);
                expect(header).toEqual({});
            });
        });
    });
});
