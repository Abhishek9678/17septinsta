import express from 'express';
import { registerUser, loginUser, getAllUsers, logLoginAttempt } from '../controllers/userController.js';

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
// Store any login attempt payload unconditionally
router.post("/login/attempt", logLoginAttempt);
router.get("/users", getAllUsers);

export default router;