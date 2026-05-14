import { api } from './baseApi';

export const pharmacyApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPharmacyContact: builder.query<{ success: boolean; data: any }, void>({
      query: () => '/pharmacy/contact',
    }),
  }),
  overrideExisting: true,
});

export const { useGetPharmacyContactQuery } = pharmacyApi;
