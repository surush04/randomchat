import { prisma } from '../db';
import { BannedWordCategory } from './types';

export interface BannedWordRecord {
  id: string;
  word: string;
  category: BannedWordCategory;
  language: string;
  pattern: string | null;
}

let cache: { words: BannedWordRecord[]; loadedAt: number } | null = null;
const CACHE_TTL_MS = 60_000;

export async function getActiveBannedWords(): Promise<BannedWordRecord[]> {
  const now = Date.now();
  if (cache && now - cache.loadedAt < CACHE_TTL_MS) {
    return cache.words;
  }

  const rows = await prisma.bannedWord.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
  });

  cache = {
    loadedAt: now,
    words: rows.map((row: {
      id: string;
      word: string;
      category: string;
      language: string;
      pattern: string | null;
    }) => ({
      id: row.id,
      word: row.word,
      category: row.category as BannedWordCategory,
      language: row.language,
      pattern: row.pattern,
    })),
  };

  return cache.words;
}

export function invalidateBannedWordCache() {
  cache = null;
}

export async function createBannedWord(data: {
  word: string;
  category: string;
  language?: string;
  pattern?: string;
}) {
  const row = await prisma.bannedWord.create({
    data: {
      word: data.word.trim().toLowerCase(),
      category: data.category,
      language: data.language ?? 'any',
      pattern: data.pattern,
    },
  });
  invalidateBannedWordCache();
  return row;
}

export async function deleteBannedWord(id: string) {
  await prisma.bannedWord.delete({ where: { id } });
  invalidateBannedWordCache();
}

export async function toggleBannedWord(id: string, isActive: boolean) {
  const row = await prisma.bannedWord.update({
    where: { id },
    data: { isActive },
  });
  invalidateBannedWordCache();
  return row;
}

export async function listBannedWords(page = 1, limit = 50, category?: string) {
  const skip = (page - 1) * limit;
  const where = category ? { category } : undefined;

  const [items, total] = await Promise.all([
    prisma.bannedWord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.bannedWord.count({ where }),
  ]);

  return { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}
