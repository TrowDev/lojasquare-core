/**
 * Checkout Flow Use Case
 * UI helpers and full orchestration for checkout payment flow
 */

import { CheckoutClienteDTO, CheckoutDTO, GatewayInfo, PagamentoDTO, PlayerUserDetails } from '../../models/carrinho.model';
import { parseClientDataFromArray } from '../../services/validation.service';
import * as CheckoutUseCase from './checkout.use-case';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Wizard steps for collecting buyer data */
export const CHECKOUT_WIZARD_STEPS: Array<{ title: string; text: string }> = [
    { title: 'Qual seu nome?', text: 'Informe seu primeiro nome.' },
    { title: 'Qual seu sobrenome?', text: 'Informe seu último nome.' },
    { title: 'Qual seu CPF?', text: 'Informe o seu CPF.' },
    { title: 'Qual seu celular?', text: 'Informe seu celular.' },
    { title: 'Qual seu e-mail?', text: 'Informe seu e-mail.' }
];

/** Default Portuguese payment result messages */
export const PAYMENT_DEFAULT_MESSAGES = {
    approved: 'Pagamento aprovado.',
    infoQrcode: 'Abra o aplicativo e escaneie o QR Code acima.',
    error: 'Não foi possível processar seu pedido no momento. Tente novamente mais tarde!'
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PaymentAction = 'approved' | 'redirect' | 'pix';

// ---------------------------------------------------------------------------
// Pure functions
// ---------------------------------------------------------------------------

/** Decide which UI path to take based on payment result */
export function determinePaymentAction(ret: PagamentoDTO): PaymentAction {
    if (ret.autoActive) return 'approved';
    if (!ret.img) return 'redirect';
    return 'pix';
}

/** Build PIX "copia e cola" HTML for PagSquare */
export function getCopiaColaHtml(msg: string, urlPayment: string): string {
    return `
  <div class="relative mt-2 h-5">
    <div id="progress-container"
      class="relative h-full w-full overflow-hidden rounded bg-gray-200">
      <div id="progress-bar"
        class="h-full w-full bg-emerald-600 transition-all duration-300"></div>
      <div id="progress-text"
        class="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
        05:00
      </div>
    </div>
  </div>

  <p class="mt-3">
    ${msg}
  </p>

  <input type="text" value="${urlPayment}" title="PIX Copia e Cola" disabled
    class="mt-2 w-full cursor-not-allowed rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-600 focus:outline-none" />`;
}

/**
 * Start countdown progress bar.
 * @param durationSeconds Duration in seconds (default 300 = 5 min)
 * @param barId DOM id of the progress-bar element
 * @param textId DOM id of the progress-text element
 * @returns Stop function — call to clean up timer
 */
export function startProgressBar(
    durationSeconds: number = 300,
    barId: string = 'progress-bar',
    textId: string = 'progress-text'
): () => void {
    let remaining = durationSeconds;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    function update() {
        if (remaining <= 0) return;
        remaining--;

        const bar = document.getElementById(barId);
        const text = document.getElementById(textId);

        const percent = (remaining / durationSeconds) * 100;
        if (bar) {
            bar.style.width = percent + '%';
            bar.classList.remove('bg-success', 'bg-warning', 'bg-danger');
            if (percent > 66) {
                bar.classList.add('bg-success');
            } else if (percent > 33) {
                bar.classList.add('bg-warning');
            } else {
                bar.classList.add('bg-danger');
            }
        }

        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        if (text) text.textContent = `Expira em: ${minutes > 0 ? minutes + 'm ' : ''}${seconds}s`;

        timerId = setTimeout(update, 1000);
    }

    update();

    return () => {
        if (timerId !== null) clearTimeout(timerId);
    };
}

// ---------------------------------------------------------------------------
// Callback interface for UI-dependent actions
// ---------------------------------------------------------------------------

export interface CheckoutFlowCallbacks {
    /** Show loading state */
    showLoading: () => void;
    /** Hide loading state */
    hideLoading: () => void;
    /** Show an error alert */
    showError: (title: string, message: string) => void;
    /** 
     * Show buyer data collection wizard.
     * Must return the array of 5 string values or null if cancelled.
     */
    showBuyerDataWizard: (steps: Array<{ title: string; text: string }>) => Promise<string[] | null>;
    /** Clear the cart (called after successful payment) */
    clearCart: () => Promise<void>;
    /** Show payment approved message */
    showApprovedMessage: (message: string) => void;
    /** Navigate home then open external payment URL */
    redirectToPaymentUrl: (url: string) => void;
    /** Show PIX QR code dialog */
    showPixQrCode: (params: {
        ret: PagamentoDTO;
        dataPayment: CheckoutDTO;
        msg: string;
        onCopied?: () => void;
    }) => void;
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

/**
 * Full checkout flow orchestrator.
 * Handles: player check → buyer data wizard → validation → API call → result handling.
 *
 * Usage from Angular components:
 * ```
 * await CheckoutFlowUseCase.executarCheckout(
 *   {
 *     showLoading: () => this.gerando = true,
 *     hideLoading: () => this.gerando = false,
 *     showError: (t, m) => this.alertUtil.fire(t, m, 'error'),
 *     showBuyerDataWizard: (steps) => this._showWizard(steps),
 *     clearCart: () => this.carrinhoService.clearCarrinho(),
 *     showApprovedMessage: (m) => this.alertUtil.fire('Sucesso!', m, 'success'),
 *     redirectToPaymentUrl: (u) => { this.redirectUtil.navigate('/', 1); this.redirectUtil.open(u, true); },
 *     showPixQrCode: (p) => this._showPix(p),
 *   },
 *   { gateway, player, leuTermos }
 * );
 * ```
 */
export async function executarCheckout(
    callbacks: CheckoutFlowCallbacks,
    params: {
        gateway: GatewayInfo;
        player: PlayerUserDetails;
        leuTermos: boolean;
    }
): Promise<PagamentoDTO | undefined> {
    const { gateway, player, leuTermos } = params;

    // 1. Check player
    if (!player?.nome) {
        callbacks.showError('Ops...', 'Informe seu usuário no servidor.');
        return undefined;
    }

    // 2. Collect buyer data if gateway requires it
    let cliente: CheckoutClienteDTO | undefined;

    if (gateway?.pedirDadosComprador) {
        const values = await callbacks.showBuyerDataWizard(CHECKOUT_WIZARD_STEPS);
        if (!values) return undefined; // user cancelled

        const clientData = parseClientDataFromArray(values, player.clienteID);
        if (!clientData) {
            callbacks.showError('Ops...', 'Dados incompletos.');
            return undefined;
        }

        // Validate client data (also validates player + terms)
        const validation = CheckoutUseCase.validate({
            playerName: player.nome,
            gateway,
            clientData,
            termsAccepted: leuTermos
        });

        const clientErrors = validation.filter(
            e => e.field !== 'terms' && e.field !== 'player'
        );
        if (clientErrors.length > 0) {
            callbacks.showError('Ops...', clientErrors[0].error!);
            return undefined;
        }

        cliente = clientData;
    }

    // 3. Execute checkout
    callbacks.showLoading();

    const result = await CheckoutUseCase.execute({
        playerName: player.nome,
        clienteId: player.clienteID,
        gateway,
        clientData: cliente,
        termsAccepted: leuTermos
    });

    callbacks.hideLoading();

    if (!result.success || !result.paymentData) {
        console.error('Response do Checkout: ', result);
        const errorVariable = result?.paymentData?.message || result?.paymentData?.error || result.error || 'Erro genérico.';
        const errorMessage = `${PAYMENT_DEFAULT_MESSAGES.error}<hr><small>${errorVariable}</small>`;
        callbacks.showError('Ops...', errorMessage);
        return undefined;
    }

    // 4. Clear cart after successful payment
    await callbacks.clearCart();

    // 5. Handle payment result
    const action = determinePaymentAction(result.paymentData);

    if (action === 'approved') {
        callbacks.showApprovedMessage(PAYMENT_DEFAULT_MESSAGES.approved);
    } else if (action === 'redirect') {
        callbacks.redirectToPaymentUrl(result.paymentData.urlPayment);
    } else {
        callbacks.showPixQrCode({
            ret: result.paymentData,
            dataPayment: {
                gateway: gateway.tipo,
                player: player.nome,
                cliente
            } as CheckoutDTO,
            msg: PAYMENT_DEFAULT_MESSAGES.infoQrcode,
            onCopied: () => {
                navigator.clipboard.writeText(result.paymentData!.urlPayment);
            }
        });
    }

    return result.paymentData;
}
