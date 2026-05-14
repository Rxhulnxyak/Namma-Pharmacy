import { api } from './baseApi';

export type PrescriptionStatus =
  'pending' | 'under_review' | 'verified' | 'approved' | 'rejected' | 'expired';

export interface Prescription {
  _id: string;
  prescriptionId: string;
  userId: string;
  images: Array<{
    url: string;
    thumbnailUrl: string;
    publicId: string;
    uploadedAt?: string;
  }>;
  status: PrescriptionStatus;
  adminNote: string;
  rejectionReason: string;
  pharmacistNotes: string;
  patientName: string;
  doctorName: string;
  trackingId: string;
  note: string;
  isUrgent: boolean;
  suggestedMedicines: Array<{
    medicine: { _id: string; name: string; price: number; imageUrl?: string };
    dosage: string; quantity: number; note: string;
  }>;
  statusHistory: Array<{ status: string; changedAt: string; note?: string }>;
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionUploadResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    trackingId: string;
    status: string;
    createdAt: string;
    images: Array<{ url: string; publicId: string }>;
  };
}

export const prescriptionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    uploadPrescription: builder.mutation<PrescriptionUploadResponse, FormData>({
      query: (formData) => ({
        url: '/prescriptions/upload',
        method: 'POST',
        body: formData,
        formData: true,
      }),
      invalidatesTags: [{ type: 'Prescription', id: 'LIST' as any }],
      transformErrorResponse: (response: any) => {
        console.error('📡 [prescriptionApi] Upload failure:', response);
        return {
          status: response.status,
          error: response.data?.error || 'Prescription upload failed. Please try again.',
        };
      },
    }),
    getMyPrescriptions: builder.query<
      { success: boolean; data: { prescriptions: Prescription[]; total: number } },
      { page?: number; userId?: string; sessionSeed?: string } | void
    >({
      query: (params) => {
        const page = (params as any)?.page || 1;
        return `/prescriptions/my?page=${page}`;
      },
      providesTags: ['Prescription'],
    }),
    getPrescriptionById: builder.query<{ success: boolean; data: Prescription }, string>({
      query: (id) => `/prescriptions/${id}`,
      providesTags: (result, error, id) => [{ type: 'Prescription' as any, id }],
    }),
    getChatMessages: builder.query<{ success: boolean; data: any[] }, string>({
      query: (id) => `/prescriptions/${id}/chat`,
      providesTags: (result, error, id) => [{ type: 'PrescriptionChat' as any, id }],
    }),
    sendChatMessage: builder.mutation<{ success: boolean; data: any }, { id: string; content: string }>({
      query: ({ id, content }) => ({
        url: `/prescriptions/${id}/chat`,
        method: 'POST',
        body: { content },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'PrescriptionChat' as any, id }],
    }),
  }),
});

export const {
  useUploadPrescriptionMutation,
  useGetMyPrescriptionsQuery,
  useGetPrescriptionByIdQuery,
  useGetChatMessagesQuery,
  useSendChatMessageMutation,
} = prescriptionApi;
