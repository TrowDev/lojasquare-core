# Models

Interfaces e tipos de dados da `@lojasquare/core`.

## Quando Usar

Importe as interfaces conforme necessidade nos Services, Use Cases e componentes. Os models são compartilhados entre todas as camadas e garantem consistência de tipos.

---

## auth.model.ts

Interfaces de autenticação.

```typescript
// Credenciais de login
interface InfosLogin {
  username: string;
  password: string;
}

// Dados de registro
interface InfosRegister {
  usuario: string;
  nomeCompleto: string;
  email: string;
  senha: string;
  dataNascimento: string;
  repetirSenha?: string;
  cpfCnpj?: string;
  tipoDocumento?: 'CPF' | 'CNPJ' | 'EX' | string;
}

// Informações do usuário (da API)
interface UsuarioInfoDTO {
  siteID: number;
  clienteID: number;
  usuario: string;
  nomeCompleto: string;
  imagem: string;
  email: string;
  contaAtiva: boolean;
  codigoAtivacao: string;
}

// Payload decodificado do JWT
interface JWTDecode {
  siteID: number;
  clienteID: number;
  usuario: string;
  nomeCompleto: string;
  imagem: string;
  email: string;
  contaAtiva: boolean;
  codigoAtivacao: string;
}

// Resultado de login
interface LoginResult {
  success: boolean;
  token?: string;
  msg: string;
}

// Resultado de registro
interface RegisterResult {
  success: boolean;
  status: number;
  msg: string;
}

// Resultado de validação de autenticação
interface AuthValidationResult {
  success: boolean;
  info?: 'NOT_LOGIN' | string;
}
```

---

## carrinho.model.ts

Interfaces do carrinho de compras e checkout.

```typescript
// Carrinho completo
interface Carrinho {
  quantidade: number;            // Produtos distintos
  itens: ItemCarrinho[];         // Lista de itens
  dadosPagamento: DadosPagamento; // Detalhes de pagamento
}

// Item no carrinho
interface ItemCarrinho {
  info: Produtos;                // Dados do produto
  id_produto: number;            // ID do produto
  quantidade: number;            // Quantidade
  cupomAplicado?: boolean;       // Se cupom foi aplicado
}

// Dados de pagamento
interface DadosPagamento {
  servidor: string;
  cupomUsado?: string | null;
  cupomDesconto: number;
  descontoTipo?: 'PORCENTAGEM' | 'VALOR';
  valorTotalOriginal: number;
  valorTotal: number;
  valorDesconto: number;
  carrinhoAtualizado: CartDTO[];
}

// Item do carrinho atualizado (após cupom)
interface CartDTO {
  id_produto: number;
  quantidade: number;
  valorOriginal: number;
  valorUnitario: number;
  valorTotalProduto: number;
  descontoDoProduto: number;
  grupo: string;
  subServidor: string;
}

// Gateway de pagamento
interface GatewayInfo {
  tipo: string;
  imagem: string;
  pedirDadosComprador?: boolean;
}

// Resposta de pagamento
interface PagamentoDTO {
  urlPayment: string;
  code: string;
  img?: boolean;
  autoActive?: boolean;
  error?: string;
  message?: string;
}

// DTO para requisição de checkout
interface CheckoutDTO {
  carrinho: CheckoutCartDTO[];
  gateway: string;
  player: string;
  cupomON?: string;
  debug?: boolean;
  cliente?: CheckoutClienteDTO;
  redirectURL?: CheckoutRedirectURLDTO;
}

// Item do carrinho no DTO
interface CheckoutCartDTO {
  id_produto: number;
  quantidade: number;
}

// Dados do cliente no checkout
interface CheckoutClienteDTO {
  clienteID: number;
  nome?: string;
  sobrenome?: string;
  cpf?: string;
  telefone?: number;
  email?: string;
}

// URLs de redirect
interface CheckoutRedirectURLDTO {
  returnURL: string;
  cancelURL: string;
  pendenteURL?: string;
}

// Detalhes do jogador
interface PlayerUserDetails {
  nome: string;
  clienteID: number;
  logado?: boolean;
}

// Resultado de validação de cupom
interface CouponValidationResult {
  error?: string;
  dadosPagamento?: DadosPagamento;
}
```

---

## produto.model.ts

Interfaces do catálogo de produtos.

```typescript
interface Produtos {
  produtoID: number;
  userID: number;
  servidor: string;
  produto: string;
  grupo: string;
  estoque: number;           // -1 = ilimitado
  quantidadeMaxima: number;  // 0 = sem limite
  valor: number;
  valorStr?: string;         // Formatado (ex: "R$ 10,00")
  dias: number;
  posicao: number;
  subServidor: number;
  categoria: number;
  outros: ProdutosDetalhes;
}

interface ProdutosDetalhes {
  descricao: string;
  imagem: string;
  precoAntigo?: number;
  precoAntigoStr?: string;
}

interface Servidores {
  serverID: number;
  userID: number;
  servidor: string;
  imagem: string;
  token: string;
  criadoEm: number;
}

interface Categorias {
  categoriaID: number;
  userID: number;
  categoria: string;
  imagem: string;
  posicao: number;
  servidor: number;
  servidorID?: number; // Alias para compatibilidade
}
```

---

## site.model.ts

Interfaces de configuração do site.

```typescript
// Site
interface Site {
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

// Identificação do site
interface IdentificaSite {
  nomeDominio: string;
  tipo: 'nome' | 'dominio';
}

// Menu
interface Menu {
  menuID: number;
  userID: number;
  servidor: string;
  menu: string;
  posicao: number;
  opcoes: MenuInterface;
}

interface MenuInterface {
  img: string;
  url: string;
  newPag: boolean;
}

// Status do servidor
interface StatusServer {
  online: boolean;
  players: { on: number; max: number };
  ping: number;
  status: 'Online' | 'Offline';
  statusMsg?: string;
  serverIP: string;
}

// Detalhes do Site
interface DetalhesSite {
  template?: TemplateOptions;
  corTemplate?: CoresDTO[];
  imgs?: ImgOptions;
  descricao?: string;
  msgs?: MsgOptions;
  limitesPorPag?: LimitOptions;
  ips?: IPOptions;
}

// Cores do template
interface CoresDTO {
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

interface CoresFormatoDTO {
  corComMouse: string;
  corSemMouse: string;
  corBorda: string;
}

// Mensagens do site (MsgOptions possui sub-objetos para cada seção)
interface MsgOptions {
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

// Demais interfaces de opções (MsgOptionsLoja, MsgOptionsCarrinho, etc.)
// detalhadas em src/lib/models/site.model.ts
```
