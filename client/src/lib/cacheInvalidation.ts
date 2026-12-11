import { QueryClient } from '@tanstack/react-query';

const STOREFRONT_QUERY_KEYS = [
  ['shop-all-products'],
  ['categories'],
  ['category'],
  ['category-products'],
  ['home-categories'],
  ['home-bestsellers'],
  ['product'],
  ['search'],
  ['store-settings-public'],
];

const ADMIN_CATALOGUE_QUERY_KEYS = [
  ['admin-products'],
  ['admin-product-detail'],
  ['admin-categories-full'],
  ['admin-categories-list'],
  ['admin-categories-select'],
  ['admin-products-inventory'],
  ['admin-products-prices'],
  ['admin-dashboard'],
];

export function invalidateCatalogueQueries(queryClient: QueryClient) {
  for (const queryKey of [...ADMIN_CATALOGUE_QUERY_KEYS, ...STOREFRONT_QUERY_KEYS]) {
    queryClient.invalidateQueries({ queryKey });
  }
}
