import { api } from './baseApi';
import { offlineCache, CacheKeys } from '../../services/offlineCache';

export interface Product {
  _id: string;
  name: string;
  genericName: string;
  brand: string;
  manufacturer: string;
  category: string;
  image: string;
  images: string[];
  price: number;
  mrp: number;
  discount: number;
  stock: number;
  unit: string;
  packageSize: string;
  requiresPrescription: boolean;
  isOTC: boolean;
  isActive: boolean;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  soldCount: number;
  tags: string[];
}

export interface GetProductsParams {
  category?: string;
  search?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  inStock?: boolean;
  otcOnly?: boolean;
  brands?: string;
  minRating?: number;
  featured?: boolean;
}

export interface GetProductsResponse {
  success: boolean;
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
  meta: {
    brands: string[];
  };
}

export const productsApi = api.injectEndpoints({
  // ✅ FIX 2: Global cache time
  // keepUnusedDataFor: 300, 
  endpoints: (builder) => ({
    getProducts: builder.query<GetProductsResponse, GetProductsParams>({
      query: (params) => ({
        url: '/products',
        params: {
          ...params,
          category: params.category === 'all' 
            ? undefined : params.category,
        },
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((p: any) => ({
                type: 'Products' as const, id: p._id,
              })),
              { type: 'Products' as const, id: 'LIST' },
            ]
          : [{ type: 'Products' as const, id: 'LIST' }],
      // ✅ FIX 2: Cache products for 5 minutes
      keepUnusedDataFor: 300,
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          await offlineCache.set(CacheKeys.MEDICINES_LIST, data);
        } catch (err) {}
      },
    }),

    getProductById: builder.query<{ success: boolean; data: Product }, string>({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: 'Products', id }],
    }),

    getCategories: builder.query<{
      success: boolean;
      data: { key: string; label: string; emoji: string; count: number }[]
    }, void>({
      query: () => '/products/categories',
      providesTags: [{ type: 'Products', id: 'CATEGORIES' }],
      // ✅ FIX 2: Categories almost never change — cache for 10 minutes
      keepUnusedDataFor: 600,
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          await offlineCache.set(CacheKeys.CATEGORIES, data);
        } catch (err) {}
      },
    }),

    getSearchSuggestions: builder.query<{
      success: boolean; data: Partial<Product>[]
    }, string>({
      query: (q) => `/products/search/suggestions?q=${q}`,
    }),

    getFeaturedProducts: builder.query<{
      success: boolean; data: Product[]
    }, void>({
      query: () => '/products/featured',
    }),

    getRelatedProducts: builder.query<{
      success: boolean; data: Product[]
    }, string>({
      query: (id) => `/products/related/${id}`,
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetCategoriesQuery,
  useGetSearchSuggestionsQuery,
  useGetFeaturedProductsQuery,
  useGetRelatedProductsQuery,
} = productsApi;
