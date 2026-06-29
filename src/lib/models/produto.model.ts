/**
 * Product Models - Products and catalog interfaces
 */

export interface Produtos {
    produtoID: number;
    userID: number;
    servidor: string;
    produto: string;
    grupo: string;
    estoque: number;
    quantidadeMaxima: number;
    valor: number;
    valorStr?: string;
    dias: number;
    posicao: number;
    subServidor: number;
    categoria: number;
    outros: ProdutosDetalhes;
}

export interface ProdutosDetalhes {
    descricao: string;
    imagem: string;
    precoAntigo?: number;
    precoAntigoStr?: string;
}

export interface Servidores {
    serverID: number;
    userID: number;
    servidor: string;
    imagem: string;
    token: string;
    criadoEm: number;
}

export interface Categorias {
    categoriaID: number;
    userID: number;
    categoria: string;
    imagem: string;
    posicao: number;
    servidor: number;
    servidorID?: number; // Alias for compatibility
}
