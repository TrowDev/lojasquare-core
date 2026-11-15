/**
 * @lojasquare/core Repositories
 * All repository exports
 */

// Base repository
export {
    buildUrl, configureRepository, getHttpClient, getRepositoryConfig, HttpClient,
    RepositoryConfig, safeGet,
    safePost
} from './base.repository';

// Itens repository
export * as ItensRepository from './itens.repository';

// Carrinho repository
export * as CarrinhoRepository from './carrinho.repository';

// Transacoes repository
export * as TransacoesRepository from './transacoes.repository';

// Site repository
export * as SiteRepository from './site.repository';

// Auth repository
export * as AuthRepository from './auth.repository';

// Content repository (equipe, regras, noticias, termos, hooks)
export * as ContentRepository from './content.repository';
