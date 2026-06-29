/**
 * Test Setup - Global mocks and utilities
 */

import { StorageAdapter } from './lib/adapters/storage-adapter';

/**
 * Mock Storage Adapter for tests
 */
export class MockStorageAdapter implements StorageAdapter {
    private storage = new Map<string, string>();

    getItem(key: string): string | null {
        return this.storage.get(key) || null;
    }

    setItem(key: string, value: string): void {
        this.storage.set(key, value);
    }

    removeItem(key: string): void {
        this.storage.delete(key);
    }

    clear(): void {
        this.storage.clear();
    }
}

/**
 * Create a fresh mock storage for each test
 */
export function createMockStorage(): MockStorageAdapter {
    return new MockStorageAdapter();
}

/**
 * Mock JWT token for tests
 */
export const MOCK_JWT_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c3VhcmlvIjoicGxheWVyMSIsImNsaWVudGVJRCI6MTIzLCJpYXQiOjE2MDk0NTkyMDAsImV4cCI6MTYwOTU0NTYwMH0.test';

/**
 * Mock decoded JWT payload
 */
export const MOCK_JWT_DECODED = {
    usuario: 'player1',
    clienteID: 123,
    iat: 1609459200,
    exp: 1609545600,
};

// Global test timeout
jest.setTimeout(5000);
