/**
 * Validation Service Tests
 */

import {
    parseClientDataFromArray,
    validateAndParseClientData,
    validateCheckoutClient,
    validateCouponFormat,
    validatePlayer,
} from './validation.service';

describe('ValidationService', () => {
    describe('validateCheckoutClient', () => {
        const validData = {
            nome: 'John',
            sobrenome: 'Doe',
            telefone: 11987654321,
            email: 'john@example.com',
            cpf: 12345678901,
        };

        it('should return valid for complete data', () => {
            const result = validateCheckoutClient(validData);
            expect(result.valid).toBe(true);
        });

        it('should return error when nome is missing', () => {
            const result = validateCheckoutClient({ ...validData, nome: '' });
            expect(result.valid).toBe(false);
            expect(result.field).toBe('nome');
        });

        it('should return error when sobrenome is missing', () => {
            const result = validateCheckoutClient({ ...validData, sobrenome: '' });
            expect(result.valid).toBe(false);
            expect(result.field).toBe('sobrenome');
        });

        it('should return error when telefone is missing', () => {
            const result = validateCheckoutClient({ ...validData, telefone: undefined as any });
            expect(result.valid).toBe(false);
            expect(result.field).toBe('telefone');
        });

        it('should return error when email is missing', () => {
            const result = validateCheckoutClient({ ...validData, email: '' });
            expect(result.valid).toBe(false);
            expect(result.field).toBe('email');
        });

        it('should return error for invalid email', () => {
            const result = validateCheckoutClient({ ...validData, email: 'invalid' });
            expect(result.valid).toBe(false);
            expect(result.field).toBe('email');
        });

        it('should return error when CPF is missing', () => {
            const result = validateCheckoutClient({ ...validData, cpf: undefined as any });
            expect(result.valid).toBe(false);
            expect(result.field).toBe('cpf');
        });

        it('should return error for CPF with less than 11 digits', () => {
            const result = validateCheckoutClient({ ...validData, cpf: 123 });
            expect(result.valid).toBe(false);
            expect(result.field).toBe('cpf');
        });

        it('should return error for CPF with more than 11 digits', () => {
            const result = validateCheckoutClient({ ...validData, cpf: 123456789012 });
            expect(result.valid).toBe(false);
            expect(result.field).toBe('cpf');
        });
    });

    describe('parseClientDataFromArray', () => {
        it('should parse valid array data', () => {
            const values = ['John', 'Doe', '123.456.789-01', '(11) 98765-4321', 'john@example.com'];
            const result = parseClientDataFromArray(values);
            expect(result).toBeTruthy();
            expect(result?.nome).toBe('John');
            expect(result?.sobrenome).toBe('Doe');
            expect(result?.cpf).toBe('12345678901');
            expect(result?.telefone).toBe(11987654321);
            expect(result?.email).toBe('john@example.com');
        });

        it('should return null for incomplete array', () => {
            const values = ['John', 'Doe'];
            const result = parseClientDataFromArray(values);
            expect(result).toBeNull();
        });

        it('should return null for empty array', () => {
            const result = parseClientDataFromArray([]);
            expect(result).toBeNull();
        });
    });

    describe('validateAndParseClientData', () => {
        it('should validate and parse valid data', () => {
            const values = ['John', 'Doe', '12345678901', '11987654321', 'john@example.com'];
            const result = validateAndParseClientData(values);
            expect(result.data).toBeTruthy();
            expect(result.validation.valid).toBe(true);
        });

        it('should return validation errors for invalid data', () => {
            const values = ['', 'Doe', '123', '11987654321', 'invalid'];
            const result = validateAndParseClientData(values);
            expect(result.data).toBeNull();
            expect(result.validation.valid).toBe(false);
        });

        it('should return error for incomplete data', () => {
            const values = ['John'];
            const result = validateAndParseClientData(values);
            expect(result.data).toBeNull();
            expect(result.validation.valid).toBe(false);
        });
    });

    describe('validatePlayer', () => {
        it('should return valid for valid player name', () => {
            const result = validatePlayer('player1');
            expect(result.valid).toBe(true);
        });

        it('should return error for empty player name', () => {
            const result = validatePlayer('');
            expect(result.valid).toBe(false);
            expect(result.field).toBe('player');
        });

        it('should return error for player name too short', () => {
            const result = validatePlayer('ab');
            expect(result.valid).toBe(false);
            expect(result.field).toBe('player');
        });

        it('should return error for player name too long', () => {
            const result = validatePlayer('a'.repeat(17));
            expect(result.valid).toBe(false);
            expect(result.field).toBe('player');
        });
    });

    describe('validateCouponFormat', () => {
        it('should return valid for valid coupon', () => {
            const result = validateCouponFormat('CUPOM10');
            expect(result.valid).toBe(true);
        });

        it('should return error for empty coupon', () => {
            const result = validateCouponFormat('');
            expect(result.valid).toBe(false);
            expect(result.field).toBe('coupon');
        });

        it('should return error for coupon too short', () => {
            const result = validateCouponFormat('AB');
            expect(result.valid).toBe(false);
            expect(result.field).toBe('coupon');
        });

        it('should trim whitespace', () => {
            const result = validateCouponFormat('  CUPOM10  ');
            expect(result.valid).toBe(true);
        });
    });
});
