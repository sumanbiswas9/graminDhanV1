import { create } from 'zustand';
import { GraminDhanAPI } from '../services/api';

interface BookingData {
  bookingId: string | null;
  bankId: string | null;
  bankName: string | null;
  amount: number | null;
  tenorMonths: number | null;
  ratePercent: number | null;
  payoutType: string | null;
  maturityAmount: number | null;
  maturityDate: string | null;
  kycConfirmed: boolean;
}

interface BookingStore {
  currentStep: number;
  bookingData: BookingData;
  isLoading: boolean;
  isConfirmed: boolean;
  confirmationResult: Record<string, unknown> | null;
  error: string | null;
  startBooking: (bankId: string, bankName: string) => Promise<void>;
  submitStep: (step: number, data: Record<string, unknown>) => Promise<void>;
  confirmBooking: () => Promise<void>;
  abandonBooking: (reason: string) => Promise<void>;
  resetBooking: () => void;
}

const initialBookingData: BookingData = {
  bookingId: null, bankId: null, bankName: null,
  amount: null, tenorMonths: null, ratePercent: null,
  payoutType: null, maturityAmount: null, maturityDate: null,
  kycConfirmed: false,
};

export const useBookingStore = create<BookingStore>((set, get) => ({
  currentStep: 0,
  bookingData: { ...initialBookingData },
  isLoading: false,
  isConfirmed: false,
  confirmationResult: null,
  error: null,

  startBooking: async (bankId, bankName) => {
    set({ isLoading: true, error: null });
    try {
      const res = await GraminDhanAPI.initBooking(bankId);
      const data = res.data || res;
      set({
        currentStep: 0,
        bookingData: {
          ...initialBookingData,
          bookingId: data.bookingId || crypto.randomUUID(),
          bankId,
          bankName,
        },
        isLoading: false,
      });
    } catch {
      // Fallback for demo: create a local booking with a generated ID
      set({
        currentStep: 0,
        bookingData: {
          ...initialBookingData,
          bookingId: crypto.randomUUID(),
          bankId,
          bankName,
        },
        isLoading: false,
      });
    }
  },

  submitStep: async (step, stepData) => {
    const { bookingData } = get();
    set({ isLoading: true, error: null });
    try {
      if (!bookingData.bookingId) throw new Error('No booking ID');
      const res = await GraminDhanAPI.submitBookingStep(bookingData.bookingId, step, stepData);
      const data = res.data || res;

      // Merge collected data into local state
      const updates: Partial<BookingData> = {};
      if (data.collectedData) {
        if (data.collectedData.amount) updates.amount = data.collectedData.amount;
        if (data.collectedData.tenorMonths) updates.tenorMonths = data.collectedData.tenorMonths;
        if (data.collectedData.ratePercent) updates.ratePercent = data.collectedData.ratePercent;
        if (data.collectedData.payoutType) updates.payoutType = data.collectedData.payoutType;
        if (data.collectedData.maturityAmount) updates.maturityAmount = data.collectedData.maturityAmount;
        if (data.collectedData.maturityDate) updates.maturityDate = data.collectedData.maturityDate;
        if (data.collectedData.kycConfirmed !== undefined) updates.kycConfirmed = data.collectedData.kycConfirmed;
      }

      set({
        currentStep: data.currentStep || step,
        bookingData: { ...bookingData, ...updates },
        isLoading: false,
      });
    } catch {
      // Fallback: advance step locally with data passed in (for demo without backend)
      const localUpdates: Partial<BookingData> = {};
      if (stepData.amount) localUpdates.amount = stepData.amount as number;
      if (stepData.tenorMonths) localUpdates.tenorMonths = stepData.tenorMonths as number;
      if (stepData.payoutType) localUpdates.payoutType = stepData.payoutType as string;
      if (stepData.kycConfirmed !== undefined) localUpdates.kycConfirmed = stepData.kycConfirmed as boolean;
      set({
        currentStep: step,
        bookingData: { ...bookingData, ...localUpdates },
        isLoading: false,
      });
    }
  },

  confirmBooking: async () => {
    const { bookingData } = get();
    if (!bookingData.bookingId) return;

    set({ isLoading: true, error: null });
    try {
      const res = await GraminDhanAPI.confirmBooking(bookingData.bookingId);
      const data = res.data || res;
      set({
        isConfirmed: true,
        confirmationResult: data,
        currentStep: 6, // Post-confirm state
        isLoading: false,
      });
    } catch {
      set({ error: 'Confirmation failed', isLoading: false });
    }
  },

  abandonBooking: async (reason) => {
    const { bookingData, currentStep } = get();
    if (!bookingData.bookingId) return;

    try {
      await GraminDhanAPI.abandonBooking(bookingData.bookingId, currentStep, reason);
    } catch {
      // Fire and forget
    }
    set({ currentStep: 0, bookingData: { ...initialBookingData }, isConfirmed: false, confirmationResult: null });
  },

  resetBooking: () => {
    set({ currentStep: 0, bookingData: { ...initialBookingData }, isConfirmed: false, confirmationResult: null, error: null });
  },
}));
