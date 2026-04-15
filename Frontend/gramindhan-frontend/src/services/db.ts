import Dexie from 'dexie';
import type { Table } from 'dexie';

export interface ConversationRecord {
  id?: number;
  sessionId: string;
  timestamp: Date;
  role: 'user' | 'assistant';
  content: string;
  languageCode: string;
  audioUrl?: string;
}

export interface CachedFDRate {
  id?: number;
  bankId: string;
  tenorMonths: number;
  ratePercent: number;
  seniorRatePercent: number;
  minAmount: number;
  cachedAt: Date;
  cityFilter?: string;
}

export interface FAQResponse {
  id?: number;
  questionKey: string;
  languageCode: string;
  response: string;
  keywords: string[];
}

export interface UserPreference {
  key: string;
  value: string | boolean | number;
}

export class GraminDhanDB extends Dexie {
  conversations!: Table<ConversationRecord, number>;
  fdRates!: Table<CachedFDRate, number>;
  faqResponses!: Table<FAQResponse, number>;
  userPrefs!: Table<UserPreference, string>;

  constructor() {
    super('GraminDhanDB');
    this.version(1).stores({
      conversations: '++id, sessionId, timestamp',
      fdRates: '++id, bankId, tenorMonths, cachedAt',
      faqResponses: '++id, languageCode, *keywords',
      userPrefs: 'key' 
    });
  }
}

export const db = new GraminDhanDB();
