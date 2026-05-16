/**
 * Date Utility - Pure date formatting functions
 * No Angular dependencies for portability
 */

/**
 * Get current timestamp in seconds (with -3h timezone offset for Brazil)
 */
export function getTimestamp(date?: Date): number {
    const d = date ?? new Date();
    const time = (d.getTime() / 1000) - (60 * 60 * 3);
    return Math.floor(time);
}

/**
 * Get Date object from timestamp
 */
export function getDateFromTimestamp(ts: number): Date {
    return new Date(ts * 1000);
}

/**
 * Format timestamp to string
 * @param ts Timestamp in seconds
 * @param format Format string (dd/MM/yyyy HH:mm:ss)
 */
export function formatTimestamp(ts: number, format = 'dd/MM/yyyy'): string {
    const date = getDateFromTimestamp(ts);
    return formatDate(date, format);
}

/**
 * Format date to string
 * @param date Date object
 * @param format Format string
 */
export function formatDate(date: Date, format = 'dd/MM/yyyy'): string {
    const pad = (n: number) => n.toString().padStart(2, '0');

    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear().toString();
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return format
        .replace('dd', day)
        .replace('MM', month)
        .replace('yyyy', year)
        .replace('yy', year.slice(-2))
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
}

/**
 * Check if dateRef is after otherDate
 */
export function isAfter(dateRef: Date, otherDate?: Date, ignoreToday = false): boolean {
    const other = otherDate ?? new Date();
    if (dateRef < other) {
        if (ignoreToday && dateRef.toDateString() === other.toDateString()) {
            return false;
        }
        return true;
    }
    return false;
}

/**
 * Parse date string in DD/MM/YYYY format
 */
export function parseDateString(dateStr: string, hours = 0, minutes = 0): Date {
    const parts = dateStr.split('/');
    const date = new Date(+parts[2], +parts[1] - 1, +parts[0]);
    date.setHours(hours, minutes);
    return date;
}

/**
 * Calculate days between two dates
 */
export function daysBetween(date: Date, otherDate: Date): number {
    const dayMs = 60 * 60 * 24 * 1000;
    const diff = otherDate.getTime() - date.getTime();
    return Math.round(diff / dayMs);
}

/**
 * Get month name in Portuguese
 */
export function getMonthName(date?: Date): string {
    const months = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return months[(date ?? new Date()).getMonth()];
}

/**
 * Get day of week name in Portuguese
 */
export function getDayOfWeekName(date?: Date): string {
    const days = [
        'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
        'Quinta-feira', 'Sexta-feira', 'Sábado'
    ];
    return days[(date ?? new Date()).getDay()];
}
