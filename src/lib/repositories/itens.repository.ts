/**
 * Itens Repository - API calls for products, servers, and categories
 */

import { API_ENDPOINTS } from '../../config/api-endpoints';
import { Categorias, Produtos, Servidores } from '../models/produto.model';
import { buildUrl, safeGet } from './base.repository';

/**
 * Load products by server ID
 */
export async function loadProdutosByServer(serverID: number): Promise<Produtos[]> {
    const url = buildUrl(`${API_ENDPOINTS.produtos.listar}?servidor=${serverID}`);
    return safeGet<Produtos[]>(url, []);
}

/**
 * Load product info by ID
 */
export async function loadProdutoInfo(idProduto: number): Promise<Produtos | null> {
    const url = buildUrl(`${API_ENDPOINTS.produtos.info}${idProduto}`);
    return safeGet<Produtos | null>(url, null);
}

/**
 * Load all servers
 */
export async function loadServidores(): Promise<Servidores[]> {
    const url = buildUrl(API_ENDPOINTS.servidores.listar);
    return safeGet<Servidores[]>(url, []);
}

/**
 * Load all categories
 */
export async function loadAllCategorias(): Promise<Categorias[]> {
    const url = buildUrl(API_ENDPOINTS.categorias.listar);
    return safeGet<Categorias[]>(url, []);
}

/**
 * Load categories by server ID
 */
export async function loadCategoriasServidor(serverID: number): Promise<Categorias[]> {
    const url = buildUrl(`${API_ENDPOINTS.categorias.listar}/${serverID}`);
    return safeGet<Categorias[]>(url, []);
}
