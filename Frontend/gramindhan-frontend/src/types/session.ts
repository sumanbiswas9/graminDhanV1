export interface UserProfile {
  isSeniorCitizen: boolean;
  estimatedAge: number | null;
  city: string | null;
  savingsAmount: number | null;
}

export interface SessionState {
  sessionId: string | null;
  detectedLanguage: string;
  languageSource: 'gps' | 'ip' | 'browser' | 'manual';
  detectedCity: string | null;
  userProfile: UserProfile;
  isOnline: boolean;
}
