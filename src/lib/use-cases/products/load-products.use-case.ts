/**
 * Load Products Use Case
 * Orchestrates loading and filtering products
 */

import { Categorias, Produtos, Servidores } from '../../models/produto.model';
import * as ItensService from '../../services/itens.service';

export interface LoadProductsResult {
    success: boolean;
    produtos: Produtos[];
    allProducts?: Produtos[]; // Lista bruta sem filtros (para filtro de preço)
    categorias: Categorias[];
    itensPorCategoria?: Record<number, number>;
    servidores?: Servidores[];
    error?: string;
}

export interface ProductFilters {
    serverId?: number;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    searchQuery?: string;
    sortBy?: 'position' | 'price_asc' | 'price_desc' | 'name';
}

/**
 * Execute load products use case
 * 
 * Flow:
 * 1. Load products by server (or all)
 * 2. Load categories
 * 3. Apply filters if provided
 * 4. Apply sorting
 * 5. Return formatted data
 */
export async function execute(
    serverId: number,
    filters?: ProductFilters
): Promise<LoadProductsResult> {
    try {
        // Load data
        const { produtos, categorias } = await ItensService.loadServerData(serverId);

        // Apply filters
        let filtered = produtos;

        if (filters) {
            filtered = ItensService.filterProducts(filtered, {
                serverId: filters.serverId,
                categoryId: filters.categoryId,
                minPrice: filters.minPrice,
                maxPrice: filters.maxPrice
            });

            // Apply search
            if (filters.searchQuery) {
                filtered = ItensService.searchProducts(filtered, filters.searchQuery);
            }

            // Apply sorting
            if (filters.sortBy) {
                switch (filters.sortBy) {
                    case 'position':
                        filtered = ItensService.sortByPosition(filtered);
                        break;
                    case 'price_asc':
                        filtered = ItensService.sortByPriceAsc(filtered);
                        break;
                    case 'price_desc':
                        filtered = ItensService.sortByPriceDesc(filtered);
                        break;
                    case 'name':
                        filtered = ItensService.sortByName(filtered);
                        break;
                }
            }
        }

        // Format prices
        filtered = ItensService.formatProductPrices(filtered);

        // Count items by category based on filtered list
        // This ensures category sidebar counts reflect active filters (price range, search, category)
        const itensPorCategoria = ItensService.countByCategory(filtered);

        return {
            success: true,
            produtos: filtered,
            allProducts: ItensService.formatProductPrices(produtos),
            categorias,
            itensPorCategoria
        };
    } catch (error) {
        return {
            success: false,
            produtos: [],
            categorias: [],
            error: 'Erro ao carregar produtos'
        };
    }
}

/**
 * Load initial data (servers, categories)
 */
export async function loadInitialData(): Promise<{
    servidores: Servidores[];
    categorias: Categorias[];
}> {
    const [servidores, categorias] = await Promise.all([
        ItensService.loadServers(),
        ItensService.loadAllCategories()
    ]);

    return { servidores, categorias };
}
