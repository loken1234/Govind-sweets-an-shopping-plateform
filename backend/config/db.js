const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error(`👉 Tip: Check if your IP address is whitelisted in MongoDB Atlas Network Access settings (or allow 0.0.0.0/0 for development).`);
    process.exit(1);
  }
};

module.exports = connectDB;

