/**
 * Validation Service - Business validation rules
 */

import { CheckoutClienteDTO } from '../models/carrinho.model';
import { isValidEmail } from '../utils/string.util';

/**
 * Validation result
 */
export interface ValidationResult {
    valid: boolean;
    error?: string;
    field?: string;
}

/**
 * Validate checkout client data
 */
export function validateCheckoutClient(data: Partial<CheckoutClienteDTO>): ValidationResult {
    if (!data.nome) {
        return { valid: false, error: 'Nome não foi informado.', field: 'nome' };
    }

    if (!data.sobrenome) {
        return { valid: false, error: 'Sobrenome não foi informado.', field: 'sobrenome' };
    }

    if (!data.telefone) {
        return { valid: false, error: 'Nenhum telefone foi informado.', field: 'telefone' };
    }

    if (!data.email) {
        return { valid: false, error: 'Nenhum email foi informado.', field: 'email' };
    }

    if (!isValidEmail(data.email)) {
        return { valid: false, error: 'E-mail informado não é válido.', field: 'email' };
    }

    if (!data.cpf) {
        return { valid: false, error: 'Nenhum CPF foi informado.', field: 'cpf' };
    }
    
    const cpfStr = String(data.cpf).replace(/\D/g, '');
    if (cpfStr.length < 11) {
        return { valid: false, error: 'O CPF informado tem menos de 11 caracteres (CPF Inválido).', field: 'cpf' };
    }

    if (cpfStr.length > 11) {
        return { valid: false, error: 'O CPF informado tem mais de 11 caracteres (CPF Inválido).', field: 'cpf' };
    }

    return { valid: true };
}

/**
 * Parse client data from form array (for wizard-style forms)
 */
export function parseClientDataFromArray(values: string[], clienteID?: number): CheckoutClienteDTO | null {
    if (!values || values.length < 5) {
        return null;
    }

    return {
        clienteID: clienteID ?? 0,
        nome: values[0],
        sobrenome: values[1],
        cpf: values[2].replace(/\D/g, ''),
        telefone: parseInt(values[3].replace(/\D/g, ''), 10),
        email: values[4]
    };
}

/**
 * Validate and parse client data
 */
export function validateAndParseClientData(values: string[]): {
    data: CheckoutClienteDTO | null;
    validation: ValidationResult;
} {
    const data = parseClientDataFromArray(values);

    if (!data) {
        return {
            data: null,
            validation: { valid: false, error: 'Dados incompletos' }
        };
    }

    const validation = validateCheckoutClient({
        ...data,
        cpf: data.cpf,
        telefone: data.telefone
    });

    if (!validation.valid) {
        return { data: null, validation };
    }

    return { data, validation };
}

/**
 * Validate player/username
 */
export function validatePlayer(playerName: string): ValidationResult {
    if (!playerName || playerName.trim() === '') {
        return { valid: false, error: 'Informe seu usuário no servidor.', field: 'player' };
    }

    if (playerName.length < 3) {
        return { valid: false, error: 'Nome de usuário muito curto.', field: 'player' };
    }

    if (playerName.length > 16) {
        return { valid: false, error: 'Nome de usuário muito longo.', field: 'player' };
    }

    return { valid: true };
}

/**
 * Validate coupon code format
 */
export function validateCouponFormat(coupon: string): ValidationResult {
    if (!coupon || coupon.trim() === '') {
        return { valid: false, error: 'Informe o código do cupom.', field: 'coupon' };
    }

    if (coupon.length < 3) {
        return { valid: false, error: 'Código de cupom inválido.', field: 'coupon' };
    }

    return { valid: true };
}
