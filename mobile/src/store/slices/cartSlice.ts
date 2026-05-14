import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../index';

export interface CartItem {
  medicineId: string;    // MUST be real MongoDB _id (24-char hex string)
  name: string;
  price: number;
  quantity: number;
  image?: string;
  imageUrl?: string; // For compatibility
  stock: number;
  manufacturer?: string;
  brand?: string;
  genericName?: string;
  mrp: number;
  discount: number;
  requiresPrescription: boolean;
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  couponDiscount: number;
  deliveryFee: number;
}

const initialState: CartState = {
  items: [],
  couponCode: null,
  couponDiscount: 0,
  deliveryFee: 49,
};

const calculateDeliveryFee = (subtotal: number) => (subtotal > 500 ? 0 : 49);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      // Validate that medicineId looks like a MongoDB ObjectId
      const id = action.payload.medicineId;
      if (!id || id.length < 12) {
        console.error('❌ addToCart: invalid medicineId:', id);
        console.error('   You must pass the MongoDB _id, not a fake ID like "1" or "2"');
        return; // reject the add — do not corrupt the cart
      }

      console.log('📦 Adding to cart:', id);

      const existing = state.items.find(i => i.medicineId === id);
      if (existing) {
        const newQty = existing.quantity + (action.payload.quantity || 1);
        existing.quantity = Math.min(newQty, existing.stock);
      } else {
        state.items.push({
          ...action.payload,
          quantity: Math.max(1, action.payload.quantity || 1),
        });
      }
      
      const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      state.deliveryFee = calculateDeliveryFee(subtotal);
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(i => i.medicineId !== action.payload);
      const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      state.deliveryFee = calculateDeliveryFee(subtotal);
    },

    updateQuantity: (state, action: PayloadAction<{ medicineId: string; quantity: number }>) => {
      const item = state.items.find(i => i.medicineId === action.payload.medicineId);
      if (item) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter(i => i.medicineId !== action.payload.medicineId);
        } else {
          item.quantity = Math.min(action.payload.quantity, item.stock);
        }
      }
      const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      state.deliveryFee = calculateDeliveryFee(subtotal);
    },

    clearCart: (state) => {
      return initialState;
    },

    applyCoupon: (state, action: PayloadAction<{ code: string; discount: number }>) => {
      state.couponCode = action.payload.code;
      state.couponDiscount = action.payload.discount;
    },

    removeCoupon: (state) => {
      state.couponCode = null;
      state.couponDiscount = 0;
    },
  },
  extraReducers: (builder) => {
    // Sanitize cart on rehydration to remove any old "fake" IDs (like "1", "2")
    builder.addCase('persist/REHYDRATE', (state, action: any) => {
      if (action.payload && action.payload.cart) {
        const persistedItems = action.payload.cart.items || [];
        state.items = persistedItems.filter((item: CartItem) => {
          const id = item.medicineId;
          return id && id.length >= 12 && /^[a-f0-9]+$/i.test(id);
        });
      }
    });
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  applyCoupon,
  removeCoupon,
} = cartSlice.actions;

// Selectors
export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartSubtotal = (state: RootState) =>
  state.cart.items.reduce((sum, item) => {
    const price = typeof item.price === 'number' && !isNaN(item.price) ? item.price : 0;
    const qty = typeof item.quantity === 'number' && !isNaN(item.quantity) ? item.quantity : 0;
    return sum + price * qty;
  }, 0);

export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + (item.quantity || 0), 0);

export const selectCartDiscount = (state: RootState) =>
  state.cart.items.reduce((total, item) => total + (item.mrp - item.price) * item.quantity, 0);

export const selectCouponDiscount = (state: RootState) => state.cart.couponDiscount;
export const selectDeliveryFee = (state: RootState) => state.cart.deliveryFee;

export const selectCartTax = (state: RootState) => selectCartSubtotal(state) * 0.18;

export const selectCartTotal = (state: RootState) => {
  const subtotal = selectCartSubtotal(state);
  const couponDiscount = selectCouponDiscount(state);
  const deliveryFee = selectDeliveryFee(state);
  const tax = selectCartTax(state);
  return subtotal - couponDiscount + deliveryFee + tax;
};

export const selectItemQuantity = (medicineId: string) => (state: RootState) =>
  state.cart.items.find(item => item.medicineId === medicineId)?.quantity || 0;

export const selectIsInCart = (medicineId: string) => (state: RootState) =>
  state.cart.items.some(item => item.medicineId === medicineId);

export default cartSlice.reducer;
