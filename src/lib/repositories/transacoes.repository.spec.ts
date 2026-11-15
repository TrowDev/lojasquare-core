/**
 * Transacoes Repository Tests
 */

import * as BaseRepository from './base.repository';
import * as TransacoesRepository from './transacoes.repository';

jest.mock('./base.repository');

describe('TransacoesRepository', () => {
    let mockHttpClient: any;
    let mockConfig: any;

    beforeEach(() => {
        mockHttpClient = {
            get: jest.fn(),
        };

        mockConfig = {
            baseUrl: 'https://api.example.com',
            getAuthHeader: jest.fn().mockResolvedValue({ Authorization: 'public-key' }),
        };

        (BaseRepository.getHttpClient as jest.Mock).mockReturnValue(mockHttpClient);
        (BaseRepository.getRepositoryConfig as jest.Mock).mockReturnValue(mockConfig);
        (BaseRepository.buildUrl as jest.Mock).mockImplementation((endpoint) => `https://api.example.com${endpoint}`);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('LST-01: consulta o status e devolve dados', async () => {
        const dados = { cart_id: 'uuid-1', status: 'Pago' };
        mockHttpClient.get.mockResolvedValue(dados);

        const result = await TransacoesRepository.consultarStatusPorCartId('uuid-1');

        expect(result).toEqual({ dados });
        expect(mockHttpClient.get).toHaveBeenCalledWith(
            'https://api.example.com/transacoes/status/uuid-1/cart',
            { headers: { Authorization: 'public-key' } }
        );
    });

    it('LST-02: codifica o cart_id na URL', async () => {
        mockHttpClient.get.mockResolvedValue({ cart_id: 'a/b c', status: 'Pago' });

        await TransacoesRepository.consultarStatusPorCartId('a/b c');

        expect(mockHttpClient.get).toHaveBeenCalledWith(
            'https://api.example.com/transacoes/status/a%2Fb%20c/cart',
            expect.any(Object)
        );
    });

    it('LST-03: 404 vira naoEncontrado sem erro', async () => {
        mockHttpClient.get.mockRejectedValue({ status: 404 });

        const result = await TransacoesRepository.consultarStatusPorCartId('uuid-1');

        expect(result).toEqual({ naoEncontrado: true });
    });

    it('LST-04: erro 500 vira mensagem de erro', async () => {
        mockHttpClient.get.mockRejectedValue({ status: 500, error: { info: 'falha_interna' } });

        const result = await TransacoesRepository.consultarStatusPorCartId('uuid-1');

        expect(result).toEqual({ error: 'falha_interna' });
        expect(result.naoEncontrado).toBeUndefined();
    });

    it('LST-04b: erro de rede sem status vira mensagem de erro', async () => {
        mockHttpClient.get.mockRejectedValue(new Error('network down'));

        const result = await TransacoesRepository.consultarStatusPorCartId('uuid-1');

        expect(result).toEqual({ error: 'network down' });
        expect(result.naoEncontrado).toBeUndefined();
    });
});
