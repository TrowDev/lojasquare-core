/**
 * Site Models - Core interfaces for site configuration
 */

export interface Site {
    idSite?: number;
    idUser?: number;
    nome?: string;
    dominio?: string;
    detalhes?: DetalhesSite;
    encerraEm?: number;
    ultimoAviso?: number;
    bloqueado?: boolean;
    keyAPI?: string;
    expirou?: boolean;
}

export interface TemplateOptions {
    template?: string;
    noticias?: string;
    jogo?: string;
    loja?: string;
}

export interface ImgOptions {
    logo?: string;
    fundo?: string;
    favicon?: string
}

export interface MsgOptions {
    loja: MsgOptionsLoja;
    carrinho: MsgOptionsCarrinho;
    regras: MsgOptionsRegras;
    login: MsgOptionsLogin;
    conta: MsgOptionsConta;
    noticias: MsgOptionsNoticias;
    termos: string;
    header: MsgOptionsHeader;
    finalizado: MsgOptionsFinalizado;
    home: MsgOptionsHome;
}

export interface MsgOptionsLoja {
    itens: string;
    categorias: string;
    ultimasUnidades: string;
    estoqueEsgotado: string;
    btnEsgotado: string;
    btnDoar: string;
    btnDetalhes: string;
    addAoCarrinho: string;
    btnItemNoCarrinho: string;
    btnContinuarComprando: string;
    btnIrParaCarrinho: string;
    servidores: {
        titulo: string;
        subtitulo: string;
        btnSelecionar: string;
    }
}

export interface MsgOptionsCarrinho {
    tabela: {
        produto: string;
        preco: string;
        duracao: string;
        quantidade: string;
        acoes: string;
    };
    dados: {
        titulo: string;
        placeholder: string;
        btnDoar: string;
        aviso_preencher_cupom: string;
        cupom_aplicado: string;
        cupom_removido: string;
    };
    leuTermos: {
        titulo: string;
        texto: string;
        btnConcordo: string;
        msgConfirmarTermos: string;
    };
    pagamentos: {
        titulo: string;
        mensagem: string;
    };
    informe_usuario: string;
    aviso: string;
    estoqueIndisponivel: string;
    quantidadeMaxima: string;
}

export interface MsgOptionsRegras {
    aviso: string;
    regra: string;
    descricao: string;
    punicao: string;
}

export interface MsgOptionsLogin {
    informe_usuario: string;
    textoBtn: {
        login: string;
        registrar: string;
        aguarde: string;
    };
    links: {
        cadastrarUsuario: string;
        fazerLogin: string;
    };
    labels: {
        login: string;
        senha: string;
    };
    placeholder: {
        usuario: string;
        senha: string;
        nomeCompleto: string;
        email: string;
        cpf: string;
        dataNascimento: string;
    };
}

export interface MsgOptionsConta {
    menu: {
        dashboard: string;
        titulo: string;
        perfil: string;
        pedidos: string;
        encerrarSessao: string;
    };
    dashboard: {
        bemVindo: string;
    };
    pedidos: {
        txtNenhumPedidoEncontrado: string;
        txtUltimoPedido: string;
        txtMeusPedidos: string;
        filtrarPor: string;
        tabela: {
            numeroPedido: string;
            status: string;
            data: string;
            formaPagamento: string;
            produto: string;
            subServidor: string;
            dias: string;
            quantidade: string;
            valorUnitario: string;
            detalhesPedido: string;
        };
        statusEntrega: {
            entregue: string;
            naoEntregue: string;
        };
    };
}

export interface MsgOptionsNoticias {
    btnExpandir: string;
    comentarioAdicionado: string;
    comentarioPublicado: string;
    falhaAoComentar: string;
}

export interface MsgOptionsHeader {
    playersOnline: string;
    statusServidor: {
        online: string;
        offline: string;
    };
    informacao: string;
}

export interface MsgOptionsFinalizado {
    pagamento: {
        aprovado: string;
        negado: string;
        pendente: string;
        erro: string;
        info_qrcode: string;
    };
}

export interface MsgOptionsHome {
    metaDaLoja: string;
    topDoadores: string;
    ultimasVendas: string;
}

export interface LimitOptions {
    produtos?: number;
    noticias?: number;
}

export interface IPOptions {
    mascarado?: string;
    numerico?: string;
    porta?: number;
}

export interface DetalhesSite {
    template?: TemplateOptions;
    corTemplate?: CoresDTO[];
    imgs?: ImgOptions;
    descricao?: string;
    msgs?: MsgOptions;
    limitesPorPag?: LimitOptions;
    ips?: IPOptions
}

export interface CoresFormatoDTO {
    corComMouse: string;
    corSemMouse: string;
    corBorda: string;
}

export interface CoresDTO {
    menu: CoresFormatoDTO;
    bComprar: CoresFormatoDTO;
    bDetalhes: CoresFormatoDTO;
    bCopiar: CoresFormatoDTO;
    bPaginacao: CoresFormatoDTO;
    txtPaginacao: CoresFormatoDTO;
    msgServidores: CoresFormatoDTO;
    noticia: CoresFormatoDTO;
    twitter: CoresFormatoDTO;
    msgLoja: CoresFormatoDTO;
    msgCheckout: CoresFormatoDTO;
    msgLogin: CoresFormatoDTO;
    msgRegras: CoresFormatoDTO;
    fundo: CoresFormatoDTO;
    categorias: CoresFormatoDTO;
    txtCategorias: CoresFormatoDTO;
    precoItem: CoresFormatoDTO;
    precoAntigoItem: CoresFormatoDTO;
    fundoItem: CoresFormatoDTO;
    entregaOK: CoresFormatoDTO;
    entregaNOK: CoresFormatoDTO;
    infoHeader: CoresFormatoDTO;
}

export interface Menu {
    menuID: number;
    userID: number;
    servidor: string;
    menu: string;
    posicao: number;
    opcoes: MenuInterface;
}

export interface MenuInterface {
    img: string;
    url: string;
    newPag: boolean;
}

export interface StatusServer {
    online: boolean;
    players: {
        on: number;
        max: number;
    };
    ping: number;
    status: 'Online' | 'Offline';
    statusMsg?: string;
    serverIP: string;
}

export interface LSQueryServerResponse {
    online: boolean;
    players: {
        max: number;
        on: number;
    };
    ping: number;
}

export interface OpsBlockDTO {
    erro: number;
    msgPrincipal: string;
}

export interface IdentificaSite {
    nomeDominio: string;
    tipo: 'nome' | 'dominio';
}
