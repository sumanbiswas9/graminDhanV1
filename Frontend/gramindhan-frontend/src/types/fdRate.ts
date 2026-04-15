/**
 * FD Rate and Bank-related TypeScript types.
 */

export interface FDRate {
  bankId: string;
  bankName: string;
  tenor: number;
  ratePercent: number;
  seniorCitizenRatePercent: number;
  minAmount: number;
  maxAmount: number | null;
  hasBranchInCity: boolean | null;
  branchCount: number;
  payoutOptions: string[];
  isTaxSaver: boolean;
  lastUpdated: string | null;
  bestForTag: string | null;
}

export interface MaturityCalculation {
  principal: number;
  ratePercent: number;
  tenorMonths: number;
  payoutType: string;
  isSeniorCitizen: boolean;
  maturityAmount: number;
  interestEarned: number;
  tdsDeducted: number;
  netAmount: number;
  maturityDate: string;
  effectiveRate: number;
}

export interface MaturityCalculationRequest {
  principal: number;
  ratePercent: number;
  tenorMonths: number;
  payoutType: string;
  isSeniorCitizen: boolean;
  applyTDS: boolean;
  panProvided: boolean;
}

export interface BankInfo {
  id: string;
  name: string;
  displayName: string;
  iconUrl: string | null;
  isPopular: boolean;
}

export interface RateComparisonResult {
  rates: FDRate[];
  bestRate: FDRate | null;
  mostTrusted: FDRate | null;
  cityFilter: string | null;
}

export const BEST_FOR_TAGS: Record<string, { label: string; color: string }> = {
  highest_rate: { label: 'Sabse Zyada Rate', color: '#E8B931' },
  maximum_trust: { label: 'Sabse Bharosemand', color: '#2D6A4F' },
  most_reliable: { label: 'Sabse Vishwasniya', color: '#1B4332' },
};
