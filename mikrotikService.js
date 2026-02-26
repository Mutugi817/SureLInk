const { RouterOSAPI } = require('node-routeros');
require('dotenv').config();

// Configuration
const config = {
    host: process.env.MIKROTIK_HOST || '192.168.88.1',
    user: process.env.MIKROTIK_USER || 'admin',
    password: process.env.MIKROTIK_PASS || '',
    port: 8728, // Default API port
    timeout: 10000
};

/**
 * Provision a user in the MikroTik Hotspot
 * @param {string} macAddress - User's MAC address
 * @param {string} profile - The hotspot profile (e.g., '1hr-profile', '24hr-profile')
 */
const authorizeUser = async (macAddress, profile) => {
    const conn = new RouterOSAPI(config);

    try {
        console.log(`[MikroTik] Connecting to router at ${config.host}...`);
        await conn.connect();
        console.log('[MikroTik] Connected.');

        // 1. Check if user already exists to avoid errors
        const existingUsers = await conn.write('/ip/hotspot/user/print', [
            `?name=${macAddress}`
        ]);

        if (existingUsers.length > 0) {
            // Remove old user to refresh time limit
            await conn.write('/ip/hotspot/user/remove', [
                `=.id=${existingUsers[0]['.id']}`
            ]);
            console.log(`[MikroTik] Removed expired user: ${macAddress}`);
        }

        // 2. Add new user
        // We set username AND password to the MAC address for auto-login scripts
        await conn.write('/ip/hotspot/user/add', [
            `=name=${macAddress}`,
            `=password=${macAddress}`,
            `=profile=${profile}`,
            `=comment=Paid via M-Pesa`
        ]);

        console.log(`[MikroTik] User ${macAddress} added successfully with profile ${profile}.`);

        // 3. Optional: Kick them from active list if they are stuck in "trial" mode
        // This forces them to re-login with the new credentials
        const activeUser = await conn.write('/ip/hotspot/active/print', [`?user=${macAddress}`]);
        if(activeUser.length > 0) {
             await conn.write('/ip/hotspot/active/remove', [`=.id=${activeUser[0]['.id']}`]);
        }

    } catch (error) {
        console.error('[MikroTik] Error:', error);
        throw error;
    } finally {
        conn.close();
    }
};

module.exports = { authorizeUser };