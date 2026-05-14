import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.model';

dotenv.config();

async function createAdmin() {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/nexus-pharmacy';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const adminEmail = 'admin@nexuspharmacy.com';
        const existingAdmin = await User.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log('Admin already exists:', existingAdmin.email);
            // Update role just in case
            existingAdmin.role = 'admin';
            await existingAdmin.save();
            console.log('Admin role ensured.');
            process.exit(0);
        }

        const admin = await User.create({
            name: 'Nexus Admin',
            email: adminEmail,
            phone: '9999999999',
            passwordHash: 'admin123456',
            role: 'admin',
            isEmailVerified: true,
            isPhoneVerified: true,
        });

        console.log('Admin created successfully!');
        console.log('Email:', adminEmail);
        console.log('Password: admin123456');
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
}

createAdmin();
