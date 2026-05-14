import { api } from './baseApi';

export const aiApi = api.injectEndpoints({
  endpoints: (builder) => ({

    chatWithAI: builder.mutation<{
      success: boolean;
      data: {
        message: string;
        timestamp: string;
        isAI: boolean;
        isFallback: boolean;
      };
    }, {
      message: string;
      history?: Array<{
        role: 'user' | 'model';
        parts: string;
      }>;
    }>({
      query: (body) => ({
        url: '/ai/chat',
        method: 'POST',
        body,
      }),
    }),


    analyzePrescription: builder.mutation<any, {
      imageBase64: string;
      mimeType?: string;
    }>({
      query: (body) => ({
        url: '/ai/prescription',
        method: 'POST',
        body,
      }),
    }),

    getMedicineInfo: builder.query<any, string>({
      query: (name) =>
        `/ai/medicine/${encodeURIComponent(name)}`,
    }),

    checkInteractions: builder.mutation<any, {
      medicines: string[];
    }>({
      query: (body) => ({
        url: '/ai/interactions',
        method: 'POST',
        body,
      }),
    }),

    checkSymptoms: builder.mutation<any, {
      symptoms: string[];
    }>({
      query: (body) => ({
        url: '/ai/symptoms',
        method: 'POST',
        body,
      }),
    }),

    getAIStatus: builder.query<any, void>({
      query: () => '/ai/status',
    }),

  }),
});

export const {
  useChatWithAIMutation,
  useAnalyzePrescriptionMutation,
  useGetMedicineInfoQuery,
  useCheckInteractionsMutation,
  useCheckSymptomsMutation,
  useGetAIStatusQuery,
} = aiApi;
