import { Router } from 'express';
import { protectRoute } from '../middleware/auth.middleware.js';
import { signin, signout, signup } from '../controllers/auth.controller.js';
const router = Router();

router.post('/signup', signup);
router.post('/signin', signin);
router.post('/signout', signout);
//router.get('/profile',protectRoute, getProfile);

export default router;