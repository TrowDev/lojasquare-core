/**
 * Register Use Case
 * Orchestrates the complete registration flow
 */

import { InfosRegister, RegisterResult } from '../../models/auth.model';
import * as AuthRepository from '../../repositories/auth.repository';
import { isValidEmail } from '../../utils/string.util';

export interface RegisterUseCaseResult extends RegisterResult {
    validationErrors?: string[];
}

/**
 * Execute register use case
 * 
 * Flow:
 * 1. Validate all fields
 * 2. Validate email format
 * 3. Validate password confirmation
 * 4. Validate CPF/CNPJ if present
 * 5. Call register API
 * 6. Return result
 */
export async function execute(data: InfosRegister, options?: any): Promise<RegisterUseCaseResult> {
    const errors: string[] = [];

    // Validate required fields
    validateUserInfos(data, errors);

    if (!isValidEmail(data.email)) {
        errors.push('Informe um email válido');
    }

    validatePasswordInfo(data, errors);

    validateCpfOrDataNascimentoInfo(options, data, errors);

    // Return validation errors
    if (errors.length > 0) {
        return { success: false, status: 400,
            msg: errors[0], validationErrors: errors
        };
    }

    // Execute registration
    return await AuthRepository.register(data, options);
}

function validateCpfOrDataNascimentoInfo(options: any, data: InfosRegister, errors: string[]) {
    if (!options?.requerCpfDataNascimento) {
        return errors;
    }

    if (!data.dataNascimento) {
        errors.push('Informe a data de nascimento');
    }

    // Validate CPF/CNPJ if present
    if (data.cpfCnpj && data.tipoDocumento && data.tipoDocumento !== 'EX') {
        const cleanDoc = data.cpfCnpj.replace(/\D/g, '');
        if (data.tipoDocumento === 'CPF' && cleanDoc.length !== 11) {
            errors.push('CPF inválido');
        } else if (data.tipoDocumento === 'CNPJ' && cleanDoc.length !== 14) {
            errors.push('CNPJ inválido');
        }
    }
}

function validatePasswordInfo(data: InfosRegister, errors: string[]) {
    if (!data.senha || data.senha.trim() === '') {
        errors.push('Informe a senha');
    } else if (data.senha.length < 6) {
        errors.push('Senha deve ter no mínimo 6 caracteres');
    }

    if (!data.repetirSenha || data.repetirSenha.trim() === '') {
        errors.push('Informe novamente a senha');
    } else if (data.repetirSenha.length < 6) {
        errors.push('As senhas não são compatíveis (uma é menor que a outra)');
    }

    // Validate password confirmation
    if (data.senha !== data.repetirSenha) {
        errors.push('As senhas não são iguais');
    }
}

function validateUserInfos(data: InfosRegister, errors: string[]) {
    if (!data.usuario || data.usuario.trim() === '') {
        errors.push('Informe o nome de usuário');
    } else if (data.usuario.length < 3) {
        errors.push('Nome de usuário muito curto');
    }

    if (!data.nomeCompleto || data.nomeCompleto.trim() === '') {
        errors.push('Informe o nome completo');
    }
}

