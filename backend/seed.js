const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // List existing users
  const users = await prisma.user.findMany({ select: { id: true, email: true, createdAt: true } });
  console.log('\n=== Existing Users ===');
  console.log(JSON.stringify(users, null, 2));

  // Seed admin user if not present
  const adminEmail = 'admin@dnsguard.io';
  const adminPass  = 'Admin@1234';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hash = await bcrypt.hash(adminPass, 10);
    const admin = await prisma.user.create({ data: { email: adminEmail, passwordHash: hash } });
    await prisma.dnsConnection.create({ data: { userId: admin.id, dnsEndpoint: '127.0.0.1', status: 'active' } });
    console.log('\n✅ Admin user created:', adminEmail);
  } else {
    console.log('\nℹ️  Admin user already exists:', adminEmail);
  }

  // Seed normal demo user if not present
  const userEmail = 'user@dnsguard.io';
  const userPass  = 'User@1234';
  const existingUser = await prisma.user.findUnique({ where: { email: userEmail } });
  if (!existingUser) {
    const hash = await bcrypt.hash(userPass, 10);
    const u = await prisma.user.create({ data: { email: userEmail, passwordHash: hash } });
    await prisma.dnsConnection.create({ data: { userId: u.id, dnsEndpoint: '127.0.0.1', status: 'active' } });
    console.log('✅ Demo user created:', userEmail);
  } else {
    console.log('ℹ️  Demo user already exists:', userEmail);
  }

  console.log('\n=== Credentials Summary ===');
  console.log('Admin → Email: admin@dnsguard.io  |  Password: Admin@1234');
  console.log('User  → Email: user@dnsguard.io   |  Password: User@1234');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
