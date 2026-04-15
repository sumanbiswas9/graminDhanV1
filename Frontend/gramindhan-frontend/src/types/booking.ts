/**
 * Booking-related TypeScript types.
 */

export interface BookingData {
  bookingId: string | null;
  bankId: string | null;
  bankName: string | null;
  amount: number | null;
  tenorMonths: number | null;
  ratePercent: number | null;
  payoutType: 'monthly' | 'quarterly' | 'at_maturity' | null;
  maturityAmount: number | null;
  maturityDate: string | null;
  kycConfirmed: boolean;
}

export interface BookingStep {
  step: number;
  title: string;
  description: string;
  isCompleted: boolean;
  isCurrent: boolean;
}

export interface BookingStepData {
  step: number;
  amount?: number;
  tenorMonths?: number;
  payoutType?: string;
  kycConfirmed?: boolean;
}

export interface BookingConfirmation {
  bookingId: string;
  status: 'confirmed';
  summary: BookingSummary;
  whatsappShareText: string;
  maturityReminderScheduled: boolean;
}

export interface BookingSummary {
  bank: string;
  amount: number;
  tenor: string;
  rate: string;
  maturityDate: string;
  maturityAmount: number;
  nearestBranch: BranchInfo;
}

export interface BranchInfo {
  name: string;
  address: string;
  mapsLink: string;
}

export type BookingStatus =
  | 'initiated'
  | 'step_1'
  | 'step_2'
  | 'step_3'
  | 'step_4'
  | 'confirmed'
  | 'abandoned';

export const VALID_TENORS = [3, 6, 12, 18, 24, 36, 60] as const;
export type TenorMonths = (typeof VALID_TENORS)[number];

export const PAYOUT_TYPES = ['monthly', 'quarterly', 'at_maturity'] as const;
export type PayoutType = (typeof PAYOUT_TYPES)[number];
