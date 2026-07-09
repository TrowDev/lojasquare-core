# ItensService

Gerenciamento de catálogo de produtos, filtros e ordenação.

## Quando Usar

Operações no catálogo de produtos: filtros, ordenação, formatação de preços, verificação de estoque/promoção, busca, e carregamento de servidores/categorias. Para carregar produtos com filtros combinados, prefira **LoadProductsUseCase**.

**Arquivo:** `src/lib/services/itens.service.ts`

**Repository usado:** `ItensRepository`

---

## Observações de Display

- **Item com `dias: 9999`** → item **permanente**. Exiba como "Permanente" em vez de "9999 dias"
- **Descrição do item** vem em **HTML**. Renderize corretamente (não exiba tags). Opções: prévia com botão "Info/Detalhes" → modal ou página dedicada
- **Categorias** agrupam itens por tipo (ex: Notebooks, Ebooks). Exiba com boas práticas de UI/UX para facilitar navegação
- **Filtro de preço**: use `filterByPriceRange` para filtro avançado por faixa de preço

## Funções

### Formatação

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `formatProductPrices` | `(produtos: Produtos[]) => Produtos[]` | Formata `valor` e `precoAntigo` para `valorStr` e `precoAntigoStr` |

### Filtros

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `filterByServer` | `(produtos: Produtos[], serverId: number) => Produtos[]` | Filtra por servidor |
| `filterByCategory` | `(produtos: Produtos[], categoryId: number) => Produtos[]` | Filtra por categoria |
| `filterByPriceRange` | `(produtos: Produtos[], min: number, max: number) => Produtos[]` | Filtra por faixa de preço |
| `filterProducts` | `(produtos: Produtos[], filters: { serverId?, categoryId?, minPrice?, maxPrice? }) => Produtos[]` | Filtro combinado | Use **LoadProductsUseCase** |

### Ordenação

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `sortByPosition` | `(produtos: Produtos[]) => Produtos[]` | Ordena por posição (padrão) |
| `sortByPriceAsc` | `(produtos: Produtos[]) => Produtos[]` | Ordena por preço crescente |
| `sortByPriceDesc` | `(produtos: Produtos[]) => Produtos[]` | Ordena por preço decrescente |
| `sortByName` | `(produtos: Produtos[]) => Produtos[]` | Ordena por nome (alfabético) |

### Status do Produto

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `isInStock` | `(produto: Produtos) => boolean` | Estoque > 0 ou ilimitado (-1) |
| `isOnSale` | `(produto: Produtos) => boolean` | Possui preço antigo maior que o atual |
| `getDiscountPercent` | `(produto: Produtos) => number` | Percentual de desconto (0-100) |
| `hasLowStock` | `(produto: Produtos) => boolean` | Estoque >= 0 e <= 5 |
| `isOutOfStock` | `(produto: Produtos) => boolean` | Estoque === 0 |

### Categorias

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `countByCategory` | `(produtos: Produtos[]) => Record<number, number>` | Contagem de produtos por categoria |
| `getAutoSelectedCategory` | `(categorias: Categorias[]) => Categorias \| null` | Seleciona automaticamente se <= 1 categoria |
| `toggleCategorySelection` | `(current: Categorias \| null, new: Categorias) => Categorias \| null` | Alterna seleção de categoria |

### Busca e Grupos

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `searchProducts` | `(produtos: Produtos[], query: string) => Produtos[]` | Busca por nome ou grupo |
| `getUniqueGroups` | `(produtos: Produtos[]) => string[]` | Lista de grupos únicos |

### Utilitários

| Função | Assinatura | Descrição |
|--------|-----------|-----------|
| `createEmptyServer` | `(serverId: number) => Servidores` | Cria objeto Servidor vazio |

### API Methods

| Função | Assinatura | Descrição | Observação |
|--------|-----------|-----------|------------|
| `loadProductsByServer` | `(serverId: number) => Promise<Produtos[]>` | Carrega produtos do servidor | Use **LoadProductsUseCase** |
| `loadProductInfo` | `(productId: number) => Promise<Produtos \| null>` | Carrega detalhes de um produto |
| `loadServers` | `() => Promise<Servidores[]>` | Carrega todos os servidores |
| `loadAllCategories` | `() => Promise<Categorias[]>` | Carrega todas as categorias |
| `loadCategoriesByServer` | `(serverId: number) => Promise<Categorias[]>` | Carrega categorias de um servidor | Use **LoadProductsUseCase** |
| `loadServerData` | `(serverId: number) => Promise<{ produtos: Produtos[]; categorias: Categorias[] }>` | Carrega produtos + categorias | Use **LoadProductsUseCase** |

---

## Exemplo de Uso

```typescript
import { ItensService } from '@lojasquare/core';

const produtos = await ItensService.loadProductsByServer(1);

// Filtrar em promoção
const emPromocao = produtos.filter(p => ItensService.isOnSale(p));

// Ordenar por menor preço
const ordenados = ItensService.sortByPriceAsc(emPromocao);

// Verificar estoque
ordenados.forEach(p => {
  if (ItensService.hasLowStock(p)) {
    console.log(`${p.produto} - Últimas unidades!`);
  }
});
```

---

## Interfaces Relacionadas

Ver [Models - Produto](../models/README.md).
