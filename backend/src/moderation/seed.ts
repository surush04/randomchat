import { prisma } from '../db';

const seedWords = [
  { word: 'бля', category: 'profanity', language: 'ru' },
  { word: 'хуй', category: 'profanity', language: 'ru' },
  { word: 'fuck', category: 'profanity', language: 'en' },
  { word: 'shit', category: 'profanity', language: 'en' },
  { word: 'харом', category: 'profanity', language: 'tg' },
  { word: 'idiot', category: 'insults', language: 'en' },
  { word: 'дебил', category: 'insults', language: 'ru' },
  { word: 'nazi', category: 'hate_speech', language: 'en' },
  { word: 'убью', category: 'threats', language: 'ru' },
  { word: 'terrorist', category: 'terrorism', language: 'en' },
  { word: 'porn', category: 'pornography', language: 'en' },
  { word: 'pedophile', category: 'child_sexual', language: 'en' },
  { word: 'free money', category: 'scam', language: 'en' },
  { word: 'click here now', category: 'phishing', language: 'en' },
  { word: 'buy followers', category: 'spam', language: 'en' },
  { word: 'cocaine', category: 'drugs', language: 'en' },
  { word: 'escort service', category: 'prostitution', language: 'en' },
];

export async function seedModerationIfNeeded() {
  const count = await prisma.bannedWord.count();
  if (count > 0) return;

  await prisma.bannedWord.createMany({
    data: seedWords.map((item) => ({
      word: item.word.toLowerCase(),
      category: item.category,
      language: item.language,
      isActive: true,
    })),
  });
}
