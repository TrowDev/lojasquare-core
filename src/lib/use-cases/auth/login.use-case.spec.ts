/**
 * Login Use Case Tests
 */

import { createMockStorage } from '../../../test-setup';
import * as AuthService from '../../services/auth.service';
import * as LoginUseCase from './login.use-case';

// Mock AuthService
jest.mock('../../services/auth.service');

describe('LoginUseCase', () => {
    let storage: ReturnType<typeof createMockStorage>;

    beforeEach(() => {
        storage = createMockStorage();
        jest.clearAllMocks();
    });

    describe('execute', () => {
        it('should return error when username is empty', async () => {
            const result = await LoginUseCase.execute(
                { username: '', password: 'senha123' },
                'public-token'
            );

            expect(result.success).toBe(false);
            expect(result.msg).toContain('usuário');
        });

        it('should return error when password is empty', async () => {
            const result = await LoginUseCase.execute(
                { username: 'player1', password: '' },
                'public-token'
            );

            expect(result.success).toBe(false);
            expect(result.msg).toContain('senha');
        });

        it('should call AuthService.login with valid credentials', async () => {
            const mockLogin = jest.spyOn(AuthService, 'login').mockResolvedValue({
                success: true,
                token: 'test-token',
                msg: '',
            });

            const mockGetPlayerDetails = jest.spyOn(AuthService, 'getPlayerDetails').mockReturnValue({
                nome: 'player1',
                clienteID: 123,
                logado: true,
            });

            const result = await LoginUseCase.execute(
                { username: 'player1', password: 'senha123' },
                'public-token'
            );

            expect(mockLogin).toHaveBeenCalledWith(
                { username: 'player1', password: 'senha123' },
                'public-token'
            );
            expect(result.success).toBe(true);
            expect(result.playerDetails).toBeDefined();
            expect(result.playerDetails?.nome).toBe('player1');
        });

        it('should return error when login fails', async () => {
            jest.spyOn(AuthService, 'login').mockResolvedValue({
                success: false,
                msg: 'Credenciais inválidas',
            });

            const result = await LoginUseCase.execute(
                { username: 'player1', password: 'wrong' },
                'public-token'
            );

            expect(result.success).toBe(false);
            expect(result.msg).toBe('Credenciais inválidas');
        });

        it('should include player details on successful login', async () => {
            jest.spyOn(AuthService, 'login').mockResolvedValue({
                success: true,
                token: 'test-token',
                msg: '',
            });

            jest.spyOn(AuthService, 'getPlayerDetails').mockReturnValue({
                nome: 'player1',
                clienteID: 123,
                logado: true,
            });

            const result = await LoginUseCase.execute(
                { username: 'player1', password: 'senha123' },
                'public-token'
            );

            expect(result.playerDetails).toEqual({
                nome: 'player1',
                clienteID: 123,
                logado: true,
            });
        });
    });
});
