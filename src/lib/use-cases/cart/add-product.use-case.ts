/**
 * Add Product to Cart Use Case
 * Orchestrates the complete flow of adding a product to cart
 */

import { Carrinho, ItemCarrinho } from '../../models/carrinho.model';
import { Produtos } from '../../models/produto.model';
import * as CarrinhoService from '../../services/carrinho.service';
import * as SiteService from '../../services/site.service';

export interface AddProductResult {
    success: boolean;
    cart: Carrinho;
    message?: string;
    error?: 'OUT_OF_STOCK' | 'MAX_QUANTITY_EXCEEDED' | 'PRODUCT_ALREADY_IN_CART';
    requiresCouponRevalidation: boolean;
}

/**
 * Execute add product to cart use case
 * 
 * Flow:
 * 1. Get current cart
 * 2. Check if product already exists
 * 3. Validate stock and max quantity
 * 4. Add product to cart
 * 5. Save cart
 * 6. Return result with coupon revalidation flag
 */
export async function execute(produto: Produtos): Promise<AddProductResult> {
    // Get current cart
    const cart = CarrinhoService.getCart();

    // Check existing item
    const existingIndex = CarrinhoService.findProductIndex(cart, produto.produtoID);
    const existingItem = existingIndex !== -1 ? cart.itens[existingIndex] : null;

    // Validate if can add more
    // Validate if can add more
    if (existingItem) {
        const newQuantity = existingItem.quantidade + 1;
        const tempItem: ItemCarrinho = {
            ...existingItem,
            quantidade: newQuantity
        };

        const validation = CarrinhoService.validateProductRules(tempItem);
        if (!validation.valid) {
            return {
                success: false,
                cart,
                error: validation.error === 'ESTOQUE_INDISPONIVEL'
                    ? 'OUT_OF_STOCK'
                    : 'MAX_QUANTITY_EXCEEDED',
                message: validation.error,
                requiresCouponRevalidation: false
            };
        }
    } else {
        // Validation for NEW item
        const tempItem: ItemCarrinho = {
            id_produto: produto.produtoID,
            quantidade: 1,
            info: produto
        };
        const validation = CarrinhoService.validateProductRules(tempItem);
        if (!validation.valid) {
            return {
                success: false,
                cart,
                error: validation.error === 'ESTOQUE_INDISPONIVEL'
                    ? 'OUT_OF_STOCK'
                    : 'MAX_QUANTITY_EXCEEDED',
                message: validation.error,
                requiresCouponRevalidation: false
            };
        }
    }

    // Add product
    const updatedCart = CarrinhoService.addProductToCart(cart, produto);

    // Calculate payment details
    const calculatedCart = CarrinhoService.calculatePaymentDetails(updatedCart);

    // Save cart
    CarrinhoService.saveCart(calculatedCart);

    // Check if needs coupon revalidation
    const requiresCouponRevalidation = CarrinhoService.hasCouponApplied(calculatedCart);

    return {
        success: true,
        cart: calculatedCart,
        message: 'Produto adicionado ao carrinho',
        requiresCouponRevalidation
    };
}
