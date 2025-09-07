import Dispatcher from "../models/Dispatcher.js";
import User from "../models/User.js";

/**
 * @desc    Create a new dispatcher (Onboarding)
 * @route   POST /api/dispatchers
 * @access  Private (Logged-in user)
 */
export const createDispatcher = async (req, res) => {
  try {
    const { governmentId, vehicleInfo, operationType, baseLocation, serviceRoutes, bio } = req.body;

    // Check if user exists
    const user = await User.findById(req.user._id); // `req.user` is from authMiddleware
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user already has a dispatcher record
    const existingDispatcher = await Dispatcher.findOne({ userId: req.user._id });
    if (existingDispatcher) {
      return res.status(400).json({ message: "You have already applied to become a dispatcher" });
    }

    // Validate government ID fields
    if (!governmentId || !governmentId.idType || !governmentId.idNumber || !governmentId.idDocumentUrl) {
      return res.status(400).json({ message: "Government ID details are required" });
    }

    // Validate vehicle info
    if (!vehicleInfo || !vehicleInfo.vehicleType || !vehicleInfo.plateNumber || !vehicleInfo.vehicleDocumentUrl) {
      return res.status(400).json({ message: "Vehicle details are required" });
    }

    // Validate operationType
    if (!operationType) {
      return res.status(400).json({ message: "Operation type is required (within_state or interstate)" });
    }

    // Validate base location
    if (!baseLocation || !baseLocation.street || !baseLocation.city || !baseLocation.state) {
      return res.status(400).json({ message: "Base location is required (street, city, state)" });
    }

    const dispatcher = await Dispatcher.create({
      userId: req.user._id,
      governmentId,
      vehicleInfo,
      operationType,
      baseLocation,
      serviceRoutes,
      bio,
    });

    res.status(201).json({
      message: "Dispatcher onboarding submitted successfully",
      dispatcher,
    });
  } catch (error) {
    console.error("Create Dispatcher Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Get all dispatchers
 * @route   GET /api/dispatchers
 * @access  Private/Admin
 */
export const getAllDispatchers = async (req, res) => {
  try {
    const dispatchers = await Dispatcher.find()
      .populate("userId", "name email address role")
      .sort({ createdAt: -1 });

    res.status(200).json(dispatchers);
  } catch (error) {
    console.error("Get All Dispatchers Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Get single dispatcher by ID
 * @route   GET /api/dispatchers/:id
 * @access  Private
 */
export const getDispatcherById = async (req, res) => {
  try {
    const dispatcher = await Dispatcher.findById(req.params.id).populate("userId", "name email address role");

    if (!dispatcher) {
      return res.status(404).json({ message: "Dispatcher not found" });
    }

    res.status(200).json(dispatcher);
  } catch (error) {
    console.error("Get Dispatcher By ID Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Update dispatcher details
 * @route   PUT /api/dispatchers/:id
 * @access  Private
 */
export const updateDispatcher = async (req, res) => {
  try {
    const dispatcher = await Dispatcher.findById(req.params.id);

    if (!dispatcher) {
      return res.status(404).json({ message: "Dispatcher not found" });
    }

    // Only the owner or an admin can update
    if (dispatcher.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to update this dispatcher" });
    }

    const updateFields = [
      "governmentId",
      "vehicleInfo",
      "operationType",
      "baseLocation",
      "serviceRoutes",
      "bio",
      "isAvailable",
    ];

    updateFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        dispatcher[field] = req.body[field];
      }
    });

    const updatedDispatcher = await dispatcher.save();

    res.status(200).json({
      message: "Dispatcher updated successfully",
      dispatcher: updatedDispatcher,
    });
  } catch (error) {
    console.error("Update Dispatcher Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Approve or reject dispatcher
 * @route   PUT /api/dispatchers/:id/verify
 * @access  Private/Admin
 */
export const approveDispatcher = async (req, res) => {
  try {
    const { verificationStatus } = req.body; // expected values: "approved" or "rejected"

    const dispatcher = await Dispatcher.findById(req.params.id);
    if (!dispatcher) {
      return res.status(404).json({ message: "Dispatcher not found" });
    }

    if (!["approved", "rejected"].includes(verificationStatus)) {
      return res.status(400).json({ message: "Invalid verification status" });
    }

    dispatcher.verificationStatus = verificationStatus;
    dispatcher.approvedBy = req.user._id;

    await dispatcher.save();

    res.status(200).json({
      message: `Dispatcher has been ${verificationStatus}`,
      dispatcher,
    });
  } catch (error) {
    console.error("Approve Dispatcher Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
