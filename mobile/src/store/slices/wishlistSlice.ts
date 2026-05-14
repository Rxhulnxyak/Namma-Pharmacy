import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../index';
import { CartItem } from './cartSlice';

interface WishlistState {
  items: CartItem[];
}

const initialState: WishlistState = {
  items: [],
};

export const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action: PayloadAction<CartItem>) => {
      const index = state.items.findIndex(item => item.medicineId === action.payload.medicineId);
      if (index === -1) {
        state.items.push(action.payload);
      } else {
        state.items.splice(index, 1);
      }
    },
    clearWishlist: (state) => {
      state.items = [];
    },
  },
});

export const { toggleWishlist, clearWishlist } = wishlistSlice.actions;

export const selectWishlistItems = (state: RootState) => state.wishlist.items;
export const selectIsWishlisted = (medicineId: string) => (state: RootState) => 
  state.wishlist.items.some(item => item.medicineId === medicineId);
export const selectWishlistCount = (state: RootState) => state.wishlist.items.length;

export default wishlistSlice.reducer;
