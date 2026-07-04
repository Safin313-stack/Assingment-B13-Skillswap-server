require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGODB_URI;
const ADMIN_EMAIL = 'admin1@taskhive.com';
const ADMIN_PASSWORD = 'admin1@taskhive.com';

async function seedAdmin() {
  if (!MONGO_URI) {
    console.error('Missing MONGO_URI / DATABASE_URL in environment');
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = await User.findOneAndUpdate(
    { email: ADMIN_EMAIL },
    {
      name: 'Admin User',
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: 'admin',
      image: '',
      isBlocked: false,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log('Admin seeded:', admin.email);
  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});