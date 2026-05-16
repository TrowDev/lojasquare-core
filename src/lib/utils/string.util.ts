/**
 * String Utility - String manipulation functions
 */

/**
 * Strip HTML tags from string
 */
export function stripHtml(input: string = ''): string {
    if (!input) return '';
    return input.replace(/<[^>]*>/g, '').trim();
}

/**
 * Format value as currency
 * @param valor Value to format
 * @param locale Locale code (default: pt-BR)
 * @param currency Currency code (default: BRL)
 */
export function formatCurrency(valor: number, locale = 'pt-BR', currency = 'BRL'): string {
    if (!valor) return '';
    return valor.toLocaleString(locale, { style: 'currency', currency });
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
    if (!email || email.trim() === '') return false;
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(email);
}

/**
 * Check if value exists and is not empty
 */
export function hasValue(obj: unknown): boolean {
    if (typeof obj === 'boolean' || obj) {
        if (typeof obj === 'string') {
            return obj.length > 0 && obj !== '';
        } else if (typeof obj === 'object' && obj !== null) {
            return Object.keys(obj).length > 0;
        }
        return true;
    }
    return false;
}

/**
 * Truncate string with ellipsis
 */
export function truncate(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength - 3) + '...';
}

/**
 * Capitalize first letter
 */
export function capitalize(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Clean CPF string — remove non-digit characters
 */
export function sanitizeCpf(cpf: string): string {
    if (!cpf) return '';
    return cpf
        .replace(/\./g, '')
        .replace(/-/g, '')
        .replace(/\//g, '')
        .replace(/ /g, '')
        .replace(/\D/g, '');
}

/**
 * Generate slug from string
 */
export function slugify(str: string): string {
    return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
}
