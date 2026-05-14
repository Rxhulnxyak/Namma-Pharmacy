import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from '../models/Category.model';

dotenv.config();

const categories = [
  { name: 'Tablets & Capsules', slug: 'tablets',        description: '💊 Oral medicines in tablet and capsule form' },
  { name: 'Syrups & Liquids',   slug: 'syrups',         description: '🧴 Liquid medicines and syrups' },
  { name: 'Vitamins & Supplements', slug: 'vitamins',   description: '⚡ Nutritional supplements and vitamins' },
  { name: 'Skincare',           slug: 'skincare',        description: '✨ Dermatological and beauty care products' },
  { name: 'Baby Care',          slug: 'baby-care',       description: '👶 Products for infants and toddlers' },
  { name: 'Devices & Equipment', slug: 'devices',       description: '🩺 Medical devices and health monitors' },
  { name: 'Personal Care',      slug: 'personal-care',  description: '🪥 Daily hygiene and personal care items' },
  { name: 'Ayurvedic',          slug: 'ayurvedic',       description: '🌿 Traditional ayurvedic medicines and herbs' },
];

async function seedCategories() {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log('Connected to MongoDB');

    await Category.deleteMany({});
    const inserted = await Category.insertMany(categories);
    console.log(`✅ Seeded ${inserted.length} categories`);
  } catch (err) {
    console.error('❌ Category seed error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedCategories();
