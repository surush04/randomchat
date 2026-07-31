import bcrypt from 'bcryptjs';
import { prisma } from '../src/db';

const ADMIN_EMAIL = 'admin@randomchat.local';
const ADMIN_PASSWORD = 'admin123';
const ADMIN_NAME = 'Admin';

async function main() {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const user = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      passwordHash,
      role: 'admin',
      isBanned: false,
      displayName: ADMIN_NAME,
      gender: 'male',
      searchGender: 'any',
      age: 25,
      searchAgeMin: 18,
      searchAgeMax: 99,
    },
    create: {
      email: ADMIN_EMAIL,
      passwordHash,
      displayName: ADMIN_NAME,
      role: 'admin',
      gender: 'male',
      searchGender: 'any',
      age: 25,
      searchAgeMin: 18,
      searchAgeMax: 99,
    },
  });

  console.log('Admin ready:');
  console.log(`  Email:    ${user.email}`);
  console.log(`  Password: ${ADMIN_PASSWORD}`);
  console.log(`  Role:     ${user.role}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
