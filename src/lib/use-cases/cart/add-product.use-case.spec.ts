/**
 * Add Product Use Case Tests
 */

import { Produtos } from '../../models/produto.model';
import * as CarrinhoService from '../../services/carrinho.service';
import * as AddProductUseCase from './add-product.use-case';

// Mock CarrinhoService
jest.mock('../../services/carrinho.service');

describe('AddProductUseCase', () => {
    beforeEach(() => {
        jest.clearAllMocks();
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

    describe('execute', () => {
        it('should add product successfully when in stock', async () => {
            const mockCart = { itens: [], dadosPagamento: {} } as any;

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'findProductIndex').mockReturnValue(-1);
            jest.spyOn(CarrinhoService, 'validateProductRules').mockReturnValue({ valid: true });
            jest.spyOn(CarrinhoService, 'addProductToCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'calculatePaymentDetails').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'saveCart').mockImplementation(() => { });
            jest.spyOn(CarrinhoService, 'hasCouponApplied').mockReturnValue(false);

            const result = await AddProductUseCase.execute(mockProduct);

            expect(result.success).toBe(true);
            expect(result.message).toBeDefined();
            expect(CarrinhoService.saveCart).toHaveBeenCalled();
        });

        it('should return error when product is out of stock', async () => {
            const mockCart = { itens: [], dadosPagamento: {} } as any;

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'findProductIndex').mockReturnValue(-1);
            jest.spyOn(CarrinhoService, 'validateProductRules').mockReturnValue({
                valid: false,
                error: 'ESTOQUE_INDISPONIVEL',
            });

            const result = await AddProductUseCase.execute(mockProduct);

            expect(result.success).toBe(false);
            expect(result.error).toBe('OUT_OF_STOCK');
        });

        it('should return error when max quantity exceeded', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 10, info: mockProduct }],
                dadosPagamento: {},
            } as any;

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'findProductIndex').mockReturnValue(0);
            jest.spyOn(CarrinhoService, 'validateProductRules').mockReturnValue({
                valid: false,
                error: 'MAX_QUANTITY',
            });

            const result = await AddProductUseCase.execute(mockProduct);

            expect(result.success).toBe(false);
            expect(result.error).toBe('MAX_QUANTITY_EXCEEDED');
        });

        it('should set requiresCouponRevalidation when coupon is applied', async () => {
            const mockCart = { itens: [], dadosPagamento: { cupom: 'TEST10' } } as any;

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'findProductIndex').mockReturnValue(-1);
            jest.spyOn(CarrinhoService, 'validateProductRules').mockReturnValue({ valid: true });
            jest.spyOn(CarrinhoService, 'addProductToCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'calculatePaymentDetails').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'saveCart').mockImplementation(() => { });
            jest.spyOn(CarrinhoService, 'hasCouponApplied').mockReturnValue(true);

            const result = await AddProductUseCase.execute(mockProduct);

            expect(result.requiresCouponRevalidation).toBe(true);
        });

        it('should increment quantity for existing product', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 1, info: mockProduct }],
                dadosPagamento: {},
            } as any;

            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'findProductIndex').mockReturnValue(0);
            jest.spyOn(CarrinhoService, 'validateProductRules').mockReturnValue({ valid: true });
            jest.spyOn(CarrinhoService, 'addProductToCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'calculatePaymentDetails').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'saveCart').mockImplementation(() => { });
            jest.spyOn(CarrinhoService, 'hasCouponApplied').mockReturnValue(false);

            const result = await AddProductUseCase.execute(mockProduct);

            expect(result.success).toBe(true);
        });
    });
});
