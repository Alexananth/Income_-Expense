// Utility functions for formatting numbers, dates, and currencies

// Format amount as Indian Rupees (e.g., ₹1,23,456.78)
export const formatINR = (amount) => {
  if (amount === undefined || amount === null) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
};

// Format date as DD MMM YYYY (e.g., 15 Jan 2024)
export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

// Format date for input[type="date"] (YYYY-MM-DD)
export const toInputDate = (date) => {
  if (!date) return '';
  return new Date(date).toISOString().split('T')[0];
};

// Format month name (e.g., "2024-01" → "Jan 2024")
export const formatMonth = (yearMonth) => {
  const [year, month] = yearMonth.split('-');
  return new Date(year, month - 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
};

// Get current month in YYYY-MM format
export const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

// Capitalize first letter
export const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

// Get color class based on profit/loss
export const profitColor = (value) => (value >= 0 ? 'text-green-600' : 'text-red-600');
