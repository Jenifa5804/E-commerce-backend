// scripts/updateAdminPassword.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Admin = require('../models/Admin'); // ✅ Adjust path if needed

// Load .env
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

async function updateAdminPassword(email, newPassword) {
  try {
    const admin = await Admin.findOne({ email });

    if (!admin) {
      console.log('❌ Admin not found');
      return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;
    await admin.save();

    console.log('✅ Admin password updated successfully!');
  } catch (err) {
    console.error('❌ Error updating admin password:', err.message);
  } finally {
    mongoose.disconnect();
  }
}

// 🔁 Call the function here with your values:
updateAdminPassword('admin1@example.com', 'password123');
