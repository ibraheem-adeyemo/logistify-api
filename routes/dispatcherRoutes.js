import express from "express";
import {
  createDispatcher,
  getAllDispatchers,
  getDispatcherById,
  updateDispatcher,
  approveDispatcher
} from "../controllers/dispatcherController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createDispatcher);

// Fetch all dispatchers (Admin only)
router.get("/", protect, admin, getAllDispatchers);

// Fetch single dispatcher
router.get("/:id", protect, getDispatcherById);

// Update dispatcher details
router.put("/:id", protect, updateDispatcher);

// Approve or reject dispatcher
router.put("/:id/verify", protect, admin, approveDispatcher);

export default router;
