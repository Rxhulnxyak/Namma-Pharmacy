import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
    user: any | null;
    token: string | null;
    isAuthenticated: boolean;
}

console.log('authSlice.ts: Initializing state');

const getInitialUser = () => {
    try {
        const user = localStorage.getItem('admin_user');
        return user ? JSON.parse(user) : null;
    } catch (e) {
        console.error('authSlice: Failed to parse user from localStorage', e);
        return null;
    }
};

const getInitialToken = () => {
    const token = localStorage.getItem('admin_token');
    if (!token || token === 'undefined' || token === 'null') return null;
    return token;
};

const initialState: AuthState = {
    user: getInitialUser(),
    token: getInitialToken(),
    isAuthenticated: !!getInitialToken(),
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (
            state,
            { payload }: PayloadAction<{ user: any; token: string }>
        ) => {
            state.user = payload.user;
            state.token = payload.token;
            state.isAuthenticated = true;
            localStorage.setItem('admin_user', JSON.stringify(payload.user));
            localStorage.setItem('admin_token', payload.token);
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            localStorage.removeItem('admin_user');
            localStorage.removeItem('admin_token');
        },
    },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
