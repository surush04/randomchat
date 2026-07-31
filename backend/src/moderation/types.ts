export type BannedWordCategory =
  | 'profanity'
  | 'insults'
  | 'hate_speech'
  | 'racism'
  | 'threats'
  | 'terrorism'
  | 'extremism'
  | 'pornography'
  | 'child_sexual'
  | 'spam'
  | 'scam'
  | 'phishing'
  | 'drugs'
  | 'prostitution';

export type ModerationAction =
  | 'allowed'
  | 'blocked'
  | 'warned'
  | 'muted'
  | 'banned'
  | 'permanent_ban';

export interface ModerationCheckResult {
  allowed: boolean;
  rule: string;
  category?: string;
  action: ModerationAction;
  messageKey: string;
  punishment?: {
    warningCount: number;
    muteUntil: string | null;
    banUntil: string | null;
    isPermanentBan: boolean;
  };
}

export interface ModerationContext {
  userId: string;
  ip?: string;
  device?: string;
}

export interface AiModerationResult {
  flagged: boolean;
  categories: string[];
  provider: 'openai' | 'local';
}
