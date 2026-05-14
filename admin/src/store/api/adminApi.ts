import { api } from './baseApi';

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({

    // AUTH
    login: builder.mutation<any, {
      email: string; password: string;
    }>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body: {
          identifier: body.email,
          email: body.email,
          password: body.password,
        },
      }),
    }),

    // DASHBOARD
    getDashboard: builder.query<any, void>({
      query: () => '/admin/dashboard',
      providesTags: ['Dashboard'],
    }),

    getAnalytics: builder.query<any,
      { period: string }>({
      query: ({ period }) =>
        `/admin/analytics?period=${period}`,
    }),

    // ORDERS
    getOrders: builder.query<any, {
      page?: number;
      limit?: number;
      status?: string;
      search?: string;
      startDate?: string;
      endDate?: string;
    }>({
      query: (params) => ({
        url: '/admin/orders',
        params,
      }),
      providesTags: ['Orders'],
    }),

    getOrderById: builder.query<any, string>({
      query: (id) => `/admin/orders/${id}`,
      providesTags: ['Orders'],
    }),

    updateOrderStatus: builder.mutation<any, {
      id: string;
      status: string;
      note?: string;
    }>({
      query: ({ id, ...body }) => ({
        url: `/admin/orders/${id}/status`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Orders', 'Dashboard'],
    }),
 
    deleteOrder: builder.mutation<any, string>({
      query: (id) => ({
        url: `/admin/orders/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Orders', 'Dashboard'],
    }),

    assignDelivery: builder.mutation<any, {
      id: string;
      agentName: string;
      agentPhone: string;
    }>({
      query: ({ id, ...body }) => ({
        url: `/admin/orders/${id}/assign-delivery`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Orders'],
    }),

    // PRODUCTS
    getProducts: builder.query<any, {
      page?: number;
      search?: string;
      category?: string;
      stock?: string;
    }>({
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
      invalidatesTags: ['Products', 'Inventory'],
    }),

    updateProduct: builder.mutation<any, {
      id: string; data: any;
    }>({
      query: ({ id, data }) => ({
        url: `/admin/products/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Products', 'Inventory'],
    }),

    deleteProduct: builder.mutation<any, string>({
      query: (id) => ({
        url: `/admin/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Products'],
    }),

    updateStock: builder.mutation<any, {
      id: string;
      stock: number;
      operation: 'set' | 'add' | 'subtract';
    }>({
      query: ({ id, ...body }) => ({
        url: `/admin/products/${id}/stock`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Products', 'Inventory'],
    }),

    // USERS
    getUsers: builder.query<any, {
      page?: number;
      limit?: number;
      search?: string;
    }>({
      query: (params) => ({
        url: '/admin/users',
        params,
      }),
      providesTags: ['Users'],
    }),

    // INVENTORY
    getInventory: builder.query<any, void>({
      query: () => '/admin/inventory',
      providesTags: ['Inventory'],
    }),

    // PRESCRIPTIONS
    getPrescriptions: builder.query<any, {
      page?: number;
      status?: string;
      search?: string;
    }>({
      query: (params) => ({
        url: '/prescriptions',
        params,
      }),
      providesTags: ['Prescriptions'],
      // Cache for 2 minutes
      keepUnusedDataFor: 120,
    }),

    getPrescriptionById: builder.query<any, string>({
      query: (id) => `/prescriptions/${id}`,
      providesTags: (result, error, id) =>
        [{ type: 'Prescriptions', id }],
    }),

    updatePrescriptionStatus: builder.mutation<
      any,
      { id: string; status: string; adminNote?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/prescriptions/${id}/status`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) =>
        ['Prescriptions', { type: 'Prescriptions', id }],
    }),

    deletePrescription: builder.mutation<any, string>({
      query: (id) => ({
        url: `/prescriptions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Prescriptions'],
    }),
 
    // NOTIFICATIONS
    sendNotification: builder.mutation<any, {
      title: string;
      body: string;
      userId?: string;
      type?: string;
      data?: any;
    }>({
      query: (body) => ({
        url: '/admin/notifications/send',
        method: 'POST',
        body,
      }),
    }),

  }),
  overrideExisting: false,
});

export const {
  useLoginMutation,
  useGetDashboardQuery,
  useGetAnalyticsQuery,
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
  useAssignDeliveryMutation,
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useUpdateStockMutation,
  useGetUsersQuery,
  useGetInventoryQuery,
  useGetPrescriptionsQuery,
  useGetPrescriptionByIdQuery,
  useUpdatePrescriptionStatusMutation,
  useDeletePrescriptionMutation,
  useSendNotificationMutation,
} = adminApi;
