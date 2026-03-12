import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
console.log('Client created');
async function test() {
  const users = await prisma.user.findMany();
  console.log('Users found:', users.length);
}
test().catch(console.error).finally(() => prisma.$disconnect());
