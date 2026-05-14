const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const db = process.env.MONGODB_URI;

async function restock() {
  try {
    console.log('🔗 Connecting to DB...');
    await mongoose.connect(db);
    console.log('✅ Connected.');

    const Product = mongoose.model('Product', new mongoose.Schema({
      stockQuantity: Number,
      inStock: Boolean,
      isActive: Boolean
    }));

    console.log('📦 Restocking all active products to 100 units...');
    const result = await Product.updateMany(
      { isActive: true },
      { $set: { stockQuantity: 100, inStock: true } }
    );

    console.log(`✅ Success! Updated ${result.modifiedCount} products.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

restock();
