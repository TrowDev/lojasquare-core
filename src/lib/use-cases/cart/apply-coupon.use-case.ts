/**
 * Apply Coupon Use Case
 * Orchestrates the complete flow of applying a coupon to cart
 */

import { Carrinho } from '../../models/carrinho.model';
import * as CarrinhoService from '../../services/carrinho.service';

export interface ApplyCouponResult {
    success: boolean;
    cart: Carrinho;
    message?: string;
    error?: string;
    discountApplied: number;
}

/**
 * Execute apply coupon use case
 * 
 * Flow:
 * 1. Validate coupon format
 * 2. Get current cart
 * 3. Call API to validate coupon
 * 4. Update cart with discount data
 * 5. Calculate new payment details
 * 6. Save cart
 */
export async function execute(cupom: string): Promise<ApplyCouponResult> {
    // Get current cart
    const cart = CarrinhoService.getCart();

    // Check if cart has items
    if (!cart.itens || cart.itens.length === 0) {
        return {
            success: false,
            cart,
            error: 'Carrinho vazio',
            discountApplied: 0
        };
    }

    // Validate coupon via API
    const result = await CarrinhoService.validateCoupon(cart, cupom);

    if (result.error) {
        return {
            success: false,
            cart,
            error: result.error,
            discountApplied: 0
        };
    }

    // Update cart with coupon data
    const updatedCart: Carrinho = {
        ...cart,
        dadosPagamento: result.dadosPagamento!
    };

    // Save cart
    CarrinhoService.saveCart(updatedCart);

    // Calculate discount
    const discountApplied = result.dadosPagamento?.valorDesconto
        ? (typeof result.dadosPagamento.valorDesconto === 'number'
            ? result.dadosPagamento.valorDesconto
            : 0)
        : 0;

    return {
        success: true,
        cart: updatedCart,
        message: 'Cupom aplicado com sucesso!',
        discountApplied
    };
}

/**
 * Remove coupon from cart
 */
export async function removeCoupon(): Promise<ApplyCouponResult> {
    const cart = CarrinhoService.getCart();
    const clearedCart = CarrinhoService.clearCoupon(cart);
    const calculatedCart = CarrinhoService.calculatePaymentDetails(clearedCart);

    CarrinhoService.saveCart(calculatedCart);

    return {
        success: true,
        cart: calculatedCart,
        message: 'Cupom removido',
        discountApplied: 0
    };
}
