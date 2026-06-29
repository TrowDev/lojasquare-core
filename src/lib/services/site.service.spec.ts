/**
 * Site Service Tests
 */

import { createMockStorage } from '../../test-setup';
import { Site } from '../models/site.model';
import {
    cacheSite,
    clearSiteCache,
    formatPlayerCount,
    getApiKey,
    getCachedSite,
    getSiteName,
    getStatusMessage,
    identifySite,
    isSiteBlocked,
} from './site.service';

describe('SiteService', () => {
    let storage: ReturnType<typeof createMockStorage>;

    beforeEach(() => {
        storage = createMockStorage();
    });

    const mockSite: Site = {
        nome: 'Test Site',
        keyAPI: 'test-key',
        bloqueado: false,
        expirou: false,
        detalhes: {
            corTemplate: {
                fundo: { corBorda: '#000' },
            },
        },
    } as any;

    describe('identifySite', () => {
        it('should identify localhost', () => {
            const result = identifySite('localhost');
            expect(result.nomeDominio).toBe('TrowCraft');
            expect(result.tipo).toBe('nome');
        });

        it('should identify lojasquare subdomain', () => {
            const result = identifySite('mysite.lojasquare.net');
            expect(result.nomeDominio).toBe('mysite');
            expect(result.tipo).toBe('nome');
        });

        it('should identify custom domain', () => {
            const result = identifySite('example.com');
            expect(result.nomeDominio).toBe('example.com');
            expect(result.tipo).toBe('dominio');
        });

        it('should handle empty hostname', () => {
            const result = identifySite('');
            expect(result.nomeDominio).toBe('TrowCraft');
        });
    });

    describe('getCachedSite', () => {
        it('should return cached site when valid', () => {
            cacheSite('test', mockSite, 60, storage);
            const cached = getCachedSite('test', storage);
            expect(cached).toEqual(mockSite);
        });

        it('should return null when cache expired', () => {
            cacheSite('test', mockSite, -1, storage);
            const cached = getCachedSite('test', storage);
            expect(cached).toBeNull();
        });

        it('should return null when no cache exists', () => {
            const cached = getCachedSite('test', storage);
            expect(cached).toBeNull();
        });
    });

    describe('cacheSite', () => {
        it('should cache site with TTL', () => {
            cacheSite('test', mockSite, 60, storage);
            expect(storage.getItem('site_test')).toBeTruthy();
            expect(storage.getItem('vida_util')).toBeTruthy();
        });
    });

    describe('clearSiteCache', () => {
        it('should clear site cache', () => {
            cacheSite('test', mockSite, 60, storage);
            clearSiteCache('test', storage);
            expect(getCachedSite('test', storage)).toBeNull();
        });
    });

    describe('getApiKey', () => {
        it('should return API key from site', () => {
            expect(getApiKey(mockSite)).toBe('test-key');
        });

        it('should return undefined when no key', () => {
            const site = { ...mockSite, keyAPI: undefined };
            expect(getApiKey(site)).toBeUndefined();
        });
    });

    describe('isSiteBlocked', () => {
        it('should return true when site is blocked', () => {
            const site = { ...mockSite, bloqueado: true };
            expect(isSiteBlocked(site)).toBe(true);
        });

        it('should return true when site expired', () => {
            const site = { ...mockSite, expirou: true };
            expect(isSiteBlocked(site)).toBe(true);
        });

        it('should return false when site is active', () => {
            expect(isSiteBlocked(mockSite)).toBe(false);
        });
    });

    describe('getSiteName', () => {
        it('should return site name', () => {
            expect(getSiteName(mockSite)).toBe('Test Site');
        });

        it('should return empty string when no name', () => {
            const site = { ...mockSite, nome: '' };
            expect(getSiteName(site)).toBe('');
        });
    });

    describe('formatPlayerCount', () => {
        it('should format player count text', () => {
            const result = formatPlayerCount('@on/@max online', 10, 100);
            expect(result).toBe('10/100 online');
        });

        it('should replace multiple placeholders', () => {
            const result = formatPlayerCount('Players: @on (Max: @max)', 5, 50);
            expect(result).toBe('Players: 5 (Max: 50)');
        });
    });

    describe('getStatusMessage', () => {
        it('should return online message when online', () => {
            const result = getStatusMessage(true, { online: 'Online', offline: 'Offline' });
            expect(result).toBe('Online');
        });

        it('should return offline message when offline', () => {
            const result = getStatusMessage(false, { online: 'Online', offline: 'Offline' });
            expect(result).toBe('Offline');
        });
    });
});
