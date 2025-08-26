import express from "express";
import dotenv, { config } from "dotenv";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import connectDB from "./config/db.js";
// import pricingRoutes from "./routes/pricingRoutes.js";

dotenv.config();
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());

// Routes
app.use("/api/orders", orderRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/users", userRoutes);
// app.use("/api/pricing", pricingRoutes);


const PORT = process.env.PORT || config.PORT;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

