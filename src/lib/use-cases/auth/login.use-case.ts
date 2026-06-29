/**
 * Login Use Case
 * Orchestrates the complete login flow
 */

import { InfosLogin, LoginResult } from '../../models/auth.model';
import * as AuthService from '../../services/auth.service';

export interface LoginUseCaseResult extends LoginResult {
    playerDetails?: {
        nome: string;
        clienteID: number;
        logado: boolean;
    };
}

/**
 * Execute login use case
 * 
 * Flow:
 * 1. Clear existing auth data
 * 2. Validate credentials format
 * 3. Call login API
 * 4. Store token on success
 * 5. Return player details
 */
export async function execute(
    credentials: InfosLogin,
    publicAuthHeader: string
): Promise<LoginUseCaseResult> {
    // Validate credentials
    if (!credentials.username || credentials.username.trim() === '') {
        return {
            success: false,
            msg: 'Informe o nome de usuário'
        };
    }

    if (!credentials.password || credentials.password.trim() === '') {
        return {
            success: false,
            msg: 'Informe a senha'
        };
    }

    // Execute login
    const result = await AuthService.login(credentials, publicAuthHeader);

    if (!result.success) {
        return result;
    }

    // Get player details
    const playerDetails = AuthService.getPlayerDetails();

    return {
        ...result,
        playerDetails
    };
}
