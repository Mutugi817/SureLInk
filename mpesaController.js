const axios = require('axios');
const mongoose = require('mongoose');
const moment = require('moment');
const mikrotikService = require('./mikrotikService');
require('dotenv').config();

// Simple Schema for Transactions
const TransactionSchema = new mongoose.Schema({
    phoneNumber: String,
    amount: Number,
    checkoutRequestID: String,
    status: { type: String, default: 'PENDING' }, // PENDING, COMPLETED, FAILED
    macAddress: String,
    packageType: String,
    timestamp: { type: Date, default: Date.now }
});
const Transaction = mongoose.model('Transaction', TransactionSchema);

// M-Pesa Credentials
const consumerKey = process.env.MPESA_CONSUMER_KEY;
const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
const passkey = process.env.MPESA_PASSKEY;
const shortcode = "174379"; // Test Shortcode (Lipa na M-Pesa Online)
const callbackUrl = "https://your-domain.com/api/callback"; // MUST BE PUBLIC URL

// Helper: Get Access Token
const getAccessToken = async () => {
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    try {
        const response = await axios.get('https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
            headers: { Authorization: `Basic ${auth}` }
        });
        return response.data.access_token;
    } catch (error) {
        console.error("Auth Error", error);
        throw new Error('Failed to get Access Token');
    }
};

// 1. Initiate STK Push
exports.initiateSTKPush = async (req, res) => {
    const { phoneNumber, amount, macAddress, packageType } = req.body;

    try {
        const token = await getAccessToken();
        const timestamp = moment().format('YYYYMMDDHHmmss');
        const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');

        const payload = {
            BusinessShortCode: shortcode,
            Password: password,
            Timestamp: timestamp,
            TransactionType: "CustomerPayBillOnline",
            Amount: amount,
            PartyA: phoneNumber,
            PartyB: shortcode,
            PhoneNumber: phoneNumber,
            CallBackURL: callbackUrl,
            AccountReference: "SureLink",
            TransactionDesc: `Wifi ${packageType}`
        };

        const response = await axios.post('https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest', payload, {
            headers: { Authorization: `Bearer ${token}` }
        });

        // Save PENDING transaction
        const newTx = new Transaction({
            phoneNumber,
            amount,
            checkoutRequestID: response.data.CheckoutRequestID,
            macAddress,
            packageType
        });
        await newTx.save();

        res.json({ message: "STK Push sent", checkoutRequestID: response.data.CheckoutRequestID });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to initiate payment" });
    }
};

// 2. Handle Callback (The Core Logic)
exports.handleCallback = async (req, res) => {
    console.log("M-Pesa Callback Received");
    
    // Send immediate 200 OK to Safaricom so they stop retrying
    res.status(200).send("OK");

    const body = req.body.Body.stkCallback;
    const resultDetails = body.CallbackMetadata ? body.CallbackMetadata.Item : [];
    
    // Find the local transaction
    const transaction = await Transaction.findOne({ checkoutRequestID: body.CheckoutRequestID });
    
    if (!transaction) return;

    if (body.ResultCode === 0) {
        // PAYMENT SUCCESSFUL
        transaction.status = 'COMPLETED';
        await transaction.save();

        console.log(`Payment confirmed for ${transaction.phoneNumber}. Provisioning Router...`);

        // Map package price to MikroTik Profile Name
        // Ensure these profiles exist in your MikroTik (/ip hotspot user profile)
        let mkProfile = 'default';
        if (transaction.amount == 10) mkProfile = '1hr_profile';
        if (transaction.amount == 30) mkProfile = '24hr_profile';
        if (transaction.amount == 150) mkProfile = 'weekly_profile';

        // CALL THE MIKROTIK SERVICE
        try {
            await mikrotikService.authorizeUser(transaction.macAddress, mkProfile);
            console.log("Router Provisioned Successfully.");
        } catch (err) {
            console.error("Router Provisioning Failed:", err);
            // Optional: Implement retry logic here
        }

    } else {
        // PAYMENT FAILED/CANCELLED
        transaction.status = 'FAILED';
        await transaction.save();
        console.log("Payment Failed/Cancelled by user.");
    }
};

// 3. Check Status Endpoint
exports.checkStatus = async (req, res) => {
    const { phone } = req.params;
    const latestTx = await Transaction.findOne({ phoneNumber: phone }).sort({ timestamp: -1 });
    if(latestTx) {
        res.json({ status: latestTx.status, timestamp: latestTx.timestamp });
    } else {
        res.json({ status: 'NOT_FOUND' });
    }
};