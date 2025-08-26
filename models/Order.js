import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    pickupLocation: { type: String, required: true },
    dropoffLocation: { type: String, required: true },
    packageDetails: { type: String },
    recipientName: { type: String, required: true },
    recipientPhone: { type: String, required: true },
    price: { type: Number },
    status: {
        type: String,
        enum: ["pending", "assigned", "picked_up", "in_transit", "delivered", "cancelled"],
        default: "pending"
    },
    currentLocation: { lat: Number, lng: Number }
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);

