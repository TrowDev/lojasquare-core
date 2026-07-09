# Legenda

- **Site** — Principal/Matriz
- **Servidor** — Filial (unidade do site)
- **Categoria** — Tipo de item
- **API Key** — Chave pública para consultar dados do website

---

# FAQ — LojaSquare Core

---

## 1 — Configuração Inicial

### 1.1. Qual é a URL base da API?

**Resposta:** Use `https://api.lojasquare.net`

---

### 1.2. Como obter a API Key e configurar o `configureRepository`?

O callback `getAuthHeader` do `configureRepository` precisa fornecer a chave pública da API para requisições não autenticadas (usada como `publicAuthHeader` no login). Após o login, o token JWT é utilizado.

**Resposta:** A API Key é retornada **após** o carregamento dos dados do site. Use `SiteService.getApiKey()` para obtê-la.

**Fluxo correto:**
1. Carregar dados do site (`loadSite`)
2. Pegar `keyAPI` do response ou usar `getApiKey()`
3. Configurar `configureRepository` com a chave
4. Fazer chamadas normais com a API Key
5. Após login do usuário, usar JWT apenas em endpoints `v1/clientes/*`

---

### 1.3. Qual é o link do meu site?

**Resposta:** Existem dois links, ambos configuráveis no [Painel da LojaSquare](https://painel.lojasquare.net/pages/config/site):

| Tipo | Onde encontrar |
|------|----------------|
| **Link fixo** | Opção "Domínio Fixo do Site" |
| **Link personalizado** | Seu domínio próprio configurado em "Domínio Personalizado do Site" |

---

### 1.4. Devo usar `window.location.hostname` ou um domínio específico?

**Resposta:**

- **Desenvolvimento local:** Use o link do seu site LojaSquare. Exemplo:
  ```
  https://trowcraft.lojasquare.net
  ```
- **Produção:** Use `location.host` ou `window.location.hostname`.

---

### 1.5. Devo aguardar o carregamento do site antes de outras chamadas?

**Resposta:** Sim. Primeiro faça o carregamento do site (`loadSite`). Os dados retornados incluem a **API Key**, necessária para todas as demais chamadas.

---

## 2 — Cache

### 2.1. Devo salvar dados em cache?

**Resposta:** Sim. Salve cache local no navegador para:
- Loading mais rápido do site
- Evitar chamadas desnecessárias à API

---

## 3 — Servidores e Produtos

### 3.1. Como usar `LoadProductsUseCase.execute(serverId)`? Qual serverId usar?

**Resposta:**

1. Execute `loadServers()` primeiro
2. Se retornar **mais de 1 servidor**: apresente as opções para o usuário escolher. Quando ele clicar em um servidor, filtre os produtos usando o `serverId` correspondente.
3. Se retornar **apenas 1 servidor**: carregue os itens deste servidor automaticamente.

**Importante:**
- Deixe os servidores em destaque para o usuário entender que é necessário selecionar um servidor/filial para ver produtos
- Cada servidor contém uma imagem — priorize exibir a imagem que o usuário configurou para ele

---

### 3.2. Para que servem as categorias dos itens?

**Resposta:** As categorias agrupam itens por "tipo", facilitando a busca do usuário.

**Exemplos:**
- Categoria "Notebooks" → apenas itens de notebook
- Categoria "Ebooks" → apenas itens de ebook

**Recomendação UI/UX:** Encontre uma forma com boas práticas de UI/UX para exibir as categorias e facilitar o uso.

---

### 3.3. Como funciona o filtro de preço?

**Resposta:** Aplique um filtro avançado de preço no site, permitindo que o usuário filtre itens por faixa de preço.

---

## 4 — Itens

### 4.1. Item com 9999 dias de duração — o que significa?

**Resposta:** Significa que o item é **permanente**. Exiba como "Permanente" para melhorar a UX.

---

### 4.2. Como tratar a descrição do item?

**Resposta:** A descrição vem em formato HTML. Opções de exibição:

1. Exibir uma prévia da descrição
2. Botão "Info" / "Detalhes" que abre um modal
3. Link para uma página de detalhes do item

**Atenção:** Renderize o HTML corretamente para não exibir as tags para o usuário.

---

## 5 — Navegação

### 5.1. Como carregar os menus do navbar?

**Resposta:** Carregue os menus a partir do retorno da API. Estrutura do response:

```json
[
    {
        "menuID": 3821,
        "userID": 1402,
        "servidor": "Story2",
        "menu": "Início",
        "posicao": 1,
        "opcoes": {
            "img": "https://i.imgur.com/nFqSi07.png",
            "url": "/",
            "newPag": false
        }
    },
    {
        "menuID": 3822,
        "userID": 1402,
        "servidor": "Story2",
        "menu": "Loja",
        "posicao": 2,
        "opcoes": {
            "img": "https://i.imgur.com/Cet4lxr.png",
            "newPag": false,
            "url": "/itens"
        }
    }
]
```

**Regras de exibição:**
- Exiba o nome do menu (`menu`)
- Ordene seguindo a posição (`posicao`)
- Apresente a imagem do menu (`opcoes.img`)
- Ao clicar, redirecione para a URL indicada (`opcoes.url`)
- Se `opcoes.newPag` for `true`, abra em nova guia

**Customização:** Se o usuário pedir para incluir um menu extra (ex: página de changelog no navbar), faça conforme solicitado.

---

### 5.2. Título da página, logo e imagem de fundo — como obter?

**Resposta:** Ao fazer `loadSite`, o response retorna:

```json
{
    "siteID": 1,
    "userID": 1,
    "nome": "NOME-SITE",
    "dominio": "loja.NOME-SITE.com",
    "detalhes": {
        "template": { ... },
        "corTemplate": { ... },
        "imgs": {
            "logo": "https://imgur.com/u2YdrJH.png",
            "fundo": "https://imgur.com/bTj1eCi.png",
            "favicon": "https://imgur.com/u2YdrJH.png"
        },
        "descricao": "RANKUP",
        "msgs": { ... },
        "limitesPorPag": { ... },
        "ips": {
            "mascarado": "NOME-SITE.com",
            "porta": "25565"
        }
    },
    "bloqueado": false,
    "keyAPI": "XPTO"
}
```

**Dados disponíveis:**
- `nome` — nome do site
- `detalhes.imgs.logo` — logotipo
- `detalhes.imgs.fundo` — imagem de fundo do header
- `detalhes.imgs.favicon` — favicon
- `detalhes.ips.mascarado` — IP do servidor (mascarado)
- `detalhes.ips.porta` — porta do servidor
- `keyAPI` — chave da API

**Sugestão:** Exibir IP e porta na seção do header.

---

## 6 — Carrinho e Checkout

### 6.1. Quais os caminhos possíveis ao clicar em checkout?

**Resposta:** O response do checkout segue este formato:

```json
{
    "code": "data:image/png;base64,xpto",
    "urlPayment": "00020101021226810014br.gov.bcb.pix2559qr.xpto.com/qr/v2/cob/UUID-COB.DEMAIS-DADOS-QRCODE",
    "img": true
}
```

**Comportamento:**

| `img` | Ação |
|-------|------|
| `true` | Exiba um popup (SweetAlert ou similar) com a imagem contida em `code` (geralmente QR Code). Abaixo da imagem, exiba `urlPayment` com um botão **"Copiar"** para o usuário copiar e colar no banco. |
| `false` | Abra uma nova guia levando o usuário ao link de pagamento em `urlPayment`. |

---

## 7 — Autenticação

### 7.1. Cadastro e Login — como funcionam?

**Resposta:** O usuário pode se cadastrar no site para visualizar itens ativados/pendentes e outros dados de usuário. Uma vez cadastrado, fica mais prático adicionar itens ao carrinho e fazer pagamento.

#### Payload de Cadastro

```json
{
    "cpfCnpj": "documento do usuario",
    "dataNascimento": "13/08/2000",
    "email": "email-usuario@gmail.com",
    "nomeCompleto": "nome usuario",
    "repetirSenha": "senha-usuario",
    "senha": "senha-usuario",
    "tipoDocumento": "CPF",
    "usuario": "nickname do usuario"
}
```

**Campos:**
- `dataNascimento` — formato `DD/MM/AAAA`
- `tipoDocumento` — valores possíveis: `CPF`, `CNPJ` ou `EX`

#### Regra de Token

| Tipo de endpoint | Authorization |
|-----------------|---------------|
| Endpoints `v1/clientes/*` | Token **JWT** do usuário logado |
| Demais endpoints | **API Key** (chave pública do site) |

---

### 7.2. Tratamento de erros — Login e Cadastro

**Importante:** Mapeie e trate os erros exibindo a mensagem de forma legível, **nunca** exibindo o JSON completo.

#### Erro de Login

```
HTTP 400
{
    "msg": "cliente_usuario_senha_invalidos",
    "message": "Usuário ou Senha não encontrados."
}
```

**Tratamento:** Exiba a mensagem: _"Usuário ou Senha não encontrados."_

---

#### Erro de Cadastro

```
HTTP 400
{
    "msg": "valor_numerico_invalido",
    "ops": {
        "msg": "dt_nascimento_invalida",
        "dtNascimento": "2000-08-13",
        "timestamp": null
    }
}
```

**Tratamento:** Exiba a mensagem de erro amigável correspondente ao `ops.msg` (ex: _"Data de nascimento inválida"_).

---

## 8 — Checklist de Fluxo (Ordem de Execução)

1. `configureRepository` com `getAuthHeader` (retorna API Key após load)
2. Carregar dados do site (`loadSite`)
3. Obter API Key (`getApiKey()` ou `response.keyAPI`)
4. Salvar dados em cache local (navegador)
5. Carregar servidores (`loadServers()`)
6. Exibir servidores — usuário seleciona ou carrega automático se só 1
7. Carregar produtos do servidor selecionado (`LoadProductsUseCase.execute(serverId)`)
8. Carregar menus do navbar (response da API de menus)
9. Exibir categorias e filtros de preço
10. Fluxo de carrinho → checkout → pagamento
11. Autenticação (cadastro/login) disponível para usuários
