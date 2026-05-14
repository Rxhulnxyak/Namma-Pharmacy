import { api } from './baseApi';

export const paymentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    
    // Razorpay
    createRazorpayOrder: builder.mutation({
      query: (body) => ({
        url: '/payments/razorpay/create-order',
        method: 'POST',
        body,
      }),
    }),
    
    verifyRazorpayPayment: builder.mutation({
      query: (body) => ({
        url: '/payments/razorpay/verify',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Orders'],
    }),

    // PayPal
    createPayPalOrder: builder.mutation({
      query: (body) => ({
        url: '/payments/paypal/create-order',
        method: 'POST',
        body,
      }),
    }),

    capturePayPalPayment: builder.mutation({
      query: (body) => ({
        url: '/payments/paypal/capture',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Orders'],
    }),

  }),
});

export const {
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
  useCreatePayPalOrderMutation,
  useCapturePayPalPaymentMutation,
} = paymentsApi;
