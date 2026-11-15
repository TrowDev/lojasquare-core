/**
 * Checkout Use Case Tests
 */

import * as CarrinhoService from '../../services/carrinho.service';
import * as ValidationService from '../../services/validation.service';
import * as CheckoutUseCase from './checkout.use-case';

// Mock services
jest.mock('../../services/carrinho.service');
jest.mock('../../services/validation.service');

describe('CheckoutUseCase', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const mockGateway = {
        tipo: 'MercadoPago',
        imagem: 'test.png',
        pedirDadosComprador: false,
    };

    const mockClientData = {
        clienteID: 0,
        nome: 'John',
        sobrenome: 'Doe',
        cpf: 12345678901,
        telefone: 11987654321,
        email: 'john@example.com',
    };

    describe('validate', () => {
        it('should return no errors for valid input', () => {
            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({ valid: true });
            jest.spyOn(ValidationService, 'validateCheckoutClient').mockReturnValue({ valid: true });

            const errors = CheckoutUseCase.validate({
                playerName: 'player1',
                gateway: mockGateway,
                termsAccepted: true,
            });

            expect(errors).toHaveLength(0);
        });

        it('should return error for invalid player name', () => {
            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({
                valid: false,
                error: 'Nome inválido',
                field: 'player',
            });

            const errors = CheckoutUseCase.validate({
                playerName: '',
                gateway: mockGateway,
                termsAccepted: true,
            });

            expect(errors.length).toBeGreaterThan(0);
            expect(errors[0].field).toBe('player');
        });

        it('should return error when terms not accepted', () => {
            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({ valid: true });

            const errors = CheckoutUseCase.validate({
                playerName: 'player1',
                gateway: mockGateway,
                termsAccepted: false,
            });

            expect(errors.length).toBeGreaterThan(0);
            expect(errors.some(e => e.field === 'terms')).toBe(true);
        });

        it('should validate client data when gateway requires it', () => {
            const gatewayWithClientData = { ...mockGateway, pedirDadosComprador: true };

            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({ valid: true });
            jest.spyOn(ValidationService, 'validateCheckoutClient').mockReturnValue({
                valid: false,
                error: 'Email inválido',
                field: 'email',
            });

            const errors = CheckoutUseCase.validate({
                playerName: 'player1',
                gateway: gatewayWithClientData,
                clientData: mockClientData,
                termsAccepted: true,
            });

            expect(errors.length).toBeGreaterThan(0);
        });
    });

    describe('execute', () => {
        it('should return validation errors when input is invalid', async () => {
            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({
                valid: false,
                error: 'Nome inválido',
                field: 'player',
            });

            const result = await CheckoutUseCase.execute({
                playerName: '',
                gateway: mockGateway,
                termsAccepted: true,
            });

            expect(result.success).toBe(false);
            expect(result.validationErrors).toBeDefined();
        });

        it('should return error when cart is empty', async () => {
            const mockCart = { itens: [], dadosPagamento: {} } as any;

            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({ valid: true });
            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);

            const result = await CheckoutUseCase.execute({
                playerName: 'player1',
                gateway: mockGateway,
                termsAccepted: true,
            });

            expect(result.success).toBe(false);
            expect(result.error).toBe('Carrinho vazio');
        });

        it('should generate payment link successfully', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 1, info: {} }],
                dadosPagamento: {},
            } as any;

            const mockPaymentData = {
                link: 'https://payment.link',
                cart_id: 'uuid-historico',
            };

            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({ valid: true });
            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'buildCheckoutDTO').mockReturnValue({} as any);
            jest.spyOn(CarrinhoService, 'generatePaymentLink').mockResolvedValue(mockPaymentData);
            jest.spyOn(CarrinhoService, 'clearCart').mockReturnValue(mockCart);

            const result = await CheckoutUseCase.execute({
                playerName: 'player1',
                gateway: mockGateway,
                termsAccepted: true,
            });

            expect(result.success).toBe(true);
            expect(result.paymentData).toEqual(mockPaymentData);
            expect(result.paymentData?.cart_id).toBe('uuid-historico');
            expect(CarrinhoService.clearCart).toHaveBeenCalled();
        });

        it('should return error when payment generation fails', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 1, info: {} }],
                dadosPagamento: {},
            } as any;

            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({ valid: true });
            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'buildCheckoutDTO').mockReturnValue({} as any);
            jest.spyOn(CarrinhoService, 'generatePaymentLink').mockResolvedValue({
                error: 'Erro ao gerar pagamento',
            });

            const result = await CheckoutUseCase.execute({
                playerName: 'player1',
                gateway: mockGateway,
                termsAccepted: true,
            });

            expect(result.success).toBe(false);
            expect(result.error).toBe('Erro ao gerar pagamento');
        });

        it('should include client data when provided', async () => {
            const mockCart = {
                itens: [{ id_produto: 1, quantidade: 1, info: {} }],
                dadosPagamento: {},
            } as any;

            const mockCheckoutDTO = {} as any;

            jest.spyOn(ValidationService, 'validatePlayer').mockReturnValue({ valid: true });
            jest.spyOn(ValidationService, 'validateCheckoutClient').mockReturnValue({ valid: true });
            jest.spyOn(CarrinhoService, 'getCart').mockReturnValue(mockCart);
            jest.spyOn(CarrinhoService, 'buildCheckoutDTO').mockReturnValue(mockCheckoutDTO);
            jest.spyOn(CarrinhoService, 'generatePaymentLink').mockResolvedValue({ link: 'test' });
            jest.spyOn(CarrinhoService, 'clearCart').mockReturnValue(mockCart);

            const gatewayWithClientData = { ...mockGateway, pedirDadosComprador: true };

            await CheckoutUseCase.execute({
                playerName: 'player1',
                gateway: gatewayWithClientData,
                clientData: mockClientData,
                termsAccepted: true,
            });

            expect(mockCheckoutDTO.cliente).toEqual(mockClientData);
        });
    });
});
