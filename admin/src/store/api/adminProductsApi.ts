import { api } from './baseApi';

export const adminProductsApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getAdminProducts: builder.query<any, any>({
            query: (params) => ({
                url: '/admin/products',
                params,
            }),
            providesTags: ['Products'],
        }),
        createProduct: builder.mutation<any, any>({
            query: (body) => ({
                url: '/admin/products',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Products', 'Dashboard'],
        }),
        updateProduct: builder.mutation<any, { id: string;[key: string]: any }>({
            query: ({ id, ...body }) => ({
                url: `/admin/products/${id}`,
                method: 'PUT',
                body,
            }),
            invalidatesTags: ['Products'],
        }),
        deleteProduct: builder.mutation<any, string>({
            query: (id) => ({
                url: `/admin/products/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Products', 'Dashboard'],
        }),
        updateStock: builder.mutation<any, { id: string; stock: number; operation: 'set' | 'add' | 'subtract' }>({
            query: ({ id, ...body }) => ({
                url: `/admin/products/${id}/stock`,
                method: 'PUT',
                body,
            }),
            invalidatesTags: ['Products', 'Dashboard'],
        }),
    }),
});

export const {
    useGetAdminProductsQuery,
    useCreateProductMutation,
    useUpdateProductMutation,
    useDeleteProductMutation,
    useUpdateStockMutation,
} = adminProductsApi;
