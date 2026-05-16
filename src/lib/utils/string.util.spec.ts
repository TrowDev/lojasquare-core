/**
 * String Utility Tests
 */

import {
    capitalize,
    formatCurrency,
    hasValue,
    isValidEmail,
    slugify,
    stripHtml,
    truncate,
} from './string.util';

describe('String Utils', () => {
    describe('stripHtml', () => {
        it('should remove HTML tags from string', () => {
            expect(stripHtml('<b>Test</b>')).toBe('Test');
            expect(stripHtml('<div><p>Hello</p></div>')).toBe('Hello');
        });

        it('should return empty string for empty input', () => {
            expect(stripHtml('')).toBe('');
            expect(stripHtml()).toBe('');
        });

        it('should handle string without HTML tags', () => {
            expect(stripHtml('Plain text')).toBe('Plain text');
        });
    });

    describe('formatCurrency', () => {
        it('should format value as BRL currency', () => {
            expect(formatCurrency(99.90)).toContain('99,90');
            expect(formatCurrency(1000)).toContain('1.000,00');
        });

        it('should return empty string for zero or falsy values', () => {
            expect(formatCurrency(0)).toBe('');
            expect(formatCurrency(null as any)).toBe('');
        });

        it('should format with custom locale and currency', () => {
            const result = formatCurrency(99.90, 'en-US', 'USD');
            expect(result).toContain('$');
            expect(result).toContain('99.90');
        });
    });

    describe('isValidEmail', () => {
        it('should return true for valid emails', () => {
            expect(isValidEmail('test@example.com')).toBe(true);
            expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
            expect(isValidEmail('user+tag@example.com')).toBe(true);
        });

        it('should return false for invalid emails', () => {
            expect(isValidEmail('invalid')).toBe(false);
            expect(isValidEmail('test@')).toBe(false);
            expect(isValidEmail('@example.com')).toBe(false);
            expect(isValidEmail('')).toBe(false);
        });

        it('should return false for null or undefined', () => {
            expect(isValidEmail(null as any)).toBe(false);
            expect(isValidEmail(undefined as any)).toBe(false);
        });
    });

    describe('hasValue', () => {
        it('should return true for non-empty strings', () => {
            expect(hasValue('test')).toBe(true);
            expect(hasValue('a')).toBe(true);
        });

        it('should return false for empty strings', () => {
            expect(hasValue('')).toBe(false);
        });

        it('should return true for non-empty objects', () => {
            expect(hasValue({ key: 'value' })).toBe(true);
        });

        it('should return false for empty objects', () => {
            expect(hasValue({})).toBe(false);
        });

        it('should return true for booleans', () => {
            expect(hasValue(true)).toBe(true);
            expect(hasValue(false)).toBe(true);
        });

        it('should return false for null or undefined', () => {
            expect(hasValue(null)).toBe(false);
            expect(hasValue(undefined)).toBe(false);
        });
    });

    describe('truncate', () => {
        it('should truncate string with ellipsis', () => {
            expect(truncate('abcdefgh', 5)).toBe('ab...');
        });

        it('should not truncate if string is shorter than maxLength', () => {
            expect(truncate('abc', 5)).toBe('abc');
        });

        it('should handle exact length', () => {
            expect(truncate('abcde', 5)).toBe('abcde');
        });
    });

    describe('capitalize', () => {
        it('should capitalize first letter', () => {
            expect(capitalize('hello')).toBe('Hello');
            expect(capitalize('WORLD')).toBe('World');
        });

        it('should return empty string for empty input', () => {
            expect(capitalize('')).toBe('');
        });

        it('should handle single character', () => {
            expect(capitalize('a')).toBe('A');
        });
    });

    describe('slugify', () => {
        it('should generate slug from string', () => {
            expect(slugify('Hello World')).toBe('hello-world');
            expect(slugify('Açúcar Café')).toBe('acucar-cafe');
        });

        it('should remove special characters', () => {
            expect(slugify('Test@#$%')).toBe('test');
        });

        it('should replace multiple spaces with single dash', () => {
            expect(slugify('hello   world')).toBe('hello-world');
        });

        it('should handle leading/trailing spaces', () => {
            const result = slugify('  hello  ');
            expect(result).toContain('hello');
        });
    });
});
});
