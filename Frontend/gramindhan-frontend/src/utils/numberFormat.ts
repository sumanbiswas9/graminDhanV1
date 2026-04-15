/**
 * Indian Number Formatting Utilities
 * Formats numbers in the Indian numbering system (lakhs, crores)
 * e.g., 12,34,567 instead of 1,234,567
 */

/**
 * Format a number using the Indian numbering system.
 * @example formatIndianNumber(1234567) => "12,34,567"
 */
export const formatIndianNumber = (num: number): string => {
  if (num === null || num === undefined || isNaN(num)) return '0';

  const isNegative = num < 0;
  const absNum = Math.abs(num);
  const numStr = Math.floor(absNum).toString();

  if (numStr.length <= 3) return (isNegative ? '-' : '') + numStr;

  // Last 3 digits
  const lastThree = numStr.substring(numStr.length - 3);
  // Remaining digits grouped by 2
  const remaining = numStr.substring(0, numStr.length - 3);
  const formatted = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',');

  return (isNegative ? '-' : '') + formatted + ',' + lastThree;
};

/**
 * Format a number as Indian currency with ₹ symbol.
 * @example formatCurrency(50000) => "₹50,000"
 * @example formatCurrency(1500000) => "₹15,00,000"
 */
export const formatCurrency = (amount: number): string => {
  return '₹' + formatIndianNumber(Math.round(amount));
};

/**
 * Format large amounts in lakhs/crores for readability.
 * @example formatCompact(500000) => "₹5 lakh"
 * @example formatCompact(15000000) => "₹1.5 crore"
 */
export const formatCompact = (amount: number): string => {
  if (amount >= 10000000) {
    const crores = amount / 10000000;
    return `₹${crores % 1 === 0 ? crores.toFixed(0) : crores.toFixed(1)} crore`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(1)} lakh`;
  }
  if (amount >= 1000) {
    const thousands = amount / 1000;
    return `₹${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)} hazaar`;
  }
  return formatCurrency(amount);
};

/**
 * Format a percentage value.
 * @example formatPercent(8.5) => "8.50%"
 */
export const formatPercent = (rate: number, decimals: number = 2): string => {
  return rate.toFixed(decimals) + '%';
};
