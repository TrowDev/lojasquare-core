/**
 * API Endpoints Configuration
 * Matches backend API structure
 */

export const API_ENDPOINTS = {
    site: {
        infos: '/sites/infos'
    },
    serverStatus: {
        consultar: '/server-status'
    },
    menus: {
        listar: '/menus'
    },
    noticias: {
        listar: '/noticias?pagina=',
        info: '/noticias/',
        put: '/comentarios',
        total: '/noticias/total'
    },
    hooks: {
        listar: '/hooks'
    },
    servidores: {
        listar: '/servidores'
    },
    categorias: {
        listar: '/categorias'
    },
    produtos: {
        listar: '/produtos',
        info: '/produtos/'
    },
    cupom: {
        validar: '/cupons/'
    },
    gateways: {
        listar: '/gateways/configurados',
    },
    checkout: {
        gerarPagamento: '/checkout'
    },
    cargos: {
        listar: '/cargos'
    },
    equipe: {
        listar: '/equipes'
    },
    regras: {
        listar: '/regras'
    },
    termos: {
        listar: '/termos'
    },
    transacoes: {
        hooks: '/transacoes/hooks',
        statusCart: '/transacoes/status/'
    },
    auth: {
        baseURL: '/clientes',
        login: '/login',
        register: '/register',
        validaToken: '/validaToken'
    },
    clientes: {
        transacoesEntregas: '/clientes/transacoes-entregas',
    }
} as const;

/**
 * Build full API URL
 */
export function buildApiUrl(endpoint: string, baseUrl?: string): string {
    const base = (baseUrl ?? '').replace(/\/$/, '');
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${base}${path}`;
}
