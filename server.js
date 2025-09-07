import express from "express";
import dotenv, { config } from "dotenv";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dispatchRoutes from "./routes/dispatcherRoutes.js";
import connectDB from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";
// import pricingRoutes from "./routes/pricingRoutes.js";

dotenv.config();
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());

// Routes
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/dispatchers", dispatchRoutes);
// app.use("/api/v1/pricing", pricingRoutes);

app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
});


app.use(errorHandler);

const PORT = process.env.PORT || config.PORT;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

