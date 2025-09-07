import express from "express";
import { getProfile, login, register, getAllUsers } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Register new user
router.post("/register", register);

// Login user
router.post("/login", login);

// get user profile
router.get("/profile", protect, getProfile);

// Get all users
router.get("/", protect, getAllUsers);

export default router;