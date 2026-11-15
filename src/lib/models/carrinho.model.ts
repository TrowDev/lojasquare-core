/**
 * Cart Models - Shopping cart interfaces
 */

import { Produtos } from './produto.model';

export interface Carrinho {
    /** Quantidade de produtos distintos no carrinho */
    quantidade: number;
    /** Lista de itens no carrinho */
    itens: ItemCarrinho[];
    /** Detalhes de valores de pagamento */
    dadosPagamento: DadosPagamento;
}

export interface ItemCarrinho {
    /** Informações do produto */
    info: Produtos;
    /** ID do produto */
    id_produto: number;
    /** Quantidade deste produto no carrinho */
    quantidade: number;
    /** Se cupom foi aplicado neste item */
    cupomAplicado?: boolean;
}

export interface DadosPagamento {
    servidor: string;
    cupomUsado?: string | null;
    cupomDesconto: number;
    descontoTipo?: 'PORCENTAGEM' | 'VALOR';
    valorTotalOriginal: number;
    valorTotal: number;
    valorDesconto: number;
    carrinhoAtualizado: CartDTO[];
}

export interface CartDTO {
    id_produto: number;
    quantidade: number;
    valorOriginal: number;
    valorUnitario: number;
    valorTotalProduto: number;
    descontoDoProduto: number;
    grupo: string;
    subServidor: string;
}

export interface GatewayInfo {
    tipo: string;
    imagem: string;
    pedirDadosComprador?: boolean;
}

export interface PagamentoDTO {
    urlPayment: string;
    code: string;
    img?: boolean;
    autoActive?: boolean;
    error?: string;
    message?: string;
    /** UUID do checkout (compras_historico.uuid) para consultar o status. */
    cart_id?: string;
}

export interface CheckoutDTO {
    carrinho: CheckoutCartDTO[];
    gateway: string;
    player: string;
    cupomON?: string;
    debug?: boolean;
    cliente?: CheckoutClienteDTO;
    redirectURL?: CheckoutRedirectURLDTO;
}

export interface CheckoutCartDTO {
    id_produto: number;
    quantidade: number;
}

export interface CheckoutClienteDTO {
    clienteID: number;
    nome?: string;
    sobrenome?: string;
    cpf?: string;
    telefone?: number;
    email?: string;
}

export interface CheckoutRedirectURLDTO {
    returnURL: string;
    cancelURL: string;
    pendenteURL?: string;
}

export interface PlayerUserDetails {
    nome: string;
    clienteID: number;
    logado?: boolean;
}

export interface CouponValidationResult {
    error?: string;
    dadosPagamento?: DadosPagamento;
}
