/**
 * Register Use Case Tests
 */

import * as AuthRepository from '../../repositories/auth.repository';
import * as RegisterUseCase from './register.use-case';

// Mock AuthRepository
jest.mock('../../repositories/auth.repository');

describe('RegisterUseCase', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const validData = {
        usuario: 'player1',
        nomeCompleto: 'Player One',
        email: 'player@example.com',
        senha: 'senha123',
        repetirSenha: 'senha123',
        dataNascimento: '01/01/2000',
    };

    describe('execute', () => {
        it('should return error when username is empty', async () => {
            const result = await RegisterUseCase.execute({ ...validData, usuario: '' });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('Informe o nome de usuário');
        });

        it('should return error when username is too short', async () => {
            const result = await RegisterUseCase.execute({ ...validData, usuario: 'ab' });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('Nome de usuário muito curto');
        });

        it('should return error when nome completo is empty', async () => {
            const result = await RegisterUseCase.execute({ ...validData, nomeCompleto: '' });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('Informe o nome completo');
        });

        it('should return error when email is empty', async () => {
            const result = await RegisterUseCase.execute({ ...validData, email: '' });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('Informe um email válido');
        });

        it('should return error for invalid email', async () => {
            const result = await RegisterUseCase.execute({ ...validData, email: 'invalid' });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('Informe um email válido');
        });

        it('should return error when senha is empty', async () => {
            const result = await RegisterUseCase.execute({ ...validData, senha: '' });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('Informe a senha');
        });

        it('should return error when senha is too short', async () => {
            const result = await RegisterUseCase.execute({ ...validData, senha: '12345' });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('Senha deve ter no mínimo 6 caracteres');
        });

        it('should return error when passwords do not match', async () => {
            const result = await RegisterUseCase.execute({
                ...validData,
                repetirSenha: 'different',
            });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('As senhas não são iguais');
        });

        it('should return error when data nascimento is empty', async () => {
            const result = await RegisterUseCase.execute({ ...validData, dataNascimento: '' }, { requerCpfDataNascimento: true });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('Informe a data de nascimento');
        });

        it('should return error for invalid CPF', async () => {
            const result = await RegisterUseCase.execute({
                ...validData,
                cpfCnpj: '123',
                tipoDocumento: 'CPF',
            }, { requerCpfDataNascimento: true });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('CPF inválido');
        });

        it('should return error for invalid CNPJ', async () => {
            const result = await RegisterUseCase.execute({
                ...validData,
                cpfCnpj: '123',
                tipoDocumento: 'CNPJ',
            }, { requerCpfDataNascimento: true });
            expect(result.success).toBe(false);
            expect(result.validationErrors).toContain('CNPJ inválido');
        });

        it('should not validate CPF/CNPJ for EX type', async () => {
            jest.spyOn(AuthRepository, 'register').mockResolvedValue({
                success: true,
                status: 200,
            });

            const result = await RegisterUseCase.execute({
                ...validData,
                cpfCnpj: '123',
                tipoDocumento: 'EX',
            });
            expect(result.success).toBe(true);
        });

        it('should call AuthRepository.register with valid data', async () => {
            const mockRegister = jest.spyOn(AuthRepository, 'register').mockResolvedValue({
                success: true,
                status: 200,
            });

            const result = await RegisterUseCase.execute(validData);

            expect(mockRegister).toHaveBeenCalledWith(validData, undefined);
            expect(result.success).toBe(true);
        });

        it('should return all validation errors', async () => {
            const result = await RegisterUseCase.execute({
                usuario: '',
                nomeCompleto: '',
                email: '',
                senha: '',
                dataNascimento: '',
            });

            expect(result.validationErrors).toBeDefined();
            expect(result.validationErrors!.length).toBeGreaterThan(1);
        });
    });
});
