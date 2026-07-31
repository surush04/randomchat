import { config } from '../../config';
import { AiModerationResult } from '../types';

const LOCAL_PATTERNS: { category: string; regex: RegExp }[] = [
  { category: 'threats', regex: /(убью|kill you|мебарм|death threat|намурам)/i },
  { category: 'terrorism', regex: /(terror|террор|экстремизм|jihad|бомба|bomb attack)/i },
  { category: 'child_sexual', regex: /(child porn|педофил|кӯдак.*ҷинс|minor sex)/i },
  { category: 'suicide', regex: /(suicide|худкушӣ|убей себя|kill myself)/i },
  { category: 'scam', regex: /(send money|переведи деньги|crypto giveaway|free bitcoin)/i },
  { category: 'phishing', regex: /(verify your account|click this link|password reset now)/i },
  { category: 'spam', regex: /(buy now!!!|discount 90%|t\.me\/|whatsapp\.com\/)/i },
];

export class AiModerationService {
  async analyze(text: string): Promise<AiModerationResult> {
    if (config.openaiApiKey) {
      try {
        return await this.analyzeWithOpenAi(text);
      } catch {
        return this.analyzeLocally(text);
      }
    }
    return this.analyzeLocally(text);
  }

  private async analyzeWithOpenAi(text: string): Promise<AiModerationResult> {
    const response = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.openaiApiKey}`,
      },
      body: JSON.stringify({ input: text }),
    });

    if (!response.ok) {
      throw new Error('OPENAI_MODERATION_FAILED');
    }

    const data = (await response.json()) as {
      results: Array<{
        flagged: boolean;
        categories: Record<string, boolean>;
      }>;
    };

    const result = data.results[0];
    const categories = Object.entries(result.categories)
      .filter(([, flagged]) => flagged)
      .map(([name]) => name);

    return {
      flagged: result.flagged,
      categories,
      provider: 'openai',
    };
  }

  private analyzeLocally(text: string): AiModerationResult {
    const categories = LOCAL_PATTERNS.filter((p) => p.regex.test(text)).map(
      (p) => p.category
    );

    return {
      flagged: categories.length > 0,
      categories,
      provider: 'local',
    };
  }
}

export const aiModerationService = new AiModerationService();
