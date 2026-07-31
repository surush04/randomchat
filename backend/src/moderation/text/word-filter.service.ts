import { getActiveBannedWords } from '../banned-word.repository';
import { BannedWordCategory } from '../types';
import { fuzzyMatch } from './fuzzy-match';
import { buildObfuscationPattern, normalizeText, tokenize } from './normalizer';

export interface WordFilterHit {
  rule: string;
  category: BannedWordCategory;
  matched: string;
}

export class WordFilterService {
  async scan(text: string): Promise<WordFilterHit | null> {
    const normalizedFull = normalizeText(text);
    const tokens = tokenize(text);
    const words = await getActiveBannedWords();

    for (const entry of words) {
      if (entry.pattern) {
        try {
          const regex = new RegExp(entry.pattern, 'i');
          if (regex.test(text) || regex.test(normalizedFull)) {
            return {
              rule: `pattern:${entry.category}`,
              category: entry.category,
              matched: entry.word,
            };
          }
        } catch {
          continue;
        }
      }

      const normalizedWord = normalizeText(entry.word);
      if (!normalizedWord) continue;

      const obfuscationRegex = buildObfuscationPattern(entry.word);
      if (obfuscationRegex.test(text) || obfuscationRegex.test(normalizedFull)) {
        return {
          rule: `obfuscation:${entry.category}`,
          category: entry.category,
          matched: entry.word,
        };
      }

      if (
        normalizedFull.includes(normalizedWord) ||
        tokens.some((token) => fuzzyMatch(token, normalizedWord))
      ) {
        return {
          rule: `word:${entry.category}`,
          category: entry.category,
          matched: entry.word,
        };
      }
    }

    return null;
  }
}

export const wordFilterService = new WordFilterService();
