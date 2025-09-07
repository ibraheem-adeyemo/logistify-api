import Order from "../models/Order.js";

// Create a new order
export const createOrder = async (req, res) => {
    try {
        const order = new Order({
            customer: req.user._id,
            pickupLocation: req.body.pickupLocation,
            dropoffLocation: req.body.dropoffLocation,
            packageDetails: req.body.packageDetails,
            recipientName: req.body.recipientName,
            recipientPhone: req.body.recipientPhone,
            price: req.body.price
        });
        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get orders based on user role
export const getOrders = async (req, res) => {
    let query = {};
    if (req.user.role === "customer") query.customer = req.user._id;
    if (req.user.role === "driver") query.driver = req.user._id;

    const orders = await Order.find(query).populate("customer driver", "name phone");
    res.json(orders);
};

export const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // customer can only cancel if pending
        if (req.user.role === "customer") {
            if (order.status !== "pending") {
                return res.status(403).json({ message: "Only pending orders can be canceled" });
            }
            order.status = "canceled";
        }

        // Only drivers can update to certain statuses
        if (req.user.role === "driver") {
            const allowedStatuses = ["picked_up", "in_transit", "delivered"];
            if (!allowedStatuses.includes(req.body.status)) {
                return res.status(403).json({ message: "Invalid status update" });
            }
            order.status = req.body.status;
            if (req.body.currentLocation) {
                order.currentLocation = req.body.currentLocation;
            }
        } else if (req.user.role === "admin") {
            // Admins can update to any status
            order.status = req.body.status || order.status;
            order.driver = req.body.driver || order.driver;
        } else {
            return res.status(403).json({ message: "Not authorized to update order" });
        }

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

export const uploadOrderImages = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Only the customer who created the order can upload images
        if (order.customer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to upload images for this order" });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: "No images uploaded" });
        }

        // Append new image URLs to the existing images array
        const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
        order.images = order.images.concat(imageUrls);

        // Ensure we don't exceed the limit of 4 images
        if (order.images.length > 4) {
            return res.status(400).json({ message: "Cannot upload more than 4 images" });
        }

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate("customer driver", "name phone");
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Customers can only access their own orders
        if (req.user.role === "customer" && order.customer._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to view this order" });
        }

        // Drivers can only access their assigned orders
        if (req.user.role === "driver" && (!order.driver || order.driver._id.toString() !== req.user._id.toString())) {
            return res.status(403).json({ message: "Not authorized to view this order" });
        }

        res.json(order);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

export const updateOrderLocation = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Only the assigned driver can update the location
        if (req.user.role !== "driver" || order.driver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to update location for this order" });
        }

        if (!req.body.currentLocation || typeof req.body.currentLocation.lat !== 'number' || typeof req.body.currentLocation.lng !== 'number') {
            return res.status(400).json({ message: "Invalid location data" });
        }

        order.currentLocation = req.body.currentLocation;
        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

export const updateOrderRecipient = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Only the customer who created the order can update recipient details
        if (order.customer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to update recipient for this order" });
        }

        order.recipientName = req.body.recipientName || order.recipientName;
        order.recipientPhone = req.body.recipientPhone || order.recipientPhone;

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}