import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/db.js';
import User from './models/User.js';
import bcrypt from 'bcryptjs';

const createUser = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    const hashedPassword = await bcrypt.hash('123456', 10);
    
    const user = await User.create({
      name: 'Ravi',
      email: 'ravi@test.com',
      password: hashedPassword
    });

    console.log('User created successfully:', {
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    });
  } catch (error) {
    console.error('Error creating user:', error);
  } finally {
    process.exit(0);
  }
};

createUser();
