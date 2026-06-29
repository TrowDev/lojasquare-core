/**
 * Carrinho Service - Business logic for shopping cart
 * Uses CarrinhoRepository for API calls
 */

import { getStorageAdapter, StorageAdapter } from '../adapters/storage-adapter';
import { Carrinho, CheckoutDTO, CouponValidationResult, GatewayInfo, ItemCarrinho, PagamentoDTO } from '../models/carrinho.model';
import { Produtos } from '../models/produto.model';
import * as CarrinhoRepository from '../repositories/carrinho.repository';
import { formatCurrency } from '../utils/string.util';

const CART_STORAGE_KEY = 'cart';

// Supported gateways configuration
export const GATEWAYS_SUPORTADOS: GatewayInfo[] = [
    { tipo: 'PagSquare', imagem: 'https://i.imgur.com/wZQ5rIL.png' },
    { tipo: 'PicPay', imagem: 'https://i.imgur.com/pCtJBV0.png', pedirDadosComprador: true },
    { tipo: 'PayPal', imagem: 'https://i.imgur.com/N7ZhxGp.png' },
    { tipo: 'MercadoPago', imagem: 'https://imgur.com/lItC9Wd.png' },
    { tipo: 'MercadoPagoPix', imagem: 'https://imgur.com/4j3zKfs.png', pedirDadosComprador: true },
    { tipo: 'PagSeguro', imagem: 'https://i.imgur.com/1n0ROkM.png' },
    { tipo: 'Juno', imagem: 'https://i.imgur.com/4j3zKfs.png', pedirDadosComprador: true },
    { tipo: 'Stripe', imagem: 'https://i.imgur.com/Ro6M3oZ.png' },
];

/**
 * Create an empty cart object
 */
export function createEmptyCart(): Carrinho {
    return {
        quantidade: 0,
        itens: [],
        dadosPagamento: {
            carrinhoAtualizado: [],
            servidor: '',
            valorTotal: 0,
            valorTotalOriginal: 0,
            cupomUsado: null,
            valorDesconto: 0,
            cupomDesconto: 0
        }
    };
}

/**
 * Get cart from storage
 */
export function getCart(storage?: StorageAdapter): Carrinho {
    const adapter = storage ?? getStorageAdapter();
    const cartJson = adapter.getItem(CART_STORAGE_KEY);

    if (cartJson) {
        try {
            return JSON.parse(cartJson);
        } catch {
            return createEmptyCart();
        }
    }

    return createEmptyCart();
}

/**
 * Save cart to storage
 */
