/**
 * Local Equivalents Calculator
 * Converts monetary amounts into relatable local units
 * for rural and semi-urban Indian users.
 */

// Price references (approximate, as of 2026)
const RICE_BAG_50KG_PRICE = 1800;      // ₹1,800 per 50kg bag
const FERTILIZER_BAG_PRICE = 1350;     // ₹1,350 per 50kg DAP bag
const SEED_BAG_PRICE = 800;            // ₹800 per 5kg wheat seed bag
const SCHOOL_FEE_MONTH = 500;          // ₹500/month rural school fee
const LPG_CYLINDER_PRICE = 903;        // ₹903 per domestic LPG cylinder
const TRACTOR_HOUR_COST = 1200;        // ₹1,200 per hour tractor rental
const MILK_LITER_PRICE = 60;           // ₹60 per litre

export interface LocalEquivalent {
  unit: string;
  quantity: number;
  emoji: string;
  description: Record<string, string>; // language-specific descriptions
}

/**
 * Convert amount to rice bags (50kg each).
 */
export const toRiceBags = (amount: number): number => {
  return Math.floor(amount / RICE_BAG_50KG_PRICE);
};

/**
 * Convert amount to fertilizer bags.
 */
export const toFertilizerBags = (amount: number): number => {
  return Math.floor(amount / FERTILIZER_BAG_PRICE);
};

/**
 * Convert amount to months of school fees.
 */
export const toSchoolFeeMonths = (amount: number): number => {
  return Math.floor(amount / SCHOOL_FEE_MONTH);
};

/**
 * Convert amount to LPG cylinders.
 */
export const toLPGCylinders = (amount: number): number => {
  return Math.floor(amount / LPG_CYLINDER_PRICE);
};

/**
 * Convert amount to litres of milk.
 */
export const toMilkLitres = (amount: number): number => {
  return Math.floor(amount / MILK_LITER_PRICE);
};

/**
 * Get all local equivalents for a given interest amount.
 * Returns the most relatable equivalents based on amount.
 */
export const getLocalEquivalents = (interestEarned: number, language: string = 'hi'): LocalEquivalent[] => {
  const equivalents: LocalEquivalent[] = [];

  const riceBags = toRiceBags(interestEarned);
  if (riceBags > 0) {
    equivalents.push({
      unit: 'rice_bags',
      quantity: riceBags,
      emoji: '🌾',
      description: {
        hi: `${riceBags} bori chaawal (50kg)`,
        bho: `${riceBags} bori chaaur (50kg)`,
        bn: `${riceBags} bosta chal (50kg)`,
        mr: `${riceBags} potya taandool (50kg)`,
        en: `${riceBags} bags of rice (50kg)`,
      }
    });
  }

  const fertilizer = toFertilizerBags(interestEarned);
  if (fertilizer > 0) {
    equivalents.push({
      unit: 'fertilizer_bags',
      quantity: fertilizer,
      emoji: '🧪',
      description: {
        hi: `${fertilizer} bori khad (DAP)`,
        bho: `${fertilizer} bori khaad (DAP)`,
        bn: `${fertilizer} bosta saar (DAP)`,
        mr: `${fertilizer} potya khat (DAP)`,
        en: `${fertilizer} bags of fertilizer (DAP)`,
      }
    });
  }

  const schoolMonths = toSchoolFeeMonths(interestEarned);
  if (schoolMonths > 0) {
    equivalents.push({
      unit: 'school_months',
      quantity: schoolMonths,
      emoji: '📚',
      description: {
        hi: `${schoolMonths} mahine ki school fees`,
        bho: `${schoolMonths} mahina ke school fees`,
        bn: `${schoolMonths} maas-er school fees`,
        mr: `${schoolMonths} mahinyaanchi school fees`,
        en: `${schoolMonths} months of school fees`,
      }
    });
  }

  const cylinders = toLPGCylinders(interestEarned);
  if (cylinders > 0) {
    equivalents.push({
      unit: 'lpg_cylinders',
      quantity: cylinders,
      emoji: '🔥',
      description: {
        hi: `${cylinders} LPG cylinder`,
        bho: `${cylinders} LPG cylinder`,
        bn: `${cylinders} LPG cylinder`,
        mr: `${cylinders} LPG cylinder`,
        en: `${cylinders} LPG cylinders`,
      }
    });
  }

  return equivalents;
};

/**
 * Get a single-line summary of the most impactful local equivalent.
 */
export const getTopEquivalent = (interestEarned: number, language: string = 'hi'): string => {
  const equivalents = getLocalEquivalents(interestEarned, language);
  if (equivalents.length === 0) {
    return language === 'en' ? 'Earn extra with FD!' : 'FD se faida kamao!';
  }
  const top = equivalents[0];
  return `${top.emoji} ${top.description[language] || top.description['hi']}`;
};
