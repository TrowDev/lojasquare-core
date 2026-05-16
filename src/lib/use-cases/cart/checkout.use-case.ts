/**
 * Checkout Use Case
 * Orchestrates the complete checkout flow
 */

import { CheckoutClienteDTO, GatewayInfo, PagamentoDTO } from '../../models/carrinho.model';
import * as CarrinhoService from '../../services/carrinho.service';
import * as ValidationService from '../../services/validation.service';

export interface CheckoutResult {
    success: boolean;
    paymentData?: PagamentoDTO;
    error?: string;
    validationErrors?: ValidationService.ValidationResult[];
}

export interface CheckoutInput {
    playerName: string;
    clienteId?: number;
    gateway: GatewayInfo;
    clientData?: CheckoutClienteDTO;
    termsAccepted: boolean;
}

/**
 * Execute checkout use case
 * 
 * Flow:
 * 1. Validate player name
 * 2. Validate terms acceptance
 * 3. Validate client data if required by gateway
 * 4. Get current cart
 * 5. Build checkout DTO
 * 6. Generate payment link via API
 * 7. Clear cart on success
 * 8. Return payment data
 */
export async function execute(input: CheckoutInput): Promise<CheckoutResult> {
    const validationErrors: ValidationService.ValidationResult[] = [];

    // Validate player name
    const playerValidation = ValidationService.validatePlayer(input.playerName);
    if (!playerValidation.valid) {
        validationErrors.push(playerValidation);
    }

    // Validate terms
    if (!input.termsAccepted) {
        validationErrors.push({
            valid: false,
            error: 'Você precisa aceitar os termos de uso',
            field: 'terms'
        });
    }

    // Validate client data if required
    if (input.gateway.pedirDadosComprador && input.clientData) {
        const clientValidation = ValidationService.validateCheckoutClient(input.clientData);
        if (!clientValidation.valid) {
            validationErrors.push(clientValidation);
        }
    }

    // Return early if validation errors
    if (validationErrors.length > 0) {
        return {
            success: false,
            error: validationErrors[0].error,
            validationErrors
        };
    }

    // Get cart
    const cart = CarrinhoService.getCart();

    // Check if cart has items
    if (!cart.itens || cart.itens.length === 0) {
        return {
            success: false,
            error: 'Carrinho vazio'
        };
    }

    // Build checkout data
    const checkoutDTO = CarrinhoService.buildCheckoutDTO(
        cart,
        input.gateway,
        input.playerName,
        input.clienteId
    );

    // Add client data if provided
    if (input.clientData) {
        checkoutDTO.cliente = input.clientData;
    }

    // Generate payment link
    const paymentResult = await CarrinhoService.generatePaymentLink(checkoutDTO);

    if (paymentResult.error) {
        return {
            success: false,
            error: paymentResult.error,
            paymentData: paymentResult
        };
    }

    // Clear cart on success
    CarrinhoService.clearCart();

    return {
        success: true,
        paymentData: paymentResult
    };
}

/**
 * Pre-checkout validation (without API call)
 */
export function validate(input: CheckoutInput): ValidationService.ValidationResult[] {
    const errors: ValidationService.ValidationResult[] = [];

    const playerValidation = ValidationService.validatePlayer(input.playerName);
    if (!playerValidation.valid) {
        errors.push(playerValidation);
    }

    if (!input.termsAccepted) {
        errors.push({
            valid: false,
            error: 'Você precisa aceitar os termos de uso',
            field: 'terms'
        });
    }

    if (input.gateway.pedirDadosComprador && input.clientData) {
        const clientValidation = ValidationService.validateCheckoutClient(input.clientData);
        if (!clientValidation.valid) {
            errors.push(clientValidation);
        }
    }

    return errors;
}
