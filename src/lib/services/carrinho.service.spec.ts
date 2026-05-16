/**
 * Carrinho Service Tests
 */

import { createMockStorage } from '../../test-setup';
import { ItemCarrinho } from '../models/carrinho.model';
import { Produtos } from '../models/produto.model';
import {
    addProductToCart,
    calculateCartTotal,
    clearCart,
    clearCoupon,
    createEmptyCart,
    filterConfiguredGateways,
    findProductIndex,
    getCart,
    getMaxQuantity,
    getTotalItemCount,
    hasCouponApplied,
    removeProductFromCart,
    saveCart,
    updateItemQuantity,
    validateProductRules
} from './carrinho.service';

describe('CarrinhoService', () => {
    let storage: ReturnType<typeof createMockStorage>;

    beforeEach(() => {
        storage = createMockStorage();
    });

    const mockProduct: Produtos = {
        produtoID: 1,
        produto: 'Test Product',
        valor: 10,
        valorStr: 'R$ 10,00',
        estoque: 10,
        categoria: 1,
        subServidor: 1,
        grupo: 'test',
        posicao: 1,
        imagem: '',
        descricao: '',
    };

    describe('createEmptyCart', () => {
        it('should create empty cart with valid structure', () => {
            const cart = createEmptyCart();
            expect(cart.itens).toEqual([]);
            expect(cart.dadosPagamento).toBeDefined();
        });
    });

    describe('getCart', () => {
        it('should return cart from storage', () => {
            const cart = createEmptyCart();
            saveCart(cart, storage);
            const retrieved = getCart(storage);
            expect(retrieved).toEqual(cart);
        });

        it('should return empty cart when no cart exists', () => {
            const cart = getCart(storage);
            expect(cart.itens).toEqual([]);
        });
    });

    describe('saveCart', () => {
        it('should save cart to storage', () => {
            const cart = createEmptyCart();
            saveCart(cart, storage);
            expect(storage.getItem('cart')).toBeTruthy();
        });

        it('should be retrievable via getCart', () => {
            const cart = createEmptyCart();
            saveCart(cart, storage);
            expect(getCart(storage)).toEqual(cart);
        });
    });

    describe('clearCart', () => {
        it('should clear cart and return empty cart', () => {
            const cart = createEmptyCart();
            cart.itens.push({ id_produto: 1, quantidade: 1, info: mockProduct });
            saveCart(cart, storage);

            const cleared = clearCart(storage);
            expect(cleared.itens).toEqual([]);
            expect(getCart(storage).itens).toEqual([]);
        });
    });

    describe('findProductIndex', () => {
        it('should return index when product exists', () => {
            const cart = createEmptyCart();
            cart.itens.push({ id_produto: 1, quantidade: 1, info: mockProduct });
            expect(findProductIndex(cart, 1)).toBe(0);
        });

        it('should return -1 when product does not exist', () => {
            const cart = createEmptyCart();
            expect(findProductIndex(cart, 999)).toBe(-1);
        });
    });

    describe('addProductToCart', () => {
        it('should add new product to cart', () => {
            const cart = createEmptyCart();
            const updated = addProductToCart(cart, mockProduct);
            expect(updated.itens).toHaveLength(1);
            expect(updated.itens[0].quantidade).toBe(1);
        });

        it('should increment quantity if product exists', () => {
            const cart = createEmptyCart();
            cart.itens.push({ id_produto: 1, quantidade: 1, info: mockProduct });
            const updated = addProductToCart(cart, mockProduct);
            expect(updated.itens[0].quantidade).toBe(2);
        });
    });

    describe('removeProductFromCart', () => {
        it('should remove product from cart', () => {
            const cart = createEmptyCart();
            cart.itens.push({ id_produto: 1, quantidade: 1, info: mockProduct });
            const updated = removeProductFromCart(cart, 1);
            expect(updated.itens).toHaveLength(0);
        });

        it('should not throw when product does not exist', () => {
            const cart = createEmptyCart();
            expect(() => removeProductFromCart(cart, 999)).not.toThrow();
        });
    });

    describe('updateItemQuantity', () => {
        it('should update item quantity', () => {
            const cart = createEmptyCart();
            cart.itens.push({ id_produto: 1, quantidade: 1, info: mockProduct });
            const updated = updateItemQuantity(cart, 1, 5);
            expect(updated.itens[0].quantidade).toBe(5);
        });

        it('should not throw when product does not exist', () => {
            const cart = createEmptyCart();
            expect(() => updateItemQuantity(cart, 999, 5)).not.toThrow();
        });
    });

    describe('getMaxQuantity', () => {
        it('should return stock when no max quantity limit', () => {
            const item: ItemCarrinho = {
                id_produto: 1,
                quantidade: 1,
                info: { ...mockProduct, estoque: 10 },
            };
            expect(getMaxQuantity(item)).toBe(10);
        });

        it('should return unlimited for stock -1', () => {
            const item: ItemCarrinho = {
                id_produto: 1,
                quantidade: 1,
                info: { ...mockProduct, estoque: -1 },
            };
            expect(getMaxQuantity(item)).toBeGreaterThan(1000);
        });
    });

    describe('validateProductRules', () => {
        it('should return valid for product in stock', () => {
            const item: ItemCarrinho = {
                id_produto: 1,
                quantidade: 1,
                info: { ...mockProduct, estoque: 10 },
            };
            const result = validateProductRules(item);
            expect(result.valid).toBe(true);
        });

        it('should return invalid for out of stock', () => {
            const item: ItemCarrinho = {
                id_produto: 1,
                quantidade: 1,
                info: { ...mockProduct, estoque: 0 },
            };
            const result = validateProductRules(item);
            expect(result.valid).toBe(false);
            expect(result.error).toBeDefined();
        });

        it('should return invalid when quantity exceeds stock', () => {
            const item: ItemCarrinho = {
                id_produto: 1,
                quantidade: 20,
                info: { ...mockProduct, estoque: 10 },
            };
            const result = validateProductRules(item);
            expect(result.valid).toBe(false);
        });
    });

    describe('calculateCartTotal', () => {
        it('should calculate total correctly', () => {
            const cart = createEmptyCart();
            cart.itens.push({ id_produto: 1, quantidade: 2, info: { ...mockProduct, valor: 10 } });
            cart.itens.push({ id_produto: 2, quantidade: 1, info: { ...mockProduct, valor: 5 } });
            expect(calculateCartTotal(cart)).toBe(25);
        });

        it('should return 0 for empty cart', () => {
            const cart = createEmptyCart();
            expect(calculateCartTotal(cart)).toBe(0);
        });
    });

    describe('hasCouponApplied', () => {
        it('should return true when coupon is applied', () => {
            const cart = createEmptyCart();
            cart.dadosPagamento = { cupomUsado: 'TEST10', valorDesconto: 10 } as any;
            expect(hasCouponApplied(cart)).toBe(true);
        });

        it('should return false when no coupon', () => {
            const cart = createEmptyCart();
            expect(hasCouponApplied(cart)).toBe(false);
        });
    });

    describe('clearCoupon', () => {
        it('should remove coupon from cart', () => {
            const cart = createEmptyCart();
            cart.dadosPagamento = { cupomUsado: 'TEST10', valorDesconto: 10 } as any;
            const cleared = clearCoupon(cart);
            expect(cleared.dadosPagamento?.cupomUsado).toBeNull();
        });
    });

    describe('getTotalItemCount', () => {
        it('should count total items considering quantities', () => {
            const cart = createEmptyCart();
            cart.itens.push({ id_produto: 1, quantidade: 2, info: mockProduct });
            cart.itens.push({ id_produto: 2, quantidade: 3, info: mockProduct });
            expect(getTotalItemCount(cart)).toBe(5);
        });

        it('should return 0 for empty cart', () => {
            const cart = createEmptyCart();
            expect(getTotalItemCount(cart)).toBe(0);
        });
    });

    describe('filterConfiguredGateways', () => {
        it('should filter gateways from configured types', () => {
            const configured = ['MercadoPago', 'PagSeguro'];
            const gateways = filterConfiguredGateways(configured);
            expect(gateways.length).toBeGreaterThan(0);
            expect(gateways.some(g => g.tipo === 'MercadoPago')).toBe(true);
        });

        it('should return empty array for no configured types', () => {
            const gateways = filterConfiguredGateways([]);
            expect(gateways).toEqual([]);
        });
    });
});
