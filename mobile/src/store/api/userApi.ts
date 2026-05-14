import { api } from './baseApi';

export const userApi = api.injectEndpoints({
    endpoints: (builder) => ({

        getProfile: builder.query<{ success: boolean; data: any }, { userId?: string; sessionSeed?: string } | void>({
            query: (params) => ({
                url: '/users/profile',
                params: params || undefined,
            }),
            providesTags: ['User'],
        }),

        updateProfile: builder.mutation<{ success: boolean; data: any }, {
            name?: string;
            phone?: string;
            avatar?: string;
        }>({
            query: (body) => ({
                url: '/users/profile',
                method: 'PUT',
                body,
            }),
            invalidatesTags: ['User'],
        }),

        getAddresses: builder.query<{ success: boolean; data: any[] }, void>({
            query: () => '/users/addresses',
            providesTags: ['User'],
        }),

        addAddress: builder.mutation<{ success: boolean }, any>({
            query: (body) => ({
                url: '/users/addresses',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['User'],
        }),

        deleteAddress: builder.mutation<{ success: boolean }, string>({
            query: (id) => ({
                url: `/users/addresses/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['User'],
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetProfileQuery,
    useUpdateProfileMutation,
    useGetAddressesQuery,
    useAddAddressMutation,
    useDeleteAddressMutation,
} = userApi;
