import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createOrder, getOrders, updateOrderStatus } from "../controllers/orderController.js";

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/", protect, getOrders);
router.patch("/:id/status", protect, updateOrderStatus);

export default router;
