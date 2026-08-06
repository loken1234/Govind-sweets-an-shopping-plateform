// Format price to Indian Rupee format
export const formatPrice = (amount) => {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
};

// Format date to readable string
export const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
};

// Calculate discount percentage
export const discountPercent = (price, salePrice) => {
  if (!price || !salePrice || price <= salePrice) return 0;
  return Math.round(((price - salePrice) / price) * 100);
};

// Truncate text
export const truncate = (str, length = 60) => {
  if (!str) return '';
  return str.length > length ? `${str.slice(0, length)}...` : str;
};

// Get error message from API error
export const getErrorMsg = (error) => {
  return error?.response?.data?.message || error?.message || 'Something went wrong';
};
