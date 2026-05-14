import { api } from './baseApi';

export const adminUsersApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getAdminUsers: builder.query<any, any>({
            query: (params) => ({
                url: '/admin/users',
                params,
            }),
            providesTags: ['Users'],
        }),
    }),
});

export const { useGetAdminUsersQuery } = adminUsersApi;
