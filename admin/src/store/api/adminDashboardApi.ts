import { api } from './baseApi';

export const dashboardApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getDashboardStats: builder.query<any, void>({
            query: () => '/admin/dashboard',
            providesTags: ['Dashboard'],
        }),
        getAnalytics: builder.query<any, { period: string }>({
            query: ({ period }) => `/admin/analytics?period=${period}`,
            providesTags: ['Analytics'],
        }),
        getInventorySummary: builder.query<any, void>({
            query: () => '/admin/inventory',
            providesTags: ['Products'],
        }),
        updateStock: builder.mutation<any, { id: string, stock: number, operation: string }>({
            query: ({ id, ...body }) => ({
                url: `/admin/inventory/${id}/stock`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: ['Products'],
        }),
    }),
});

export const {
    useGetDashboardStatsQuery,
    useGetAnalyticsQuery,
    useGetInventorySummaryQuery,
    useUpdateStockMutation,
} = dashboardApi;
