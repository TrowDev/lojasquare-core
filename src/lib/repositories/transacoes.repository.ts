/**
 * Transacoes Repository - consulta pública do status por cart_id
 */

import { API_ENDPOINTS } from '../../config/api-endpoints';
import { extractErrorMessage } from '../adapters/http-adapter';
import { ConsultaStatusResult, TransacaoStatusCartDTO } from '../models/transacao.model';
import { buildUrl, getHttpClient, getRepositoryConfig } from './base.repository';

/**
 * Consulta o status de uma transação pelo cart_id devolvido no checkout.
 * 404 é tratado como `naoEncontrado` para permitir polling; demais erros
 * retornam `error` para o chamador decidir se tenta de novo.
 */
export async function consultarStatusPorCartId(cartId: string): Promise<ConsultaStatusResult> {
    try {
        const config = getRepositoryConfig();
        const client = getHttpClient();
        const headers = await config.getAuthHeader();
        const url = buildUrl(
            `${API_ENDPOINTS.transacoes.statusCart}${encodeURIComponent(cartId)}/cart`
        );
        const dados = await client.get<TransacaoStatusCartDTO>(url, { headers });
        return { dados };
    } catch (error) {
        if ((error as { status?: number })?.status === 404) {
            return { naoEncontrado: true };
        }
        return { error: extractErrorMessage(error) };
    }
}
