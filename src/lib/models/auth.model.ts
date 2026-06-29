/**
 * Auth Models - Authentication interfaces
 */

export interface InfosRegister {
    usuario: string;
    nomeCompleto: string;
    email: string;
    senha: string;
    dataNascimento: string;
    // Optional fields for extended validation
    repetirSenha?: string;
    cpfCnpj?: string;
    tipoDocumento?: 'CPF' | 'CNPJ' | 'EX' | string;
}

export interface InfosLogin {
    username: string;
    password: string;
}

export interface UsuarioInfoDTO {
    siteID: number;
    clienteID: number;
    usuario: string;
    nomeCompleto: string;
    imagem: string;
    email: string;
    contaAtiva: boolean;
    codigoAtivacao: string;
}

export interface JWTDecode {
    siteID: number;
    clienteID: number;
    usuario: string;
    nomeCompleto: string;
    imagem: string;
    email: string;
    contaAtiva: boolean;
    codigoAtivacao: string;
}

export interface LoginResult {
    success: boolean;
    token?: string;
    msg: string;
}

export interface RegisterResult {
    success: boolean;
    status: number;
    msg: string;
}

export interface AuthValidationResult {
    success: boolean;
    info?: 'NOT_LOGIN' | string;
}
