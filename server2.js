/**
 * Comrade Net Backend API
 * Stack: Node.js, Express, MongoDB, Mongoose
 * Integrations: Safaricom Daraja (M-Pesa), MikroTik RouterOS
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
// In production, use: const RouterOS = require('node-routeros').RouterOSAPI;
// We will mock the RouterOS connection for this file to ensure it runs without hardware.

require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// --- CONFIGURATION ---
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'comrade_secret_key_123';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/comradenet';

// --- MONGODB MODELS ---

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  phone: { type: String, required: true, unique: true }, // Used as ID
  password: { type: String, required: true },
  macAddress: { type: String }, // Captured from login
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  packageExpiry: { type: Date, default: Date.now },
  currentSpeed: { type: String, default: '2M/2M' }, // Bandwidth limit
});

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  phone: String,
  amount: Number,
  mpesaReceiptNumber: String,
  checkoutRequestID: String,
  status: { type: String, default: 'PENDING' }, // PENDING, COMPLETED, FAILED
  packageType: String,
  timestamp: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);

// --- MIKROTIK CONTROLLER ---
// This function would physically connect to the Router and limit bandwidth
async function setMikroTikLimit(mac, speedProfile) {
    console.log(`[MikroTik] Setting limits for ${mac} to ${speedProfile}`);
    // REAL IMPLEMENTATION EXAMPLE:
    // const conn = new RouterOS({ host: '192.168.88.1', user: 'admin', password: 'password' });
    // await conn.connect();
    // await conn.write('/ip/hotspot/user/set', { 
    //     "numbers": [find user by mac], 
    //     "rate-limit": speedProfile 
    // });
    // await conn.close();
    return true;
}

// --- MIDDLEWARE ---

const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ msg: 'Admin access required' });
    }
};

// --- ROUTES: AUTHENTICATION ---

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, phone, password, macAddress } = req.body;
    let user = await User.findOne({ phone });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      username,
      phone,
      password: hashedPassword,
      macAddress: macAddress || '00:00:00:00:00:00'
    });

    await user.save();
    
    // Create Token
    const payload = { userId: user._id, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id: user._id, username, role: user.role, expiry: user.packageExpiry } });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const payload = { userId: user._id, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id: user._id, username: user.username, role: user.role, expiry: user.packageExpiry } });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

app.get('/api/auth/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        res.json(user);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// --- ROUTES: PACKAGES & PAYMENT (DARAJA) ---

// Library used: 'axios' for manual requests or 'mpesa-node' wrapper
app.post('/api/payment/stkpush', auth, async (req, res) => {
    const { amount, packageType, speed } = req.body;
    const user = await User.findById(req.user.userId);

    // 1. Initiate STK Push (Mocking the request to Safaricom)
    // In production, you generate a timestamp, password, and send to https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest
    
    console.log(`[DARAJA] Initiating STK Push of KES ${amount} to ${user.phone}`);

    // 2. Create Transaction Record
    const newTx = new Transaction({
        userId: user._id,
        phone: user.phone,
        amount,
        packageType,
        checkoutRequestID: `ws_${Date.now()}` // Mock ID
    });
    await newTx.save();

    // 3. SIMULATING SUCCESSFUL CALLBACK (For dev purposes, we auto-confirm after 2 seconds)
    // In production, remove this setTimeout and wait for the /callback endpoint
    setTimeout(async () => {
        await processSuccessfulPayment(newTx._id, speed, packageType);
    }, 2000);

    res.json({ msg: 'STK Push sent to phone. Please enter PIN.', checkoutRequestID: newTx.checkoutRequestID });
});

// Helper to process payment logic
async function processSuccessfulPayment(txId, speed, packageType) {
    const tx = await Transaction.findById(txId);
    if(tx.status === 'COMPLETED') return;

    tx.status = 'COMPLETED';
    tx.mpesaReceiptNumber = 'NE893K92L'; // Mock receipt
    await tx.save();

    const user = await User.findById(tx.userId);
    
    // Calculate new expiry
    const now = new Date();
    const currentExpiry = new Date(user.packageExpiry) > now ? new Date(user.packageExpiry) : now;
    
    let hoursToAdd = 0;
    if(packageType === 'Hourly') hoursToAdd = 1;
    if(packageType === 'Daily') hoursToAdd = 24;
    if(packageType === 'Weekly') hoursToAdd = 168; // 24*7
    if(packageType === 'Monthly') hoursToAdd = 720; 

    const newExpiry = new Date(currentExpiry.getTime() + hoursToAdd * 60 * 60 * 1000);
    
    user.packageExpiry = newExpiry;
    user.currentSpeed = speed; // e.g., '5M/5M'
    await user.save();

    // Trigger MikroTik
    await setMikroTikLimit(user.macAddress, speed);
}

// Daraja Callback URL
app.post('/api/payment/callback', async (req, res) => {
    const { Body } = req.body;
    // Parse Safaricom response, check ResultCode === 0, find Transaction by CheckoutRequestID, update DB
    console.log("Daraja Callback received", Body);
    res.json({ result: "ok" });
});

// --- ROUTES: ADMIN ---

app.get('/api/admin/users', [auth, admin], async (req, res) => {
    const users = await User.find().select('-password');
    res.json(users);
});

app.post('/api/admin/grant', [auth, admin], async (req, res) => {
    const { targetUserId, hours } = req.body;
    const user = await User.findById(targetUserId);
    
    const now = new Date();
    const currentExpiry = new Date(user.packageExpiry) > now ? new Date(user.packageExpiry) : now;
    const newExpiry = new Date(currentExpiry.getTime() + hours * 60 * 60 * 1000);

    user.packageExpiry = newExpiry;
    await user.save();
    
    res.json({ msg: `Granted ${hours} hours to ${user.username}` });
});

// --- START SERVER ---
// Only connect DB if URI is valid in environment, else mock for display
if (process.env.MONGO_URI) {
    mongoose.connect(MONGO_URI)
        .then(() => {
            app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
        })
        .catch(err => console.log(err));
} else {
    // Fallback for code preview
    app.listen(PORT, () => console.log(`Server running on port ${PORT} (DB Connection Pending)`));
}