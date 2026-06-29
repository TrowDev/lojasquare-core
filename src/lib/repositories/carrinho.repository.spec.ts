/**
 * Carrinho Repository Tests
 */

import * as BaseRepository from './base.repository';
import * as CarrinhoRepository from './carrinho.repository';

// Mock BaseRepository
jest.mock('./base.repository');

describe('CarrinhoRepository', () => {
    let mockHttpClient: any;
    let mockConfig: any;

    beforeEach(() => {
        mockHttpClient = {
            post: jest.fn(),
        };

        mockConfig = {
            baseUrl: 'https://api.example.com',
            getAuthHeader: jest.fn().mockResolvedValue({ Authorization: 'Bearer token' }),
        };

        (BaseRepository.getHttpClient as jest.Mock).mockReturnValue(mockHttpClient);
        (BaseRepository.getRepositoryConfig as jest.Mock).mockReturnValue(mockConfig);
        (BaseRepository.buildUrl as jest.Mock).mockImplementation((endpoint) => `https://api.example.com${endpoint}`);
        (BaseRepository.safeGet as jest.Mock).mockImplementation((url, defaultValue) => Promise.resolve(defaultValue));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('validarCupom', () => {
        it('should validate coupon successfully', async () => {
            const mockDadosPagamento = {
                servidor: 1,
                cupomDesconto: 10,
                valorDesconto: 10,
                valorTotalOriginal: 100,
                valorTotal: 90,
                carrinhoAtualizado: true,
            };

            mockHttpClient.post.mockResolvedValue(mockDadosPagamento);

            const result = await CarrinhoRepository.validarCupom('CUPOM10', [
                { id_produto: 1, quantidade: 2 },
            ]);

            expect(result.error).toBeUndefined();
            expect(result.dadosPagamento).toEqual(mockDadosPagamento);
            expect(mockHttpClient.post).toHaveBeenCalledWith(
                expect.any(String),
                { carrinho: [{ id_produto: 1, quantidade: 2 }] },
                expect.objectContaining({ headers: { Authorization: 'Bearer token' } })
            );
        });

        it('should return error when coupon is invalid', async () => {
            mockHttpClient.post.mockRejectedValue(new Error('Cupom inválido'));

            const result = await CarrinhoRepository.validarCupom('INVALID', [
                { id_produto: 1, quantidade: 1 },
            ]);

            expect(result.error).toBeDefined();
            expect(result.dadosPagamento).toBeUndefined();
        });

        it('should call API with correct cart items', async () => {
            mockHttpClient.post.mockResolvedValue({});

            const cartItems = [
                { id_produto: 1, quantidade: 2 },
                { id_produto: 2, quantidade: 1 },
            ];

            await CarrinhoRepository.validarCupom('TEST', cartItems);

            expect(mockHttpClient.post).toHaveBeenCalledWith(
                expect.any(String),
                { carrinho: cartItems },
                expect.any(Object)
            );
        });
    });

    describe('gerarLinkPagamento', () => {
        it('should generate payment link successfully', async () => {
            const mockPagamento = {
                code: 'PAY123',
                urlPayment: 'https://payment.link',
                autoActive: true,
                img: false,
            };

            mockHttpClient.post.mockResolvedValue(mockPagamento);

            const checkoutData = {
                player: 'player1',
                gateway: 'MercadoPago',
                carrinho: [],
                termos: true,
            } as any;

            const result = await CarrinhoRepository.gerarLinkPagamento(checkoutData);

            expect(result).toEqual(mockPagamento);
            expect(mockHttpClient.post).toHaveBeenCalledWith(
                expect.any(String),
                checkoutData,
                expect.objectContaining({ headers: { Authorization: 'Bearer token' } })
            );
        });

        it('should return error object on failure', async () => {
            mockHttpClient.post.mockRejectedValue(new Error('Payment failed'));

            const checkoutData = {
                player: 'player1',
                gateway: 'MercadoPago',
                carrinho: [],
                termos: true,
            } as any;

            const result = await CarrinhoRepository.gerarLinkPagamento(checkoutData);

            expect(result.code).toBe('');
            expect(result.urlPayment).toBe('');
            expect(result.autoActive).toBe(false);
            expect(result.img).toBe(false);
            expect(result.error).toBeDefined();
        });

        it('should include all checkout data in request', async () => {
            mockHttpClient.post.mockResolvedValue({});

            const checkoutData = {
                player: 'player1',
                gateway: 'PagSeguro',
                carrinho: [{ id_produto: 1, quantidade: 1 }],
                termos: true,
                cliente: {
                    clienteID: 0,
                    nome: 'John',
                    sobrenome: 'Doe',
                    cpf: 12345678901,
                    telefone: 11987654321,
                    email: 'john@example.com',
                },
            } as any;

            await CarrinhoRepository.gerarLinkPagamento(checkoutData);

            expect(mockHttpClient.post).toHaveBeenCalledWith(
                expect.any(String),
                checkoutData,
                expect.any(Object)
            );
        });
    });

    describe('findGatewaysConfigurados', () => {
        it('should load configured gateways', async () => {
            const mockGateways = ['MercadoPago', 'PagSeguro', 'PicPay'];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockGateways);

            const result = await CarrinhoRepository.findGatewaysConfigurados();

            expect(result).toEqual(mockGateways);
            expect(BaseRepository.safeGet).toHaveBeenCalled();
        });

        it('should return empty array on error', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue([]);

            const result = await CarrinhoRepository.findGatewaysConfigurados();

            expect(result).toEqual([]);
        });
    });
});
