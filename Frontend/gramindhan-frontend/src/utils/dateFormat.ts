/**
 * Date Formatting Utilities
 * Indian date format (DD-MM-YYYY) and relative date display.
 */

/**
 * Format a Date to DD-MM-YYYY string.
 * @example formatDate(new Date(2026, 3, 15)) => "15-04-2026"
 */
export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

/**
 * Format a Date to DD MMM YYYY string (e.g., "15 Apr 2026").
 */
export const formatDateLong = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

/**
 * Format date in relative terms (Hindi-friendly).
 * @example formatDateRelative(tomorrow) => "1 din baad"
 */
export const formatDateRelative = (date: Date | string, language: string = 'hi'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';

  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const absDays = Math.abs(diffDays);
    if (absDays === 1) return language === 'en' ? 'yesterday' : 'kal';
    if (absDays < 30) return language === 'en' ? `${absDays} days ago` : `${absDays} din pehle`;
    const months = Math.floor(absDays / 30);
    return language === 'en' ? `${months} month${months > 1 ? 's' : ''} ago` : `${months} mahine pehle`;
  }

  if (diffDays === 0) return language === 'en' ? 'today' : 'aaj';
  if (diffDays === 1) return language === 'en' ? 'tomorrow' : 'kal';
  if (diffDays < 30) return language === 'en' ? `in ${diffDays} days` : `${diffDays} din baad`;
  
  const months = Math.floor(diffDays / 30);
  if (months < 12) return language === 'en' ? `in ${months} month${months > 1 ? 's' : ''}` : `${months} mahine baad`;
  
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (remainingMonths === 0) {
    return language === 'en' ? `in ${years} year${years > 1 ? 's' : ''}` : `${years} saal baad`;
  }
  return language === 'en' 
    ? `in ${years} year${years > 1 ? 's' : ''} ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`
    : `${years} saal ${remainingMonths} mahine baad`;
};

/**
 * Get months remaining from today to a given date.
 */
export const monthsUntil = (date: Date | string): number => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  return (d.getFullYear() - now.getFullYear()) * 12 + (d.getMonth() - now.getMonth());
};
