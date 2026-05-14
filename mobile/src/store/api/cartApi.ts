import { api } from './baseApi';
import { Product } from './productsApi';

export interface CartItem {
  _id: string;
  product: Product;
  quantity: number;
}

export interface CartResponse {
  items: CartItem[];
  totalAmount: number;
  discountAmount: number;
  payableAmount: number;
}

export const cartApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<CartResponse, { sessionSeed?: string } | void>({
      query: (params) => ({
        url: '/cart',
        params: params || undefined,
      }),
      providesTags: ['Cart'],
    }),
    addToCart: builder.mutation<CartResponse, { medicineId: string; quantity: number }>({
      query: (body) => ({
        url: '/cart/add',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),
    updateCartItem: builder.mutation<CartResponse, { medicineId: string; quantity: number }>({
      query: (body) => ({
        url: '/cart/update',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),
    removeFromCart: builder.mutation<CartResponse, string>({
      query: (medicineId) => ({
        url: `/cart/remove/${medicineId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
} = cartApi;
