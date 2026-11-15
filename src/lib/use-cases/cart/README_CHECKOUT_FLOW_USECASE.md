# CheckoutFlowUseCase

Orquestrador completo do fluxo de checkout com integração de UI. Lida com wizard de dados do comprador, validação, chamada de API e tratamento do resultado (aprovado, redirect, PIX).

**Arquivo:** `src/lib/use-cases/cart/checkout-flow.use-case.ts`

**Services usados:** `ValidationService` (parseClientDataFromArray)

**Use Cases usados:** `CheckoutUseCase`

---

## Quando Usar

Componentes de checkout que precisam orquestrar todo o fluxo incluindo coleta de dados do comprador, progress bar e tratamento de pagamento PIX.

---

## Funções

### executarCheckout

Função principal que orquestra todo o fluxo.

```typescript
async function executarCheckout(
  callbacks: CheckoutFlowCallbacks,
  params: {
    gateway: GatewayInfo;
    player: PlayerUserDetails;
    leuTermos: boolean;
  }
): Promise<PagamentoDTO | undefined>
```

**Retorno:** `paymentData` do checkout (inclui `cart_id` para consultar o status) quando o pagamento é gerado; `undefined` quando o fluxo é interrompido ou falha.

### determinePaymentAction

Decide qual ação de UI tomar baseado no resultado do pagamento.

```typescript
function determinePaymentAction(ret: PagamentoDTO): PaymentAction

type PaymentAction = 'approved' | 'redirect' | 'pix';
```

| Condição | Ação |
|----------|------|
| `ret.autoActive === true` | `'approved'` |
| `ret.img === false` | `'redirect'` |
| `ret.img === true` | `'pix'` |

**Response checkout (`PagamentoDTO`):**
```json
{
    "code": "data:image/png;base64,...",
    "urlPayment": "00020101021226810014br.gov.bcb.pix...",
    "img": true
}
```

**Regra de exibição:**
- `img === true`: exibir popup com QR code (`code`). Abaixo, exibir `urlPayment` com botão **"Copiar"** para o usuário colar no banco
- `img === false`: abrir nova guia com `urlPayment`

### getCopiaColaHtml

Gera HTML para exibição do PIX "copia e cola" com progress bar.

```typescript
function getCopiaColaHtml(msg: string, urlPayment: string): string
```

### startProgressBar

Inicia contagem regressiva visual com progress bar.

```typescript
function startProgressBar(
  durationSeconds?: number,  // default: 300 (5 min)
  barId?: string,            // default: 'progress-bar'
  textId?: string            // default: 'progress-text'
): () => void  // retorna função stop
```

---

## Constantes

### CHECKOUT_WIZARD_STEPS

Passos do wizard de coleta de dados do comprador:

```typescript
const CHECKOUT_WIZARD_STEPS = [
  { title: 'Qual seu nome?', text: 'Informe seu primeiro nome.' },
  { title: 'Qual seu sobrenome?', text: 'Informe seu último nome.' },
  { title: 'Qual seu CPF?', text: 'Informe o seu CPF.' },
  { title: 'Qual seu celular?', text: 'Informe seu celular.' },
  { title: 'Qual seu e-mail?', text: 'Informe seu e-mail.' }
];
```

### PAYMENT_DEFAULT_MESSAGES

Mensagens padrão em português:

```typescript
const PAYMENT_DEFAULT_MESSAGES = {
  approved: 'Pagamento aprovado.',
  infoQrcode: 'Abra o aplicativo e escaneie o QR Code acima.',
  error: 'Não foi possível processar seu pedido no momento. Tente novamente mais tarde!'
};
```

---

## Callbacks

```typescript
interface CheckoutFlowCallbacks {
  showLoading: () => void;
  hideLoading: () => void;
  showError: (title: string, message: string) => void;
  showBuyerDataWizard: (steps: Array<{ title: string; text: string }>) => Promise<string[] | null>;
  clearCart: () => Promise<void>;
  showApprovedMessage: (message: string) => void;
  redirectToPaymentUrl: (url: string) => void;
  showPixQrCode: (params: {
    ret: PagamentoDTO;
    dataPayment: CheckoutDTO;
    msg: string;
    onCopied?: () => void;
  }) => void;
}
```

---

## Exemplo de Uso (Angular)

```typescript
import { CheckoutFlowUseCase } from '@lojasquare/core';

await CheckoutFlowUseCase.executarCheckout(
  {
    showLoading: () => this.gerando = true,
    hideLoading: () => this.gerando = false,
    showError: (t, m) => this.alertUtil.fire(t, m, 'error'),
    showBuyerDataWizard: (steps) => this._showWizard(steps),
    clearCart: () => this.carrinhoService.clearCarrinho(),
    showApprovedMessage: (m) => this.alertUtil.fire('Sucesso!', m, 'success'),
    redirectToPaymentUrl: (u) => {
      this.redirectUtil.navigate('/', 1);
      this.redirectUtil.open(u, true);
    },
    showPixQrCode: (p) => this._showPix(p),
  },
  { gateway, player, leuTermos }
);
```

---

## Fluxo Completo

1. Verifica se `player.nome` existe
2. Se gateway requer dados (`pedirDadosComprador`):
   - Abre wizard de coleta
   - Parseia dados do wizard
   - Valida dados
3. Chama `CheckoutUseCase.execute()`
4. Em caso de erro, exibe mensagem
5. Em sucesso:
   - Limpa carrinho
   - Decide ação (approved, redirect, pix)
   - Executa callback correspondente
