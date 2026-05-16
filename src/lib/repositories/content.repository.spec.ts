/**
 * Content Repository Tests
 */

import * as BaseRepository from './base.repository';
import * as ContentRepository from './content.repository';

// Mock BaseRepository
jest.mock('./base.repository');

describe('ContentRepository', () => {
    let mockHttpClient: any;
    let mockConfig: any;

    beforeEach(() => {
        mockHttpClient = {
            put: jest.fn(),
        };

        mockConfig = {
            baseUrl: 'https://api.example.com',
            getAuthHeader: jest.fn().mockResolvedValue({ Authorization: 'Bearer token' }),
        };

        (BaseRepository.getHttpClient as jest.Mock).mockReturnValue(mockHttpClient);
        (BaseRepository.getRepositoryConfig as jest.Mock).mockReturnValue(mockConfig);
        (BaseRepository.buildUrl as jest.Mock).mockImplementation((endpoint) => `https://api.example.com${endpoint}`);
        (BaseRepository.safeGet as jest.Mock).mockImplementation((url, defaultValue) => Promise.resolve(defaultValue));
        (BaseRepository.safeGetAuthenticated as jest.Mock).mockImplementation((url, defaultValue) => Promise.resolve(defaultValue));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('loadRegras', () => {
        it('should load regras successfully', async () => {
            const mockRegras = [{ id: 1, titulo: 'Regra 1' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockRegras);

            const result = await ContentRepository.loadRegras();

            expect(result).toEqual(mockRegras);
        });

        it('should return empty array on error', async () => {
            const result = await ContentRepository.loadRegras();
            expect(result).toEqual([]);
        });
    });

    describe('loadCargos', () => {
        it('should load cargos successfully', async () => {
            const mockCargos = [{ id: 1, nome: 'Admin' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockCargos);

            const result = await ContentRepository.loadCargos();

            expect(result).toEqual(mockCargos);
        });
    });

    describe('loadEquipe', () => {
        it('should load equipe successfully', async () => {
            const mockEquipe = [{ id: 1, nome: 'John Doe' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockEquipe);

            const result = await ContentRepository.loadEquipe();

            expect(result).toEqual(mockEquipe);
        });
    });

    describe('loadTotalNoticias', () => {
        it('should load total noticias', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue({ totalNoticias: 42 });

            const result = await ContentRepository.loadTotalNoticias();

            expect(result.totalNoticias).toBe(42);
        });

        it('should return default value on error', async () => {
            const result = await ContentRepository.loadTotalNoticias();
            expect(result.totalNoticias).toBe(0);
        });
    });

    describe('loadNoticias', () => {
        it('should load noticias by page', async () => {
            const mockNoticias = [{ id: 1, titulo: 'Noticia 1' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockNoticias);

            const result = await ContentRepository.loadNoticias(1);

            expect(result).toEqual(mockNoticias);
            expect(BaseRepository.buildUrl).toHaveBeenCalledWith(expect.stringContaining('1'));
        });
    });

    describe('loadNoticia', () => {
        it('should load single noticia by ID', async () => {
            const mockNoticia = { id: 1, titulo: 'Noticia 1', conteudo: 'Content' };
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockNoticia);

            const result = await ContentRepository.loadNoticia(1);

            expect(result).toEqual(mockNoticia);
        });

        it('should return null when noticia not found', async () => {
            const result = await ContentRepository.loadNoticia(999);
            expect(result).toBeNull();
        });
    });

    describe('putComentario', () => {
        it('should put comentario successfully', async () => {
            const mockResponse = { success: true };
            mockHttpClient.put.mockResolvedValue(mockResponse);

            const result = await ContentRepository.putComentario(1, 'Great news!', 'John');

            expect(result).toEqual(mockResponse);
            expect(mockHttpClient.put).toHaveBeenCalledWith(
                expect.any(String),
                { comentario: 'Great news!', comentador: 'John' },
                expect.objectContaining({ headers: { Authorization: 'Bearer token' } })
            );
        });

        it('should return null on error', async () => {
            mockHttpClient.put.mockRejectedValue(new Error('Failed to post comment'));

            const result = await ContentRepository.putComentario(1, 'Comment', 'User');

            expect(result).toBeNull();
        });

        it('should log error on failure', async () => {
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            mockHttpClient.put.mockRejectedValue(new Error('Network error'));

            await ContentRepository.putComentario(1, 'Comment', 'User');

            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });
    });

    describe('loadTermos', () => {
        it('should load termos successfully', async () => {
            const mockTermos = { id: 1, conteudo: 'Terms and conditions' };
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockTermos);

            const result = await ContentRepository.loadTermos();

            expect(result).toEqual(mockTermos);
        });

        it('should return null on error', async () => {
            const result = await ContentRepository.loadTermos();
            expect(result).toBeNull();
        });
    });

    describe('loadHooks', () => {
        it('should load hooks successfully', async () => {
            const mockHooks = [{ id: 1, tipo: 'webhook' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockHooks);

            const result = await ContentRepository.loadHooks();

            expect(result).toEqual(mockHooks);
        });
    });

    describe('loadTransacoesHooks', () => {
        it('should load transacoes hooks successfully', async () => {
            const mockTransacoes = [{ id: 1, status: 'completed' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockTransacoes);

            const result = await ContentRepository.loadTransacoesHooks();

            expect(result).toEqual(mockTransacoes);
        });
    });

    describe('loadTransacoesEntregas', () => {
        it('should load transacoes entregas with authentication', async () => {
            const mockEntregas = [{ id: 1, entregue: true }];
            (BaseRepository.safeGetAuthenticated as jest.Mock).mockResolvedValue(mockEntregas);

            const result = await ContentRepository.loadTransacoesEntregas();

            expect(result).toEqual(mockEntregas);
            expect(BaseRepository.safeGetAuthenticated).toHaveBeenCalled();
        });

        it('should return empty array on error', async () => {
            const result = await ContentRepository.loadTransacoesEntregas();
            expect(result).toEqual([]);
        });
    });
});
