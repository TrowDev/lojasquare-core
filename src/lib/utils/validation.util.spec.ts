/**
 * Validation Utility Tests
 */

import {
    formatCPF,
    formatPhone,
    isInRange,
    isNotEmpty,
    isPositive,
    isStrongPassword,
    isValidCPF,
    isValidUsername,
} from './validation.util';

describe('Validation Utils', () => {
    describe('isValidCPF', () => {
        it('should return true for valid CPF', () => {
            expect(isValidCPF('111.444.777-35')).toBe(true);
            expect(isValidCPF('11144477735')).toBe(true);
        });

        it('should return false for invalid CPF', () => {
            expect(isValidCPF('123')).toBe(false);
            expect(isValidCPF('12345678901')).toBe(false);
        });

        it('should return false for CPF with all same digits', () => {
            expect(isValidCPF('11111111111')).toBe(false);
            expect(isValidCPF('00000000000')).toBe(false);
        });

        it('should return false for CPF with wrong length', () => {
            expect(isValidCPF('123456789')).toBe(false);
            expect(isValidCPF('123456789012')).toBe(false);
        });
    });

    describe('isNotEmpty', () => {
        it('should return true for non-empty strings', () => {
            expect(isNotEmpty('test')).toBe(true);
            expect(isNotEmpty('  a  ')).toBe(true);
        });

        it('should return false for empty strings', () => {
            expect(isNotEmpty('')).toBe(false);
            expect(isNotEmpty('   ')).toBe(false);
        });

        it('should return false for null or undefined', () => {
            expect(isNotEmpty(null)).toBe(false);
            expect(isNotEmpty(undefined)).toBe(false);
        });
    });

    describe('isPositive', () => {
        it('should return true for positive numbers', () => {
            expect(isPositive(1)).toBe(true);
            expect(isPositive(0.1)).toBe(true);
            expect(isPositive(1000)).toBe(true);
        });

        it('should return false for zero or negative numbers', () => {
            expect(isPositive(0)).toBe(false);
            expect(isPositive(-1)).toBe(false);
            expect(isPositive(-0.1)).toBe(false);
        });

        it('should return false for NaN', () => {
            expect(isPositive(NaN)).toBe(false);
        });

        it('should return false for non-numbers', () => {
            expect(isPositive('1' as any)).toBe(false);
        });
    });

    describe('isInRange', () => {
        it('should return true for values within range', () => {
            expect(isInRange(5, 1, 10)).toBe(true);
            expect(isInRange(1, 1, 10)).toBe(true);
            expect(isInRange(10, 1, 10)).toBe(true);
        });

        it('should return false for values outside range', () => {
            expect(isInRange(0, 1, 10)).toBe(false);
            expect(isInRange(11, 1, 10)).toBe(false);
        });

        it('should return false for NaN', () => {
            expect(isInRange(NaN, 1, 10)).toBe(false);
        });
    });

    describe('isValidUsername', () => {
        it('should return true for valid usernames', () => {
            expect(isValidUsername('player1')).toBe(true);
            expect(isValidUsername('user_name')).toBe(true);
            expect(isValidUsername('Player123')).toBe(true);
        });

        it('should return false for usernames too short', () => {
            expect(isValidUsername('ab')).toBe(false);
        });

        it('should return false for usernames too long', () => {
            expect(isValidUsername('a'.repeat(17))).toBe(false);
        });

        it('should return false for usernames with special characters', () => {
            expect(isValidUsername('user@name')).toBe(false);
            expect(isValidUsername('user-name')).toBe(false);
            expect(isValidUsername('user name')).toBe(false);
        });

        it('should respect custom min/max length', () => {
            expect(isValidUsername('ab', 2, 5)).toBe(true);
            expect(isValidUsername('abcdef', 2, 5)).toBe(false);
        });

        it('should return false for empty or null', () => {
            expect(isValidUsername('')).toBe(false);
            expect(isValidUsername(null as any)).toBe(false);
        });
    });

    describe('isStrongPassword', () => {
        it('should return true for passwords meeting minimum length', () => {
            expect(isStrongPassword('123456')).toBe(true);
            expect(isStrongPassword('password')).toBe(true);
        });

        it('should return false for passwords too short', () => {
            expect(isStrongPassword('12345')).toBe(false);
        });

        it('should respect custom minimum length', () => {
            expect(isStrongPassword('1234', 4)).toBe(true);
            expect(isStrongPassword('123', 4)).toBe(false);
        });

        it('should return false for empty or null', () => {
            expect(isStrongPassword('')).toBe(false);
            expect(isStrongPassword(null as any)).toBe(false);
        });
    });

    describe('formatCPF', () => {
        it('should format CPF with mask', () => {
            expect(formatCPF('12345678901')).toBe('123.456.789-01');
        });

        it('should return original string if length is not 11', () => {
            expect(formatCPF('123')).toBe('123');
        });

        it('should remove non-digit characters before formatting', () => {
            expect(formatCPF('123.456.789-01')).toBe('123.456.789-01');
        });
    });

    describe('formatPhone', () => {
        it('should format 11-digit phone with mask', () => {
            expect(formatPhone('11987654321')).toBe('(11) 98765-4321');
        });

        it('should format 10-digit phone with mask', () => {
            expect(formatPhone('1187654321')).toBe('(11) 8765-4321');
        });

        it('should return original string for invalid lengths', () => {
            expect(formatPhone('123')).toBe('123');
        });

        it('should remove non-digit characters before formatting', () => {
            expect(formatPhone('(11) 98765-4321')).toBe('(11) 98765-4321');
        });
    });
});
