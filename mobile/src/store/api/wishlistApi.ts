import { api } from './baseApi';
import { Product } from './productsApi';

export const wishlistApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getWishlist: builder.query<Product[], void>({
      query: () => '/wishlist',
      providesTags: ['User'],
    }),
    toggleWishlist: builder.mutation<{ message: string; isWishlisted: boolean }, { medicineId: string }>({
      query: (body) => ({
        url: '/wishlist/toggle',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useToggleWishlistMutation,
} = wishlistApi;
