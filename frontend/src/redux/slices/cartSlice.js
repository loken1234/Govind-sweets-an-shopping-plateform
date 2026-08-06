import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    subtotal: 0,
    delivery_charge: 0,
    tax: 0,
    total: 0,
    isLoading: false,
  },
  reducers: {
    setCart: (state, action) => {
      const { items, subtotal, delivery_charge, tax, total } = action.payload;
      state.items = items || [];
      state.subtotal = subtotal || 0;
      state.delivery_charge = delivery_charge || 0;
      state.tax = tax || 0;
      state.total = total || 0;
    },
    clearCart: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.delivery_charge = 0;
      state.tax = 0;
      state.total = 0;
    },
    setCartLoading: (state, action) => { state.isLoading = action.payload; },
  },
});

export const { setCart, clearCart, setCartLoading } = cartSlice.actions;
export default cartSlice.reducer;
