import mongoose from "mongoose";

const dispatcherSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // each dispatcher record linked to a single user
    },

    // Government recognized ID
    governmentId: {
      idType: {
        type: String,
        enum: ["national_id", "driver_license", "passport"],
        required: true,
      },
      idNumber: { type: String, required: true },
      idDocumentUrl: { type: String, required: true }, // Cloudinary URL
    },

    // Vehicle information
    vehicleInfo: {
      vehicleType: { type: String, required: true }, // e.g., motorcycle, car, truck
      plateNumber: { type: String, required: true },
      vehicleDocumentUrl: { type: String, required: true }, // Cloudinary URL
    },

    // Dispatcher operating area
    operationType: {
      type: String,
      enum: ["within_state", "interstate"],
      required: true,
      default: "within_state",
    },

    // Current base location
    baseLocation: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, default: "Nigeria" },
      postalCode: { type: String },
      latitude: { type: Number },
      longitude: { type: Number },
    },

    // Routes the dispatcher covers
    serviceRoutes: [
      {
        fromState: { type: String, required: true },
        toState: { type: String, required: true },
        price: { type: Number, required: true }, // delivery price for this route
        estimatedTime: { type: String }, // e.g., "2 hours", "1 day"
      },
    ],

    // Verification status
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // admin who approved
      default: null,
    },

    // Additional optional details
    rating: { type: Number, default: 0 }, // average customer rating
    completedDeliveries: { type: Number, default: 0 },
    bio: { type: String, maxlength: 500 }, // short description about dispatcher
    isAvailable: { type: Boolean, default: true }, // whether dispatcher is currently accepting orders
  },
  { timestamps: true }
);

const Dispatcher = mongoose.model("Dispatcher", dispatcherSchema);

export default Dispatcher;
