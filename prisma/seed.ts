// Path: prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial data...');

  // 1. Create Admin User
  // Note: Password should be hashed via bcrypt in real implementation, 
  // but to keep seed simple and independent of bcrypt initially, 
  // you might want to hash it if using directly for login. 
  // For production seeds, ALWAYS hash passwords!
  // Password is 'admin123' hashed with bcrypt:
  // $2b$10$wE9m0zUa7qG/jW5L1x7a4e.tG0hP9f./l/.lG.F506h9/w.y.y7sS

  const adminEmail = 'admin@ekos.com';
  
  // Hash 'admin123' properly using bcryptjs to ensure it matches
  const hashedPw = bcrypt.hashSync('admin123', 10);

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPw,
        name: 'EKOS Admin',
        role: 'ADMIN',
      }
    });
    console.log('Admin user created (email: admin@ekos.com, pw: admin123)');
  } else {
    await prisma.user.update({
      where: { email: adminEmail },
      data: { password: hashedPw }
    });
    console.log('Admin user password updated (email: admin@ekos.com, pw: admin123).');
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
