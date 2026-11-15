/**
 * Checkout Flow Use Case Tests - retorno do paymentData/cart_id
 */

import { parseClientDataFromArray } from '../../services/validation.service';
import * as CheckoutUseCase from './checkout.use-case';
import * as CheckoutFlowUseCase from './checkout-flow.use-case';

jest.mock('../../services/validation.service', () => ({
    parseClientDataFromArray: jest.fn(),
}));

jest.mock('./checkout.use-case', () => ({
    execute: jest.fn(),
    validate: jest.fn(),
}));

describe('CheckoutFlowUseCase.executarCheckout', () => {
    const gateway = { tipo: 'MercadoPago', imagem: 'test.png', pedirDadosComprador: false };
    const player = { nome: 'steve', clienteID: 1 };

    function buildCallbacks() {
        return {
            showLoading: jest.fn(),
            hideLoading: jest.fn(),
            showError: jest.fn(),
            showBuyerDataWizard: jest.fn(),
            clearCart: jest.fn().mockResolvedValue(undefined),
            showApprovedMessage: jest.fn(),
            redirectToPaymentUrl: jest.fn(),
            showPixQrCode: jest.fn(),
        };
    }

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('LST-08: sucesso redirect devolve paymentData com cart_id', async () => {
        const callbacks = buildCallbacks();
        const paymentData = { urlPayment: 'https://pay', code: 'c1', img: false, cart_id: 'uuid-1' };
        (CheckoutUseCase.execute as jest.Mock).mockResolvedValue({ success: true, paymentData });

        const ret = await CheckoutFlowUseCase.executarCheckout(callbacks, { gateway, player, leuTermos: true });

        expect(ret).toBe(paymentData);
        expect(ret?.cart_id).toBe('uuid-1');
        expect(callbacks.redirectToPaymentUrl).toHaveBeenCalledWith('https://pay');
        expect(callbacks.clearCart).toHaveBeenCalled();
    });

    it('LST-09: sucesso approved devolve paymentData com cart_id', async () => {
        const callbacks = buildCallbacks();
        const paymentData = { urlPayment: '', code: '', autoActive: true, cart_id: 'uuid-2' };
        (CheckoutUseCase.execute as jest.Mock).mockResolvedValue({ success: true, paymentData });

        const ret = await CheckoutFlowUseCase.executarCheckout(callbacks, { gateway, player, leuTermos: true });

        expect(ret).toBe(paymentData);
        expect(ret?.cart_id).toBe('uuid-2');
        expect(callbacks.showApprovedMessage).toHaveBeenCalled();
        expect(callbacks.redirectToPaymentUrl).not.toHaveBeenCalled();
    });

    it('LST-10: sucesso pix devolve paymentData e abre o QR code', async () => {
        const callbacks = buildCallbacks();
        const paymentData = { urlPayment: 'pix-copia-cola', code: 'c2', img: true, cart_id: 'uuid-3' };
        (CheckoutUseCase.execute as jest.Mock).mockResolvedValue({ success: true, paymentData });

        const ret = await CheckoutFlowUseCase.executarCheckout(callbacks, { gateway, player, leuTermos: true });

        expect(ret).toBe(paymentData);
        expect(ret?.cart_id).toBe('uuid-3');
        expect(callbacks.showPixQrCode).toHaveBeenCalledWith(expect.objectContaining({ ret: paymentData }));
    });

    it('LST-11a: jogador ausente devolve undefined sem checkout', async () => {
        const callbacks = buildCallbacks();

        const ret = await CheckoutFlowUseCase.executarCheckout(callbacks, {
            gateway,
            player: { nome: '', clienteID: 1 },
            leuTermos: true,
        });

        expect(ret).toBeUndefined();
        expect(CheckoutUseCase.execute).not.toHaveBeenCalled();
    });

    it('LST-11b: wizard cancelado devolve undefined', async () => {
        const callbacks = buildCallbacks();
        callbacks.showBuyerDataWizard.mockResolvedValue(null);

        const ret = await CheckoutFlowUseCase.executarCheckout(callbacks, {
            gateway: { ...gateway, pedirDadosComprador: true },
            player,
            leuTermos: true,
        });

        expect(ret).toBeUndefined();
        expect(CheckoutUseCase.execute).not.toHaveBeenCalled();
    });

    it('LST-11c: dados de cliente inválidos devolvem undefined', async () => {
        const callbacks = buildCallbacks();
        callbacks.showBuyerDataWizard.mockResolvedValue(['a', 'b', 'c', 'd', 'e']);
        (parseClientDataFromArray as jest.Mock).mockReturnValue(null);

        const ret = await CheckoutFlowUseCase.executarCheckout(callbacks, {
            gateway: { ...gateway, pedirDadosComprador: true },
            player,
            leuTermos: true,
        });

        expect(ret).toBeUndefined();
        expect(callbacks.showError).toHaveBeenCalled();
        expect(CheckoutUseCase.execute).not.toHaveBeenCalled();
    });

    it('LST-11d: erro de validação de cliente devolve undefined', async () => {
        const callbacks = buildCallbacks();
        callbacks.showBuyerDataWizard.mockResolvedValue(['a', 'b', 'c', 'd', 'e']);
        (parseClientDataFromArray as jest.Mock).mockReturnValue({ clienteID: 1 });
        (CheckoutUseCase.validate as jest.Mock).mockReturnValue([
            { valid: false, error: 'CPF inválido', field: 'cpf' },
        ]);

        const ret = await CheckoutFlowUseCase.executarCheckout(callbacks, {
            gateway: { ...gateway, pedirDadosComprador: true },
            player,
            leuTermos: true,
        });

        expect(ret).toBeUndefined();
        expect(callbacks.showError).toHaveBeenCalledWith('Ops...', 'CPF inválido');
        expect(CheckoutUseCase.execute).not.toHaveBeenCalled();
    });

    it('LST-11e: checkout sem sucesso devolve undefined', async () => {
        const callbacks = buildCallbacks();
        (CheckoutUseCase.execute as jest.Mock).mockResolvedValue({ success: false, error: 'falha' });

        const ret = await CheckoutFlowUseCase.executarCheckout(callbacks, { gateway, player, leuTermos: true });

        expect(ret).toBeUndefined();
        expect(callbacks.showError).toHaveBeenCalled();
        expect(callbacks.clearCart).not.toHaveBeenCalled();
    });
});
