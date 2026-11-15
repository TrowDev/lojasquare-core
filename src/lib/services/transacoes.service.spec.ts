/**
 * Transacoes Service Tests
 */

import * as TransacoesRepository from '../repositories/transacoes.repository';
import * as TransacoesService from './transacoes.service';

jest.mock('../repositories/transacoes.repository');

describe('TransacoesService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('LST-05: normaliza o cart_id e delega ao repository', async () => {
        const repositoryResult = { dados: { cart_id: 'uuid-1', status: 'Pago' } };
        (TransacoesRepository.consultarStatusPorCartId as jest.Mock).mockResolvedValue(repositoryResult);

        const result = await TransacoesService.consultarStatusTransacao('  uuid-1  ');

        expect(TransacoesRepository.consultarStatusPorCartId).toHaveBeenCalledWith('uuid-1');
        expect(result).toBe(repositoryResult);
    });

    it('LST-06: cart_id vazio não faz chamada HTTP', async () => {
        const result = await TransacoesService.consultarStatusTransacao('   ');

        expect(result).toEqual({ error: 'cart_id_invalido' });
        expect(TransacoesRepository.consultarStatusPorCartId).not.toHaveBeenCalled();
    });

    it('LST-07a: repassa naoEncontrado do repository', async () => {
        (TransacoesRepository.consultarStatusPorCartId as jest.Mock).mockResolvedValue({ naoEncontrado: true });

        const result = await TransacoesService.consultarStatusTransacao('uuid-1');

        expect(result).toEqual({ naoEncontrado: true });
    });

    it('LST-07b: repassa erro do repository', async () => {
        (TransacoesRepository.consultarStatusPorCartId as jest.Mock).mockResolvedValue({ error: 'falha' });

        const result = await TransacoesService.consultarStatusTransacao('uuid-1');

        expect(result).toEqual({ error: 'falha' });
    });
});
