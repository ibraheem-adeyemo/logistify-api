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
    images: {
        type: [String], // Array of image URLs or file paths
        validate: [arrayLimit, '{PATH} exceeds the limit of 4']
    },
    status: {
        type: String,
        enum: ["pending", "assigned", "picked_up", "in_transit", "delivered", "cancelled"],
        default: "pending"
    },
    currentLocation: { lat: Number, lng: Number }
}, { timestamps: true });

// Custom validator to limit images array to 4
function arrayLimit(val) {
    return val.length <= 4;
}

export default mongoose.model("Order", orderSchema);

