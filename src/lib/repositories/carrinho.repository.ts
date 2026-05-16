/**
 * Carrinho Repository - API calls for cart, checkout, gateways
 */

import { API_ENDPOINTS } from '../../config/api-endpoints';
import { extractErrorMessage } from '../adapters/http-adapter';
import { CheckoutDTO, CouponValidationResult, DadosPagamento, PagamentoDTO } from '../models/carrinho.model';
import { buildUrl, getHttpClient, getRepositoryConfig, safeGet } from './base.repository';

/**
 * Validate coupon with cart items
 */
export async function validarCupom(
    cupom: string,
    carrinhoItens: Array<{ id_produto: number; quantidade: number }>
): Promise<CouponValidationResult> {
    try {
        const config = getRepositoryConfig();
        const client = getHttpClient();
        const headers = await config.getAuthHeader();
        const url = buildUrl(`${API_ENDPOINTS.cupom.validar}${cupom}`);

        const result = await client.post<DadosPagamento>(
            url,
            { carrinho: carrinhoItens },
            { headers }
        );

        return { error: undefined, dadosPagamento: result };
    } catch (error) {
        return { error: extractErrorMessage(error) };
    }
}

/**
 * Generate payment link
 */
export async function gerarLinkPagamento(dados: CheckoutDTO): Promise<PagamentoDTO> {
    try {
        const config = getRepositoryConfig();
        const client = getHttpClient();
        const headers = await config.getAuthHeader();
        const url = buildUrl(API_ENDPOINTS.checkout.gerarPagamento);

        return await client.post<PagamentoDTO>(url, dados, { headers });
    } catch (error) {
        return {
            code: '',
            urlPayment: '',
            autoActive: false,
            img: false,
            error: extractErrorMessage(error)
        };
    }
}

/**
 * Get configured payment gateways
 */
export async function findGatewaysConfigurados(): Promise<string[]> {
    const url = buildUrl(API_ENDPOINTS.gateways.listar);
    return safeGet<string[]>(url, []);
}
