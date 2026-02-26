import { Routeros, RouterOSAPI } from 'node-routeros';
import { enviromentVariables } from '../config/env.js';

const {router_host, router_user, router_password} = enviromentVariables;

const config = {
      host: router_host,
      user: router_user,
      password: router_password,
      port: 8728,
      timeout: 10000
};

const authorizeUser = async (macAddress, profile) => {
      const conn = new RouterOSAPI(config);

      try {
            console.log(`[MikroTik] Connecting to router at ${config.host}...`);
            await conn.connect();
            console.log('[MikroTik] Connected.');

            // Check if user already exists to avoid errors

            const existingUsers = await conn.write('/ip/hotspot/user/print', [
                  `?name=${macAddress}`
            ]);

            if(existingUsers.length > 0) {
                  // Remove old user to refresh time limit
                  await conn.write('/ip/hostpot/user/remove', [
                        `=.id=${existingUsers[0]['.id']}`
                  ]);
                  console.log(`[MikroTik] Removed expired user: ${macAddress}`);
            }

            // Add new user 
            // We set username AND password to the MAC address for auto-login scripts
            await conn.write('/ip/hotspot/user/add', [
                  `=name=${macAddress}`,
                  `password=${macAddress}`,
                  `=profile=${profile}`,
                  `=comment=Pain via M-Pesa`
            ]);

            console.log(`[MikroTik] User ${macAddress} added successfully with profile ${profile}.`);

            // kick the from active list if they are stuck in "trial" mode
            // This forcess the to re-login with the new credentials
            const activeUser = await conn.write('/ip/hotspot/active/print', [`?user=${macAddress}`]);
            if(activeUser.length > 0) {
                  await conn.write('/ip/hotspot/active/remove', [`=.id=${activeUser[0]['.id']}`]);
            }
      } catch (error) {
            console.error('[MikroTik] Error: ', error);
            throw error;            
      } finally {
            conn.close();
      }
}

//const microtik = new Routeros(config);


export default authorizeUser;