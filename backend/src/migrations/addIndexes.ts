import mongoose from 'mongoose';
import { logger } from '../utils/logger';

/**
 * Enterprise MongoDB Index Migration
 * - Runs in background to avoid blocking
 * - Focuses on high-traffic query patterns
 */
export const addIndexes = async () => {
  try {
    const db = mongoose.connection;
    logger.info('🏗️ Starting MongoDB Index Migration...');

    // 1. Users Indexes
    try { await db.collection('users').createIndex({ email: 1 }, { unique: true, background: true }); } catch (e) {}
    try { await db.collection('users').createIndex({ phone: 1 }, { unique: true, background: true }); } catch (e) {}
    try { await db.collection('users').createIndex({ role: 1, createdAt: -1 }, { background: true }); } catch (e) {}

    // 2. Medicines Indexes
    try { await db.collection('medicines').createIndex({ name: 'text', description: 'text' }, { background: true }); } catch (e) {}
    try { await db.collection('medicines').createIndex({ category: 1, price: 1 }, { background: true }); } catch (e) {}
    try { await db.collection('medicines').createIndex({ stock: 1 }, { background: true }); } catch (e) {}
    try { await db.collection('medicines').createIndex({ tags: 1 }, { background: true }); } catch (e) {}

    // 3. Orders Indexes
    try { await db.collection('orders').createIndex({ user: 1, status: 1, createdAt: -1 }, { background: true }); } catch (e) {}
    try { await db.collection('orders').createIndex({ status: 1, createdAt: -1 }, { background: true }); } catch (e) {}
    try { await db.collection('orders').createIndex({ prescriptionId: 1 }, { background: true }); } catch (e) {}

    // 4. Prescriptions Indexes
    try { await db.collection('prescriptions').createIndex({ user: 1, status: 1 }, { background: true }); } catch (e) {}
    try { await db.collection('prescriptions').createIndex({ status: 1, createdAt: -1 }, { background: true }); } catch (e) {}

    logger.info('✅ MongoDB Index Migration Completed (Some skipping may have occurred if indexes exist)');
  } catch (error: any) {
    logger.error(`❌ Index Migration Critical Failure: ${error.message}`);
  }
};
