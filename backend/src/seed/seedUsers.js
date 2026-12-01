require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const demoUsers = [
      {
        name: 'John Doe',
        email: 'john@minicrm.com',
        password: 'Password@123',
        role: 'admin',
      },
      {
        name: 'Priya Nair',
        email: 'priya@minicrm.com',
        password: 'Password@123',
        role: 'user',
      },
      {
        name: 'Karthik Raj',
        email: 'karthik@minicrm.com',
        password: 'Password@123',
        role: 'user',
      },
    ];

    for (const u of demoUsers) {
      await User.findOneAndUpdate(
        { email: u.email },
        { $setOnInsert: u },
        { upsert: true, new: true }
      );
    }

    console.log('Seeded demo users successfully:');
    console.log('1) john@minicrm.com / Password@123');
    console.log('2) priya@minicrm.com / Password@123');
    console.log('3) karthik@minicrm.com / Password@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedUsers();