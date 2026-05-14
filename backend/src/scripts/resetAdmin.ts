import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

async function resetAdmin() {
  await mongoose.connect(process.env.MONGODB_URI!);
  console.log('Connected to MongoDB');

  // Delete existing admin
  const User = (await import('../models/User.model')).default;
  await User.deleteMany({ role: 'admin' });
  console.log('Deleted old admin');

  // Create fresh admin
  const admin = await User.create({
    name: 'Nexus Admin',
    email: 'admin@nexuspharmacy.com',
    phone: '9999999999',
    passwordHash: 'admin123456',
    role: 'admin',
    isVerified: true,
    authProvider: 'local',
  });

  console.log('✅ Admin created!');
  console.log('Email:', admin.email);
  console.log('Password: admin123456');
  console.log('Role:', admin.role);
  process.exit(0);
}

resetAdmin().catch(console.error);
