/**
 * Transacoes Service - status público da compra por cart_id
 */

import { ConsultaStatusResult } from '../models/transacao.model';
import * as TransacoesRepository from '../repositories/transacoes.repository';

/**
 * Consulta o status de uma transação pelo cart_id.
 * Valida o identificador antes de chamar a API.
 */
export async function consultarStatusTransacao(cartId: string): Promise<ConsultaStatusResult> {
    const cartIdNormalizado = cartId?.trim();
    if (!cartIdNormalizado) {
        return { error: 'cart_id_invalido' };
    }
    return TransacoesRepository.consultarStatusPorCartId(cartIdNormalizado);
}
