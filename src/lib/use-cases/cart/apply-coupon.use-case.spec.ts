/**
 * Apply Coupon Use Case Tests
 */

import * as CarrinhoService from '../../services/carrinho.service';
import * as ApplyCouponUseCase from './apply-coupon.use-case';

// Mock CarrinhoService
jest.mock('../../services/carrinho.service');

describe('ApplyCouponUseCase', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('execute', () => {
        it('should return error when cart is empty', async () => {
            const mockCart = { itens: [], dadosPagamento: {} } as any;
            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);

            const result = await ApplyCouponUseCase.execute('CUPOM10');

            expect(result.success).toBe(false);
            expect(result.error).toBe('Carrinho vazio');
            expect(result.discountApplied).toBe(0);
        });

        it('should apply coupon successfully', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 1, info: {} }],
                dadosPagamento: {},
            } as any;

            const mockValidationResult = {
                dadosPagamento: {
                    servidor: 1,
                    cupom: 'CUPOM10',
                    cupomDesconto: 10,
                    valorDesconto: 10,
                    valorTotalOriginal: 100,
                    valorTotal: 90,
                    carrinhoAtualizado: true,
                },
            };

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'validateCoupon').mockResolvedValue(mockValidationResult);
            jest.spyOn(CarrinhoService, 'saveCart').mockImplementation(() => { });

            const result = await ApplyCouponUseCase.execute('CUPOM10');

            expect(result.success).toBe(true);
            expect(result.discountApplied).toBe(10);
            expect(result.message).toContain('sucesso');
        });

        it('should return error when coupon is invalid', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 1, info: {} }],
                dadosPagamento: {},
            } as any;

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'validateCoupon').mockResolvedValue({
                error: 'Cupom inválido',
            });

            const result = await ApplyCouponUseCase.execute('INVALID');

            expect(result.success).toBe(false);
            expect(result.error).toBe('Cupom inválido');
            expect(result.discountApplied).toBe(0);
        });

        it('should handle numeric discount values', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 1, info: {} }],
                dadosPagamento: {},
            } as any;

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'validateCoupon').mockResolvedValue({
                dadosPagamento: {
                    servidor: 1,
                    cupom: 'CUPOM25',
                    cupomDesconto: 25,
                    valorDesconto: 25,
                    valorTotalOriginal: 100,
                    valorTotal: 75,
                    carrinhoAtualizado: true,
                },
            });
            jest.spyOn(CarrinhoService, 'saveCart').mockImplementation(() => { });

            const result = await ApplyCouponUseCase.execute('CUPOM25');

            expect(result.discountApplied).toBe(25);
        });
    });

    describe('removeCoupon', () => {
        it('should remove coupon from cart', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 1, info: {} }],
                dadosPagamento: { cupom: 'CUPOM10' },
            } as any;

            const clearedCart = { ...mockCart, dadosPagamento: {} };

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'clearCoupon').mockReturnValue(clearedCart);
            jest.spyOn(CarrinhoService, 'calculatePaymentDetails').mockReturnValue(clearedCart);
            jest.spyOn(CarrinhoService, 'saveCart').mockImplementation(() => { });

            const result = await ApplyCouponUseCase.removeCoupon();

            expect(result.success).toBe(true);
            expect(result.message).toContain('removido');
            expect(result.discountApplied).toBe(0);
            expect(CarrinhoService.clearCoupon).toHaveBeenCalled();
            expect(CarrinhoService.saveCart).toHaveBeenCalled();
        });
    });
});
