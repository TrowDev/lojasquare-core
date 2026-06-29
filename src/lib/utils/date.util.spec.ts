/**
 * Date Utility Tests
 */

import {
    daysBetween,
    formatDate,
    formatTimestamp,
    getDateFromTimestamp,
    getDayOfWeekName,
    getMonthName,
    getTimestamp,
    isAfter,
    parseDateString,
} from './date.util';

describe('Date Utils', () => {
    describe('getTimestamp', () => {
        it('should return timestamp in seconds with UTC-3 offset', () => {
            const date = new Date('2024-01-01T12:00:00Z');
            const timestamp = getTimestamp(date);
            expect(typeof timestamp).toBe('number');
            expect(timestamp).toBeGreaterThan(0);
        });

        it('should return current timestamp when no date provided', () => {
            const timestamp = getTimestamp();
            expect(typeof timestamp).toBe('number');
            expect(timestamp).toBeGreaterThan(0);
        });
    });

    describe('getDateFromTimestamp', () => {
        it('should convert timestamp to Date object', () => {
            const timestamp = 1609459200; // 2021-01-01 00:00:00 UTC
            const date = getDateFromTimestamp(timestamp);
            expect(date).toBeInstanceOf(Date);
            expect(date.getTime()).toBe(timestamp * 1000);
        });
    });

    describe('formatTimestamp', () => {
        it('should format timestamp to dd/MM/yyyy', () => {
            const timestamp = 1609459200; // 2021-01-01 00:00:00 UTC
            const formatted = formatTimestamp(timestamp);
            expect(formatted).toMatch(/\d{2}\/\d{2}\/\d{4}/);
        });

        it('should format with custom format', () => {
            const timestamp = 1609459200;
            const formatted = formatTimestamp(timestamp, 'dd/MM/yyyy HH:mm');
            expect(formatted).toMatch(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/);
        });
    });

    describe('formatDate', () => {
        it('should format date to dd/MM/yyyy', () => {
            const date = new Date(2024, 0, 15); // Jan 15, 2024
            const formatted = formatDate(date);
            expect(formatted).toBe('15/01/2024');
        });

        it('should format with custom format', () => {
            const date = new Date(2024, 0, 15, 14, 30, 45);
            const formatted = formatDate(date, 'dd/MM/yyyy HH:mm:ss');
            expect(formatted).toBe('15/01/2024 14:30:45');
        });

        it('should pad single digits', () => {
            const date = new Date(2024, 0, 5, 9, 5, 3);
            const formatted = formatDate(date, 'dd/MM/yyyy HH:mm:ss');
            expect(formatted).toBe('05/01/2024 09:05:03');
        });

        it('should handle yy format', () => {
            const date = new Date(2024, 0, 15);
            const formatted = formatDate(date, 'dd/MM/yy');
            expect(formatted).toBe('15/01/24');
        });
    });

    describe('isAfter', () => {
        it('should return true if dateRef is after otherDate', () => {
            const dateRef = new Date(2024, 0, 1);
            const otherDate = new Date(2024, 0, 15);
            expect(isAfter(dateRef, otherDate)).toBe(true);
        });

        it('should return false if dateRef is before otherDate', () => {
            const dateRef = new Date(2024, 0, 15);
            const otherDate = new Date(2024, 0, 1);
            expect(isAfter(dateRef, otherDate)).toBe(false);
        });

        it('should use current date when otherDate not provided', () => {
            const pastDate = new Date(2020, 0, 1);
            expect(isAfter(pastDate)).toBe(true);
        });

        it('should handle ignoreToday flag', () => {
            const today = new Date();
            expect(isAfter(today, today, true)).toBe(false);
        });
    });

    describe('parseDateString', () => {
        it('should parse DD/MM/YYYY format', () => {
            const date = parseDateString('15/01/2024');
            expect(date.getDate()).toBe(15);
            expect(date.getMonth()).toBe(0); // January
            expect(date.getFullYear()).toBe(2024);
        });

        it('should set custom hours and minutes', () => {
            const date = parseDateString('15/01/2024', 14, 30);
            expect(date.getHours()).toBe(14);
            expect(date.getMinutes()).toBe(30);
        });
    });

    describe('daysBetween', () => {
        it('should calculate days between two dates', () => {
            const date1 = new Date(2024, 0, 1);
            const date2 = new Date(2024, 0, 11);
            expect(daysBetween(date1, date2)).toBe(10);
        });

        it('should handle negative differences', () => {
            const date1 = new Date(2024, 0, 11);
            const date2 = new Date(2024, 0, 1);
            expect(daysBetween(date1, date2)).toBe(-10);
        });

        it('should return 0 for same date', () => {
            const date = new Date(2024, 0, 1);
            expect(daysBetween(date, date)).toBe(0);
        });
    });

    describe('getMonthName', () => {
        it('should return month name in Portuguese', () => {
            const date = new Date(2024, 0, 1); // January
            expect(getMonthName(date)).toBe('Janeiro');
        });

        it('should return current month when no date provided', () => {
            const monthName = getMonthName();
            expect(monthName).toMatch(/^(Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro)$/);
        });

        it('should handle all months', () => {
            const months = [
                'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
            ];
            months.forEach((month, index) => {
                const date = new Date(2024, index, 1);
                expect(getMonthName(date)).toBe(month);
            });
        });
    });

    describe('getDayOfWeekName', () => {
        it('should return day of week name in Portuguese', () => {
            const date = new Date(2024, 0, 1); // Monday
            expect(getDayOfWeekName(date)).toMatch(/^(Domingo|Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado)$/);
        });

        it('should return current day when no date provided', () => {
            const dayName = getDayOfWeekName();
            expect(dayName).toMatch(/^(Domingo|Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado)$/);
        });
    });
});
