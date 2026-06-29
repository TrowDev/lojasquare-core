/**
 * Load Products Use Case Tests
 */

import * as ItensService from '../../services/itens.service';
import * as LoadProductsUseCase from './load-products.use-case';

// Mock ItensService
jest.mock('../../services/itens.service');

describe('LoadProductsUseCase', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const mockProducts = [
        { produtoID: 1, produto: 'Product 1', valor: 10, categoria: 1 },
        { produtoID: 2, produto: 'Product 2', valor: 20, categoria: 2 },
    ] as any[];

    const mockCategories = [
        { categoriaID: 1, categoria: 'Category 1' },
        { categoriaID: 2, categoria: 'Category 2' },
    ] as any[];

    describe('execute', () => {
        it('should load products successfully', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'formatProductPrices').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1, 2: 1 });

            const result = await LoadProductsUseCase.execute(1);

            expect(result.success).toBe(true);
            expect(result.produtos).toEqual(mockProducts);
            expect(result.categorias).toEqual(mockCategories);
            expect(result.itensPorCategoria).toEqual({ 1: 1, 2: 1 });
        });

        it('should filter products by category', async () => {
            const filtered = [mockProducts[0]];

            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue(filtered);
            jest.spyOn(ItensService, 'formatProductPrices').mockReturnValue(filtered);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1, 2: 1 });

            const result = await LoadProductsUseCase.execute(1, { categoryId: 1 });

            expect(result.produtos).toHaveLength(1);
            expect(ItensService.filterProducts).toHaveBeenCalledWith(
                mockProducts,
                expect.objectContaining({ categoryId: 1 })
            );
        });

        it('should filter products by price range', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'formatProductPrices').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1, 2: 1 });

            await LoadProductsUseCase.execute(1, { minPrice: 10, maxPrice: 50 });

            expect(ItensService.filterProducts).toHaveBeenCalledWith(
                mockProducts,
                expect.objectContaining({ minPrice: 10, maxPrice: 50 })
            );
        });

        it('should search products by query', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'searchProducts').mockReturnValue([mockProducts[0]]);
            jest.spyOn(ItensService, 'formatProductPrices').mockReturnValue([mockProducts[0]]);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1 });

            const result = await LoadProductsUseCase.execute(1, { searchQuery: 'Product 1' });

            expect(ItensService.searchProducts).toHaveBeenCalledWith(mockProducts, 'Product 1');
            expect(result.produtos).toHaveLength(1);
        });

        it('should sort products by position', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'sortByPosition').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'formatProductPrices').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1, 2: 1 });

            await LoadProductsUseCase.execute(1, { sortBy: 'position' });

            expect(ItensService.sortByPosition).toHaveBeenCalled();
        });

        it('should sort products by price ascending', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'sortByPriceAsc').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'formatProductPrices').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1, 2: 1 });

            await LoadProductsUseCase.execute(1, { sortBy: 'price_asc' });

            expect(ItensService.sortByPriceAsc).toHaveBeenCalled();
        });

        it('should sort products by price descending', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'sortByPriceDesc').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'formatProductPrices').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1, 2: 1 });

            await LoadProductsUseCase.execute(1, { sortBy: 'price_desc' });

            expect(ItensService.sortByPriceDesc).toHaveBeenCalled();
        });

        it('should sort products by name', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'sortByName').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'formatProductPrices').mockReturnValue(mockProducts);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1, 2: 1 });

            await LoadProductsUseCase.execute(1, { sortBy: 'name' });

            expect(ItensService.sortByName).toHaveBeenCalled();
        });

        it('should return error when loading fails', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockRejectedValue(new Error('API Error'));

            const result = await LoadProductsUseCase.execute(1);

            expect(result.success).toBe(false);
            expect(result.error).toBeDefined();
            expect(result.produtos).toEqual([]);
            expect(result.categorias).toEqual([]);
        });

        it('should include allProducts in result', async () => {
            jest.spyOn(ItensService, 'loadServerData').mockResolvedValue({
                produtos: mockProducts,
                categorias: mockCategories,
            });
            jest.spyOn(ItensService, 'filterProducts').mockReturnValue([mockProducts[0]]);
            jest.spyOn(ItensService, 'formatProductPrices')
                .mockReturnValueOnce([mockProducts[0]])
                .mockReturnValueOnce(mockProducts);
            jest.spyOn(ItensService, 'countByCategory').mockReturnValue({ 1: 1, 2: 1 });

            const result = await LoadProductsUseCase.execute(1, { categoryId: 1 });

            expect(result.allProducts).toHaveLength(2); // All products, not filtered
            expect(result.produtos).toHaveLength(1); // Filtered products
        });
    });

    describe('loadInitialData', () => {
        it('should load servers and categories', async () => {
            const mockServers = [{ serverID: 1, servidor: 'Server 1' }] as any[];

            jest.spyOn(ItensService, 'loadServers').mockResolvedValue(mockServers);
            jest.spyOn(ItensService, 'loadAllCategories').mockResolvedValue(mockCategories);

            const result = await LoadProductsUseCase.loadInitialData();

            expect(result.servidores).toEqual(mockServers);
            expect(result.categorias).toEqual(mockCategories);
        });
    });
});
