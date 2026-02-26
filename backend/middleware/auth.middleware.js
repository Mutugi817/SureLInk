import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { environmentVariables } from '../config/env.js';

const { access_token_secret } = environmentVariables

export async function protectRoute(req, res, next) {
      try {
            const accessToken = req.cookies.accessToken;

            if(!accessToken) {
                  return res.status(401).json({message: "Unauthrized - No access token provided"});
            }

            try {
                  const decoded = jwt.verify(accessToken, access_token_secret);
                  const user = await User.findById(decoded.userId).select("-password");

                  if(!user) {
                        return res.status(401).json({ message: "User not found"});
                  }
                  req.user = user;

                  next();
            } catch(error) {
                  if(error.name === "TokenExpiredError") {
                        return res.status(401).json({message: "Unauthorized - Access token expired"})
                  }
                  throw error;
            }
      } catch (error) {
            console.error("Error in protectRoute Middleware", error.message);

            return res.status(401).json({ message: "Unauthorized - Invalid access token"});
      }
}

export function adminRoute(req, res, next) {
      if(req.user && req.user.role === "admin") {
            next();
      } else {
            return res.status(403).json({ message: "Access denied - Admin only"});
      }
}