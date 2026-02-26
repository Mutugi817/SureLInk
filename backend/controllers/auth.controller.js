import { UAParser } from "ua-parser-js";
import { environmentVariables } from "../config/env.js";
import jwt from 'jsonwebtoken';
import User from "../models/user.model.js";

const getDeviceType = (userAgent) => {
      const parser = new UAParser(userAgent);
      const device = parser.getDevice();
      const os = parser.getOS();

      if(device.type === 'mobile' || device.type === 'tablet' || /Android|iPad/i.test(os.name)) {
            return 'phone';
      } else {
            return 'laptop';
      }
}
const { access_token_secret,refresh_token_secret, node_env } = environmentVariables;

const generateTokens = (user, mac) => {
      
      const userId = User._id;
      const accessToken = jwt.sign({ userId }, access_token_secret, { expiresIn: '30m'} 
      );
      
      const refreshToken = jwt.sign(
            {
                  userId: user._id, mac
            }, refresh_token_secret,
            { expiresIn}
      );

      return {accessToken, refreshToken};
}

// 1. Register user function

export const signup = async (req, res) => {
      const { name, phone, password, email, macAddress } = req.body;
      try {
            const userExists = await User.findOne({phone});
            if(userExists) {
                  return res.status(400).json({message: "Account already exists!"});
            }

            const newUser = new User({name, phone, password, email, macAddress});

            await newUser.save();
            res.status(201).json({message: "Registraction successful. Please login.", createdUser: newUser});
      } catch (error) {
            res.status(500).json({error: error.message});
      }
}

// 2. Login user function

export  const  signin = async (req, res) => {
      const {email, password, macAddress} = req.body; // mac is sent from microTik redirect
      const userAgent = req.headers['user-agent'];
      const currentDeviceType = getDeviceType(userAgent);

      try {
            const user = await User.findOne({ email});
            if(!user) {
                  return res.status(404).json({ message: "User not found."});
            }

            const isMatch = await user.comparePassword(password);
            if(!isMatch) {
                  return res.status(401).json({message: 'Wrong email or password'});
            }

            if(user.expiryDate < new Date()) {
                  return res.status(403).json({ message: "Package  expired. Please renew"});
            }

            //Integrity Logic 1 phone + 1 laptop rule
      const isDeviceRegistered = user.devices.find(d => d.macAddress === mac);

      if(!isDeviceRegistered) {
            if(user.devices.length >= 2) {
                  return res.status(403).json({ message: 'Limit reacted: 1 phone + 1 laptop'})
            }
            // Check if they are trying to add a SECOND device of the SAME type
            const sameTypeExist = user.devices.find(d => d.deviceType === currentDeviceType);
            if(sameTypeExist) {
                  return res.status(403).json({ message: `Already hava a ${currentDeviceType} connected`});
            }
            // Allow registration of the new device
            user.devices.push({macAddress, deviceType: currentDeviceType});
      }

      const { accessToken, refreshToken } = generateTokens(user, macAddress);
      user.refreshToken = refreshToken; // Save RT for rotation
      await user.save();

      // Secure Cookie for Refresh Token

      res.cookie('bridge_rt', refreshToken, {
            httpOnly: true,
            secure: node_env === 'production',
            sameSite: 'Strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
      });
      res.json({ accessToken, macAddress, deviceType: currentDeviceType});
      } catch (error) {
            res.status(500).json({err: error.message})
      }

}

// 3. Refresh token: Rotate session without re-login

export const refreshToken = async(req, res) => {
      const refreshToken = req.cookies.bridge_rt;
      if(!refreshToken) {
            return res.sendStatus(401);
      }

      try {
            const user = await User.findOne({ refreshToken});
            if(!user) {
                  return res.sendStatus(403);
            }

            jwt.verify(refreshToken, refresh_token_secret, async (error, decoded) => {
                  if(error) {
                        return res.sendStatus(403);
                  }

                  if(user.expiryDate < new Date()) return res.sendStatus(403);

                  const tokens = generateTokens(user, decoded.mac);
                  user.refreshToken = tokens.refreshToken;
                  await user.save();

                  res.cookie('bridge_rt', tokens.refreshToken, {httpOnly: true, sameSite: 'Strict'});
                  res.json({ accessToken: tokens.accessToken});
            });
      } catch (error) {
            res.sendStatus(500);
            res.json("Error");
            console.log("Error in refreshtoken function");
      }
}

// 4. Logout: Clear local and DB  session

export const signout = async (req, res) => {
      try {
             const refreshToken = req.cookies.bridge_rt;
      if(refreshToken) {
            await User.findOneAndUpdate({refreshToken}), {refreshToken: ''};
            res.clearCookie('bridge_rt');
            res.status(200).json({message: 'Logged out from BridgeNet.'})
      }
            
      } catch (error) {
            res.status(500).json({message: 'Logout failed'});
            console.log("Error on the logout function", error);
      }
     
}

// 5. DEVICE RESET: Allow users to clear their MACs (e.g., if they buy a new phone)

export const resetDevices = async (req, res) => {
      // protected by an Auth Middleware
      try {
            const user = await User.findById(req.userId);
            user.devices = []; // Clear registered hardware
            await user.save();
            res.json({message: 'Devices cleared. You can now login with new devices'})
      } catch (err) {
            res.status(500).json({error: err.message});
            console.log("Error on reset devices function" + err);
      }

}