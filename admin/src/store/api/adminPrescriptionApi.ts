import { api } from './baseApi';

export type AdminPrescriptionStatus = 'pending' | 'under_review' | 'verified' | 'approved' | 'rejected' | 'expired';

export interface AdminPrescription {
  _id: string;
  trackingId?: string;
  user: { _id: string; name: string; email: string; phone?: string; avatar?: string };
  images: Array<{ url: string; thumbnailUrl: string; publicId: string }>;
  status: AdminPrescriptionStatus;
  adminNote: string;
  rejectionReason: string;
  pharmacistNotes: string;
  patientName: string;
  doctorName: string;
  isUrgent: boolean;
  suggestedMedicines: Array<{
    medicine: any; // Mongoose ref 
    dosage: string; quantity: number; note: string;
  }>;
  statusHistory: Array<{ status: string; changedAt: string; note?: string }>;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: { _id: string; name: string };
}

export const adminPrescriptionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllPrescriptions: builder.query<
      { data: { prescriptions: AdminPrescription[]; total: number; pendingCount: number; urgentCount: number } },
      { status?: string; page?: number; limit?: number; urgent?: string }
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params.status && params.status !== 'all') queryParams.append('status', params.status);
        if (params.page) queryParams.append('page', params.page.toString());
        if (params.limit) queryParams.append('limit', params.limit.toString());
        if (params.urgent === 'true') queryParams.append('urgent', 'true');
        return `/prescriptions/admin/all?${queryParams.toString()}`;
      },
      transformResponse: (response: any) => {
        if (response.data && response.data.prescriptions) {
          response.data.prescriptions = response.data.prescriptions.map((p: any) => {
            const imagesArray = p.images || [];
            if (imagesArray.length === 0 && p.imageUrl) {
               imagesArray.push({ url: p.imageUrl, thumbnailUrl: p.imageUrl, publicId: p.imagePublicId || '' });
            }
            return {
              ...p,
              images: imagesArray,
              user: p.userId || p.user
            };
          });
        }
        return response;
      },
      providesTags: ['Prescriptions'],
    }),
    
    getPrescriptionById: builder.query<{ data: AdminPrescription }, string>({
      query: (id) => `/prescriptions/${id}`,
      transformResponse: (response: any) => {
        if (response.data) {
          const p = response.data;
          const imagesArray = p.images || [];
          if (imagesArray.length === 0 && p.imageUrl) {
             imagesArray.push({ url: p.imageUrl, thumbnailUrl: p.imageUrl, publicId: p.imagePublicId || '' });
          }
          response.data = {
            ...p,
            images: imagesArray,
            user: p.userId || p.user
          };
        }
        return response;
      },
      providesTags: (result, error, id) => [{ type: 'Prescriptions' as any, id }],
    }),

    updatePrescriptionStatus: builder.mutation<
      any,
      { id: string; status: string; adminNote?: string; rejectionReason?: string; suggestedMedicines?: any[] }
    >({
      query: ({ id, ...body }) => ({
        url: `/prescriptions/${id}/status`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Prescriptions'],
    }),

    deletePrescription: builder.mutation<any, string>({
      query: (id) => ({
        url: `/prescriptions/admin/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Prescriptions'],
    }),
  }),
});

export const {
  useGetAllPrescriptionsQuery,
  useGetPrescriptionByIdQuery,
  useUpdatePrescriptionStatusMutation,
  useDeletePrescriptionMutation,
} = adminPrescriptionApi;