export function saveCart(cart: Carrinho, storage?: StorageAdapter): void {
    const adapter = storage ?? getStorageAdapter();
    adapter.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

/**
 * Clear cart from storage
 */
export function clearCart(storage?: StorageAdapter): Carrinho {
    const adapter = storage ?? getStorageAdapter();
    adapter.removeItem(CART_STORAGE_KEY);
    return createEmptyCart();
}

/**
 * Find product index in cart
 * @returns Index or -1 if not found
 */
export function findProductIndex(cart: Carrinho, productId: number): number {
    return cart.itens.findIndex(item => item.id_produto === productId);
}

/**
 * Add product to cart
 */
export function addProductToCart(cart: Carrinho, produto: Produtos): Carrinho {
    const existingIndex = findProductIndex(cart, produto.produtoID);

    if (existingIndex !== -1) {
        cart.itens[existingIndex].quantidade += 1;
    } else {
        cart.itens.push({
            id_produto: produto.produtoID,
            quantidade: 1,
            info: produto
        });
        cart.quantidade += 1;
    }

    return cart;
}

/**
 * Remove product from cart
 */
export function removeProductFromCart(cart: Carrinho, productId: number): Carrinho {
    const index = findProductIndex(cart, productId);

    if (index !== -1) {
        cart.itens.splice(index, 1);
        cart.quantidade = cart.itens.length;
    }

    return cart;
}

/**
 * Update item quantity in cart
 */
export function updateItemQuantity(cart: Carrinho, productId: number, quantity: number): Carrinho {
    const index = findProductIndex(cart, productId);

    if (index !== -1) {
        if (quantity <= 0) {
            return removeProductFromCart(cart, productId);
        }
        cart.itens[index].quantidade = quantity;
    }

    return cart;
}

/**
 * Get maximum allowed quantity for item (considering stock and max quantity rules)
 */
export function getMaxQuantity(item: ItemCarrinho): number {
    const estoque = item.info?.estoque ?? -1;
    const quantidadeMaxima = item.info?.quantidadeMaxima ?? 9999;

    if (estoque >= 0) {
        return Math.min(estoque, quantidadeMaxima);
    }

    return quantidadeMaxima > 0 ? quantidadeMaxima : 9999;
}

/**
 * Validate product rules (stock and max quantity)
 * @returns Object with valid flag and error message if invalid
 */
export function validateProductRules(item: ItemCarrinho): { valid: boolean; error?: string } {
    const produto = item.info;

    if (produto.estoque >= 0 && produto.estoque < item.quantidade) {
        return { valid: false, error: 'ESTOQUE_INDISPONIVEL' };
    }

    if (produto.quantidadeMaxima > 0 && produto.quantidadeMaxima < item.quantidade) {
        return { valid: false, error: 'QUANTIDADE_MAXIMA_EXCEDIDA' };
    }

    return { valid: true };
}

/**
 * Calculate cart total (without API - local calculation)
 */
export function calculateCartTotal(cart: Carrinho): number {
    return cart.itens.reduce((total, item) => {
        return total + (item.info.valor * item.quantidade);
    }, 0);
}

/**
 * Check if cart has coupon applied
 */
export function hasCouponApplied(cart: Carrinho): boolean {
    return !!cart.dadosPagamento?.cupomUsado;
}

/**
 * Clear coupon from cart
 */
export function clearCoupon(cart: Carrinho): Carrinho {
    return {
        ...cart,
        dadosPagamento: {
            ...cart.dadosPagamento,
            cupomUsado: null,
            cupomDesconto: 0,
            valorDesconto: 0,
        }
    };
}

/**
 * Calculate and update payment details in cart
 */
export function calculatePaymentDetails(cart: Carrinho): Carrinho {
    let valorTotal = 0;
    let valorTotalOriginal = 0;
    let valorDesconto = 0;

    if (!cart.dadosPagamento?.cupomUsado) {
        // No coupon - simple calculation
        cart.itens.forEach(el => {
            valorTotal += el.info.valor * el.quantidade;
            el.cupomAplicado = false;
        });
        valorTotalOriginal = valorTotal;
    } else {
        // Has coupon - use updated cart data
        cart.dadosPagamento.carrinhoAtualizado?.forEach(el => {
            valorTotal += el.valorTotalProduto;
            valorTotalOriginal += el.valorOriginal * el.quantidade;

            const prodCarrinho = cart.itens.find(c => c.id_produto === el.id_produto);
            if (prodCarrinho && el.descontoDoProduto > 0 &&
                cart.dadosPagamento.descontoTipo === 'PORCENTAGEM') {
                prodCarrinho.cupomAplicado = true;
            }
        });
    }

    valorDesconto = Math.abs(valorTotalOriginal - valorTotal);

    return {
        ...cart,
        dadosPagamento: {
            ...cart.dadosPagamento,
            valorDesconto: valorDesconto,
            valorTotal: valorTotal,
            valorTotalOriginal: valorTotalOriginal
        }
    };
}

/**
 * Format payment details for display
 */
export function formatPaymentDetails(cart: Carrinho): {
    valorTotal: string;
    valorTotalOriginal: string;
    valorDesconto: string;
} {
    const dados = cart.dadosPagamento;
    return {
        valorTotal: formatCurrency(typeof dados.valorTotal === 'number' ? dados.valorTotal : 0),
        valorTotalOriginal: formatCurrency(typeof dados.valorTotalOriginal === 'number' ? dados.valorTotalOriginal : 0),
        valorDesconto: formatCurrency(typeof dados.valorDesconto === 'number' ? dados.valorDesconto : 0)
    };
}

/**
 * Get total item count (considering quantities)
 */
export function getTotalItemCount(cart: Carrinho): number {
    return cart.itens.reduce((count, item) => count + item.quantidade, 0);
}

/**
 * Build checkout data
 */
export function buildCheckoutDTO(
    cart: Carrinho,
    gateway: GatewayInfo,
    playerName: string,
    clienteId?: number
): CheckoutDTO {
    const data: CheckoutDTO = {
        carrinho: cart.itens.map(item => ({
            id_produto: item.id_produto,
            quantidade: item.quantidade
        })),
        gateway: gateway.tipo,
        player: playerName,
        cliente: { clienteID: clienteId ?? 0 }
    };

    if (cart.dadosPagamento?.cupomUsado) {
        data.cupomON = cart.dadosPagamento.cupomUsado;
    }

    return data;
}

/**
 * Filter configured gateways from supported list
 */
export function filterConfiguredGateways(configuredTypes: string[]): GatewayInfo[] {
    return GATEWAYS_SUPORTADOS.filter(gt =>
        configuredTypes.includes(gt.tipo)
    );
}

// ============================================
// API Methods (using Repository)
// ============================================

/**
 * Validate coupon via API
 */
export async function validateCoupon(cart: Carrinho, cupom: string): Promise<CouponValidationResult> {
    const cartItems = cart.itens.map(item => ({
        id_produto: item.id_produto,
        quantidade: item.quantidade
    }));

    return CarrinhoRepository.validarCupom(cupom, cartItems);
}

/**
 * Generate payment link via API
 */
export async function generatePaymentLink(checkoutData: CheckoutDTO): Promise<PagamentoDTO> {
    return CarrinhoRepository.gerarLinkPagamento(checkoutData);
}

/**
 * Get configured gateways via API
 */
export async function getConfiguredGateways(): Promise<GatewayInfo[]> {
    const types = await CarrinhoRepository.findGatewaysConfigurados();
    return filterConfiguredGateways(types);
}
