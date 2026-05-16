/**
 * @lojasquare/core
 * Core library for LojaSquare frontends
 *
 * Architecture:
 * Frontend -> UseCase -> Service -> Repository -> API
 *
 * This library provides:
 * - Models and interfaces for the LojaSquare platform
 * - Use Cases for orchestration of complex flows
 * - Services with business logic
 * - Repositories for API calls
 * - Utility functions
 */

// Configuration
export { API_ENDPOINTS, buildApiUrl } from './config/api-endpoints';
export { configureLojaSquare, getConfig, isConfigured, LojaSquareConfig } from './config/lojasquare-config';

// Models
export * from './lib/models';

// Use Cases (orchestration layer)
export * from './lib/use-cases';

// Services (business logic)
export * from './lib/services';

// Repositories (API calls)
export * from './lib/repositories';

// Utils
export * from './lib/utils';

// Adapters (for advanced usage)
export { extractErrorMessage, HttpAdapter } from './lib/adapters/http-adapter';
export { BrowserStorageAdapter, getStorageAdapter, MemoryStorageAdapter, setStorageAdapter, StorageAdapter } from './lib/adapters/storage-adapter';

