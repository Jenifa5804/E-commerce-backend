// scripts/updateDeliveryPassword.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const DeliveryBoy = require('../models/DeliveryBoy'); // ✅ Adjust path if needed

// Load .env
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

async function updatePassword(email, newPassword) {
  try {
    const deliveryBoy = await DeliveryBoy.findOne({ email });

    if (!deliveryBoy) {
      console.log('❌ DeliveryBoy not found');
      return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    deliveryBoy.password = hashedPassword;
    await deliveryBoy.save();

    console.log('✅ Password updated successfully!');
  } catch (err) {
    console.error('❌ Error updating password:', err.message);
  } finally {
    mongoose.disconnect();
  }
}

// 🔁 Call function here with your values
updatePassword('csikuttiyani@gmail.com', 'csi123');
