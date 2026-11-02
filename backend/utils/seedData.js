const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Product = require('../models/Product');
const sampleProducts = require('./sampleProducts');

dotenv.config();

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/antigravity';
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('[Seed]: Connected to MongoDB...');

    // Clear existing sample collections
    await User.deleteMany({ email: 'admin406@gmail.com' });
    await Product.deleteMany({});

    // Create fixed administrator account
    const adminUser = await User.create({
      name: 'Antigravity Administrator',
      email: 'admin406@gmail.com',
      password: 'admin406', // Model pre-save hashes this with bcrypt
      role: 'admin',
    });
    console.log('[Seed]: Administrator account created successfully (admin406@gmail.com / admin406)');

    // Seed products
    const insertedProducts = await Product.insertMany(
      sampleProducts.map((p) => {
        const { _id, id, ...rest } = p;
        return rest;
      })
    );
    console.log(`[Seed]: Successfully seeded ${insertedProducts.length} luxury products into MongoDB.`);

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
