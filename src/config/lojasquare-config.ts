/**
 * Configuration for @lojasquare/core library
 */

export interface LojaSquareConfig {
    /** Base URL for API calls */
    apiBaseUrl: string;

    /** Site identifier (domain or name) */
    siteIdentifier?: string;

    /** Cache TTL in seconds (default: 60) */
    cacheTtlSeconds?: number;

    /** Enable debug logging */
    debug?: boolean;
}

let globalConfig: LojaSquareConfig | null = null;

/**
 * Configure the LojaSquare library
 * Must be called before using any service
 */
export function configureLojaSquare(config: LojaSquareConfig): void {
    globalConfig = {
        cacheTtlSeconds: 60,
        debug: false,
        ...config
    };

    if (globalConfig.debug) {
        console.log('[LojaSquare] Configured with:', globalConfig);
    }
}

/**
 * Get current configuration
 * @throws Error if library not configured
 */
export function getConfig(): LojaSquareConfig {
    if (!globalConfig) {
        throw new Error(
            '[@lojasquare/core] Library not configured. Call configureLojaSquare() first.'
        );
    }
    return globalConfig;
}

/**
 * Check if library is configured
 */
export function isConfigured(): boolean {
    return globalConfig !== null;
}
