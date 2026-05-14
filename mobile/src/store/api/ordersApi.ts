import { api } from './baseApi';

export interface OrderItem {
  product: string;
  name: string;
  genericName: string;
  image: string;
  quantity: number;
  price: number;
  mrp: number;
  discount: number;
  requiresPrescription: boolean;
}

export interface Order {
  _id: string;
  orderId: string;
  user: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  couponDiscount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  shippingAddress: {
    name: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    lat?: number;
    lng?: number;
  };
  statusTimeline: {
    status: string;
    timestamp: string;
    note: string;
    updatedBy?: {
      _id: string;
      name: string;
    };
  }[];
  deliveryAgent?: {
    name: string;
    phone: string;
    location: {
      lat: number;
      lng: number;
    };
  };
  invoice?: {
    invoiceNumber: string;
    pdfUrl: string;
    generatedAt: string;
  };
  rating?: {
    stars: number;
    review: string;
    ratedAt: string;
  };
  invoiceUrl: string;
  cancellationReason?: string;
  cancelledAt?: string;
  cancelledBy?: string;
  estimatedDelivery: string;
  deliveryCharge: number;
  createdAt: string;
  updatedAt?: string;
  trackingId?: string;
  canCancel?: boolean;
  canRate?: boolean;
  canReorder?: boolean;
  itemCount?: number;
}

interface CreateOrderRequest {
  items: { medicineId: string; quantity: number }[];
  shippingAddress: any;
  deliveryAddress?: string;
  paymentMethod: string;
  couponCode?: string;
}

export const ordersApi = api.injectEndpoints({
  endpoints: (builder) => ({

    createOrder: builder.mutation<{ success: boolean; data: Order }, CreateOrderRequest>({
      query: (body) => {
        console.log('📡 [ordersApi] createOrder request initiation:', {
          endpoint: '/orders/create',
          hasItems: !!body.items?.length,
          paymentMethod: body.paymentMethod
        });
        return {
          url: '/orders/create',
          method: 'POST',
          body,
        };
      },
      transformResponse: (response: any) => {
        console.log('✅ [ordersApi] createOrder response pulse:', {
          success: response.success,
          orderId: response.data?.orderId || response.data?._id
        });
        return response;
      },
      transformErrorResponse: (response: any) => {
        console.error('❌ [ordersApi] createOrder error pulse:', {
          status: response.status,
          error: response.data?.message || response.data?.error || response.error
        });
        return response;
      },
      // ✅ KEY FIX: invalidate the orders LIST cache precisely
      // This forces orders tab to re-fetch when user navigates there
      invalidatesTags: [{ type: 'Orders' as const, id: 'LIST' }],
    }),

    confirmPayment: builder.mutation<{ success: boolean; data: Order }, {
      orderId: string;
      paymentId: string;
      gateway: string;
    }>({
      query: (body) => ({
        url: '/orders/confirm-payment',
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { orderId }) => [
        { type: 'Orders', id: orderId },
        { type: 'Orders', id: 'LIST' }
      ],
    }),

    getMyOrders: builder.query<{
      success: boolean;
      data: {
        orders: Order[];
        total: number;
      };
      pagination: any;
    }, { status?: string; page?: number; limit?: number; userId?: string; sessionSeed?: string }>({
      query: ({ userId, ...params }) => ({
        url: '/orders/my-orders',
        params,
      }),
      providesTags: (result) =>
        result?.data?.orders
          ? [
              ...result.data.orders.map((o: any) => ({
                type: 'Orders' as const,
                id: o._id,
              })),
              { type: 'Orders' as const, id: 'LIST' },
            ]
          : [{ type: 'Orders' as const, id: 'LIST' }],
      // Keep cached data for 30s — short enough to feel fresh
      keepUnusedDataFor: 30,
    }),

    getOrderById: builder.query<{ success: boolean; data: Order }, string>({
      query: (id) => `/orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Orders', id }],
      keepUnusedDataFor: 10,
    }),

    cancelOrder: builder.mutation<{ success: boolean; data: Order }, {
      id: string; reason: string;
    }>({
      query: ({ id, reason }) => ({
        url: `/orders/${id}/cancel`,
        method: 'PATCH',
        body: { reason },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Orders' as const, id },
        { type: 'Orders' as const, id: 'LIST' },
      ],

    }),

    reorder: builder.mutation<{ success: boolean; data: any }, string>({
      query: (id) => ({
        url: `/orders/${id}/reorder`,
        method: 'GET',
      }),
    }),

    getInvoice: builder.query<{ success: boolean; data: any }, string>({
      query: (id) => `/orders/${id}/invoice`,
    }),

    rateOrder: builder.mutation<{ success: boolean }, {
      id: string; stars: number; review: string;
    }>({
      query: ({ id, ...body }) => ({
        url: `/orders/${id}/rate`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Orders', id },
        { type: 'Orders', id: 'LIST' }
      ],
    }),
  }),
  overrideExisting: true,
});

export const {
  useCreateOrderMutation,
  useConfirmPaymentMutation,
  useGetMyOrdersQuery,
  useGetOrderByIdQuery,
  useCancelOrderMutation,
  useReorderMutation,
  useGetInvoiceQuery,
  useRateOrderMutation,
} = ordersApi;
