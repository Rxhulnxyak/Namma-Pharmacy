import { api } from './baseApi';

export const adminOrdersApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getAdminOrders: builder.query<any, any>({
            query: (params) => ({
                url: '/admin/orders',
                params,
            }),
            providesTags: ['Orders'],
        }),
        getAdminOrderById: builder.query<any, string>({
            query: (id) => `/admin/orders/${id}`,
            providesTags: ['Orders'],
        }),
        updateOrderStatus: builder.mutation<any, { id: string; status: string; note?: string }>({
            query: ({ id, ...body }) => ({
                url: `/admin/orders/${id}/status`,
                method: 'PUT',
                body,
            }),
            invalidatesTags: ['Orders', 'Dashboard'],
        }),
        assignDeliveryAgent: builder.mutation<any, { id: string; agentName: string; agentPhone: string }>({
            query: ({ id, ...body }) => ({
                url: `/admin/orders/${id}/assign-delivery`,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Orders'],
        }),
    }),
});

export const {
    useGetAdminOrdersQuery,
    useGetAdminOrderByIdQuery,
    useUpdateOrderStatusMutation,
    useAssignDeliveryAgentMutation,
} = adminOrdersApi;
