import api from '../api/axios';

export const orderService = {
  getCheckoutSummary: (address_id) => api.post('/orders/checkout-summary', { address_id }),
  placeOrder: (data) => api.post('/orders/place', data),
  createRazorpayOrder: (address_id) => api.post('/orders/razorpay/create', { address_id }),
  verifyRazorpayPayment: (data) => api.post('/orders/razorpay/verify', data),
  getOrder: (id) => api.get(`/orders/${id}`),
};
