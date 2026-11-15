# Legenda:
- Site - Principal/Matriz
- Servidor - Filial
- Categoria - Tipo de item
- API Key - Chave publica para consultar dados do website

# FAQ:
1. Qual é a URL base da API? (por exemplo, https://api.lojasquare.net/v1 ou outra)<br>
Resposta: Use https://api.lojasquare.net

2. Para o método `configureRepository`, o callback `getAuthHeader` precisa fornecer a chave pública da API para requisições não autenticadas (ela é usada como `publicAuthHeader` no login). Após o login, o token JWT é utilizado. Você conhece a chave da API ou ela será obtida com `SiteService.getApiKey()` após o carregamento do site?<br>
Resposta: A 'Api Key' vai retornar depois que fizer o carregamento dos dados do site. Você poderá usar o getApiKey() para encontrá-la.

3. Qual é o link do meu site?<br>
Resposta: Tem o link fixo e o link personalizado - com seu domínio próprio -, ambos no [Painel da LojaSquare](https://painel.lojasquare.net/pages/config/site). <br>
O link fixo você encontra na opção 'Domínio Fixo do Site'.<br>
O link personalizado, é o seu domínio próprio, que você configurou em 'Domínio Personalizado do Site'.<br>

4. A biblioteca espera um nome de host para identificar o site — deve ser `window.location.hostname` ou um domínio específico?<br>
Resposta: Para desenvolvimento local, pode usar o link do seu site da LojaSquare.
Exemplo:
```
https://trowcraft.lojasquare.net
```
Quando estiver disponibilizando seu site em produção, use `location.host` ou `window.location.hostname`.


4. Para `LoadProductsUseCase.execute(serverId)` — qual deve ser o `serverId` padrão? (o primeiro obtido com `loadServers()`?)<br>
Resposta: Primeiro execute o loadServers(); se retornar mais de um servidor, apresente as opções para o usuário escolher qual deseja visualizar. E então, quando ele clicar, faça o filtro usando o serverId que ele clicou. Se tiver apenas 1 servidor, então carregue os itens deste servidor. Neste caso, deixe os servidores em destaque, para o usuário entender que para aparecer os produtos, é necessário selecionar algum servidor/filial. O servidor contem uma imagem, priorize apresentar o servidor com a imagem que o usuario configurou para ele.

5. Devo aguardar o carregamento do site para seguir com as chamadas das outras APIs?<br>
Resposta: Sim, faça primeiro o carregamento do site, pois com os dados retornados do site, voce terá a 'Key Api' para usar nas demais chamadas.

6. Devo salvar os dados em cache?<br>
Resposta: Sim, salve um cache local no navegador para viabilizar um loading mais rápido do site - e evitar chamadas desnecessarias à API.

7. Quando o o item tem 9999 dias de duração, o que significa?<br>
Resposta: Significa que o item é 'Permanente', exiba-o como permanente. Para melhorar a UX.

8. Sobre a descrição do item, como devo trata-la?<br>
Resposta: Voce pode exibir uma previa da descrição, ou apresentar um botão de "Info"/Detalhes e o usuario ao clicar pode ver um modal ou pode ser levado até uma página de detalhes do item. Só é importante ter ciencia que os detalhes vem no formato HTML, então ao exibir, carregue corretamente o html para não aparecer as tags para o usuario.

9. Ao adicionar o item ao carrinho e ir clicar em checkout, quais são os caminhos possiveis?<br>
Resposta: O response será algo como: 
```
{
    "code": "data:image/png;base64,xpto",
    "urlPayment": "00020101021226810014br.gov.bcb.pix2559qr.xpto.com/qr/v2/cob/UUID-COB.DEMAIS-DADOS-QRCODE",
    "img": true
}
```
É importante notar que, se o response trouxe o atributo 'img' com true, voce deve exibir um popup (sweetalert ou o que for mais adequado) com a imagem contida em 'code'. Vale ressaltar que abaixo da imagem (geralmente qrcode) pode ser interessante exibir o urlPayment com um botão de 'Copiar' para o usuario copiar e colar direto no banco.

<br>

Se 'img' retornar false, então voce deve abrir uma nova guia para levar o usuario até o link de pagamento, proveniente de 'urlPayment'. 

10. Há também as categorias dos itens, pra que servem?<br>
Resposta: As categorias aglomeram os itens por "tipo", assim facilitando para o usuário o que ele quer buscar. Exemplo: Categoria de notebooks -> O usuario vai encontrar itens de notebook. Categorias de Ebooks, o usuario vai encontrar somente os itens de ebooks.

Encontre uma forma, com boas praticas de UI/UX, de exibir a categoria para o usuario afim de facilitar o uso.

11. Filtro de preço, como funciona?<br>
Resposta: Voce pode aplicar no site um filtro avançado de preço, onde o usuario pode filtrar pela faixa de preço dos itens.

12. Como devo fazer o loading dos menus no navbar?<br>
Resposta: Faça o carregamento dos menus à partir do retorno da API. Response atual:
```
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
Neste caso, exiba o nome do menu, ordene seguindo a posição, apresente a imagem daquele menu e ao clicar, redirecione para a URL que o menu indica. Se o atributo 'newPag' for 'true', significa que o usuário deseja abrir este menu em uma nova guia.<br>

Se o usuário pedir para incluir algum menu a mais - exemplo: Crie uma nova pagina de changelog e adicione no navbar -, faça conforme solicitado.

13. E o Titulo da pagina, logo e imagem de fundo?<br>
Resposta: Ao fazer o load do site, é retornado no response vários detalhes como:
```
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
Neste retorno voce pode obter: 'nome' (nome do site), detalhes.imgs (imagens do site, logo, favicon, fundo do header), informações sobre o IP do servidor e a porta - pode ser interessante exibir na secção do header.

14. Cadastro e Login, como funciona?
Resposta: O usuario pode se cadastrar no seu site, para conseguir visualizar itens ativados/pendentes, entre outros dados - comuns do usuario.

Para se cadastrar, o payload correto a ser enviado seria, por exemplo:
```
{
    "cpfCnpj": "documento do usuario"
    "dataNascimento": "13/08/2000" -- no formato DD/MM/ANO
    "email": "email-usuario@gmail.com"
    "nomeCompleto": "nome usuario"
    "repetirSenha": "senha-usuario"
    "senha": "senha-usuario"
    "tipoDocumento": "CPF" -- CPF, CNPJ ou EX
    "usuario": "nickname do usuario"
}
```

Uma vez cadastrado, fica mais prático para o usuário adicionar itens ao carrinho e fazer o pagamento.

Importante: O token JWT do usuário logado só deve ser utilizado nas chamadas com endpoint 'v1/clientes/*'; nas demais chamadas, continue usando no campo Authorization a 'Key Api'.

---

Mapeie na documentação de login como tratar os erros - exibindo a mensagem bonita, ao inves de exibir o json completo.

Ao realizar login, recebi o erro:
HTTP 400: {"msg":"cliente_usuario_senha_invalidos","message":"Usuário ou Senha não encontrados."}

Ao realizar o cadastro, recebi o erro:
HTTP 400: {"msg":"valor_numerico_invalido","ops":{"msg":"dt_nascimento_invalida","dtNascimento":"2000-08-13","timestamp":null}}
