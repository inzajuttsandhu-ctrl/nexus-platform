const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();  // ← YEH LINE IMPORTANT HAI

const connectDB = async () => {
  try {
    console.log('MONGO_URL:', process.env.MONGO_URL); // Debug ke liye
    await mongoose.connect(process.env.MONGO_URL);
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
