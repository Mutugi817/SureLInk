// ... imports and setup remain the same ...

exports.handleCallback = async (req, res) => {
    console.log("M-Pesa Callback Received");
    res.status(200).send("OK"); // Acknowledge Safaricom immediately

    const body = req.body.Body.stkCallback;
    const resultDetails = body.CallbackMetadata ? body.CallbackMetadata.Item : [];
    
    // Find transaction by CheckoutRequestID
    const transaction = await Transaction.findOne({ checkoutRequestID: body.CheckoutRequestID });
    if (!transaction) return;

    if (body.ResultCode === 0) {
        transaction.status = 'COMPLETED';
        await transaction.save();
        console.log(`Payment confirmed: KES ${transaction.amount} from ${transaction.phoneNumber}`);

        // --- NEW MAPPING LOGIC FOR 40MBPS MANAGEMENT ---
        // Ensure these User Profiles exist in your MikroTik:
        // /ip hotspot user profile add name="1hr_2m" rate-limit="2M/2M"
        // /ip hotspot user profile add name="1hr_5m" rate-limit="5M/5M"
        // etc...
        
        let mkProfile = 'default';
        const amt = transaction.amount;

        // Hourly
        if (amt === 10) mkProfile = '1hr_2m';     // Quick Surf
        if (amt === 20) mkProfile = '1hr_5m';     // Power Hour
        
        // Daily
        if (amt === 30) mkProfile = '24hr_2m';    // Daily Lite
        if (amt === 50) mkProfile = '24hr_5m';    // Daily Pro
        
        // Weekly
        if (amt === 150) mkProfile = '7day_3m';   // Weekly Saver
        if (amt === 250) mkProfile = '7day_6m';   // Weekly Max

        // Monthly
        if (amt === 800) mkProfile = '30day_4m';  // Monthly Sem

        // Provision Router
        try {
            await mikrotikService.authorizeUser(transaction.macAddress, mkProfile);
            console.log(`Router provisioned with profile: ${mkProfile}`);
        } catch (err) {
            console.error("Router Provisioning Failed:", err);
        }

    } else {
        transaction.status = 'FAILED';
        await transaction.save();
    }
};

// ... checkStatus function remains the same ...