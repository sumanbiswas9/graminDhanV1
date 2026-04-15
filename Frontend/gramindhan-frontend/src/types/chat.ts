export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  languageCode: string;
  audioUrl?: string;
  intent?: string;
  timestamp: Date;
}

export type CardType = 
  | 'BOOKING_INTENT' 
  | 'SAFETY_CONCERN' 
  | 'BANK_COMPARISON' 
  | 'EARNINGS_DISCUSSED'
  | 'SENIOR_RATE'
  | 'TAX_QUERY'
  | 'BOOKING_STEP_5'
  | 'RBI_TIMING';
