/**
 * Itens Service Tests
 */

import { Categorias, Produtos } from '../models/produto.model';
import {
    countByCategory,
    filterByCategory,
    filterByPriceRange,
    filterByServer,
    formatProductPrices,
    getAutoSelectedCategory,
    getDiscountPercent,
    hasLowStock,
    isInStock,
    isOnSale,
    isOutOfStock,
    searchProducts,
    sortByName,
    sortByPosition,
    sortByPriceAsc,
    sortByPriceDesc,
    toggleCategorySelection,
} from './itens.service';

describe('ItensService', () => {
    const mockProducts: Produtos[] = [
        {
            produtoID: 1,
            produto: 'VIP Bronze',
            valor: 10,
            valorStr: '',
            estoque: 5,
            categoria: 1,
            subServidor: 1,
            grupo: 'VIP',
            posicao: 1,
            imagem: '',
            descricao: '',
            outros: { precoAntigo: 15 },
        },
        {
            produtoID: 2,
            produto: 'VIP Silver',
            valor: 20,
            valorStr: '',
            estoque: 0,
            categoria: 1,
            subServidor: 1,
            grupo: 'VIP',
            posicao: 2,
            imagem: '',
            descricao: '',
        },
        {
            produtoID: 3,
            produto: 'Kit Starter',
            valor: 5,
            valorStr: '',
            estoque: -1,
            categoria: 2,
            subServidor: 2,
            grupo: 'Kits',
            posicao: 3,
            imagem: '',
            descricao: '',
        },
    ];

    describe('formatProductPrices', () => {
        it('should format product prices', () => {
            const formatted = formatProductPrices(mockProducts);
            expect(formatted[0].valorStr).toBeTruthy();
            expect(formatted[0].valorStr).toContain('R$');
        });

        it('should format old prices when present', () => {
            const formatted = formatProductPrices(mockProducts);
            expect(formatted[0].outros?.precoAntigoStr).toBeTruthy();
        });
    });

    describe('filterByServer', () => {
        it('should filter products by server', () => {
            const filtered = filterByServer(mockProducts, 1);
            expect(filtered).toHaveLength(2);
            expect(filtered.every(p => p.subServidor === 1)).toBe(true);
        });
    });

    describe('filterByCategory', () => {
        it('should filter products by category', () => {
            const filtered = filterByCategory(mockProducts, 1);
            expect(filtered).toHaveLength(2);
            expect(filtered.every(p => p.categoria === 1)).toBe(true);
        });
    });

    describe('filterByPriceRange', () => {
        it('should filter products within price range', () => {
            const filtered = filterByPriceRange(mockProducts, 5, 15);
            expect(filtered).toHaveLength(2);
            expect(filtered.every(p => p.valor >= 5 && p.valor <= 15)).toBe(true);
        });
    });

    describe('sortByPosition', () => {
        it('should sort products by position', () => {
            const sorted = sortByPosition([...mockProducts].reverse());
            expect(sorted[0].posicao).toBe(1);
            expect(sorted[2].posicao).toBe(3);
        });
    });

    describe('sortByPriceAsc', () => {
        it('should sort products by price ascending', () => {
            const sorted = sortByPriceAsc(mockProducts);
            expect(sorted[0].valor).toBe(5);
            expect(sorted[2].valor).toBe(20);
        });
    });

    describe('sortByPriceDesc', () => {
        it('should sort products by price descending', () => {
            const sorted = sortByPriceDesc(mockProducts);
            expect(sorted[0].valor).toBe(20);
            expect(sorted[2].valor).toBe(5);
        });
    });

    describe('sortByName', () => {
        it('should sort products alphabetically', () => {
            const sorted = sortByName(mockProducts);
            expect(sorted[0].produto).toBe('Kit Starter');
        });
    });

    describe('isInStock', () => {
        it('should return true for products in stock', () => {
            expect(isInStock(mockProducts[0])).toBe(true);
        });

        it('should return true for unlimited stock (-1)', () => {
            expect(isInStock(mockProducts[2])).toBe(true);
        });

        it('should return false for out of stock', () => {
            expect(isInStock(mockProducts[1])).toBe(false);
        });
    });

    describe('isOnSale', () => {
        it('should return true when product has old price', () => {
            expect(isOnSale(mockProducts[0])).toBe(true);
        });

        it('should return false when no old price', () => {
            expect(isOnSale(mockProducts[1])).toBe(false);
        });
    });

    describe('getDiscountPercent', () => {
        it('should calculate discount percentage', () => {
            const percent = getDiscountPercent(mockProducts[0]);
            expect(percent).toBeGreaterThan(0);
            expect(percent).toBeLessThanOrEqual(100);
        });

        it('should return 0 when no discount', () => {
            expect(getDiscountPercent(mockProducts[1])).toBe(0);
        });
    });

    describe('countByCategory', () => {
        it('should count products per category', () => {
            const counts = countByCategory(mockProducts);
            expect(counts[1]).toBe(2);
            expect(counts[2]).toBe(1);
        });
    });

    describe('searchProducts', () => {
        it('should search products by name', () => {
            const results = searchProducts(mockProducts, 'VIP');
            expect(results).toHaveLength(2);
        });

        it('should search products by group', () => {
            const results = searchProducts(mockProducts, 'Kits');
            expect(results).toHaveLength(1);
        });

        it('should return all products for empty query', () => {
            const results = searchProducts(mockProducts, '');
            expect(results).toHaveLength(3);
        });
    });

    describe('hasLowStock', () => {
        it('should return true for stock <= 5', () => {
            expect(hasLowStock(mockProducts[0])).toBe(true);
        });

        it('should return false for unlimited stock', () => {
            expect(hasLowStock(mockProducts[2])).toBe(false);
        });
    });

    describe('isOutOfStock', () => {
        it('should return true for stock === 0', () => {
            expect(isOutOfStock(mockProducts[1])).toBe(true);
        });

        it('should return false for stock > 0', () => {
            expect(isOutOfStock(mockProducts[0])).toBe(false);
        });
    });

    describe('getAutoSelectedCategory', () => {
        it('should return category when only one exists', () => {
            const categories: Categorias[] = [{ categoriaID: 1, categoria: 'Test' } as any];
            const selected = getAutoSelectedCategory(categories);
            expect(selected).toEqual(categories[0]);
        });

        it('should return null when multiple categories', () => {
            const categories: Categorias[] = [
                { categoriaID: 1, categoria: 'Test1' } as any,
                { categoriaID: 2, categoria: 'Test2' } as any,
            ];
            const selected = getAutoSelectedCategory(categories);
            expect(selected).toBeNull();
        });
    });

    describe('toggleCategorySelection', () => {
        const category: Categorias = { categoriaID: 1, categoria: 'Test' } as any;

        it('should select category when none selected', () => {
            const result = toggleCategorySelection(null, category);
            expect(result).toEqual(category);
        });

        it('should deselect category when same category clicked', () => {
            const result = toggleCategorySelection(category, category);
            expect(result).toBeNull();
        });

        it('should switch to new category when different clicked', () => {
            const newCategory: Categorias = { categoriaID: 2, categoria: 'Test2' } as any;
            const result = toggleCategorySelection(category, newCategory);
            expect(result).toEqual(newCategory);
        });
    });
});
