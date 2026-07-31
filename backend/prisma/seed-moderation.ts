import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type SeedWord = { word: string; category: string; language: string };

const seedWords: SeedWord[] = [
  // profanity RU
  { word: 'бля', category: 'profanity', language: 'ru' },
  { word: 'блять', category: 'profanity', language: 'ru' },
  { word: 'хуй', category: 'profanity', language: 'ru' },
  { word: 'пизда', category: 'profanity', language: 'ru' },
  { word: 'ебать', category: 'profanity', language: 'ru' },
  { word: 'сука', category: 'profanity', language: 'ru' },
  // profanity EN
  { word: 'fuck', category: 'profanity', language: 'en' },
  { word: 'shit', category: 'profanity', language: 'en' },
  { word: 'bitch', category: 'profanity', language: 'en' },
  { word: 'asshole', category: 'profanity', language: 'en' },
  { word: 'dick', category: 'profanity', language: 'en' },
  // profanity TG
  { word: 'харом', category: 'profanity', language: 'tg' },
  { word: 'касоф', category: 'profanity', language: 'tg' },
  { word: 'лаънат', category: 'profanity', language: 'tg' },
  // insults
  { word: 'идиот', category: 'insults', language: 'ru' },
  { word: 'дебил', category: 'insults', language: 'ru' },
  { word: 'moron', category: 'insults', language: 'en' },
  { word: 'stupid', category: 'insults', language: 'en' },
  { word: 'ахмак', category: 'insults', language: 'tg' },
  // hate / racism
  { word: 'nigger', category: 'racism', language: 'en' },
  { word: 'nazi', category: 'hate_speech', language: 'en' },
  { word: 'фашист', category: 'hate_speech', language: 'ru' },
  { word: 'экстремист', category: 'extremism', language: 'ru' },
  // threats
  { word: 'убью', category: 'threats', language: 'ru' },
  { word: 'kill you', category: 'threats', language: 'en' },
  { word: 'мебарм', category: 'threats', language: 'tg' },
  // terrorism
  { word: 'terrorist', category: 'terrorism', language: 'en' },
  { word: 'террорист', category: 'terrorism', language: 'ru' },
  { word: 'бомба', category: 'terrorism', language: 'ru' },
  { word: 'jihad', category: 'terrorism', language: 'en' },
  // pornography
  { word: 'porn', category: 'pornography', language: 'en' },
  { word: 'порно', category: 'pornography', language: 'ru' },
  { word: 'sex video', category: 'pornography', language: 'en' },
  // child sexual
  { word: 'pedophile', category: 'child_sexual', language: 'en' },
  { word: 'педофил', category: 'child_sexual', language: 'ru' },
  { word: 'кӯдакпараст', category: 'child_sexual', language: 'tg' },
  // spam / scam / phishing
  { word: 'free money', category: 'scam', language: 'en' },
  { word: 'переведи деньги', category: 'scam', language: 'ru' },
  { word: 'click here now', category: 'phishing', language: 'en' },
  { word: 'buy followers', category: 'spam', language: 'en' },
  // drugs / prostitution
  { word: 'наркотик', category: 'drugs', language: 'ru' },
  { word: 'cocaine', category: 'drugs', language: 'en' },
  { word: 'проститут', category: 'prostitution', language: 'ru' },
  { word: 'escort service', category: 'prostitution', language: 'en' },
];

async function main() {
  const count = await prisma.bannedWord.count();
  if (count > 0) {
    console.log(`Banned words already seeded (${count}).`);
    return;
  }

  await prisma.bannedWord.createMany({
    data: seedWords.map((item) => ({
      word: item.word.toLowerCase(),
      category: item.category,
      language: item.language,
      isActive: true,
    })),
  });

  console.log(`Seeded ${seedWords.length} banned words.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
