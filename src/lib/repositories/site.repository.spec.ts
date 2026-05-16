/**
 * Site Repository Tests
 */

import * as BaseRepository from './base.repository';
import * as SiteRepository from './site.repository';

// Mock BaseRepository
jest.mock('./base.repository');

describe('SiteRepository', () => {
    let mockHttpClient: any;

    beforeEach(() => {
        mockHttpClient = {
            get: jest.fn(),
        };

        (BaseRepository.getHttpClient as jest.Mock).mockReturnValue(mockHttpClient);
        (BaseRepository.buildUrl as jest.Mock).mockImplementation((endpoint) => `https://api.example.com${endpoint}`);
        (BaseRepository.safeGet as jest.Mock).mockImplementation((url, defaultValue) => Promise.resolve(defaultValue));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('loadSiteInfo', () => {
        it('should load site info successfully', async () => {
            const mockSite = { nome: 'Test Site', keyAPI: 'test-key' };
            mockHttpClient.get.mockResolvedValue(mockSite);

            const result = await SiteRepository.loadSiteInfo({
                nomeDominio: 'example.com',
                tipo: 'dominio',
            });

            expect(result).toEqual(mockSite);
            expect(mockHttpClient.get).toHaveBeenCalled();
        });

        it('should return null on error', async () => {
            mockHttpClient.get.mockRejectedValue(new Error('Site not found'));

            const result = await SiteRepository.loadSiteInfo({
                nomeDominio: 'nonexistent.com',
                tipo: 'dominio',
            });

            expect(result).toBeNull();
        });

        it('should log error on failure', async () => {
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            mockHttpClient.get.mockRejectedValue(new Error('Network error'));

            await SiteRepository.loadSiteInfo({
                nomeDominio: 'example.com',
                tipo: 'dominio',
            });

            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });

        it('should build URL with correct parameters', async () => {
            mockHttpClient.get.mockResolvedValue({});

            await SiteRepository.loadSiteInfo({
                nomeDominio: 'mysite',
                tipo: 'nome',
            });

            expect(BaseRepository.buildUrl).toHaveBeenCalledWith(
                expect.stringContaining('nomeDominio=mysite')
            );
            expect(BaseRepository.buildUrl).toHaveBeenCalledWith(
                expect.stringContaining('tipo=nome')
            );
        });
    });

    describe('loadMenu', () => {
        it('should load menu successfully', async () => {
            const mockMenu = [{ id: 1, nome: 'Home', link: '/' }];
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockMenu);

            const result = await SiteRepository.loadMenu();

            expect(result).toEqual(mockMenu);
        });

        it('should return empty array on error', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue([]);

            const result = await SiteRepository.loadMenu();

            expect(result).toEqual([]);
        });
    });

    describe('queryServerStatusMTA', () => {
        it('should query server status successfully', async () => {
            const mockStatus = { online: 10, max: 100 };
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(mockStatus);

            const result = await SiteRepository.queryServerStatusMTA();

            expect(result).toEqual(mockStatus);
        });

        it('should return null on error', async () => {
            (BaseRepository.safeGet as jest.Mock).mockResolvedValue(null);

            const result = await SiteRepository.queryServerStatusMTA();

            expect(result).toBeNull();
        });
    });
});
