/**
 * @lojasquare/core Services
 * All service exports
 */

// Carrinho service
export * as CarrinhoService from './carrinho.service';

// Itens service
export * as ItensService from './itens.service';

// Validation service
export * as ValidationService from './validation.service';

// Auth service
export * as AuthService from './auth.service';

// Site service
export * as SiteService from './site.service';

// Transacoes service
export * as TransacoesService from './transacoes.service';

// Re-export individual functions for convenience
export {
    GATEWAYS_SUPORTADOS, addProductToCart, buildCheckoutDTO, calculateCartTotal,
    calculatePaymentDetails, clearCart, clearCoupon,
    // Carrinho
    createEmptyCart, filterConfiguredGateways, findProductIndex, formatPaymentDetails, generatePaymentLink, getCart, getConfiguredGateways, getMaxQuantity, hasCouponApplied, removeProductFromCart, saveCart, updateItemQuantity, validateCoupon, validateProductRules
} from './carrinho.service';

export {
    countByCategory, createEmptyServer, filterByCategory,
    filterByPriceRange, filterByServer, filterProducts,
    // Itens
    formatProductPrices, getAutoSelectedCategory, getDiscountPercent, getUniqueGroups,
    hasLowStock, isInStock,
    isOnSale, isOutOfStock, loadAllCategories,
    loadCategoriesByServer, loadProductInfo, loadProductsByServer, loadServerData, loadServers, searchProducts, sortByName, sortByPosition,
    sortByPriceAsc,
    sortByPriceDesc, toggleCategorySelection
} from './itens.service';

export {
    ValidationResult, parseClientDataFromArray,
    validateAndParseClientData,
    // Validation
    validateCheckoutClient, validateCouponFormat, validatePlayer
} from './validation.service';

// Transacoes
export { consultarStatusTransacao } from './transacoes.service';

