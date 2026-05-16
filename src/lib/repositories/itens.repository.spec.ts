/**
 * Itens Repository Tests
 */

import * as BaseRepository from './base.repository';
import * as ItensRepository from './itens.repository';

// Mock BaseRepository
jest.mock('./base.repository');

describe('ItensRepository', () => {
    beforeEach(() => {
        (BaseRepository.buildUrl as jest.Mock).mockImplementation((endpoint) => `https://api.example.com${endpoint}`);
        (BaseRepository.safeGet as jest.Mock).mockImplementation((url, defaultValue) => Promise.resolve(defaultValue));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('loadProdutosByServer', () => {
        it('should load products by server ID', async () => {
            const mockProducts = [{ produtoID: 1, produto: 'Test' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockProducts);

            const result = await ItensRepository.loadProdutosByServer(1);

            expect(result).toEqual(mockProducts);
            expect(BaseRepository.buildUrl).toHaveBeenCalledWith(expect.stringContaining('servidor=1'));
        });

        it('should return empty array on error', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue([]);

            const result = await ItensRepository.loadProdutosByServer(999);

            expect(result).toEqual([]);
        });
    });

    describe('loadProdutoInfo', () => {
        it('should load product info by ID', async () => {
            const mockProduct = { produtoID: 1, produto: 'Test Product' };
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockProduct);

            const result = await ItensRepository.loadProdutoInfo(1);

            expect(result).toEqual(mockProduct);
        });

        it('should return null when product not found', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(null);

            const result = await ItensRepository.loadProdutoInfo(999);

            expect(result).toBeNull();
        });
    });

    describe('loadServidores', () => {
        it('should load all servers', async () => {
            const mockServers = [{ serverID: 1, servidor: 'Server 1' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockServers);

            const result = await ItensRepository.loadServidores();

            expect(result).toEqual(mockServers);
        });

        it('should return empty array on error', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue([]);

            const result = await ItensRepository.loadServidores();

            expect(result).toEqual([]);
        });
    });

    describe('loadAllCategorias', () => {
        it('should load all categories', async () => {
            const mockCategories = [{ categoriaID: 1, categoria: 'Category 1' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockCategories);

            const result = await ItensRepository.loadAllCategorias();

            expect(result).toEqual(mockCategories);
        });

        it('should return empty array on error', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue([]);

            const result = await ItensRepository.loadAllCategorias();

            expect(result).toEqual([]);
        });
    });

    describe('loadCategoriasServidor', () => {
        it('should load categories by server ID', async () => {
            const mockCategories = [{ categoriaID: 1, categoria: 'Category 1' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockCategories);

            const result = await ItensRepository.loadCategoriasServidor(1);

            expect(result).toEqual(mockCategories);
            expect(BaseRepository.buildUrl).toHaveBeenCalledWith(expect.stringContaining('/1'));
        });

        it('should return empty array on error', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue([]);

            const result = await ItensRepository.loadCategoriasServidor(999);

            expect(result).toEqual([]);
        });
    });
});
