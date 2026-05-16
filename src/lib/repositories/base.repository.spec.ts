/**
 * Base Repository Tests
 */

import { createMockStorage } from '../../test-setup';
import * as AuthService from '../services/auth.service';
import {
    buildUrl,
    configureRepository,
    getHttpClient,
    getRepositoryConfig,
    HttpClient,
    RepositoryConfig,
    safeGet,
    safeGetAuthenticated,
    safePost,
    safePostAuthenticated,
} from './base.repository';

// Mock AuthService
jest.mock('../services/auth.service');

describe('BaseRepository', () => {
    let mockHttpClient: jest.Mocked<HttpClient>;
    let mockConfig: RepositoryConfig;
    let storage: ReturnType<typeof createMockStorage>;

    beforeEach(() => {
        storage = createMockStorage();

        // Create mock HTTP client
        mockHttpClient = {
            get: jest.fn(),
            post: jest.fn(),
            put: jest.fn(),
            delete: jest.fn(),
        };

        // Create mock config
        mockConfig = {
            baseUrl: 'https://api.example.com',
            getAuthHeader: jest.fn().mockResolvedValue({ Authorization: 'Bearer public-token' }),
        };

        // Configure repository
        configureRepository(mockConfig, mockHttpClient);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('configureRepository', () => {
        it('should configure repository with config and client', () => {
            const newConfig: RepositoryConfig = {
                baseUrl: 'https://new-api.com',
                getAuthHeader: jest.fn().mockResolvedValue({}),
            };
            const newClient: HttpClient = {
                get: jest.fn(),
                post: jest.fn(),
                put: jest.fn(),
                delete: jest.fn(),
            };

            configureRepository(newConfig, newClient);

            expect(getRepositoryConfig()).toBe(newConfig);
            expect(getHttpClient()).toBe(newClient);
        });
    });

    describe('getRepositoryConfig', () => {
        it('should return configured repository config', () => {
            const config = getRepositoryConfig();
            expect(config).toBe(mockConfig);
        });
    });

    describe('getHttpClient', () => {
        it('should return configured HTTP client', () => {
            const client = getHttpClient();
            expect(client).toBe(mockHttpClient);
        });
    });

    describe('buildUrl', () => {
        it('should build URL with leading slash', () => {
            const url = buildUrl('/api/users');
            expect(url).toBe('https://api.example.com/api/users');
        });

        it('should build URL without leading slash', () => {
            const url = buildUrl('api/users');
            expect(url).toBe('https://api.example.com/api/users');
        });

        it('should handle baseUrl with trailing slash', () => {
            const configWithSlash: RepositoryConfig = {
                baseUrl: 'https://api.example.com/',
                getAuthHeader: jest.fn().mockResolvedValue({}),
            };
            configureRepository(configWithSlash, mockHttpClient);

            const url = buildUrl('/api/users');
            expect(url).toBe('https://api.example.com/api/users');
        });
    });

    describe('safeGet', () => {
        it('should make GET request with auth headers', async () => {
            const mockData = { id: 1, name: 'Test' };
            mockHttpClient.get.mockResolvedValue(mockData);

            const result = await safeGet('/api/test', {});

            expect(mockHttpClient.get).toHaveBeenCalledWith('/api/test', {
                headers: { Authorization: 'Bearer public-token' },
            });
            expect(result).toEqual(mockData);
        });

        it('should return default value on error', async () => {
            mockHttpClient.get.mockRejectedValue(new Error('Network error'));

            const result = await safeGet('/api/test', { default: true });

            expect(result).toEqual({ default: true });
        });

        it('should log error on failure', async () => {
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            mockHttpClient.get.mockRejectedValue(new Error('API Error'));

            await safeGet('/api/test', {});

            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });
    });

    describe('safePost', () => {
        it('should make POST request with auth headers and body', async () => {
            const mockData = { success: true };
            const postBody = { name: 'Test' };
            mockHttpClient.post.mockResolvedValue(mockData);

            const result = await safePost('/api/test', postBody, {});

            expect(mockHttpClient.post).toHaveBeenCalledWith('/api/test', postBody, {
                headers: { Authorization: 'Bearer public-token' },
            });
            expect(result).toEqual(mockData);
        });

        it('should return default value on error', async () => {
            mockHttpClient.post.mockRejectedValue(new Error('Network error'));

            const result = await safePost('/api/test', {}, { default: true });

            expect(result).toEqual({ default: true });
        });

        it('should log error on failure', async () => {
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            mockHttpClient.post.mockRejectedValue(new Error('API Error'));

            await safePost('/api/test', {}, {});

            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });
    });

    describe('safeGetAuthenticated', () => {
        it('should make GET request with JWT token', async () => {
            const mockData = { id: 1, user: 'Test' };
            mockHttpClient.get.mockResolvedValue(mockData);
            jest.spyOn(AuthService, 'getJwtAuthHeader').mockReturnValue({
                Authorization: 'Bearer jwt-token',
            });

            const result = await safeGetAuthenticated('/api/user', {});

            expect(mockHttpClient.get).toHaveBeenCalledWith('/api/user', {
                headers: { Authorization: 'Bearer jwt-token' },
            });
            expect(result).toEqual(mockData);
        });

        it('should return default value when no JWT token', async () => {
            jest.spyOn(AuthService, 'getJwtAuthHeader').mockReturnValue({});

            const result = await safeGetAuthenticated('/api/user', { default: true });

            expect(mockHttpClient.get).not.toHaveBeenCalled();
            expect(result).toEqual({ default: true });
        });

        it('should log warning when no JWT token', async () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            jest.spyOn(AuthService, 'getJwtAuthHeader').mockReturnValue({});

            await safeGetAuthenticated('/api/user', {});

            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('No JWT token'));
            consoleSpy.mockRestore();
        });

        it('should return default value on error', async () => {
            jest.spyOn(AuthService, 'getJwtAuthHeader').mockReturnValue({
                Authorization: 'Bearer jwt-token',
            });
            mockHttpClient.get.mockRejectedValue(new Error('Unauthorized'));

            const result = await safeGetAuthenticated('/api/user', { default: true });

            expect(result).toEqual({ default: true });
        });
    });

    describe('safePostAuthenticated', () => {
        it('should make POST request with JWT token', async () => {
            const mockData = { success: true };
            const postBody = { action: 'update' };
            mockHttpClient.post.mockResolvedValue(mockData);
            jest.spyOn(AuthService, 'getJwtAuthHeader').mockReturnValue({
                Authorization: 'Bearer jwt-token',
            });

            const result = await safePostAuthenticated('/api/action', postBody, {});

            expect(mockHttpClient.post).toHaveBeenCalledWith('/api/action', postBody, {
                headers: { Authorization: 'Bearer jwt-token' },
            });
            expect(result).toEqual(mockData);
        });

        it('should return default value when no JWT token', async () => {
            jest.spyOn(AuthService, 'getJwtAuthHeader').mockReturnValue({});

            const result = await safePostAuthenticated('/api/action', {}, { default: true });

            expect(mockHttpClient.post).not.toHaveBeenCalled();
            expect(result).toEqual({ default: true });
        });

        it('should log warning when no JWT token', async () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            jest.spyOn(AuthService, 'getJwtAuthHeader').mockReturnValue({});

            await safePostAuthenticated('/api/action', {}, {});

            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('No JWT token'));
            consoleSpy.mockRestore();
        });

        it('should return default value on error', async () => {
            jest.spyOn(AuthService, 'getJwtAuthHeader').mockReturnValue({
                Authorization: 'Bearer jwt-token',
            });
            mockHttpClient.post.mockRejectedValue(new Error('Forbidden'));

            const result = await safePostAuthenticated('/api/action', {}, { default: true });

            expect(result).toEqual({ default: true });
        });
    });
});
