import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Optional cleanup for the original demo data. Run only when you explicitly want
  // to remove the old sample rescue requests and resource quantities.
  if (process.env.RESET_DEMO_DATA === 'true') {
    await prisma.rescueRequest.deleteMany();
    await prisma.resource.deleteMany();
    console.log('Removed existing demo rescue requests and resource records.');
  }

  const passwordHash = await bcrypt.hash('Rescue@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@floodrescue.demo' },
    update: {},
    create: { name: 'Control Room Admin', email: 'admin@floodrescue.demo', passwordHash, role: 'ADMIN' },
  });
  await prisma.user.upsert({
    where: { email: 'citizen@floodrescue.demo' },
    update: {},
    create: { name: 'Demo Citizen', email: 'citizen@floodrescue.demo', passwordHash, role: 'CITIZEN' },
  });

  console.log('Seed complete. Demo accounts created; no sample people or resources were inserted.');
  console.log('Admin:', admin.email, '| Password: Rescue@123');
}

main().finally(() => prisma.$disconnect());
