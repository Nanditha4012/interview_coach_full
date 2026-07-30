require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');

const TEST_USER = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123',
};

const seed = async () => {
  await connectDB();

  const existing = await User.findOne({ email: TEST_USER.email });
  if (existing) {
    console.log('Test user already exists:', TEST_USER.email);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(TEST_USER.password, 10);
  await User.create({ name: TEST_USER.name, email: TEST_USER.email, passwordHash });

  console.log('Test user created:', TEST_USER.email, '/', TEST_USER.password);
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
