
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/comrade_wifi')
  .then(() => console.log('MongoDB Connected (Comrade DB)'))
  .catch(err => console.error('DB Connection Error:', err));

// --- Schemas ---
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'customer' },
  expiry: { type: Date, default: null },
  macAddress: { type: String }
});
const User = mongoose.model('User', userSchema);

// --- M-Pesa Callback Controller ---
const handleCallback = async (req, res) => {
    const { Body: { stkCallback } } = req.body;
    
    if (stkCallback.ResultCode === 0) {
        // Success Logic
        const amount = stkCallback.CallbackMetadata.Item.find(i => i.Name === 'Amount').Value;
        const phone = stkCallback.CallbackMetadata.Item.find(i => i.Name === 'PhoneNumber').Value;
        
        // Find user by phone (or transaction ID mapped to user earlier)
        const user = await User.findOne({ phone: phone.toString() });
        
        if (user) {
            // Mapping KES to hours and speeds
            let hoursToAdd = 0;
            let speedLimit = '2M/2M'; // Default shaping
            
            if (amount === 10) { hoursToAdd = 1; speedLimit = '2M/2M'; }
            if (amount === 20) { hoursToAdd = 1; speedLimit = '5M/5M'; }
            if (amount === 30) { hoursToAdd = 24; speedLimit = '2M/2M'; }
            if (amount === 50) { hoursToAdd = 24; speedLimit = '5M/5M'; }
            
            const currentExpiry = user.expiry > Date.now() ? user.expiry : new Date();
            user.expiry = new Date(currentExpiry.getTime() + (hoursToAdd * 3600000));
            await user.save();
            
            // --- ROUTER INTEGRATION ---
            // Send speedLimit to MikroTik API here to protect the 40Mbps pipe
            console.log(`Setting speed ${speedLimit} for user ${user.email}`);
        }
    }
    res.json({ status: "ACK" });
};

// --- API Routes ---
app.post('/api/callback', handleCallback);
app.get('/api/admin/users', async (req, res) => {
    const users = await User.find({});
    res.json(users);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));