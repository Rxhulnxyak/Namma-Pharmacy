import { api } from './baseApi';

export interface PharmacySettings {
  pharmacy_phone: string;
  pharmacy_whatsapp: string;
  pharmacy_email: string;
  pharmacy_hours: string;
  review_time: string;
  pharmacist_name: string;
  is_available: string;
}

export const settingsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPublicSettings: builder.query<Record<string, string>, void>({
      query: () => '/settings/public',
      transformResponse: (response: { success: boolean; data: Record<string, string> }) => response.data,
    }),
  }),
});

export const { useGetPublicSettingsQuery } = settingsApi;
