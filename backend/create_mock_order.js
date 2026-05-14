const mongoose = require('mongoose');
require('dotenv').config();

async function createMockOrder() {
  try {
    console.log('Connecting to:', process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI);
    
    // We need to find a real user first
    const User = mongoose.model('User', new mongoose.Schema({ role: String }));
    const user = await User.findOne({ role: 'user' });
    if (!user) {
      console.error('No user found to assign order to!');
      process.exit(1);
    }

    const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false, collection: 'orders' }));
    
    const mockOrder = new Order({
      user: user._id,
      orderId: 'MOCK-' + Date.now(),
      items: [{ name: 'Test Medicine', quantity: 1, price: 100 }],
      total: 100,
      subtotal: 100,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      status: 'placed',
      shippingAddress: {
        name: 'Mock User',
        phone: '9999999999',
        addressLine1: 'Test Address',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560001'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await mockOrder.save();
    console.log('✅ Mock Order Created:', mockOrder.orderId);
    
    // Attempt to manually trigger socket if we can? 
    // No, we just want to see if it shows up in the UI when refreshed.
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

createMockOrder();
