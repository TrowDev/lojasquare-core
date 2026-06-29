/**
 * Validation Utility - Common validation functions
 */

/**
 * Validate CPF (Brazilian ID)
 */
export function isValidCPF(cpf: string): boolean {
    const cleanCpf = cpf.replace(/\D/g, '');

    if (cleanCpf.length !== 11) return false;

    // Check for known invalid patterns
    if (/^(\d)\1{10}$/.test(cleanCpf)) return false;

    // Validate check digits
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += parseInt(cleanCpf.charAt(i)) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCpf.charAt(9))) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += parseInt(cleanCpf.charAt(i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCpf.charAt(10))) return false;

    return true;
}

/**
 * Validate if string is not empty
 */
export function isNotEmpty(value: string | null | undefined): boolean {
    return value !== null && value !== undefined && value.trim().length > 0;
}

/**
 * Validate if number is positive
 */
export function isPositive(value: number): boolean {
    return typeof value === 'number' && !isNaN(value) && value > 0;
}

/**
 * Validate if number is within range
 */
export function isInRange(value: number, min: number, max: number): boolean {
    return typeof value === 'number' && !isNaN(value) && value >= min && value <= max;
}

/**
 * Validate username format (alphanumeric and underscore)
 */
export function isValidUsername(username: string, minLength = 3, maxLength = 16): boolean {
    if (!username) return false;
    const length = username.length;
    if (length < minLength || length > maxLength) return false;
    return /^[a-zA-Z0-9_]+$/.test(username);
}

/**
 * Validate password strength
 */
export function isStrongPassword(password: string, minLength = 6): boolean {
    if (!password || password.length < minLength) return false;
    return true; // Basic check, can be extended
}

/**
 * Format CPF with mask
 */
export function formatCPF(cpf: string): string {
    const clean = cpf.replace(/\D/g, '');
    if (clean.length !== 11) return cpf;
    return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

/**
 * Format phone with mask
 */
export function formatPhone(phone: string): string {
    const clean = phone.replace(/\D/g, '');
    if (clean.length === 11) {
        return clean.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    if (clean.length === 10) {
        return clean.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return phone;
}
