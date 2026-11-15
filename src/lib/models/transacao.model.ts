/**
 * Transação Models - status público da compra por cart_id
 */

export interface TransacaoStatusCartDTO {
    /** UUID do checkout (compras_historico.uuid). */
    cart_id: string;
    /** Label do status no banco (Pago, Pendente, Em disputa, Devolvido, Cancelado). */
    status: string;
}

export interface ConsultaStatusResult {
    /** Dados retornados quando a transação existe. */
    dados?: TransacaoStatusCartDTO;
    /** true quando a API respondeu 404 (cart_id inexistente ou de outra loja). */
    naoEncontrado?: boolean;
    /** Mensagem de erro de rede/servidor (não inclui 404). */
    error?: string;
}
