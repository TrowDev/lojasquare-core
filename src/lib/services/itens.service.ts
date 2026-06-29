/**
 * Itens Service - Business logic for products catalog
 * Uses ItensRepository for API calls
 */

import { Categorias, Produtos, Servidores } from '../models/produto.model';
import * as ItensRepository from '../repositories/itens.repository';
import { formatCurrency } from '../utils/string.util';

// ============================================
// Pure Business Logic Functions
// ============================================

/**
 * Format product prices for display
 */
export function formatProductPrices(produtos: Produtos[]): Produtos[] {
    return produtos.map(produto => ({
        ...produto,
        valorStr: formatCurrency(produto.valor),
        outros: produto.outros ? {
            ...produto.outros,
            precoAntigoStr: formatCurrency(produto?.outros?.precoAntigo as any)
        } : produto.outros
    }));
}

/**
 * Filter products by server
 */
export function filterByServer(produtos: Produtos[], serverId: number): Produtos[] {
    return produtos.filter(p => p.subServidor === serverId);
}

/**
 * Filter products by category
 */
export function filterByCategory(produtos: Produtos[], categoryId: number): Produtos[] {
    return produtos.filter(p => p.categoria === categoryId);
}

/**
 * Filter products by price range
 */
export function filterByPriceRange(
    produtos: Produtos[],
    minPrice: number,
    maxPrice: number
): Produtos[] {
    return produtos.filter(p => p.valor >= minPrice && p.valor <= maxPrice);
}

/**
 * Combined filter for server, category and price
 */
export function filterProducts(
    produtos: Produtos[],
    filters: {
        serverId?: number;
        categoryId?: number;
        minPrice?: number;
        maxPrice?: number;
    }
): Produtos[] {
    return produtos.filter(produto => {
        console.log('ServerID: ', filters.serverId, 'Produto SubServidor: ', produto.subServidor);
        if (filters.serverId && produto.subServidor !== filters.serverId) {
            return false;
        }
        console.log('CategoriaID: ', filters.categoryId, 'Produto Categoria: ', produto.categoria);
        if (filters.categoryId && produto.categoria !== filters.categoryId) {
            return false;
        }
        console.log('MinPrice: ', filters.minPrice, 'Produto Valor: ', produto.valor);
        if (filters.minPrice && produto.valor < filters.minPrice) {
            return false;
        }
        console.log('MaxPrice: ', filters.maxPrice, 'Produto Valor: ', produto.valor);
        if (filters.maxPrice && produto.valor > filters.maxPrice) {
            return false;
        }
        return true;
    });
}

/**
 * Sort products by position
 */
export function sortByPosition(produtos: Produtos[]): Produtos[] {
    return [...produtos].sort((a, b) => a.posicao - b.posicao);
}

/**
 * Sort products by price (ascending)
 */
export function sortByPriceAsc(produtos: Produtos[]): Produtos[] {
    return [...produtos].sort((a, b) => a.valor - b.valor);
}

/**
 * Sort products by price (descending)
 */
export function sortByPriceDesc(produtos: Produtos[]): Produtos[] {
    return [...produtos].sort((a, b) => b.valor - a.valor);
}

/**
 * Sort products by name
 */
export function sortByName(produtos: Produtos[]): Produtos[] {
    return [...produtos].sort((a, b) => a.produto.localeCompare(b.produto));
}

/**
 * Check if product is in stock
 */
export function isInStock(produto: Produtos): boolean {
    return produto.estoque > 0 || produto.estoque === -1; // -1 = unlimited
}

/**
 * Check if product has old price (on sale)
 */
export function isOnSale(produto: Produtos): boolean {
    return !!produto.outros?.precoAntigo && produto.outros.precoAntigo > produto.valor;
}

/**
 * Calculate discount percentage
 */
export function getDiscountPercent(produto: Produtos): number {
    if (!produto.outros?.precoAntigo || produto.outros.precoAntigo <= produto.valor) {
        return 0;
    }
    return Math.round((1 - produto.valor / produto.outros.precoAntigo) * 100);
}

/**
 * Count products per category
 */
export function countByCategory(produtos: Produtos[]): Record<number, number> {
    return produtos.reduce((acc, produto) => {
        acc[produto.categoria] = (acc[produto.categoria] || 0) + 1;
        return acc;
    }, {} as Record<number, number>);
}

/**
 * Search products by name or group
 */
export function searchProducts(produtos: Produtos[], query: string): Produtos[] {
    const normalizedQuery = query.toLowerCase().trim();
    if (!normalizedQuery) return produtos;

    return produtos.filter(p =>
        p.produto.toLowerCase().includes(normalizedQuery) ||
        p.grupo.toLowerCase().includes(normalizedQuery)
    );
}

/**
 * Get unique groups from products
 */
export function getUniqueGroups(produtos: Produtos[]): string[] {
    const groups = new Set(produtos.map(p => p.grupo));
    return Array.from(groups);
}

/**
 * Check if product has low stock (less than 5)
 */
export function hasLowStock(produto: Produtos): boolean {
    return produto.estoque >= 0 && produto.estoque <= 5;
}

/**
 * Check if product is out of stock
 */
export function isOutOfStock(produto: Produtos): boolean {
    return produto.estoque === 0;
}

/**
 * Create an empty/default server object
 */
export function createEmptyServer(serverId: number): Servidores {
    return {
        serverID: serverId,
        criadoEm: 0,
        imagem: '',
        servidor: '',
        token: '',
        userID: 0
    };
}

/**
 * Get category for auto-selection if list has 1 or fewer items
 */
export function getAutoSelectedCategory(categorias: Categorias[]): Categorias | null {
    if (!categorias || categorias.length <= 1) {
        return categorias[0] || null;
    }
    return null;
}

/**
 * Toggle category selection (deselect if same, select if different)
 */
export function toggleCategorySelection(
    currentCategory: Categorias | null,
    newCategory: Categorias
): Categorias | null {
    if (currentCategory?.categoriaID === newCategory.categoriaID) {
        return null;
    }
    return newCategory;
}

// ============================================
// API Methods (using Repository)
// ============================================

/**
 * Load products for a specific server
 */
export async function loadProductsByServer(serverId: number): Promise<Produtos[]> {
    const produtos = await ItensRepository.loadProdutosByServer(serverId);
    return formatProductPrices(produtos);
}

/**
 * Load product details by ID
 */
export async function loadProductInfo(productId: number): Promise<Produtos | null> {
    const produto = await ItensRepository.loadProdutoInfo(productId);
    if (produto) {
        return formatProductPrices([produto])[0];
    }
    return null;
}

/**
 * Load all servers
 */
export async function loadServers(): Promise<Servidores[]> {
    return ItensRepository.loadServidores();
}

/**
 * Load all categories
 */
export async function loadAllCategories(): Promise<Categorias[]> {
    return ItensRepository.loadAllCategorias();
}

/**
 * Load categories for a specific server
 */
export async function loadCategoriesByServer(serverId: number): Promise<Categorias[]> {
    return ItensRepository.loadCategoriasServidor(serverId);
}

/**
 * Load products and categories for a server (convenience method)
 */
export async function loadServerData(serverId: number): Promise<{
    produtos: Produtos[];
    categorias: Categorias[];
}> {
    const [produtos, categorias] = await Promise.all([
        loadProductsByServer(serverId),
        loadCategoriesByServer(serverId)
    ]);

    return { produtos, categorias };
}
