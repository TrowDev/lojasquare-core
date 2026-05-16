# LoadProductsUseCase

Carrega e filtra produtos com todas as opções de filtro e ordenação.

**Arquivo:** `src/lib/use-cases/products/load-products.use-case.ts`

**Services usados:** `ItensService`

---

## Quando Usar

Página de produtos, catálogo, busca.

## Fluxo

1. Carrega produtos do servidor via `ItensService.loadServerData()`
2. Carrega categorias
3. Aplica filtros (categoria, preço, busca) se fornecidos
4. Aplica ordenação se fornecida
5. Formata preços
6. Conta itens por categoria (para sidebar)

---

## Funções

### execute

```typescript
async function execute(
  serverId: number,
  filters?: ProductFilters
): Promise<LoadProductsResult>
```

### loadInitialData

```typescript
async function loadInitialData(): Promise<{
  servidores: Servidores[];
  categorias: Categorias[];
}>
```

---

## Interfaces

### ProductFilters

```typescript
interface ProductFilters {
  serverId?: number;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  searchQuery?: string;
  sortBy?: 'position' | 'price_asc' | 'price_desc' | 'name';
}
```

### LoadProductsResult

```typescript
interface LoadProductsResult {
  success: boolean;
  produtos: Produtos[];       // Lista filtrada e ordenada
  allProducts?: Produtos[];   // Lista bruta sem filtros (para slider de preço)
  categorias: Categorias[];
  itensPorCategoria?: Record<number, number>;
  servidores?: Servidores[];
  error?: string;
}
```

---

## Exemplo de Uso

```typescript
import { LoadProductsUseCase } from '@lojasquare/core';

// Carregar todos produtos do servidor 1
const result = await LoadProductsUseCase.execute(1);

if (result.success) {
  console.log(`${result.produtos.length} produtos carregados`);
  console.log(result.itensPorCategoria); // {5: 10, 6: 20}
}

// Com filtros
const filtered = await LoadProductsUseCase.execute(1, {
  categoryId: 5,
  minPrice: 10,
  maxPrice: 50,
  searchQuery: 'VIP',
  sortBy: 'price_asc'
});

// Carregar dados iniciais (servidores + categorias)
const { servidores, categorias } = await LoadProductsUseCase.loadInitialData();
```

---

## Cenários de Teste

| Cenário | Input | Output Esperado |
|---------|-------|-----------------|
| Carregar sem filtros | `serverId: 1` | Todos produtos do servidor |
| Filtrar por categoria | `categoryId: 5` | Apenas produtos da categoria 5 |
| Filtrar por preço | `minPrice: 10, maxPrice: 50` | Produtos no range |
| Buscar por nome | `searchQuery: 'VIP'` | Produtos com "VIP" no nome |
| Ordenar por preço | `sortBy: 'price_asc'` | Produtos ordenados |
| Contar por categoria | Qualquer | itensPorCategoria correto |
| allProducts | Qualquer | Lista bruta sem filtros |
