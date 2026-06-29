/**
 * Auth Repository Tests
 */

import * as AuthRepository from './auth.repository';
import * as BaseRepository from './base.repository';

// Mock BaseRepository
jest.mock('./base.repository');

describe('AuthRepository', () => {
    let mockHttpClient: any;

    beforeEach(() => {
        mockHttpClient = {
            get: jest.fn(),
            post: jest.fn(),
        };

        (BaseRepository.getHttpClient as jest.Mock).mockReturnValue(mockHttpClient);
        (BaseRepository.getRepositoryConfig as jest.Mock).mockReturnValue({
            baseUrl: 'https://api.example.com',
            getAuthHeader: jest.fn().mockResolvedValue({ Authorization: 'Bearer token' }),
        });
        (BaseRepository.buildUrl as jest.Mock).mockImplementation((endpoint) => `https://api.example.com${endpoint}`);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('login', () => {
        it('should login successfully and return token', async () => {
            mockHttpClient.post.mockResolvedValue({ jwt: 'test-jwt-token' });

            const result = await AuthRepository.login(
                { username: 'user1', password: 'pass123' },
                'Bearer public-token'
            );

            expect(result.success).toBe(true);
            expect(result.token).toBe('test-jwt-token');
            expect(result.msg).toBe('login_realizado');
            expect(mockHttpClient.post).toHaveBeenCalledWith(
                expect.any(String),
                { username: 'user1', password: 'pass123' },
                expect.objectContaining({
                    headers: expect.objectContaining({
                        'authorization': 'Bearer public-token',
                        'clienteSite': 'sim',
                    }),
                })
            );
        });

        it('should return error on login failure', async () => {
            mockHttpClient.post.mockRejectedValue(new Error('Invalid credentials'));

            const result = await AuthRepository.login(
                { username: 'user1', password: 'wrong' },
                'Bearer public-token'
            );

            expect(result.success).toBe(false);
            expect(result.msg).toBeDefined();
        });
    });

    describe('register', () => {
        it('should register successfully', async () => {
            mockHttpClient.post.mockResolvedValue({});

            const result = await AuthRepository.register({
                usuario: 'newuser',
                nomeCompleto: 'New User',
                email: 'new@example.com',
                senha: 'password',
                dataNascimento: '01/01/2000',
            });

            expect(result.success).toBe(true);
            expect(result.status).toBe(201);
            expect(result.msg).toBe('registrado');
        });

        it('should return error on registration failure', async () => {
            mockHttpClient.post.mockRejectedValue(new Error('Email already exists'));

            const result = await AuthRepository.register({
                usuario: 'newuser',
                nomeCompleto: 'New User',
                email: 'existing@example.com',
                senha: 'password',
                dataNascimento: '01/01/2000',
            });

            expect(result.success).toBe(false);
            expect(result.status).toBe(400);
            expect(result.msg).toBeDefined();
        });
    });

    describe('validateToken', () => {
        it('should return true for valid token', async () => {
            mockHttpClient.get.mockResolvedValue({});

            const result = await AuthRepository.validateToken({ Authorization: 'Bearer valid-token' });

            expect(result).toBe(true);
            expect(mockHttpClient.get).toHaveBeenCalled();
        });

        it('should return false for invalid token', async () => {
            mockHttpClient.get.mockRejectedValue(new Error('Unauthorized'));

            const result = await AuthRepository.validateToken({ Authorization: 'Bearer invalid-token' });

            expect(result).toBe(false);
        });

        it('should log error on validation failure', async () => {
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            mockHttpClient.get.mockRejectedValue(new Error('Token expired'));

            await AuthRepository.validateToken({ Authorization: 'Bearer expired-token' });

            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });
    });
});
